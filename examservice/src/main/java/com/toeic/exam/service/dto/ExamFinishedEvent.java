package com.toeic.exam.service.dto;

import java.io.Serializable;
import java.time.Instant;

/**
 * Published on exam-finished-topic after a submitted attempt is committed. {@code email} may be null.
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
