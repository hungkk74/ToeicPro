package com.toeic.course.service.dto;

import jakarta.validation.constraints.PositiveOrZero;

/**
 * Progress reported by the player. {@code completed} is honoured only for DOCUMENT and QUIZ lessons;
 * VIDEO lessons complete from the watched position.
 */
public record LessonProgressUpdateDTO(@PositiveOrZero Integer lastWatchedSecond, Boolean completed) {}
