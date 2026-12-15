package com.toeic.subscription.service;

import com.toeic.subscription.domain.Subscription;
import com.toeic.subscription.repository.SubscriptionRepository;
import com.toeic.subscription.service.dto.SubscriptionExpiringEvent;
import java.time.Duration;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Daily housekeeping: flags lapsed subscriptions as EXPIRED and asks notificationservice to remind users whose VIP
 * ends within {@value #REMINDER_DAYS} days. Safe to run on several instances: the update is idempotent and the
 * notification side drops repeated events.
 */
@Service
public class SubscriptionExpiryJob {

    private static final Logger LOG = LoggerFactory.getLogger(SubscriptionExpiryJob.class);
    static final String TOPIC = "subscription-expiring-topic";
    static final int REMINDER_DAYS = 3;
    // shortcut: one batch of 500 reminders per run, upgrade to paging when more users expire within 3 days.
    private static final int BATCH = 500;

    private final SubscriptionRepository subscriptionRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public SubscriptionExpiryJob(SubscriptionRepository subscriptionRepository, KafkaTemplate<String, Object> kafkaTemplate) {
        this.subscriptionRepository = subscriptionRepository;
        this.kafkaTemplate = kafkaTemplate;
    }

    @Scheduled(cron = "${application.subscription.expiry-cron:0 0 2 * * *}", zone = "Asia/Ho_Chi_Minh")
    public void run() {
        Instant now = Instant.now();
        int expired = subscriptionRepository.markExpired(now);
        LOG.info("Marked {} subscription(s) as EXPIRED", expired);
        remindExpiring(now);
    }

    // No transaction needed: the query fetches the plan with an entity graph.
    private void remindExpiring(Instant now) {
        for (Subscription s : subscriptionRepository.findExpiringBetween(now, now.plus(Duration.ofDays(REMINDER_DAYS)), PageRequest.of(0, BATCH))) {
            SubscriptionExpiringEvent event = new SubscriptionExpiringEvent(
                s.getId(),
                s.getUserId(),
                s.getEmail(),
                s.getPlan() != null ? s.getPlan().getName() : null,
                s.getExpiresAt()
            );
            try {
                kafkaTemplate.send(TOPIC, s.getUserId(), event);
            } catch (RuntimeException e) {
                LOG.warn("Could not publish expiring reminder for subscription {}: {}", s.getId(), e.toString());
            }
        }
    }
}
