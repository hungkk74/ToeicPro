package com.toeic.payment.service;

import com.toeic.payment.domain.PaymentTransaction;
import com.toeic.payment.domain.PaymentWebhookLog;
import com.toeic.payment.domain.enumeration.PaymentGateway;
import com.toeic.payment.domain.enumeration.PaymentStatus;
import com.toeic.payment.domain.Coupon;
import com.toeic.payment.repository.CouponRepository;
import com.toeic.payment.repository.PaymentTransactionRepository;
import com.toeic.payment.repository.PaymentWebhookLogRepository;
import com.toeic.payment.security.AuthoritiesConstants;
import com.toeic.payment.security.SecurityUtils;
import com.toeic.payment.service.dto.CheckoutResponseDTO;
import com.toeic.payment.service.dto.MomoIpnRequest;
import com.toeic.payment.service.dto.OrderHistoryDTO;
import com.toeic.payment.service.dto.PaymentResultDTO;
import com.toeic.payment.service.dto.VnpayIpnResponse;
import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * VIP checkout through VNPay. Only the IPN changes an order's status (VNPay forbids updating from the return URL);
 * a confirmed payment publishes PaymentCompletedEvent after commit so subscriptionservice activates the VIP.
 */
@Service
public class PaymentCheckoutService {

    private static final Logger LOG = LoggerFactory.getLogger(PaymentCheckoutService.class);

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final PaymentWebhookLogRepository paymentWebhookLogRepository;
    private final PaymentEventPublisher paymentEventPublisher;
    private final PlanClient planClient;
    private final VnpayGateway vnpayGateway;
    private final MomoGateway momoGateway;
    private final CouponService couponService;
    private final CouponRepository couponRepository;

    public PaymentCheckoutService(
        PaymentTransactionRepository paymentTransactionRepository,
        PaymentWebhookLogRepository paymentWebhookLogRepository,
        PaymentEventPublisher paymentEventPublisher,
        PlanClient planClient,
        VnpayGateway vnpayGateway,
        MomoGateway momoGateway,
        CouponService couponService,
        CouponRepository couponRepository
    ) {
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.paymentWebhookLogRepository = paymentWebhookLogRepository;
        this.paymentEventPublisher = paymentEventPublisher;
        this.planClient = planClient;
        this.vnpayGateway = vnpayGateway;
        this.momoGateway = momoGateway;
        this.couponService = couponService;
        this.couponRepository = couponRepository;
    }

    /**
     * Not transactional: the plan lookup and the MoMo link request are HTTP calls; each order write is a single repository call.
     *
     * @param gateway VNPAY or MOMO; null means VNPAY
     */
    public CheckoutResponseDTO checkout(Long planId, String couponCode, PaymentGateway gateway, String clientIp) {
        String userId = currentUserId();
        PaymentGateway method = gateway == null ? PaymentGateway.VNPAY : gateway;
        if (method != PaymentGateway.VNPAY && method != PaymentGateway.MOMO) {
            throw new IllegalArgumentException("Phương thức thanh toán không được hỗ trợ: " + method);
        }
        if (!(method == PaymentGateway.VNPAY ? vnpayGateway.isConfigured() : momoGateway.isConfigured())) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Cổng thanh toán " + method + " chưa được cấu hình");
        }
        PlanClient.Plan plan = planClient.findActivePlan(planId);
        if (plan == null) {
            throw new EntityNotFoundException("Gói VIP không tồn tại hoặc đã ngừng bán: " + planId);
        }
        BigDecimal price = plan.price();
        if (price == null || price.signum() <= 0) {
            throw new IllegalArgumentException("Mục này không cần thanh toán");
        }

        Coupon coupon = couponCode == null || couponCode.isBlank() ? null : couponService.requireUsable(couponCode);
        if (coupon != null) {
            price = price.multiply(BigDecimal.valueOf(100 - coupon.getPercentOff())).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            if (price.signum() <= 0) {
                throw new IllegalArgumentException("Mục này không cần thanh toán");
            }
        }

        Instant now = Instant.now();
        PaymentTransaction order = new PaymentTransaction()
            .orderCode("VIP" + UUID.randomUUID().toString().replace("-", ""))
            .userId(userId)
            .planId(planId)
            .amount(price)
            .currency("VND")
            .gateway(method)
            .status(PaymentStatus.PENDING)
            .ipAddress(clientIp)
            .couponCode(coupon != null ? coupon.getCode() : null)
            .customerEmail(SecurityUtils.getCurrentUserEmail().filter(email -> email.length() <= 254).orElse(null))
            .createdAt(now);
        if (method == PaymentGateway.MOMO) {
            return checkoutWithMomo(order);
        }
        order.setPaymentUrl(vnpayGateway.buildPaymentUrl(order, now));
        paymentTransactionRepository.save(order);

