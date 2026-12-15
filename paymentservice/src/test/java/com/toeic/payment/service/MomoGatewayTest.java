package com.toeic.payment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import com.toeic.payment.config.ApplicationProperties;
import com.toeic.payment.service.dto.MomoIpnRequest;
import org.junit.jupiter.api.Test;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;

/**
 * Expected signatures were computed outside the Java code (Python hmac) for the same input strings, so a wrong field
 * order or key shows up here. The keys are MoMo's public sandbox keys.
 */
class MomoGatewayTest {

    static final String CREATE_SIGNATURE = "f895ac3de9cfe702ce5c2899258a413c528ab97a909fc62da24e957eda0ec573";
    static final String IPN_SIGNATURE = "d70a92ab13056dccbc8ef47a74474428864520a105e3250208054f6bf681b2a8";

    private final MomoGateway gateway = momoGateway();

    static MomoGateway momoGateway() {
        ApplicationProperties properties = new ApplicationProperties();
        ApplicationProperties.Momo momo = properties.getMomo();
        momo.setPartnerCode("MOMO");
        momo.setAccessKey("F8BBA842ECF85");
        momo.setSecretKey("K951B6PE1waDMi640xX08PD3vg6EkVlz");
        momo.setEndpoint("https://test-payment.momo.vn/v2/gateway/api/create");
        momo.setRedirectUrl("https://example.com/return");
        momo.setIpnUrl("https://example.com/ipn");
        return new MomoGateway(properties, mock(CircuitBreakerFactory.class));
    }

    static MomoIpnRequest ipn(String amount, String resultCode, String signature) {
        return new MomoIpnRequest(
            "MOMO", "VIP123", "req-1", amount, "Thanh toan don hang VIP123", "momo_wallet", "4000000001",
            resultCode, "Successful.", "qr", "1700000000000", "", signature
        );
    }

    @Test
    void createSignatureUsesMomoFieldOrderAndHmacSha256() {
        String raw = gateway.createRawSignature("50000", "Thanh toan don hang VIP123", "VIP123", "req-1");

        assertThat(raw).startsWith("accessKey=F8BBA842ECF85&amount=50000&extraData=&ipnUrl=https://example.com/ipn&orderId=VIP123");
        assertThat(raw).endsWith("&requestId=req-1&requestType=captureWallet");
        assertThat(gateway.sign(raw)).isEqualTo(CREATE_SIGNATURE);
    }

    @Test
    void acceptsAnIpnSignedByMomo() {
        assertThat(gateway.isValidIpn(ipn("50000", "0", IPN_SIGNATURE))).isTrue();
        assertThat(gateway.isValidIpn(ipn("50000", "0", IPN_SIGNATURE.toUpperCase()))).isTrue();
    }

    @Test
    void rejectsATamperedOrMissingSignature() {
        assertThat(gateway.isValidIpn(ipn("1000", "0", IPN_SIGNATURE))).isFalse();
        assertThat(gateway.isValidIpn(ipn("50000", "1006", IPN_SIGNATURE))).isFalse();
        assertThat(gateway.isValidIpn(ipn("50000", "0", null))).isFalse();
        assertThat(gateway.isValidIpn(ipn("50000", "0", " "))).isFalse();
    }

    @Test
    void rejectsACallbackForAnotherMerchant() {
        MomoIpnRequest other = new MomoIpnRequest(
            "OTHER", "VIP123", "req-1", "50000", "Thanh toan don hang VIP123", "momo_wallet", "4000000001",
            "0", "Successful.", "qr", "1700000000000", "", IPN_SIGNATURE
        );

        assertThat(gateway.isValidIpn(other)).isFalse();
    }
}
