package com.toeic.payment.service.dto;

import jakarta.validation.constraints.NotNull;

/**
 * Checkout request for a VIP plan. The price is always looked up server-side.
 */
public record CheckoutRequestDTO(@NotNull Long planId) {}
