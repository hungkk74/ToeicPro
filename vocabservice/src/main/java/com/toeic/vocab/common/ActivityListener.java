package com.toeic.vocab.common;

import java.time.LocalDate;

/** Extension point for syncing learning activity (e.g. streaks) to other services. No implementation yet. */
public interface ActivityListener {
    void onActivity(String userId, LocalDate day);
}
