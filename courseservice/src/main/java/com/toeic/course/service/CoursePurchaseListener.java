package com.toeic.course.service;

import com.toeic.course.service.dto.PaymentCompletedEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class CoursePurchaseListener {

    private static final Logger LOG = LoggerFactory.getLogger(CoursePurchaseListener.class);

    private final CourseLearningService courseLearningService;

    public CoursePurchaseListener(CourseLearningService courseLearningService) {
        this.courseLearningService = courseLearningService;
    }

    @KafkaListener(topics = "payment-completed-topic", groupId = "course-service-group")
    public void onPaymentCompleted(PaymentCompletedEvent event) {
        if (event == null || event.courseId() == null) {
            return;
        }
        if (!StringUtils.hasText(event.userId())) {
            LOG.warn("Skipping course purchase without userId, order {}", event.orderCode());
            return;
        }
        courseLearningService.grantPurchase(event.userId(), event.courseId());
        LOG.info("Granted course {} to user {} for order {}", event.courseId(), event.userId(), event.orderCode());
    }
}
