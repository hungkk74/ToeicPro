package com.toeic.vocab.learn;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.common.VocabProperties;
import com.toeic.vocab.stats.DailyStatRepository;
import com.toeic.vocab.word.WordDto;
import com.toeic.vocab.word.WordRepository;
import com.toeic.vocab.word.WordService;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Flashcards: the one place words are studied. A session shows new words first (limited per day unless the user is
 * VIP or admin) and then words already learned. Answering "known" on a new word learns it; every answer on a learned
 * word only feeds the mistake counters that practice uses.
 */
@Service
public class LearnService {

    public record Card(WordDto word, boolean learned) {}

    public record Cards(List<Card> cards, int remainingToday) {}

    public record Answered(boolean newlyLearned) {}

    private final WordRepository wordRepository;
    private final WordService wordService;
    private final WordProgressRepository progressRepository;
    private final DailyStatRepository dailyStatRepository;
    private final VocabProperties properties;
    private final Clock clock;

    LearnService(
        WordRepository wordRepository,
        WordService wordService,
        WordProgressRepository progressRepository,
        DailyStatRepository dailyStatRepository,
        VocabProperties properties,
        Clock clock
    ) {
        this.wordRepository = wordRepository;
        this.wordService = wordService;
        this.progressRepository = progressRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.properties = properties;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Cards cards(CurrentUser user, boolean vip, Long topicId, int limit) {
        String userId = user.id();
        int remaining = unlimited(user, vip)
            ? Integer.MAX_VALUE
            : Math.max(0, properties.newWordsPerDay() - dailyStatRepository.newWordsOn(userId, VnTime.today(clock)));
        int newCount = Math.min(limit, remaining);
        List<Card> cards = new ArrayList<>(limit);
        if (newCount > 0) {
            wordRepository.findNewWords(userId, topicId, newCount).forEach(w -> cards.add(new Card(WordDto.from(w), false)));
        }
        if (cards.size() < limit) {
            wordRepository.findLearnedWords(userId, topicId, limit - cards.size()).forEach(w -> cards.add(new Card(WordDto.from(w), true)));
        }
        return new Cards(cards, remaining);
    }

    @Transactional
    public Answered answer(CurrentUser user, boolean vip, long wordId, boolean known) {
        wordService.require(wordId);
        String userId = user.id();
        Instant now = clock.instant();
        LocalDate today = VnTime.today(clock);
        if (progressRepository.recordAnswer(userId, wordId, known ? 1 : 0, known ? 0 : 1, now) > 0) {
            dailyStatRepository.addAnswers(userId, today, 1, known ? 1 : 0);
            return new Answered(false);
        }
        if (!known || progressRepository.insertIfAbsent(userId, wordId, now) == 0) {
            return new Answered(false);
        }
        // Counted after the insert: hitting the limit throws and rolls the new progress row back.
        int dailyLimit = unlimited(user, vip) ? Integer.MAX_VALUE : properties.newWordsPerDay();
        if (!dailyStatRepository.tryCountNewWord(userId, today, dailyLimit)) {
            throw ApiException.conflict("Đã đạt giới hạn " + properties.newWordsPerDay() + " từ mới hôm nay");
        }
        return new Answered(true);
    }

    private static boolean unlimited(CurrentUser user, boolean vip) {
        return user.admin() || vip;
    }
}
