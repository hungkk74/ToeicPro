package com.toeic.subscription.service.dto;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * {@code courseId} is set for single-course purchases, which are not this service's concern.
 * {@code planId} is set for self-service VIP purchases; {@code subscriptionId} is the legacy target of admin-created orders.
 */
public record PaymentCompletedEvent(
    String orderCode,
    String userId,
    Long subscriptionId,
    Long planId,
    Long courseId,
    BigDecimal amount,
    String gateway,
    Instant paidAt
) implements Serializable {}
