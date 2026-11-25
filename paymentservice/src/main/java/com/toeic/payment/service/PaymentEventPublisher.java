package com.toeic.payment.service;

import com.toeic.payment.config.KafkaTopicConstants;
import com.toeic.payment.domain.PaymentTransaction;
import com.toeic.payment.domain.enumeration.PaymentStatus;
import com.toeic.payment.service.dto.PaymentCompletedEvent;
import java.time.Instant;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Service chịu trách nhiệm xuất bản (publish) các sự kiện thanh toán qua Kafka Broker.
 */
@Service
public class PaymentEventPublisher {

    private static final Logger LOG = LoggerFactory.getLogger(PaymentEventPublisher.class);

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public PaymentEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    /**
     * Xuất bản sự kiện thanh toán thành công tới Kafka topic.
     *
     * @param event payload sự kiện thanh toán thành công
     */
    public void publishPaymentCompleted(PaymentCompletedEvent event) {
        if (event == null) {
            LOG.warn("PaymentCompletedEvent is null, skip publishing");
            return;
        }

        LOG.info(
            "Publishing PaymentCompletedEvent to topic '{}' - orderCode: {}, userId: {}, subscriptionId: {}, planId: {}, amount: {}",
            KafkaTopicConstants.PAYMENT_COMPLETED_TOPIC,
            event.orderCode(),
            event.userId(),
            event.subscriptionId(),
            event.planId(),
            event.amount()
        );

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

    private void send(PaymentCompletedEvent event) {
        // Keyed by user so one user's orders land on one partition and extend their VIP sequentially.
        kafkaTemplate
            .send(KafkaTopicConstants.PAYMENT_COMPLETED_TOPIC, event.userId(), event)
            .whenComplete((result, ex) -> {
                if (ex == null) {
                    LOG.info(
                        "Successfully published PaymentCompletedEvent for order: {} to partition: {}, offset: {}",
                        event.orderCode(),
                        result.getRecordMetadata().partition(),
                        result.getRecordMetadata().offset()
                    );
                } else {
                    LOG.error("Failed to publish PaymentCompletedEvent for order: {}", event.orderCode(), ex);
                }
            });
    }

    /**
     * Tiện ích chuyển đổi và xuất bản từ Entity PaymentTransaction nếu trạng thái là SUCCESS.
     *
     * @param transaction đối tượng giao dịch thanh toán
     */
    public void publishIfSuccess(PaymentTransaction transaction) {
        if (transaction != null && transaction.getStatus() == PaymentStatus.SUCCESS) {
            PaymentCompletedEvent event = new PaymentCompletedEvent(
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
            publishPaymentCompleted(event);
        }
    }
}
