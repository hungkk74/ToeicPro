package com.toeic.payment.service;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.toeic.payment.config.ApplicationProperties;
import com.toeic.payment.domain.PaymentTransaction;
import com.toeic.payment.service.dto.MomoIpnRequest;
import java.net.http.HttpClient;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/**
 * MoMo one-time wallet payments (v2 gateway, requestType captureWallet).
 * Every signature is HMAC-SHA256 (hex) of "key=value" pairs joined by '&', keys in the fixed order MoMo's samples use.
 * MoMo calls back the IPN URL with a signed POST; the browser return carries no trusted data, so the order status
 * is always read from what the IPN recorded.
 */
@Component
public class MomoGateway {

    private static final Logger LOG = LoggerFactory.getLogger(MomoGateway.class);
    private static final String REQUEST_TYPE = "captureWallet";

    /** Only the fields we use; MoMo returns more. resultCode 0 means the payment link was created. */
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CreateResponse(String payUrl, Integer resultCode, String message) {}

    private final ApplicationProperties.Momo config;
    private final RestClient restClient;
    private final CircuitBreakerFactory<?, ?> circuitBreakerFactory;

    public MomoGateway(ApplicationProperties applicationProperties, CircuitBreakerFactory<?, ?> circuitBreakerFactory) {
        this.config = applicationProperties.getMomo();
        this.circuitBreakerFactory = circuitBreakerFactory;
        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(
            HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(1)).build()
        );
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder().requestFactory(requestFactory).build();
    }

    public boolean isConfigured() {
        return config.isConfigured();
    }

    /**
     * Asks MoMo for a payment link. Makes an HTTP call, so never call it inside a database transaction.
     *
     * @return the URL to send the browser to
     * @throws ResponseStatusException 503 when MoMo is unreachable, answers with an error or sends no link
     */
    public String createPaymentUrl(PaymentTransaction order) {
        String requestId = UUID.randomUUID().toString();
        String amount = order.getAmount().toBigInteger().toString();
        String orderInfo = "Thanh toan don hang " + order.getOrderCode();
        Map<String, String> body = new LinkedHashMap<>();
        body.put("partnerCode", config.getPartnerCode());
        body.put("accessKey", config.getAccessKey());
        body.put("requestId", requestId);
        body.put("amount", amount);
        body.put("orderId", order.getOrderCode());
        body.put("orderInfo", orderInfo);
        body.put("redirectUrl", config.getRedirectUrl());
        body.put("ipnUrl", config.getIpnUrl());
        body.put("extraData", "");
        body.put("requestType", REQUEST_TYPE);
        body.put("signature", sign(createRawSignature(amount, orderInfo, order.getOrderCode(), requestId)));
        body.put("lang", "vi");

        CreateResponse response = circuitBreakerFactory
            .create("momo")
            .run(
                () -> restClient.post().uri(config.getEndpoint()).contentType(MediaType.APPLICATION_JSON).body(body).retrieve().body(CreateResponse.class),
                error -> {
                    LOG.warn("MoMo create request for order {} failed: {}", order.getOrderCode(), error.toString());
                    throw unavailable();
                }
            );
        if (response == null || !Integer.valueOf(0).equals(response.resultCode()) || !StringUtils.hasText(response.payUrl())) {
            LOG.warn("MoMo refused order {}: resultCode={} message={}", order.getOrderCode(), response == null ? null : response.resultCode(), response == null ? null : response.message());
            throw unavailable();
        }
        return response.payUrl();
    }

    private static ResponseStatusException unavailable() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Không tạo được liên kết thanh toán MoMo, vui lòng thử lại sau");
    }

    /** Checks the signature and that the callback is for our merchant account. */
    public boolean isValidIpn(MomoIpnRequest ipn) {
        if (ipn.signature() == null || ipn.signature().isBlank() || !config.getPartnerCode().equals(ipn.partnerCode())) {
            return false;
        }
        byte[] expected = sign(ipnRawSignature(ipn)).getBytes(StandardCharsets.US_ASCII);
        return MessageDigest.isEqual(expected, ipn.signature().toLowerCase(Locale.ROOT).getBytes(StandardCharsets.US_ASCII));
    }

    String createRawSignature(String amount, String orderInfo, String orderId, String requestId) {
        return (
            "accessKey=" + config.getAccessKey() +
            "&amount=" + amount +
            "&extraData=" +
            "&ipnUrl=" + config.getIpnUrl() +
            "&orderId=" + orderId +
            "&orderInfo=" + orderInfo +
            "&partnerCode=" + config.getPartnerCode() +
            "&redirectUrl=" + config.getRedirectUrl() +
            "&requestId=" + requestId +
            "&requestType=" + REQUEST_TYPE
        );
    }

    String ipnRawSignature(MomoIpnRequest ipn) {
        return (
            "accessKey=" + config.getAccessKey() +
            "&amount=" + nullToEmpty(ipn.amount()) +
            "&extraData=" + nullToEmpty(ipn.extraData()) +
            "&message=" + nullToEmpty(ipn.message()) +
            "&orderId=" + nullToEmpty(ipn.orderId()) +
            "&orderInfo=" + nullToEmpty(ipn.orderInfo()) +
            "&orderType=" + nullToEmpty(ipn.orderType()) +
            "&partnerCode=" + nullToEmpty(ipn.partnerCode()) +
            "&payType=" + nullToEmpty(ipn.payType()) +
            "&requestId=" + nullToEmpty(ipn.requestId()) +
            "&responseTime=" + nullToEmpty(ipn.responseTime()) +
            "&resultCode=" + nullToEmpty(ipn.resultCode()) +
            "&transId=" + nullToEmpty(ipn.transId())
        );
    }

    String sign(String rawSignature) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(config.getSecretKey().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(rawSignature.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("HmacSHA256 is unavailable", e);
        }
    }

    private static String nullToEmpty(String value) {
        return value == null ? "" : value;
    }
}
