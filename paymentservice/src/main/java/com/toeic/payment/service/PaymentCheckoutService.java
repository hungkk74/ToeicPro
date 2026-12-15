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
    private final CouponService couponService;
    private final CouponRepository couponRepository;

    public PaymentCheckoutService(
        PaymentTransactionRepository paymentTransactionRepository,
        PaymentWebhookLogRepository paymentWebhookLogRepository,
        PaymentEventPublisher paymentEventPublisher,
        PlanClient planClient,
        VnpayGateway vnpayGateway,
        CouponService couponService,
        CouponRepository couponRepository
    ) {
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.paymentWebhookLogRepository = paymentWebhookLogRepository;
        this.paymentEventPublisher = paymentEventPublisher;
        this.planClient = planClient;
        this.vnpayGateway = vnpayGateway;
        this.couponService = couponService;
        this.couponRepository = couponRepository;
    }

    /**
     * Not transactional: the plan lookup is an HTTP call; the order insert is a single repository write.
     */
    public CheckoutResponseDTO checkout(Long planId, String couponCode, String clientIp) {
        String userId = currentUserId();
        if (!vnpayGateway.isConfigured()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Cổng thanh toán VNPay chưa được cấu hình");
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
            .gateway(PaymentGateway.VNPAY)
            .status(PaymentStatus.PENDING)
            .ipAddress(clientIp)
            .couponCode(coupon != null ? coupon.getCode() : null)
            .customerEmail(SecurityUtils.getCurrentUserEmail().filter(email -> email.length() <= 254).orElse(null))
            .createdAt(now);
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
        logCallback(orderCode, params, response, order);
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
            .map(o -> new OrderHistoryDTO(o.getOrderCode(), o.getStatus(), o.getAmount(), o.getPlanId(), o.getCouponCode(), o.getCreatedAt(), o.getPaymentTime()));
    }

    private void confirm(PaymentTransaction order, Map<String, String> params) {
        boolean paid = "00".equals(params.get("vnp_ResponseCode")) && "00".equals(params.get("vnp_TransactionStatus"));
        order.setStatus(paid ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);
        order.setGatewayTransId(params.get("vnp_TransactionNo"));
        order.setPaymentTime(Instant.now());
        if (paid) {
            if (order.getCouponCode() != null) {
                couponRepository.incrementUsed(order.getCouponCode());
            }
            paymentEventPublisher.publishIfSuccess(order);
        }
        LOG.info("VNPay order {} -> {} (responseCode {})", order.getOrderCode(), order.getStatus(), params.get("vnp_ResponseCode"));
    }

    private void logCallback(String orderCode, Map<String, String> params, VnpayIpnResponse response, PaymentTransaction order) {
        paymentWebhookLogRepository.save(
            new PaymentWebhookLog()
                .orderCode(truncate(orderCode != null ? orderCode : "UNKNOWN", 50))
                .gateway(PaymentGateway.VNPAY)
                .rawPayload(
                    new TreeMap<>(params).entrySet().stream().map(e -> e.getKey() + "=" + e.getValue()).collect(Collectors.joining("&"))
                )
                .signature(truncate(params.get("vnp_SecureHash"), 255))
                .isVerified(true)
                .responseCode(response.rspCode())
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
