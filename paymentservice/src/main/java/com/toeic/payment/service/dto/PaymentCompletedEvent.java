package com.toeic.payment.service.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * {@code planId} is set for self-service VIP purchases and {@code courseId} for single-course purchases; {@code subscriptionId} is the legacy target of admin-created orders.
 * {@code email} (receipt recipient) may be null.
 */
public record PaymentCompletedEvent(
    String orderCode,
    String userId,
    Long subscriptionId,
    Long planId,
    Long courseId,
    BigDecimal amount,
    String gateway,
    Instant paidAt,
    String email
) implements Serializable {}
