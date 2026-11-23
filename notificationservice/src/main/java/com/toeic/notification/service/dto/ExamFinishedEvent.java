package com.toeic.notification.service.dto;

import java.io.Serializable;
import java.time.Instant;

/**
 * Consumed from exam-finished-topic (published by examservice). {@code email} may be null.
 */
public record ExamFinishedEvent(
    Long attemptId,
    String userId,
    String email,
    Long examId,
    String examTitle,
    int listeningScore,
    int readingScore,
    int totalScore,
    int correctAnswers,
    int wrongAnswers,
    int skippedAnswers,
    Instant completedAt
) implements Serializable {}
