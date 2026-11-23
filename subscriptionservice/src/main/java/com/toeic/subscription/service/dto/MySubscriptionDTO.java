package com.toeic.subscription.service.dto;

import com.toeic.subscription.domain.enumeration.SubscriptionStatus;
import java.time.Instant;

/**
 * VIP status of the current user. {@code status} reports EXPIRED once an ACTIVE subscription passes its expiry.
 */
public record MySubscriptionDTO(
    boolean active,
    SubscriptionStatus status,
    String planCode,
    String planName,
    Instant startsAt,
    Instant expiresAt
) {}
