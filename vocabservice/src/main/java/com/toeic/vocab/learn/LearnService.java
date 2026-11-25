package com.toeic.vocab.learn;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.common.VocabProperties;
import com.toeic.vocab.review.LeitnerScheduler;
import com.toeic.vocab.review.WordProgressRepository;
import com.toeic.vocab.stats.DailyStatRepository;
import com.toeic.vocab.word.WordDto;
import com.toeic.vocab.word.WordRepository;
import com.toeic.vocab.word.WordService;
import com.toeic.vocab.xp.XpService;
import com.toeic.vocab.xp.XpSource;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LearnService {

    public record NewWords(List<WordDto> words, int remainingToday) {}

    public record Restarted(int reset) {}

    public record Learned(long wordId, int box, Instant nextReviewAt, int xpGained) {}

    private final WordRepository wordRepository;
    private final WordService wordService;
    private final WordProgressRepository progressRepository;
    private final DailyStatRepository dailyStatRepository;
    private final XpService xpService;
    private final VocabProperties properties;
    private final LeitnerScheduler scheduler = new LeitnerScheduler();
    private final Clock clock;

    LearnService(
        WordRepository wordRepository,
        WordService wordService,
        WordProgressRepository progressRepository,
        DailyStatRepository dailyStatRepository,
        XpService xpService,
        VocabProperties properties,
        Clock clock
    ) {
        this.wordRepository = wordRepository;
        this.wordService = wordService;
        this.progressRepository = progressRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.xpService = xpService;
        this.properties = properties;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public NewWords newWords(CurrentUser user, Long topicId, int limit) {
        String userId = user.id();
        int remaining = user.admin()
            ? Integer.MAX_VALUE
            : Math.max(0, properties.newWordsPerDay() - dailyStatRepository.newWordsOn(userId, VnTime.today(clock)));
        int take = Math.min(limit, remaining);
        List<WordDto> words = take == 0 ? List.of() : wordRepository.findNewWords(userId, topicId, take).stream().map(WordDto::from).toList();
        return new NewWords(words, remaining);
    }

    @Transactional
    public Restarted restart(String userId, long topicId) {
        return new Restarted(progressRepository.resetTopic(userId, topicId, clock.instant()));
    }

    @Transactional
    public Learned learn(CurrentUser user, long wordId) {
        wordService.require(wordId);
        Instant now = clock.instant();
        LeitnerScheduler.Schedule schedule = scheduler.firstLearn(now);
        if (progressRepository.insertIfAbsent(user.id(), wordId, schedule.box(), schedule.nextReviewAt()) == 0) {
            throw ApiException.conflict("Bạn đã học từ này rồi");
        }
        LocalDate today = VnTime.today(clock);
        // Counted after the insert: hitting the limit throws and rolls the new progress row back.
        int dailyLimit = user.admin() ? Integer.MAX_VALUE : properties.newWordsPerDay();
        if (!dailyStatRepository.tryCountNewWord(user.id(), today, dailyLimit)) {
            throw ApiException.conflict("Đã đạt giới hạn " + properties.newWordsPerDay() + " từ mới hôm nay");
        }
        int xp = xpService.award(user, XpSource.LEARN, String.valueOf(wordId), XpService.LEARN_XP);
        return new Learned(wordId, schedule.box(), schedule.nextReviewAt(), xp);
    }
}
