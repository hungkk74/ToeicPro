package com.toeic.vocab.practice;

public enum QuestionMode {
    /** Show the English word, pick the Vietnamese meaning. */
    MEANING,
    /** Show the example sentence with the word blanked, pick the word. */
    FILL_BLANK,
    /** Play the word (audio URL, or text-to-speech of `prompt`), pick the meaning. */
    LISTEN,
    /** Exam set: questions rotate through the three modes above; each question reports its own mode. */
    MIXED,
}
