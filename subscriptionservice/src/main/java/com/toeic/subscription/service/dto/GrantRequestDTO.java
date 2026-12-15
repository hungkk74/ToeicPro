package com.toeic.subscription.service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record GrantRequestDTO(@NotBlank @Size(max = 36) String userId, @NotNull Long planId) {}
