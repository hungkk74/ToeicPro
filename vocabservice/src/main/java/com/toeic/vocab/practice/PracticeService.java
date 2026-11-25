package com.toeic.vocab.practice;

import com.toeic.vocab.common.ApiException;
import com.toeic.vocab.common.CurrentUser;
import com.toeic.vocab.common.VnTime;
import com.toeic.vocab.practice.QuizDtos.Answer;
import com.toeic.vocab.practice.QuizDtos.QuestionDto;
import com.toeic.vocab.practice.QuizDtos.QuestionResult;
import com.toeic.vocab.review.WordProgressRepository;
import com.toeic.vocab.stats.DailyStatRepository;
import com.toeic.vocab.word.Word;
import com.toeic.vocab.word.WordDto;
import com.toeic.vocab.word.WordRepository;
import com.toeic.vocab.xp.XpService;
import com.toeic.vocab.xp.XpSource;
import java.time.Clock;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PracticeService {

    public record Started(long sessionId, QuestionMode mode, List<QuestionDto> questions) {}

    public record Result(long sessionId, int correct, int total, int xpGained, List<QuestionResult> results) {}

    private final PracticeSessionRepository sessionRepository;
    private final PracticeQuestionRepository questionRepository;
    private final WordRepository wordRepository;
    private final WordProgressRepository progressRepository;
    private final DailyStatRepository dailyStatRepository;
    private final XpService xpService;
    private final QuestionFactory questionFactory;
    private final Clock clock;

    PracticeService(
        PracticeSessionRepository sessionRepository,
        PracticeQuestionRepository questionRepository,
        WordRepository wordRepository,
        WordProgressRepository progressRepository,
        DailyStatRepository dailyStatRepository,
        XpService xpService,
        QuestionFactory questionFactory,
        Clock clock
    ) {
        this.sessionRepository = sessionRepository;
        this.questionRepository = questionRepository;
        this.wordRepository = wordRepository;
        this.progressRepository = progressRepository;
        this.dailyStatRepository = dailyStatRepository;
        this.xpService = xpService;
        this.questionFactory = questionFactory;
        this.clock = clock;
    }

    @Transactional
    public Started start(String userId, Long topicId, QuestionMode mode, int size) {
        List<Word> words = pickWords(userId, topicId, mode, size);
        List<Word> pool = wordRepository.findByTopicIdIn(words.stream().map(Word::getTopicId).distinct().toList());

        List<QuestionFactory.Built> built = new ArrayList<>();
        List<Word> used = new ArrayList<>();
        List<QuestionMode> modes = new ArrayList<>();
        for (Word word : words) {
            QuestionMode wordMode = mode == QuestionMode.MIXED ? mixedMode(built.size(), word) : mode;
            QuestionFactory.Built question = questionFactory.build(word, wordMode, pool);
            if (question != null) {
                built.add(question);
                used.add(word);
                modes.add(wordMode);
            }
        }
        if (built.isEmpty()) {
            throw ApiException.conflict("Chưa đủ từ vựng để tạo bài luyện tập cho lựa chọn này");
        }

        PracticeSession session = sessionRepository.save(new PracticeSession(userId, mode, clock.instant(), built.size()));
        List<PracticeQuestion> questions = new ArrayList<>();
        for (int i = 0; i < built.size(); i++) {
            QuestionFactory.Built q = built.get(i);
            questions.add(new PracticeQuestion(session.getId(), used.get(i).getId(), i + 1, q.options(), q.correctIndex()));
        }
        questionRepository.saveAll(questions);

        List<QuestionDto> dtos = new ArrayList<>();
        for (int i = 0; i < questions.size(); i++) {
            PracticeQuestion q = questions.get(i);
            Word word = used.get(i);
            QuestionMode questionMode = modes.get(i);
            dtos.add(new QuestionDto(q.getId(), q.getPosition(), built.get(i).prompt(), questionMode == QuestionMode.LISTEN ? word.getAudioUrl() : null, q.getOptions(), questionMode));
        }
        return new Started(session.getId(), mode, dtos);
    }

    @Transactional
    public Result submit(CurrentUser user, long sessionId, List<Answer> answers) {
        List<PracticeQuestion> questions = questionRepository.findBySessionIdOrderByPosition(sessionId);
        Map<Long, Integer> selected = selections(answers, questions);

        int correct = (int) questions.stream().filter(q -> isCorrect(q, selected)).count();
        if (sessionRepository.markSubmitted(sessionId, user.id(), clock.instant(), correct) == 0) {
            throw sessionRepository.existsByIdAndUserId(sessionId, user.id())
                ? ApiException.conflict("Bài luyện tập này đã được nộp")
                : ApiException.notFound("Không tìm thấy bài luyện tập: " + sessionId);
        }

        List<Long> correctWordIds = questions.stream().filter(q -> isCorrect(q, selected)).map(PracticeQuestion::getWordId).toList();
        List<Long> wrongWordIds = questions.stream().filter(q -> !isCorrect(q, selected)).map(PracticeQuestion::getWordId).toList();
        progressRepository.addPracticeResults(user.id(), correctWordIds.isEmpty() ? List.of(-1L) : correctWordIds, wrongWordIds.isEmpty() ? List.of(-1L) : wrongWordIds);
        dailyStatRepository.addAnswers(user.id(), VnTime.today(clock), questions.size(), correct);
        int xp = xpService.award(user, XpSource.PRACTICE, correctWordIds.stream().map(String::valueOf).toList(), XpService.PRACTICE_CORRECT_XP);

        Map<Long, Word> words = wordRepository
            .findAllById(questions.stream().map(PracticeQuestion::getWordId).toList())
            .stream()
            .collect(Collectors.toMap(Word::getId, Function.identity()));
        List<QuestionResult> results = questions
            .stream()
            .map(q -> new QuestionResult(q.getId(), selected.get(q.getId()), q.getCorrectIndex(), isCorrect(q, selected), WordDto.from(words.get(q.getWordId()))))
            .toList();
        return new Result(sessionId, correct, questions.size(), xp, results);
    }

    private static final QuestionMode[] MIXED_ROTATION = {QuestionMode.MEANING, QuestionMode.FILL_BLANK};

    /** Falls back to MEANING when the word has no usable example sentence for the rotated FILL_BLANK slot. */
    private static QuestionMode mixedMode(int position, Word word) {
        QuestionMode candidate = MIXED_ROTATION[position % MIXED_ROTATION.length];
        return QuestionFactory.supports(word, candidate) ? candidate : QuestionMode.MEANING;
    }

    /** Prioritises words with the most mistakes and those due, then tops up with random words. */
    private List<Word> pickWords(String userId, Long topicId, QuestionMode mode, int size) {
        Map<Long, Word> picked = new LinkedHashMap<>();
        List<Long> priority = progressRepository.findPracticePriority(userId, topicId, size);
        wordRepository.findAllById(priority).stream().filter(w -> QuestionFactory.supports(w, mode)).forEach(w -> picked.put(w.getId(), w));
        if (picked.size() < size) {
            List<Long> exclude = picked.isEmpty() ? List.of(-1L) : List.copyOf(picked.keySet());
            wordRepository
                .findRandom(topicId, exclude, size * 2)
                .stream()
                .filter(w -> QuestionFactory.supports(w, mode))
                .limit(size - picked.size())
                .forEach(w -> picked.put(w.getId(), w));
        }
        return new ArrayList<>(picked.values());
    }

    /** Answers must reference this session's questions; unanswered questions count as wrong. */
    static Map<Long, Integer> selections(List<Answer> answers, List<PracticeQuestion> questions) {
        Map<Long, Integer> selected = new HashMap<>();
        for (Answer a : answers) {
            selected.put(a.questionId(), a.selectedIndex());
        }
        if (!questions.stream().map(PracticeQuestion::getId).toList().containsAll(selected.keySet())) {
            throw ApiException.badRequest("Câu trả lời không thuộc bài luyện tập này");
        }
        return selected;
    }

    private static boolean isCorrect(PracticeQuestion q, Map<Long, Integer> selected) {
        Integer choice = selected.get(q.getId());
        return choice != null && choice == q.getCorrectIndex();
    }
}
