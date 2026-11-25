package com.toeic.vocab.challenge;

import java.util.List;

/**
 * Daily challenge scoring. Pure: correct = 100 + speed bonus (50 at 0s, linearly 0 at 10s), times a combo
 * multiplier that grows 0.1 per consecutive correct answer (x1.0 .. x1.5). Wrong answers score 0 and break the combo.
 */
public final class ChallengeScorer {

    public static final long MAX_TIME_MS = 15_000;
    private static final long BONUS_WINDOW_MS = 10_000;
    private static final int BASE_POINTS = 100;
    private static final int MAX_BONUS = 50;
    private static final double COMBO_STEP = 0.1;
    private static final double MAX_COMBO = 1.5;

    public record AnswerTiming(boolean correct, long timeMs) {}

    public record Score(int total, int correctCount, long totalTimeMs) {}

    public Score score(List<AnswerTiming> answers) {
        int total = 0;
        int correctCount = 0;
        int streak = 0;
        long totalTime = 0;
        for (AnswerTiming answer : answers) {
            long time = clampTime(answer.timeMs());
            totalTime += time;
            if (!answer.correct()) {
                streak = 0;
                continue;
            }
            correctCount++;
            streak++;
            double multiplier = Math.min(1.0 + COMBO_STEP * (streak - 1), MAX_COMBO);
            total += (int) Math.round((BASE_POINTS + speedBonus(time)) * multiplier);
        }
        return new Score(total, correctCount, totalTime);
    }

    public static long clampTime(long timeMs) {
        return Math.clamp(timeMs, 0, MAX_TIME_MS);
    }

    static int speedBonus(long timeMs) {
        double remaining = 1.0 - Math.min(timeMs, BONUS_WINDOW_MS) / (double) BONUS_WINDOW_MS;
        return (int) Math.round(MAX_BONUS * remaining);
    }
}
