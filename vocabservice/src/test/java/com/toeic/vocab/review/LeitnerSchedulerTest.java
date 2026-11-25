package com.toeic.vocab.review;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;

class LeitnerSchedulerTest {

    private static final Instant NOW = Instant.parse("2026-01-01T00:00:00Z");
    private final LeitnerScheduler scheduler = new LeitnerScheduler();

    @Test
    void firstLearnGoesToBoxOneForOneDay() {
        assertThat(scheduler.firstLearn(NOW)).isEqualTo(new LeitnerScheduler.Schedule(1, NOW.plus(Duration.ofDays(1))));
    }

    @ParameterizedTest
    @CsvSource({ "1,2,2", "2,3,4", "3,4,7", "4,5,14", "5,5,14" })
    void goodMovesUpOneBoxCappedAtFive(int box, int expectedBox, int expectedDays) {
        LeitnerScheduler.Schedule s = scheduler.review(box, Rating.GOOD, NOW);
        assertThat(s.box()).isEqualTo(expectedBox);
        assertThat(s.nextReviewAt()).isEqualTo(NOW.plus(Duration.ofDays(expectedDays)));
    }

    @Test
    void hardKeepsBoxAndRetriesTomorrow() {
        assertThat(scheduler.review(4, Rating.HARD, NOW)).isEqualTo(new LeitnerScheduler.Schedule(4, NOW.plus(Duration.ofDays(1))));
    }

    @Test
    void againResetsToBoxOne() {
        assertThat(scheduler.review(5, Rating.AGAIN, NOW)).isEqualTo(new LeitnerScheduler.Schedule(1, NOW.plus(Duration.ofDays(1))));
    }
}
