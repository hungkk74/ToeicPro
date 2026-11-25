package com.toeic.vocab.review;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;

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

    @Column(nullable = false)
    private short box;

    @Column(name = "next_review_at", nullable = false)
    private Instant nextReviewAt;

    @Column(name = "correct_count", nullable = false)
    private int correctCount;

    @Column(name = "wrong_count", nullable = false)
    private int wrongCount;

    @Column(name = "last_reviewed_at")
    private Instant lastReviewedAt;

    void apply(LeitnerScheduler.Schedule schedule, boolean correct, Instant now) {
        this.box = (short) schedule.box();
        this.nextReviewAt = schedule.nextReviewAt();
        this.lastReviewedAt = now;
        if (correct) {
            correctCount++;
        } else {
            wrongCount++;
        }
    }
}
