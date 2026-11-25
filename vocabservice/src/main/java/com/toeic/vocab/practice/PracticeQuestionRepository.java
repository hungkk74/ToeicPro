package com.toeic.vocab.practice;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface PracticeQuestionRepository extends JpaRepository<PracticeQuestion, Long> {
    List<PracticeQuestion> findBySessionIdOrderByPosition(Long sessionId);
}