        return new CheckoutResponseDTO(
            order.getOrderCode(),
            order.getPaymentUrl(),
            order.getAmount(),
            now.plus(vnpayGateway.expireMinutes(), ChronoUnit.MINUTES)
        );
    }

    /**
     * The order is saved before MoMo is called, so a payment MoMo accepts always has an order its IPN can find.
     * If MoMo does not give a link the order is marked FAILED and the error is passed on.
     */
    private CheckoutResponseDTO checkoutWithMomo(PaymentTransaction order) {
        paymentTransactionRepository.save(order);
        try {
            String url = momoGateway.createPaymentUrl(order);
            // payment_url holds 1000 characters; the browser is redirected with the full URL either way.
            order.setPaymentUrl(url.length() <= 1000 ? url : null);
            paymentTransactionRepository.save(order);
            // MoMo does not tell us when the link expires, so the response carries no expiry.
            return new CheckoutResponseDTO(order.getOrderCode(), url, order.getAmount(), null);
        } catch (RuntimeException e) {
            order.setStatus(PaymentStatus.FAILED);
            paymentTransactionRepository.save(order);
            throw e;
        }
    }

    /**
     * Follows VNPay's IPN checklist: checksum, order exists, amount matches, still pending, then update.
     */
    @Transactional
    public VnpayIpnResponse handleVnpayIpn(Map<String, String> params) {
        String orderCode = params.get("vnp_TxnRef");
        if (!vnpayGateway.isConfigured() || !vnpayGateway.hasValidSignature(params)) {
            LOG.warn("Rejected VNPay IPN with invalid checksum for order {}", orderCode);
            return VnpayIpnResponse.INVALID_SIGNATURE;
        }

        PaymentTransaction order = orderCode == null ? null : paymentTransactionRepository.findByOrderCodeForUpdate(orderCode).orElse(null);
        VnpayIpnResponse response;
        if (order == null) {
            response = VnpayIpnResponse.ORDER_NOT_FOUND;
        } else if (!VnpayGateway.toVnpAmount(order).equals(params.get("vnp_Amount"))) {
            response = VnpayIpnResponse.INVALID_AMOUNT;
        } else if (order.getStatus() != PaymentStatus.PENDING) {
            response = VnpayIpnResponse.ALREADY_CONFIRMED;
        } else {
            confirm(order, params);
            response = VnpayIpnResponse.CONFIRMED;
        }
        logCallback(
            orderCode,
            PaymentGateway.VNPAY,
            new TreeMap<>(params).entrySet().stream().map(e -> e.getKey() + "=" + e.getValue()).collect(Collectors.joining("&")),
            params.get("vnp_SecureHash"),
            response.rspCode(),
            order
        );
        return response;
    }

    /**
     * Return-URL landing: checks the checksum and reports the status recorded by the IPN, without changing it.
     */
    @Transactional(readOnly = true)
    public PaymentResultDTO verifyVnpayReturn(Map<String, String> params) {
        if (!vnpayGateway.isConfigured() || !vnpayGateway.hasValidSignature(params)) {
            throw new IllegalArgumentException("Dữ liệu trả về từ VNPay không hợp lệ");
        }
        return paymentTransactionRepository
            .findByOrderCode(params.get("vnp_TxnRef"))
            .map(PaymentCheckoutService::toResult)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy đơn hàng"));
    }

    @Transactional(readOnly = true)
    public PaymentResultDTO getMyOrder(String orderCode) {
        String userId = currentUserId();
        return paymentTransactionRepository
            .findByOrderCode(orderCode)
            .filter(order -> isAdmin() || userId.equals(order.getUserId()))
            .map(PaymentCheckoutService::toResult)
            .orElseThrow(() -> new EntityNotFoundException("Không tìm thấy đơn hàng: " + orderCode));
    }

    @Transactional(readOnly = true)
    public Page<OrderHistoryDTO> getMyOrders(Pageable pageable) {
        return paymentTransactionRepository
            .findByUserIdAndPlanIdIsNotNullOrderByCreatedAtDesc(currentUserId(), pageable)
            .map(o -> new OrderHistoryDTO(o.getOrderCode(), o.getStatus(), o.getAmount(), o.getPlanId(), o.getCouponCode(), o.getGateway(), o.getCreatedAt(), o.getPaymentTime()));
    }

    /**
     * MoMo IPN: signature, order of ours, amount, still pending, then update. Only resultCode 0 settles an order.
     * Any other code leaves it PENDING, because MoMo also sends non-final codes (still processing) and a later
     * callback may carry success; an abandoned order simply stays PENDING.
     *
     * @return true when MoMo should stop retrying (processed, duplicate, or a non-final result); false for a rejected
     *     callback (bad signature, unknown order, wrong amount)
     */
    @Transactional
    public boolean handleMomoIpn(MomoIpnRequest ipn) {
        if (!momoGateway.isConfigured() || !momoGateway.isValidIpn(ipn)) {
            LOG.warn("Rejected MoMo IPN with invalid signature for order {}", ipn.orderId());
            return false;
        }
        PaymentTransaction order = ipn.orderId() == null
            ? null
            : paymentTransactionRepository.findByOrderCodeForUpdate(ipn.orderId()).filter(o -> o.getGateway() == PaymentGateway.MOMO).orElse(null);
        String outcome;
        boolean acknowledged = true;
        if (order == null) {
            outcome = "ORDER_NOT_FOUND";
            acknowledged = false;
        } else if (!amountMatches(order, ipn.amount())) {
            outcome = "INVALID_AMOUNT";
            acknowledged = false;
        } else if (order.getStatus() != PaymentStatus.PENDING) {
            outcome = "ALREADY_CONFIRMED";
        } else if ("0".equals(ipn.resultCode())) {
            settle(order, true, ipn.transId());
            LOG.info("MoMo order {} -> {}", order.getOrderCode(), order.getStatus());
            outcome = "CONFIRMED";
        } else {
            outcome = "NOT_PAID";
        }
        logCallback(
            ipn.orderId() != null ? ipn.orderId() : "UNKNOWN",
            PaymentGateway.MOMO,
            "orderId=" + ipn.orderId() + "&amount=" + ipn.amount() + "&resultCode=" + ipn.resultCode() + "&transId=" + ipn.transId() + "&message=" + ipn.message(),
            ipn.signature(),
            truncate(outcome + ":" + ipn.resultCode(), 20),
            order
        );
        return acknowledged;
    }

    private static boolean amountMatches(PaymentTransaction order, String amount) {
        try {
            return amount != null && order.getAmount().compareTo(new BigDecimal(amount)) == 0;
        } catch (NumberFormatException e) {
            return false;
        }
    }

    private void confirm(PaymentTransaction order, Map<String, String> params) {
        boolean paid = "00".equals(params.get("vnp_ResponseCode")) && "00".equals(params.get("vnp_TransactionStatus"));
        settle(order, paid, params.get("vnp_TransactionNo"));
        LOG.info("VNPay order {} -> {} (responseCode {})", order.getOrderCode(), order.getStatus(), params.get("vnp_ResponseCode"));
    }

    private void settle(PaymentTransaction order, boolean paid, String gatewayTransId) {
        order.setStatus(paid ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);
        order.setGatewayTransId(gatewayTransId);
        order.setPaymentTime(Instant.now());
        if (paid) {
            // shortcut: the limit is checked when the order is created, so orders opened together can pass it; the
            // payment is already made and is honored, only the counter stays capped. Reserve at checkout if that matters.
            if (order.getCouponCode() != null && couponRepository.incrementUsed(order.getCouponCode()) == 0) {
                LOG.warn("Coupon {} was already used up when order {} was paid", order.getCouponCode(), order.getOrderCode());
            }
            paymentEventPublisher.publishIfSuccess(order);
        }
    }

    private void logCallback(
        String orderCode,
        PaymentGateway gateway,
        String rawPayload,
        String signature,
        String responseCode,
        PaymentTransaction order
    ) {
        paymentWebhookLogRepository.save(
            new PaymentWebhookLog()
                .orderCode(truncate(orderCode != null ? orderCode : "UNKNOWN", 50))
                .gateway(gateway)
                .rawPayload(rawPayload)
                .signature(truncate(signature, 255))
                .isVerified(true)
                .responseCode(responseCode)
                .createdAt(Instant.now())
                .paymentTransaction(order)
        );
    }

    private static PaymentResultDTO toResult(PaymentTransaction order) {
        return new PaymentResultDTO(order.getOrderCode(), order.getStatus(), order.getAmount(), order.getPlanId(), order.getPaymentTime());
    }

    private static String truncate(String value, int maxLength) {
        return value == null || value.length() <= maxLength ? value : value.substring(0, maxLength);
    }

    private static String currentUserId() {
        return SecurityUtils.getCurrentUserLogin().orElseThrow(() -> new AccessDeniedException("Yêu cầu đăng nhập"));
    }

    private static boolean isAdmin() {
        return SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN);
    }
}
