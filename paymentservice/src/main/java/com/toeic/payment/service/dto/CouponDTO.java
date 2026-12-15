package com.toeic.payment.service.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.time.Instant;

/**
 * {@code usedCount} and {@code id} are ignored on create; the server owns them.
 */
public record CouponDTO(
    Long id,
    @NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{3,50}") String code,
    @Min(1) @Max(99) int percentOff,
    @Positive Integer maxUses,
    int usedCount,
    Instant expiresAt,
    boolean active
) {}
