package com.toeic.vocab.practice;

import com.toeic.vocab.word.Word;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.random.RandomGenerator;
import java.util.regex.Pattern;

/** Builds 4-option multiple-choice questions. Pure: the caller supplies the word pool and randomness. */
public final class QuestionFactory {

    public static final int OPTION_COUNT = 4;
    private static final String BLANK = "_____";

    public record Built(String prompt, List<String> options, int correctIndex) {}

    private final RandomGenerator random;

    public QuestionFactory(RandomGenerator random) {
        this.random = random;
    }

    /** Returns null when the pool cannot supply enough distinct distractors. */
    public Built build(Word word, QuestionMode mode, List<Word> pool) {
        boolean answerIsWord = mode == QuestionMode.FILL_BLANK;
        String answer = answerIsWord ? word.getWord() : word.getMeaningVi();

        Set<String> options = new LinkedHashSet<>();
        options.add(answer);
        for (Word candidate : distractorOrder(word, pool)) {
            if (options.size() == OPTION_COUNT) break;
            options.add(answerIsWord ? candidate.getWord() : candidate.getMeaningVi());
        }
        if (options.size() < OPTION_COUNT) {
            return null;
        }
        List<String> shuffled = new ArrayList<>(options);
        Collections.shuffle(shuffled, random);
        return new Built(prompt(word, mode), List.copyOf(shuffled), shuffled.indexOf(answer));
    }

    public static boolean supports(Word word, QuestionMode mode) {
        return mode != QuestionMode.FILL_BLANK || (word.getExampleEn() != null && blankPattern(word).matcher(word.getExampleEn()).find());
    }

    private static String prompt(Word word, QuestionMode mode) {
        return mode == QuestionMode.FILL_BLANK ? blankPattern(word).matcher(word.getExampleEn()).replaceFirst(BLANK) : word.getWord();
    }

    /** Matches the word plus any inflection suffix ("postpone" in "postponed"), so the blank gives no hint. */
    private static Pattern blankPattern(Word word) {
        return Pattern.compile("(?i)\\b" + Pattern.quote(word.getWord()) + "\\w*");
    }

    /** Same topic and level first, then same topic, then anything else; random within each tier. */
    private List<Word> distractorOrder(Word word, List<Word> pool) {
        List<Word> others = new ArrayList<>(pool.stream().filter(w -> !w.getId().equals(word.getId())).toList());
        Collections.shuffle(others, random);
        others.sort(Comparator.comparingInt(w -> tier(word, w)));
        return others;
    }

    private static int tier(Word target, Word candidate) {
        boolean sameTopic = Objects.equals(target.getTopicId(), candidate.getTopicId());
        if (sameTopic && Objects.equals(target.getLevel(), candidate.getLevel())) return 0;
        return sameTopic ? 1 : 2;
    }
}
