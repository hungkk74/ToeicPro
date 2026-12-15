package com.toeic.subscription.service.dto;

import java.io.Serializable;
import java.time.Instant;

/**
 * Published on subscription-expiring-topic. Consumers deduplicate by (subscriptionId, expiresAt), so the daily job may repeat it.
 */
public record SubscriptionExpiringEvent(Long subscriptionId, String userId, String email, String planName, Instant expiresAt)
    implements Serializable {}
