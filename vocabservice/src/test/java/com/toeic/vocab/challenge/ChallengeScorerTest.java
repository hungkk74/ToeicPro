package com.toeic.vocab.challenge;

import static org.assertj.core.api.Assertions.assertThat;

import com.toeic.vocab.challenge.ChallengeScorer.AnswerTiming;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;

class ChallengeScorerTest {

    private final ChallengeScorer scorer = new ChallengeScorer();

    @Test
    void speedBonusIsLinearAndZeroFromTenSeconds() {
        assertThat(ChallengeScorer.speedBonus(0)).isEqualTo(50);
        assertThat(ChallengeScorer.speedBonus(5_000)).isEqualTo(25);
        assertThat(ChallengeScorer.speedBonus(10_000)).isZero();
        assertThat(ChallengeScorer.speedBonus(15_000)).isZero();
    }

    @Test
    void comboGrowsPerConsecutiveCorrectAndCapsAtOnePointFive() {
        // 150 points each at 0ms: x1.0, 1.1, 1.2, 1.3, 1.4, 1.5, 1.5
        ChallengeScorer.Score score = scorer.score(Collections.nCopies(7, new AnswerTiming(true, 0)));
        assertThat(score.total()).isEqualTo(150 + 165 + 180 + 195 + 210 + 225 + 225);
        assertThat(score.correctCount()).isEqualTo(7);
    }

    @Test
    void wrongAnswerScoresZeroAndResetsCombo() {
        ChallengeScorer.Score score = scorer.score(
            List.of(new AnswerTiming(true, 0), new AnswerTiming(true, 0), new AnswerTiming(false, 0), new AnswerTiming(true, 0))
        );
        assertThat(score.total()).isEqualTo(150 + 165 + 0 + 150);
        assertThat(score.correctCount()).isEqualTo(3);
    }

    @Test
    void timesAreClampedToZeroAndFifteenSeconds() {
        ChallengeScorer.Score score = scorer.score(List.of(new AnswerTiming(true, -500), new AnswerTiming(false, 99_000)));
        assertThat(score.totalTimeMs()).isEqualTo(15_000);
        assertThat(score.total()).isEqualTo(150);
    }
}
