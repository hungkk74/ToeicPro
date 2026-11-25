package com.toeic.vocab.practice;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

interface PracticeSessionRepository extends JpaRepository<PracticeSession, Long> {
    boolean existsByIdAndUserId(Long id, String userId);

    /** Claims the single submission; 0 means already submitted or not this user's session. */
    @Modifying
    @Query(
        "update PracticeSession s set s.submittedAt = :now, s.correctCount = :correct " +
        "where s.id = :id and s.userId = :userId and s.submittedAt is null"
    )
    int markSubmitted(@Param("id") Long id, @Param("userId") String userId, @Param("now") Instant now, @Param("correct") int correct);
}
