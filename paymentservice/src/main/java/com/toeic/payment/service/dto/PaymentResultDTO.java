package com.toeic.payment.service.dto;

import com.toeic.payment.domain.enumeration.PaymentStatus;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Order status as recorded from the gateway's IPN; PENDING means the IPN has not arrived yet.
 */
public record PaymentResultDTO(String orderCode, PaymentStatus status, BigDecimal amount, Long planId, Instant paymentTime) {}
