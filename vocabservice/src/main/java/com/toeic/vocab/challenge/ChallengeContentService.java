package com.toeic.vocab.challenge;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.common.VocabProperties;
import com.toeic.vocab.practice.QuestionFactory;
import com.toeic.vocab.practice.QuestionMode;
import com.toeic.vocab.word.Word;
import com.toeic.vocab.word.WordRepository;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

/**
 * Owns the daily challenge: creates it idempotently and keeps each day's questions (answers included,
 * server-side only) in memory so every user's start/submit reuses one copy instead of querying again.
 */
@Service
class ChallengeContentService {

    private static final Logger LOG = LoggerFactory.getLogger(ChallengeContentService.class);

    record Question(long id, long wordId, int position, String prompt, List<String> options, int correctIndex) {}

    record Content(long challengeId, LocalDate date, List<Question> questions) {}

    // Keyed by date, so a new day never reads yesterday's entry; size and TTL only bound memory.
    private final Cache<LocalDate, Content> cache = Caffeine.newBuilder().maximumSize(3).expireAfterWrite(Duration.ofHours(26)).build();

    private final ChallengeRepository challengeRepository;
    private final ChallengeQuestionRepository questionRepository;
    private final WordRepository wordRepository;
    private final QuestionFactory questionFactory;
    private final TransactionTemplate transactionTemplate;
    private final VocabProperties properties;
    private final Clock clock;

    ChallengeContentService(
        ChallengeRepository challengeRepository,
        ChallengeQuestionRepository questionRepository,
        WordRepository wordRepository,
        QuestionFactory questionFactory,
        PlatformTransactionManager transactionManager,
        VocabProperties properties,
        Clock clock
    ) {
        this.challengeRepository = challengeRepository;
        this.questionRepository = questionRepository;
        this.wordRepository = wordRepository;
        this.questionFactory = questionFactory;
        // Own transaction: callers may be inside a read-only one, and the insert must commit before others read it.
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.transactionTemplate.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
        this.properties = properties;
        this.clock = clock;
    }

    Content today() {
        return cache.get(VnTime.today(clock), this::loadOrCreate);
    }

    @Scheduled(cron = "0 0 0 * * *", zone = "Asia/Ho_Chi_Minh")
    void createTodaysChallenge() {
        Content content = today();
        LOG.info("Daily challenge ready: date={}, id={}", content.date(), content.challengeId());
    }

    private Content loadOrCreate(LocalDate date) {
        long challengeId = challengeRepository.findIdByDate(date).orElseGet(() -> create(date));
        List<ChallengeQuestion> rows = questionRepository.findByChallengeIdOrderByPosition(challengeId);
        Map<Long, Word> words = wordRepository
            .findAllById(rows.stream().map(ChallengeQuestion::getWordId).toList())
            .stream()
            .collect(Collectors.toMap(Word::getId, Function.identity()));
        List<Question> questions = rows
            .stream()
            .map(q -> new Question(q.getId(), q.getWordId(), q.getPosition(), words.get(q.getWordId()).getWord(), q.getOptions(), q.getCorrectIndex()))
            .toList();
        return new Content(challengeId, date, questions);
    }

    /** Concurrent creators race on the unique date; the loser waits for the winner's commit and reads its id. */
    private long create(LocalDate date) {
        Long created = transactionTemplate.execute(status -> {
            var inserted = challengeRepository.insertIfAbsent(date, clock.instant());
            if (inserted.isEmpty()) {
                return null;
            }
            long challengeId = inserted.get();
            List<Word> words = wordRepository.findRandom(null, List.of(-1L), properties.challenge().questionCount());
            List<Word> pool = wordRepository.findByTopicIdIn(words.stream().map(Word::getTopicId).distinct().toList());
            List<ChallengeQuestion> questions = new ArrayList<>();
            for (Word word : words) {
                QuestionFactory.Built built = questionFactory.build(word, QuestionMode.MEANING, pool);
                if (built != null) {
                    questions.add(new ChallengeQuestion(challengeId, word.getId(), questions.size() + 1, built.options(), built.correctIndex()));
                }
            }
            questionRepository.saveAll(questions);
            return challengeId;
        });
        return created != null ? created : challengeRepository.findIdByDate(date).orElseThrow();
    }
}
