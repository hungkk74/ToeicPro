package com.toeic.payment.service.dto;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * A created order: redirect the browser to {@code paymentUrl} before {@code expiresAt}.
 */
public record CheckoutResponseDTO(String orderCode, String paymentUrl, BigDecimal amount, Instant expiresAt) {}
