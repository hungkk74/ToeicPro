package com.toeic.payment.web.rest;

import com.toeic.payment.service.PaymentCheckoutService;
import com.toeic.payment.service.dto.CheckoutRequestDTO;
import com.toeic.payment.service.dto.CheckoutResponseDTO;
import com.toeic.payment.service.dto.MomoIpnRequest;
import com.toeic.payment.service.dto.OrderHistoryDTO;
import com.toeic.payment.service.dto.PaymentResultDTO;
import com.toeic.payment.service.dto.VnpayIpnResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * VIP checkout and VNPay callbacks. Shares the gateway route of {@link PaymentTransactionResource}.
 */
@RestController
@RequestMapping("/api/payment-transactions")
public class PaymentCheckoutResource {

    private static final Logger LOG = LoggerFactory.getLogger(PaymentCheckoutResource.class);

    private final PaymentCheckoutService paymentCheckoutService;

    public PaymentCheckoutResource(PaymentCheckoutService paymentCheckoutService) {
        this.paymentCheckoutService = paymentCheckoutService;
    }

    /**
     * {@code POST  /payment-transactions/checkout} : create a VNPay order for a VIP plan and return the payment URL.
     */
    @PostMapping("/checkout")
    public ResponseEntity<CheckoutResponseDTO> checkout(@Valid @RequestBody CheckoutRequestDTO request, HttpServletRequest httpRequest) {
        LOG.debug("REST request to checkout plan {}", request.planId());
        return ResponseEntity.ok(paymentCheckoutService.checkout(request.planId(), request.couponCode(), request.gateway(), clientIp(httpRequest)));
    }

    /**
     * {@code GET  /payment-transactions/vnpay-ipn} : server-to-server callback from VNPay (public, checksum-protected).
     * Always answers HTTP 200 with VNPay's RspCode so VNPay knows whether to retry.
     */
    @GetMapping("/vnpay-ipn")
    public ResponseEntity<VnpayIpnResponse> vnpayIpn(@RequestParam Map<String, String> params) {
        try {
            return ResponseEntity.ok(paymentCheckoutService.handleVnpayIpn(params));
        } catch (RuntimeException e) {
            LOG.error("VNPay IPN processing failed for order {}", params.get("vnp_TxnRef"), e);
            return ResponseEntity.ok(VnpayIpnResponse.UNKNOWN_ERROR);
        }
    }

    /**
     * {@code POST /payment-transactions/momo-ipn} : server-to-server callback from MoMo (public, signature-protected).
     * 204 tells MoMo to stop retrying; a rejected callback gets 400 and a server error gets 500 so MoMo retries.
     */
    @PostMapping("/momo-ipn")
    public ResponseEntity<Void> momoIpn(@RequestBody MomoIpnRequest ipn) {
        try {
            return paymentCheckoutService.handleMomoIpn(ipn) ? ResponseEntity.noContent().build() : ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            LOG.error("MoMo IPN processing failed for order {}", ipn.orderId(), e);
            return ResponseEntity.internalServerError().build();
        }
    }

    /**
     * {@code GET  /payment-transactions/vnpay-return} : the frontend forwards VNPay's return query string here to show the result.
     */
    @GetMapping("/vnpay-return")
    public ResponseEntity<PaymentResultDTO> vnpayReturn(@RequestParam Map<String, String> params) {
        return ResponseEntity.ok(paymentCheckoutService.verifyVnpayReturn(params));
    }

    /**
     * {@code GET  /payment-transactions/order/:orderCode} : status of one of the current user's orders.
     */
    @GetMapping("/order/{orderCode}")
    public ResponseEntity<PaymentResultDTO> getOrder(@PathVariable("orderCode") String orderCode) {
        return ResponseEntity.ok(paymentCheckoutService.getMyOrder(orderCode));
    }

    /**
     * {@code GET  /payment-transactions/my-orders} : the current user's VIP orders, newest first.
     */
    @GetMapping("/my-orders")
    public ResponseEntity<List<OrderHistoryDTO>> getMyOrders(Pageable pageable) {
        Page<OrderHistoryDTO> page = paymentCheckoutService.getMyOrders(pageable);
        return ResponseEntity.ok().header("X-Total-Count", String.valueOf(page.getTotalElements())).body(page.getContent());
    }

    // VNPay accepts 7-45 characters; behind the gateway the client address is the first X-Forwarded-For entry.
    private static String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        String ip = forwarded != null && !forwarded.isBlank() ? forwarded.split(",")[0].trim() : request.getRemoteAddr();
        return ip.length() > 45 ? ip.substring(0, 45) : ip;
    }
}
