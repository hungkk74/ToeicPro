package com.toeic.vocab.challenge;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.common.VocabProperties;
import com.toeic.vocab.practice.QuestionMode;
import com.toeic.vocab.practice.QuizDtos.Answer;
import com.toeic.vocab.practice.QuizDtos.QuestionDto;
import com.toeic.vocab.practice.QuizDtos.QuestionResult;
import com.toeic.vocab.stats.DailyStatRepository;
import com.toeic.vocab.word.Word;
import com.toeic.vocab.word.WordDto;
import com.toeic.vocab.word.WordRepository;
import com.toeic.vocab.xp.XpService;
import com.toeic.vocab.xp.XpSource;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ChallengeService {

    /** Network and rendering slack allowed between the client's summed answer times and real elapsed time. */
    private static final Duration TIMING_SLACK = Duration.ofSeconds(5);

    public enum Status {
        NOT_STARTED,
        IN_PROGRESS,
        SUBMITTED,
    }

    public record Today(long challengeId, LocalDate date, int questionCount, Status status, Integer score, Integer correctCount) {}

    public record Started(long challengeId, Instant startedAt, List<QuestionDto> questions) {}

    public record Result(long challengeId, int score, int correct, int total, long totalTimeMs, int xpGained, List<QuestionResult> results) {}

    private final ChallengeContentService contentService;
    private final ChallengeRepository challengeRepository;
    private final WordRepository wordRepository;
    private final DailyStatRepository dailyStatRepository;
    private final XpService xpService;
    private final VocabProperties properties;
    private final ChallengeScorer scorer = new ChallengeScorer();
    private final Clock clock;

    ChallengeService(
        ChallengeContentService contentService,
        ChallengeRepository challengeRepository,
        WordRepository wordRepository,
        DailyStatRepository dailyStatRepository,
        XpService xpService,
        VocabProperties properties,
        Clock clock
    ) {
        this.contentService = contentService;
        this.challengeRepository = challengeRepository;
        this.wordRepository = wordRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.xpService = xpService;
        this.properties = properties;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public Today today(String userId) {
        ChallengeContentService.Content content = contentService.today();
        var attempt = challengeRepository.findAttempt(content.challengeId(), userId);
        Status status = attempt.isEmpty() ? Status.NOT_STARTED : attempt.get().submittedAt() == null ? Status.IN_PROGRESS : Status.SUBMITTED;
        return new Today(
            content.challengeId(),
            content.date(),
            content.questions().size(),
            status,
            attempt.map(ChallengeRepository.AttemptRow::score).orElse(null),
            attempt.map(ChallengeRepository.AttemptRow::correctCount).orElse(null)
        );
    }

    /** Idempotent: starting again before submitting resumes the same attempt (and keeps its start time). */
    @Transactional
    public Started start(String userId, long challengeId) {
        ChallengeContentService.Content content = requireToday(challengeId);
        challengeRepository.insertAttemptIfAbsent(challengeId, userId, clock.instant());
        ChallengeRepository.AttemptRow attempt = challengeRepository.findAttempt(challengeId, userId).orElseThrow();
        if (attempt.submittedAt() != null) {
            throw ApiException.conflict("Bạn đã hoàn thành thử thách hôm nay");
        }
        List<QuestionDto> questions = content
            .questions()
            .stream()
            .map(q -> new QuestionDto(q.id(), q.position(), q.prompt(), null, q.options(), QuestionMode.MEANING))
            .toList();
        return new Started(challengeId, attempt.startedAt(), questions);
    }

    @Transactional
    public Result submit(CurrentUser user, long challengeId, List<Answer> answers) {
        ChallengeContentService.Content content = requireToday(challengeId);
        ChallengeRepository.AttemptRow attempt = challengeRepository
            .findAttempt(challengeId, user.id())
            .orElseThrow(() -> ApiException.badRequest("Hãy bắt đầu thử thách trước khi nộp bài"));
        if (attempt.submittedAt() != null) {
            throw ApiException.conflict("Bạn đã nộp thử thách hôm nay");
        }

        Map<Long, Answer> byQuestion = new HashMap<>();
        answers.forEach(a -> byQuestion.put(a.questionId(), a));
        if (!content.questions().stream().map(ChallengeContentService.Question::id).toList().containsAll(byQuestion.keySet())) {
            throw ApiException.badRequest("Câu trả lời không thuộc thử thách này");
        }

        Instant now = clock.instant();
        List<ChallengeScorer.AnswerTiming> timings = new ArrayList<>();
        for (ChallengeContentService.Question q : content.questions()) {
            Answer a = byQuestion.get(q.id());
            boolean correct = a != null && a.selectedIndex() == q.correctIndex();
            // Unanswered (timed out) counts 0 ms so it cannot inflate the claimed time; it is wrong and earns nothing anyway.
            long timeMs = a == null ? 0 : a.timeMs() == null ? ChallengeScorer.MAX_TIME_MS : a.timeMs();
            timings.add(new ChallengeScorer.AnswerTiming(correct, timeMs));
        }
        ChallengeScorer.Score score = scorer.score(timings);
        verifyTiming(attempt.startedAt(), now, score.totalTimeMs());

        if (challengeRepository.markSubmitted(challengeId, user.id(), now, score.total(), score.correctCount(), score.totalTimeMs()) == 0) {
            throw ApiException.conflict("Bạn đã nộp thử thách hôm nay");
        }
        dailyStatRepository.addAnswers(user.id(), VnTime.today(clock), content.questions().size(), score.correctCount());
        int xp = xpService.award(user, XpSource.CHALLENGE, String.valueOf(challengeId), score.total() / 10);

        return new Result(challengeId, score.total(), score.correctCount(), content.questions().size(), score.totalTimeMs(), xp, results(content, byQuestion));
    }

    /** Rejects attempts that ran past the configured limit or claim more answer time than actually elapsed. */
    private void verifyTiming(Instant startedAt, Instant now, long claimedMs) {
        Duration elapsed = Duration.between(startedAt, now);
        if (elapsed.compareTo(properties.challenge().maxDuration()) > 0) {
            throw ApiException.badRequest("Đã quá thời gian làm thử thách");
        }
        if (claimedMs > elapsed.plus(TIMING_SLACK).toMillis()) {
            throw ApiException.badRequest("Thời gian làm bài không hợp lệ");
        }
    }

    private ChallengeContentService.Content requireToday(long challengeId) {
        ChallengeContentService.Content content = contentService.today();
        if (content.challengeId() != challengeId) {
            throw ApiException.conflict("Thử thách này không còn mở; hãy làm thử thách hôm nay");
        }
        return content;
    }

    private List<QuestionResult> results(ChallengeContentService.Content content, Map<Long, Answer> byQuestion) {
        Map<Long, Word> words = wordRepository
            .findAllById(content.questions().stream().map(ChallengeContentService.Question::wordId).toList())
            .stream()
            .collect(Collectors.toMap(Word::getId, Function.identity()));
        return content
            .questions()
            .stream()
            .map(q -> {
                Answer a = byQuestion.get(q.id());
                Integer selected = a == null ? null : a.selectedIndex();
                return new QuestionResult(q.id(), selected, q.correctIndex(), selected != null && selected == q.correctIndex(), WordDto.from(words.get(q.wordId())));
            })
            .toList();
    }
}
