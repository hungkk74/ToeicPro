package com.toeic.vocab.xp;

public enum XpSource {
    LEARN,
    REVIEW,
    PRACTICE,
    CHALLENGE;

    /** The daily study cap covers everything except the once-a-day challenge. */
    public boolean capped() {
        return this != CHALLENGE;
    }
}
