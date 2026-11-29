package com.toeic.payment.service;

import com.toeic.payment.config.KafkaTopicConstants;
import com.toeic.payment.domain.PaymentTransaction;
import com.toeic.payment.domain.enumeration.PaymentStatus;
import com.toeic.payment.repository.PaymentTransactionRepository;
import com.toeic.payment.service.dto.PaymentCompletedEvent;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Limit;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Publishes PaymentCompletedEvent once the payment has committed. A transaction stays unmarked until Kafka
 * acknowledges its event, and {@link #resendUnpublished()} re-sends unmarked ones (broker down, restart).
 * Every consumer deduplicates by orderCode, so a re-send never grants twice.
 */
@Service
public class PaymentEventPublisher {

    private static final Logger LOG = LoggerFactory.getLogger(PaymentEventPublisher.class);
    /** Gives the normal after-commit send time to be acknowledged before the re-send job picks the row up. */
    private static final Duration RESEND_AFTER = Duration.ofMinutes(2);

    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final PaymentTransactionRepository transactionRepository;

    public PaymentEventPublisher(KafkaTemplate<String, Object> kafkaTemplate, PaymentTransactionRepository transactionRepository) {
        this.kafkaTemplate = kafkaTemplate;
        this.transactionRepository = transactionRepository;
    }

    public void publishIfSuccess(PaymentTransaction transaction) {
        if (transaction == null || transaction.getStatus() != PaymentStatus.SUCCESS) {
            return;
        }
        PaymentCompletedEvent event = toEvent(transaction);
        // Publishing before commit would activate a subscription for a payment that may still roll back.
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        send(event);
                    }
                }
            );
        } else {
            send(event);
        }
    }

    @Scheduled(initialDelayString = "PT1M", fixedDelayString = "PT5M")
    void resendUnpublished() {
        List<PaymentTransaction> pending = transactionRepository.findUnpublishedSuccess(Instant.now().minus(RESEND_AFTER), Limit.of(50));
        if (!pending.isEmpty()) {
            LOG.warn("Re-sending {} PaymentCompletedEvent(s) that Kafka never acknowledged", pending.size());
            pending.forEach(transaction -> send(toEvent(transaction)));
        }
    }

    private void send(PaymentCompletedEvent event) {
        try {
            // Keyed by user so one user's orders land on one partition and extend their VIP sequentially.
            kafkaTemplate
                .send(KafkaTopicConstants.PAYMENT_COMPLETED_TOPIC, event.userId(), event)
                // Async: the plain callback runs on the producer I/O thread, which must not wait on the database.
                .whenCompleteAsync((result, ex) -> {
                    if (ex != null) {
                        LOG.error("Failed to publish PaymentCompletedEvent for order {}; it will be re-sent", event.orderCode(), ex);
                        return;
                    }
                    transactionRepository.markEventPublished(event.orderCode(), Instant.now());
                    LOG.info("Published PaymentCompletedEvent for order {} at offset {}", event.orderCode(), result.getRecordMetadata().offset());
                });
        } catch (RuntimeException ex) {
            // send() throws synchronously when broker metadata is unavailable; the payment itself is already committed.
            LOG.error("Failed to publish PaymentCompletedEvent for order {}; it will be re-sent", event.orderCode(), ex);
        }
    }

    private static PaymentCompletedEvent toEvent(PaymentTransaction transaction) {
        return new PaymentCompletedEvent(
            transaction.getOrderCode(),
            transaction.getUserId(),
            transaction.getSubscriptionId(),
            transaction.getPlanId(),
            transaction.getCourseId(),
            transaction.getAmount(),
            transaction.getGateway() != null ? transaction.getGateway().name() : null,
            transaction.getPaymentTime() != null ? transaction.getPaymentTime() : Instant.now(),
            transaction.getCustomerEmail()
        );
    }
}
