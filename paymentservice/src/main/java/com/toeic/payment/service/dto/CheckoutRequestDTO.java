package com.toeic.payment.service.dto;

import jakarta.validation.constraints.AssertTrue;

/**
 * Checkout request for exactly one of a VIP plan or a single course. The price is always looked up server-side.
 */
public record CheckoutRequestDTO(Long planId, Long courseId) {
    @AssertTrue(message = "Chỉ chọn một trong planId hoặc courseId")
    public boolean isExactlyOneTarget() {
        return (planId == null) != (courseId == null);
    }
}
