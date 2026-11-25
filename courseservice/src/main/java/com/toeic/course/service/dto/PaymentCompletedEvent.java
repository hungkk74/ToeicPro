package com.toeic.course.service.dto;

/**
 * Consumed from payment-completed-topic (published by paymentservice); only single-course purchases carry a courseId.
 */
public record PaymentCompletedEvent(String orderCode, String userId, Long courseId) {}
