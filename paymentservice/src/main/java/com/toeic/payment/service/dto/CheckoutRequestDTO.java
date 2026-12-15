package com.toeic.payment.service.dto;

import com.toeic.payment.domain.enumeration.PaymentGateway;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * Checkout request for a VIP plan. The price is always looked up server-side; {@code couponCode} is optional and
 * {@code gateway} (VNPAY or MOMO) defaults to VNPAY.
 */
public record CheckoutRequestDTO(@NotNull Long planId, @Size(max = 50) String couponCode, PaymentGateway gateway) {}
