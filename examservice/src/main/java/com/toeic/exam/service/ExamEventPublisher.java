package com.toeic.exam.service;

import com.toeic.exam.config.KafkaTopicConstants;
import com.toeic.exam.service.dto.ExamFinishedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
 * Publishes exam results for notificationservice. Sent only after commit so a rolled-back submit is never announced.
 */
@Service
public class ExamEventPublisher {

    private static final Logger LOG = LoggerFactory.getLogger(ExamEventPublisher.class);

    private final KafkaTemplate<String, Object> kafkaTemplate;

    public ExamEventPublisher(KafkaTemplate<String, Object> kafkaTemplate) {
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishExamFinished(ExamFinishedEvent event) {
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

    // ponytail: fire-and-forget after commit; a broker outage loses the notification. Add an outbox table if that matters.
    private void send(ExamFinishedEvent event) {
        try {
            kafkaTemplate
                .send(KafkaTopicConstants.EXAM_FINISHED_TOPIC, event.userId(), event)
                .whenComplete((result, ex) -> {
                    if (ex != null) {
                        LOG.error("Failed to publish ExamFinishedEvent for attempt {}", event.attemptId(), ex);
                    }
                });
        } catch (RuntimeException ex) {
            // send() throws synchronously when metadata is unavailable; the submit is already committed, so it must not fail the request.
            LOG.error("Failed to publish ExamFinishedEvent for attempt {}", event.attemptId(), ex);
        }
    }
}
