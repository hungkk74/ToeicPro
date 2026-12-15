package com.toeic.notification.service.dto;

import java.io.Serializable;
import java.time.Instant;

/**
 * Consumed from subscription-expiring-topic (published by subscriptionservice). {@code email} may be null.
 */
public record SubscriptionExpiringEvent(Long subscriptionId, String userId, String email, String planName, Instant expiresAt)
    implements Serializable {}
