package com.toeic.vocab.learn;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WordProgressRepository extends JpaRepository<WordProgress, WordProgress.Key> {

    /**
     * Returns 0 when the user already learned this word. box = 1 and next_review_at = now only satisfy the legacy
     * NOT NULL columns; nothing reads them.
     */
    @Modifying
    @Query(
        value = """
        insert into user_word_progress (user_id, word_id, box, next_review_at, last_reviewed_at)
        values (:userId, :wordId, 1, :now, :now)
        on duplicate key update user_id = user_id
        """,
        nativeQuery = true
    )
    int insertIfAbsent(@Param("userId") String userId, @Param("wordId") Long wordId, @Param("now") Instant now);

    /** Counts one flashcard answer on an already learned word; returns 0 when the user has not learned it. */
    @Modifying
    @Query(
        value = """
        update user_word_progress
        set correct_count = correct_count + :correct, wrong_count = wrong_count + :wrong, last_reviewed_at = :now
        where user_id = :userId and word_id = :wordId
        """,
        nativeQuery = true
    )
    int recordAnswer(
        @Param("userId") String userId,
        @Param("wordId") Long wordId,
        @Param("correct") int correct,
        @Param("wrong") int wrong,
        @Param("now") Instant now
    );

    /** Practice answers feed the same counters that pick future practice words. */
    @Modifying
    @Query(
        value = """
        update user_word_progress
        set correct_count = correct_count + case when word_id in (:correctIds) then 1 else 0 end,
            wrong_count = wrong_count + case when word_id in (:wrongIds) then 1 else 0 end
        where user_id = :userId and (word_id in (:correctIds) or word_id in (:wrongIds))
        """,
        nativeQuery = true
    )
    int addPracticeResults(
        @Param("userId") String userId,
        @Param("correctIds") Collection<Long> correctIds,
        @Param("wrongIds") Collection<Long> wrongIds
    );

    /** Learned word ids to prioritise in practice: most mistakes first, then the longest since last seen. */
    @Query(
        value = """
        select p.word_id from user_word_progress p
        join vocab_word w on w.id = p.word_id
        where p.user_id = :userId and (:topicId is null or w.topic_id = :topicId)
        order by p.wrong_count desc, p.last_reviewed_at
        limit :limit
        """,
        nativeQuery = true
    )
    List<Long> findPracticePriority(@Param("userId") String userId, @Param("topicId") Long topicId, @Param("limit") int limit);
}
