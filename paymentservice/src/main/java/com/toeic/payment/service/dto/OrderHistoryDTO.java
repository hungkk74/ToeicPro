package com.toeic.payment.service.dto;

import com.toeic.payment.domain.enumeration.PaymentGateway;
import com.toeic.payment.domain.enumeration.PaymentStatus;
import java.math.BigDecimal;
import java.time.Instant;

public record OrderHistoryDTO(String orderCode, PaymentStatus status, BigDecimal amount, Long planId, String couponCode, PaymentGateway gateway, Instant createdAt, Instant paymentTime) {}
