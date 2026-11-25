package com.toeic.vocab.review;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.stats.DailyStatRepository;
import com.toeic.vocab.word.Word;
import com.toeic.vocab.word.WordDto;
import com.toeic.vocab.xp.XpService;
import com.toeic.vocab.xp.XpSource;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReviewService {

    public record DueCard(WordDto word, int box, Instant nextReviewAt) {}

    public record Summary(long fresh, long learning, long mastered, long dueNow) {}

    public record ReviewResult(long wordId, int box, Instant nextReviewAt, int xpGained) {}

    private final WordProgressRepository progressRepository;
    private final DailyStatRepository dailyStatRepository;
    private final XpService xpService;
    private final LeitnerScheduler scheduler = new LeitnerScheduler();
    private final Clock clock;

    ReviewService(WordProgressRepository progressRepository, DailyStatRepository dailyStatRepository, XpService xpService, Clock clock) {
        this.progressRepository = progressRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.xpService = xpService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<DueCard> due(CurrentUser user, int limit) {
        // Admins may review any started card at any time, so "due" is pushed ten years ahead for them.
        Instant dueBefore = user.admin() ? clock.instant().plus(Duration.ofDays(3650)) : clock.instant();
        return progressRepository
            .findDue(user.id(), dueBefore, Limit.of(limit))
            .stream()
            .map(row -> {
                WordProgress p = (WordProgress) row[0];
                return new DueCard(WordDto.from((Word) row[1]), p.getBox(), p.getNextReviewAt());
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public Summary summary(String userId) {
        WordProgressRepository.SummaryView v = progressRepository.summary(userId, clock.instant());
        return new Summary(v.getFresh(), v.getLearning(), v.getMastered(), v.getDueNow());
    }

    @Transactional
    public ReviewResult review(CurrentUser user, long wordId, Rating rating) {
        WordProgress progress = progressRepository
            .findForUpdate(user.id(), wordId)
            .orElseThrow(() -> ApiException.notFound("Bạn chưa học từ này: " + wordId));
        Instant now = clock.instant();
        boolean recalled = rating != Rating.AGAIN;
        progress.apply(scheduler.review(progress.getBox(), rating, now), recalled, now);
        dailyStatRepository.addAnswers(user.id(), VnTime.today(clock), 1, recalled ? 1 : 0);
        int xp = rating == Rating.GOOD ? xpService.award(user, XpSource.REVIEW, String.valueOf(wordId), XpService.REVIEW_GOOD_XP) : 0;
        return new ReviewResult(wordId, progress.getBox(), progress.getNextReviewAt(), xp);
    }
}
