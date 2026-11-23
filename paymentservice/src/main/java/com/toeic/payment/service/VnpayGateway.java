package com.toeic.payment.service;

import com.toeic.payment.config.ApplicationProperties;
import com.toeic.payment.domain.PaymentTransaction;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.HexFormat;
import java.util.Locale;
import java.util.Map;
import java.util.SortedMap;
import java.util.TreeMap;
import java.util.stream.Collectors;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;

/**
 * VNPay PAY API v2.1.0: builds signed payment URLs and verifies callback checksums.
 * Checksum = HMAC-SHA512(hashSecret, non-empty vnp_* fields sorted by name, values URL-encoded in US-ASCII, joined by '&').
 */
@Component
public class VnpayGateway {

    private static final DateTimeFormatter VNP_DATE = DateTimeFormatter.ofPattern("yyyyMMddHHmmss").withZone(
        ZoneId.of("Asia/Ho_Chi_Minh")
    );
    private static final String SECURE_HASH = "vnp_SecureHash";
    private static final String SECURE_HASH_TYPE = "vnp_SecureHashType";

    private final ApplicationProperties.Vnpay config;

    public VnpayGateway(ApplicationProperties applicationProperties) {
        this.config = applicationProperties.getVnpay();
    }

    public boolean isConfigured() {
        return config.isConfigured();
    }

    public int expireMinutes() {
        return config.getExpireMinutes();
    }

    public String buildPaymentUrl(PaymentTransaction order, Instant createdAt) {
        SortedMap<String, String> fields = new TreeMap<>();
        fields.put("vnp_Version", "2.1.0");
        fields.put("vnp_Command", "pay");
        fields.put("vnp_TmnCode", config.getTmnCode());
        fields.put("vnp_Amount", toVnpAmount(order));
        fields.put("vnp_CurrCode", "VND");
        fields.put("vnp_TxnRef", order.getOrderCode());
        // VNPay requires ASCII without accents or special characters here.
        fields.put("vnp_OrderInfo", "Thanh toan don hang " + order.getOrderCode());
        fields.put("vnp_OrderType", "other");
        fields.put("vnp_Locale", "vn");
        fields.put("vnp_ReturnUrl", config.getReturnUrl());
        fields.put("vnp_IpAddr", order.getIpAddress());
        fields.put("vnp_CreateDate", VNP_DATE.format(createdAt));
        fields.put("vnp_ExpireDate", VNP_DATE.format(createdAt.plus(config.getExpireMinutes(), ChronoUnit.MINUTES)));

        String query = canonicalQuery(fields);
        return config.getPayUrl() + "?" + query + "&" + SECURE_HASH + "=" + hmacSha512(query);
    }

    /**
     * Verifies the checksum VNPay attaches to IPN and return-URL callbacks.
     */
    public boolean hasValidSignature(Map<String, String> callbackParams) {
        String received = callbackParams.get(SECURE_HASH);
        if (received == null || received.isBlank()) {
            return false;
        }
        SortedMap<String, String> fields = new TreeMap<>();
        callbackParams.forEach((key, value) -> {
            if (key.startsWith("vnp_") && !key.equals(SECURE_HASH) && !key.equals(SECURE_HASH_TYPE)) {
                fields.put(key, value);
            }
        });
        byte[] expected = hmacSha512(canonicalQuery(fields)).getBytes(StandardCharsets.US_ASCII);
        return MessageDigest.isEqual(expected, received.toLowerCase(Locale.ROOT).getBytes(StandardCharsets.US_ASCII));
    }

    /**
     * VNPay amounts are VND multiplied by 100, without separators.
     */
    public static String toVnpAmount(PaymentTransaction order) {
        return String.valueOf(order.getAmount().movePointRight(2).longValueExact());
    }

    // Field names are plain ASCII, so the same string is both the query and the checksum input.
    private static String canonicalQuery(SortedMap<String, String> fields) {
        return fields
            .entrySet()
            .stream()
            .filter(field -> field.getValue() != null && !field.getValue().isEmpty())
            .map(field -> field.getKey() + "=" + URLEncoder.encode(field.getValue(), StandardCharsets.US_ASCII))
            .collect(Collectors.joining("&"));
    }

    private String hmacSha512(String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(config.getHashSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("HmacSHA512 is unavailable", e);
        }
    }
}
