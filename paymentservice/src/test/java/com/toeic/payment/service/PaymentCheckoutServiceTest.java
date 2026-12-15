package com.toeic.payment.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.toeic.payment.config.ApplicationProperties;
import com.toeic.payment.domain.PaymentTransaction;
import com.toeic.payment.domain.enumeration.PaymentGateway;
import com.toeic.payment.domain.enumeration.PaymentStatus;
import com.toeic.payment.repository.CouponRepository;
import com.toeic.payment.repository.PaymentTransactionRepository;
import com.toeic.payment.repository.PaymentWebhookLogRepository;
import com.toeic.payment.service.dto.CheckoutResponseDTO;
import com.toeic.payment.service.dto.MomoIpnRequest;
import com.toeic.payment.service.dto.VnpayIpnResponse;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.server.ResponseStatusException;

class PaymentCheckoutServiceTest {

    private final PaymentTransactionRepository orders = mock(PaymentTransactionRepository.class);
    private final PaymentWebhookLogRepository webhookLogs = mock(PaymentWebhookLogRepository.class);
    private final PaymentEventPublisher publisher = mock(PaymentEventPublisher.class);
    private final PlanClient planClient = mock(PlanClient.class);
    private final CouponService couponService = mock(CouponService.class);
    private final CouponRepository couponRepository = mock(CouponRepository.class);
    private final MomoGateway momoGateway = spy(MomoGatewayTest.momoGateway());
    private VnpayGateway vnpayGateway;
    private PaymentCheckoutService service;

    @BeforeEach
    void setUp() {
        ApplicationProperties properties = new ApplicationProperties();
        ApplicationProperties.Vnpay vnpay = properties.getVnpay();
        vnpay.setTmnCode("TMN");
        vnpay.setHashSecret("secret");
        vnpay.setPayUrl("https://sandbox.vnpayment.vn/paymentv2/vpcpay.html");
        vnpay.setReturnUrl("https://example.com/return");
        vnpayGateway = spy(new VnpayGateway(properties));
        service = new PaymentCheckoutService(orders, webhookLogs, publisher, planClient, vnpayGateway, momoGateway, couponService, couponRepository);
        Jwt jwt = Jwt.withTokenValue("t").header("alg", "none").claim("preferred_username", "user1").claim("email", "u@example.com").build();
        SecurityContextHolder.getContext().setAuthentication(new JwtAuthenticationToken(jwt));
    }

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    private PaymentTransaction pendingOrder(PaymentGateway gateway) {
        return new PaymentTransaction()
            .orderCode("VIP123")
            .userId("user1")
            .planId(1L)
            .amount(new BigDecimal("50000"))
            .currency("VND")
            .gateway(gateway)
            .status(PaymentStatus.PENDING)
            .createdAt(Instant.now());
    }

    private static MomoIpnRequest signedIpn(MomoGateway gateway, String amount, String resultCode) {
        MomoIpnRequest unsigned = MomoGatewayTest.ipn(amount, resultCode, null);
        return MomoGatewayTest.ipn(amount, resultCode, gateway.sign(gateway.ipnRawSignature(unsigned)));
    }

    // ---- MoMo IPN ----

