package com.toeic.course.service;

import com.toeic.course.config.ApplicationProperties;
import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.KeyFactory;
import java.security.MessageDigest;
import java.security.PrivateKey;
import java.security.Signature;
import java.security.spec.RSAPrivateCrtKeySpec;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Map;
import java.util.regex.Pattern;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.json.JsonMapper;

/**
 * Turns the media references stored on a lesson into short-lived signed URLs, so a leaked link stops working.
 * A reference that is already an http(s) URL (legacy/external hosting) is returned untouched; anything else is a
 * Cloudflare Stream video UID or an R2 object key. Signing is local (JDK only): no call to Cloudflare per request.
 */
@Component
public class MediaUrlSigner {

    private static final Pattern STREAM_UID = Pattern.compile("[A-Za-z0-9]{1,64}");
    private static final DateTimeFormatter AMZ_DATE = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'").withZone(ZoneOffset.UTC);
    private static final Base64.Encoder BASE64_URL = Base64.getUrlEncoder().withoutPadding();

    private final ApplicationProperties.Cloudflare.Stream stream;
    private final ApplicationProperties.Cloudflare.R2 r2;
    private final PrivateKey streamKey;

    public MediaUrlSigner(ApplicationProperties properties) {
        this.stream = properties.getCloudflare().getStream();
        this.r2 = properties.getCloudflare().getR2();
        this.streamKey = StringUtils.hasText(stream.getJwk()) ? parseJwk(stream.getJwk()) : null;
    }

    public String signVideo(String reference) {
        if (isPassThrough(reference)) {
            return reference;
        }
        if (streamKey == null || !StringUtils.hasText(stream.getCustomerCode()) || !StringUtils.hasText(stream.getKeyId())) {
            throw notConfigured("Cloudflare Stream");
        }
        if (!STREAM_UID.matcher(reference).matches()) {
            throw new IllegalArgumentException("Mã video không hợp lệ");
        }
        long exp = Instant.now().getEpochSecond() + stream.getTokenTtlSeconds();
        String header = "{\"alg\":\"RS256\",\"kid\":\"" + stream.getKeyId() + "\"}";
        String payload = "{\"sub\":\"" + reference + "\",\"kid\":\"" + stream.getKeyId() + "\",\"exp\":" + exp + "}";
        String signingInput = base64Url(header) + "." + base64Url(payload);
        String token = signingInput + "." + BASE64_URL.encodeToString(rsaSign(signingInput));
        return "https://customer-" + stream.getCustomerCode() + ".cloudflarestream.com/" + token + "/manifest/video.m3u8";
    }

    public String signDocument(String reference) {
        if (isPassThrough(reference)) {
            return reference;
        }
        if (!StringUtils.hasText(r2.getAccountId()) || !StringUtils.hasText(r2.getBucket()) || !StringUtils.hasText(r2.getAccessKeyId())) {
            throw notConfigured("Cloudflare R2");
        }
        String host = r2.getAccountId() + ".r2.cloudflarestorage.com";
        String amzDate = AMZ_DATE.format(Instant.now());
        String date = amzDate.substring(0, 8);
        String scope = date + "/auto/s3/aws4_request";
        String path = "/" + r2.getBucket() + "/" + uriEncode(reference.startsWith("/") ? reference.substring(1) : reference, false);
        // Query parameters must be in alphabetical order for the canonical request.
        String query =
            "X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=" +
            uriEncode(r2.getAccessKeyId() + "/" + scope, true) +
            "&X-Amz-Date=" +
            amzDate +
            "&X-Amz-Expires=" +
            r2.getUrlTtlSeconds() +
            "&X-Amz-SignedHeaders=host";
        String canonicalRequest = "GET\n" + path + "\n" + query + "\nhost:" + host + "\n\nhost\nUNSIGNED-PAYLOAD";
        String stringToSign = "AWS4-HMAC-SHA256\n" + amzDate + "\n" + scope + "\n" + sha256Hex(canonicalRequest);
        byte[] dateKey = hmac(("AWS4" + r2.getSecretAccessKey()).getBytes(StandardCharsets.UTF_8), date);
        byte[] signingKey = hmac(hmac(hmac(dateKey, "auto"), "s3"), "aws4_request");
        return "https://" + host + path + "?" + query + "&X-Amz-Signature=" + HexFormat.of().formatHex(hmac(signingKey, stringToSign));
    }

    private static boolean isPassThrough(String reference) {
        return !StringUtils.hasText(reference) || reference.startsWith("http://") || reference.startsWith("https://");
    }

    private static ResponseStatusException notConfigured(String service) {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, service + " chưa được cấu hình");
    }

    private static String base64Url(String value) {
        return BASE64_URL.encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private byte[] rsaSign(String signingInput) {
        try {
            Signature signature = Signature.getInstance("SHA256withRSA");
            signature.initSign(streamKey);
            signature.update(signingInput.getBytes(StandardCharsets.US_ASCII));
            return signature.sign();
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Không ký được token video", e);
        }
    }

    @SuppressWarnings("unchecked")
    private static PrivateKey parseJwk(String base64Jwk) {
        try {
            String json = new String(Base64.getDecoder().decode(base64Jwk.trim()), StandardCharsets.UTF_8);
            Map<String, String> jwk = JsonMapper.builder().build().readValue(json, Map.class);
            return KeyFactory.getInstance("RSA").generatePrivate(
                new RSAPrivateCrtKeySpec(
                    bigInt(jwk, "n"),
                    bigInt(jwk, "e"),
                    bigInt(jwk, "d"),
                    bigInt(jwk, "p"),
                    bigInt(jwk, "q"),
                    bigInt(jwk, "dp"),
                    bigInt(jwk, "dq"),
                    bigInt(jwk, "qi")
                )
            );
        } catch (GeneralSecurityException | RuntimeException e) {
            throw new IllegalStateException("CLOUDFLARE_STREAM_JWK không hợp lệ (cần JWK private key dạng base64)", e);
        }
    }

    private static BigInteger bigInt(Map<String, String> jwk, String field) {
        return new BigInteger(1, Base64.getUrlDecoder().decode(jwk.get(field)));
    }

    private static byte[] hmac(byte[] key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String sha256Hex(String data) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(data.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }

    private static String uriEncode(String value, boolean encodeSlash) {
        StringBuilder out = new StringBuilder();
        for (byte b : value.getBytes(StandardCharsets.UTF_8)) {
            char c = (char) (b & 0xFF);
            boolean unreserved = (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '-' || c == '_' || c == '.' || c == '~';
            if (unreserved || (c == '/' && !encodeSlash)) {
                out.append(c);
            } else {
                out.append('%').append(String.format("%02X", b & 0xFF));
            }
        }
        return out.toString();
    }
}
