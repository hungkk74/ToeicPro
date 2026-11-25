package com.toeic.vocab.challenge;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface ChallengeQuestionRepository extends JpaRepository<ChallengeQuestion, Long> {
    List<ChallengeQuestion> findByChallengeIdOrderByPosition(Long challengeId);
}
