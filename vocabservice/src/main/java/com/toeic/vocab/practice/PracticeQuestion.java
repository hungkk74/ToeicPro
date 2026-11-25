package com.toeic.vocab.practice;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "practice_question")
@Getter
@NoArgsConstructor
public class PracticeQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "session_id", nullable = false)
    private Long sessionId;

    @Column(name = "word_id", nullable = false)
    private Long wordId;

    @Column(nullable = false)
    private short position;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false, columnDefinition = "json")
    private List<String> options;

    @Column(name = "correct_index", nullable = false)
    private short correctIndex;

    PracticeQuestion(Long sessionId, Long wordId, int position, List<String> options, int correctIndex) {
        this.sessionId = sessionId;
        this.wordId = wordId;
        this.position = (short) position;
        this.options = options;
        this.correctIndex = (short) correctIndex;
    }
}
