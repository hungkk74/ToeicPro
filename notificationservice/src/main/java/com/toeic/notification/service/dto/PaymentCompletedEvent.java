package com.toeic.notification.service.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Consumed from payment-completed-topic (published by paymentservice). {@code email} may be null.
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
