package com.toeic.vocab.review;

import java.time.Duration;
import java.time.Instant;

/** Five-box Leitner schedule. Pure: no Spring, no clock; the caller passes "now". */
public final class LeitnerScheduler {

    public static final int MIN_BOX = 1;
    public static final int MAX_BOX = 5;
    private static final int[] INTERVAL_DAYS = { 0, 1, 2, 4, 7, 14 };
    private static final Duration RETRY = Duration.ofDays(1);

    public record Schedule(int box, Instant nextReviewAt) {}

    public Schedule firstLearn(Instant now) {
        return new Schedule(MIN_BOX, now.plus(interval(MIN_BOX)));
    }

    public Schedule review(int box, Rating rating, Instant now) {
        return switch (rating) {
            case GOOD -> {
                int next = Math.min(box + 1, MAX_BOX);
                yield new Schedule(next, now.plus(interval(next)));
            }
            case HARD -> new Schedule(box, now.plus(RETRY));
            case AGAIN -> new Schedule(MIN_BOX, now.plus(RETRY));
        };
    }

    static Duration interval(int box) {
        return Duration.ofDays(INTERVAL_DAYS[box]);
    }
}
