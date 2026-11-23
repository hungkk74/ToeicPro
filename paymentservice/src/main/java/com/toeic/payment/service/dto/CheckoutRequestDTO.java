package com.toeic.payment.service.dto;

import jakarta.validation.constraints.NotNull;

/**
 * VIP checkout request. Only the plan is chosen by the client; the price is looked up server-side.
 */
public record CheckoutRequestDTO(@NotNull Long planId) {}