    @Test
    void momoIpnWithResultCodeZeroSettlesTheOrderOnce() {
        PaymentTransaction order = pendingOrder(PaymentGateway.MOMO).couponCode("TET");
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.of(order));
        when(couponRepository.incrementUsed("TET")).thenReturn(1);

        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "50000", "0"))).isTrue();
        // MoMo retries: the order is no longer pending, so the repeat is acknowledged but changes nothing.
        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "50000", "0"))).isTrue();

        assertThat(order.getStatus()).isEqualTo(PaymentStatus.SUCCESS);
        assertThat(order.getGatewayTransId()).isEqualTo("4000000001");
        verify(publisher, times(1)).publishIfSuccess(order);
        verify(couponRepository, times(1)).incrementUsed("TET");
        verify(webhookLogs, times(2)).save(any());
    }

    @Test
    void momoIpnWithABadSignatureTouchesNothing() {
        assertThat(service.handleMomoIpn(MomoGatewayTest.ipn("50000", "0", "deadbeef"))).isFalse();

        verify(orders, never()).findByOrderCodeForUpdate(anyString());
        verify(publisher, never()).publishIfSuccess(any());
        verify(webhookLogs, never()).save(any());
    }

    @Test
    void momoIpnWithAnotherAmountIsRejectedAndTheOrderStaysPending() {
        PaymentTransaction order = pendingOrder(PaymentGateway.MOMO);
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.of(order));

        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "1000", "0"))).isFalse();

        assertThat(order.getStatus()).isEqualTo(PaymentStatus.PENDING);
        verify(publisher, never()).publishIfSuccess(any());
    }

    @Test
    void momoIpnForAnUnknownOrderOrAnotherGatewayIsRejected() {
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.empty());
        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "50000", "0"))).isFalse();

        PaymentTransaction vnpayOrder = pendingOrder(PaymentGateway.VNPAY);
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.of(vnpayOrder));
        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "50000", "0"))).isFalse();

        assertThat(vnpayOrder.getStatus()).isEqualTo(PaymentStatus.PENDING);
        verify(publisher, never()).publishIfSuccess(any());
    }

    @Test
    void momoIpnWithANonZeroResultCodeIsAcknowledgedButLeavesTheOrderPending() {
        PaymentTransaction order = pendingOrder(PaymentGateway.MOMO);
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.of(order));

        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "50000", "1006"))).isTrue();

        assertThat(order.getStatus()).isEqualTo(PaymentStatus.PENDING);
        verify(publisher, never()).publishIfSuccess(any());
        // a later success callback can still settle it
        assertThat(service.handleMomoIpn(signedIpn(momoGateway, "50000", "0"))).isTrue();
        assertThat(order.getStatus()).isEqualTo(PaymentStatus.SUCCESS);
    }

    // ---- MoMo checkout ----

    private void planCosts(String price) {
        when(planClient.findActivePlan(1L)).thenReturn(new PlanClient.Plan(1L, "VIP_30", "VIP 30", new BigDecimal(price), 30, true));
    }

    @Test
    void momoCheckoutSavesTheOrderBeforeAskingMomoAndReturnsTheLink() {
        planCosts("50000");
        doReturn("https://test-payment.momo.vn/pay/abc").when(momoGateway).createPaymentUrl(any());

        CheckoutResponseDTO response = service.checkout(1L, null, PaymentGateway.MOMO, "1.2.3.4");

        assertThat(response.paymentUrl()).isEqualTo("https://test-payment.momo.vn/pay/abc");
        assertThat(response.expiresAt()).isNull();
        assertThat(response.amount()).isEqualByComparingTo("50000");
        verify(orders, times(2)).save(any());
    }

    @Test
    void momoCheckoutMarksTheOrderFailedWhenMomoGivesNoLink() {
        planCosts("50000");
        org.mockito.Mockito.doThrow(new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "down")).when(momoGateway).createPaymentUrl(any());
        org.mockito.ArgumentCaptor<PaymentTransaction> saved = org.mockito.ArgumentCaptor.forClass(PaymentTransaction.class);

        assertThatThrownBy(() -> service.checkout(1L, null, PaymentGateway.MOMO, "1.2.3.4")).isInstanceOf(ResponseStatusException.class);

        verify(orders, times(2)).save(saved.capture());
        assertThat(saved.getValue().getStatus()).isEqualTo(PaymentStatus.FAILED);
    }

    @Test
    void checkoutRejectsAnUnsupportedGatewayAndDefaultsToVnpay() {
        planCosts("50000");

        assertThatThrownBy(() -> service.checkout(1L, null, PaymentGateway.STRIPE, "1.2.3.4")).isInstanceOf(IllegalArgumentException.class);

        CheckoutResponseDTO response = service.checkout(1L, null, null, "1.2.3.4");
        assertThat(response.paymentUrl()).contains("vnp_SecureHash=").startsWith("https://sandbox.vnpayment.vn");
        assertThat(response.expiresAt()).isNotNull();
    }

    @Test
    void checkoutFailsClearlyWhenTheChosenGatewayIsNotConfigured() {
        doReturn(false).when(momoGateway).isConfigured();

        assertThatThrownBy(() -> service.checkout(1L, null, PaymentGateway.MOMO, "1.2.3.4"))
            .isInstanceOfSatisfying(ResponseStatusException.class, e -> assertThat(e.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE));
        verify(orders, never()).save(any());
    }

    // ---- VNPay IPN (the shared settle step) ----

    @Test
    void vnpayIpnSettlesOnceAndRejectsAWrongAmount() {
        PaymentTransaction order = pendingOrder(PaymentGateway.VNPAY);
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.of(order));
        doReturn(true).when(vnpayGateway).hasValidSignature(any());
        Map<String, String> paid = Map.of(
            "vnp_TxnRef", "VIP123", "vnp_Amount", "5000000", "vnp_ResponseCode", "00", "vnp_TransactionStatus", "00", "vnp_TransactionNo", "99"
        );

        assertThat(service.handleVnpayIpn(Map.of("vnp_TxnRef", "VIP123", "vnp_Amount", "100", "vnp_ResponseCode", "00"))).isEqualTo(VnpayIpnResponse.INVALID_AMOUNT);
        assertThat(order.getStatus()).isEqualTo(PaymentStatus.PENDING);

        assertThat(service.handleVnpayIpn(paid)).isEqualTo(VnpayIpnResponse.CONFIRMED);
        assertThat(service.handleVnpayIpn(paid)).isEqualTo(VnpayIpnResponse.ALREADY_CONFIRMED);

        assertThat(order.getStatus()).isEqualTo(PaymentStatus.SUCCESS);
        assertThat(order.getGatewayTransId()).isEqualTo("99");
        verify(publisher, times(1)).publishIfSuccess(order);
    }

    @Test
    void vnpayIpnWithAFailedPaymentMarksTheOrderFailed() {
        PaymentTransaction order = pendingOrder(PaymentGateway.VNPAY);
        when(orders.findByOrderCodeForUpdate("VIP123")).thenReturn(Optional.of(order));
        doReturn(true).when(vnpayGateway).hasValidSignature(any());

        service.handleVnpayIpn(Map.of("vnp_TxnRef", "VIP123", "vnp_Amount", "5000000", "vnp_ResponseCode", "24", "vnp_TransactionStatus", "02"));

        assertThat(order.getStatus()).isEqualTo(PaymentStatus.FAILED);
        verify(publisher, never()).publishIfSuccess(any());
    }
}
