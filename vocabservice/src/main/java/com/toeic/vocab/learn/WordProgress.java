package com.toeic.vocab.learn;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * A word the user has learned. The table's box and next_review_at columns are legacy (spaced review was removed);
 * they stay NOT NULL in the schema, so inserts still fill them (see WordProgressRepository).
 */
@Entity
@Table(name = "user_word_progress")
@IdClass(WordProgress.Key.class)
@Getter
@NoArgsConstructor
public class WordProgress {

    public record Key(String userId, Long wordId) implements Serializable {
        public Key() {
            this(null, null);
        }
    }

    @Id
    @Column(name = "user_id")
    private String userId;

    @Id
    @Column(name = "word_id")
    private Long wordId;

    @Column(name = "correct_count", nullable = false)
    private int correctCount;

    @Column(name = "wrong_count", nullable = false)
    private int wrongCount;

    @Column(name = "last_reviewed_at")
    private Instant lastReviewedAt;
}
