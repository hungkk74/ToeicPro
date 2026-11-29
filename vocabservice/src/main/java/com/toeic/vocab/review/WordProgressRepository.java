package com.toeic.vocab.review;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WordProgressRepository extends JpaRepository<WordProgress, WordProgress.Key> {

    // Native "FOR UPDATE": @Lock(PESSIMISTIC_WRITE) emits "FOR UPDATE OF <alias>", which TiDB rejects.
    @Query(
        value = "select * from user_word_progress where user_id = :userId and word_id = :wordId for update",
        nativeQuery = true
    )
    Optional<WordProgress> findForUpdate(@Param("userId") String userId, @Param("wordId") Long wordId);

    /** Returns 0 when the user already started this word. */
    @Modifying
    @Query(
        value = """
        insert into user_word_progress (user_id, word_id, box, next_review_at)
        values (:userId, :wordId, :box, :nextReviewAt)
        on duplicate key update user_id = user_id
        """,
        nativeQuery = true
    )
    int insertIfAbsent(
        @Param("userId") String userId,
        @Param("wordId") Long wordId,
        @Param("box") int box,
        @Param("nextReviewAt") Instant nextReviewAt
    );

    /** Due cards with their word in one query (uses idx_progress_user_next_review). */
    @Query(
        """
        select p, w from WordProgress p join com.toeic.vocab.word.Word w on w.id = p.wordId
        where p.userId = :userId and p.nextReviewAt <= :now
        order by p.nextReviewAt
        """
    )
    List<Object[]> findDue(@Param("userId") String userId, @Param("now") Instant now, Limit limit);

    interface SummaryView {
        long getFresh();
        long getLearning();
        long getMastered();
        long getDueNow();
    }

    /** Box 1 = new, boxes 2-3 = learning, boxes 4-5 = mastered (same threshold as the topic progress bar). */
    @Query(
        value = """
        select coalesce(sum(case when p.box = 1 then 1 else 0 end), 0) as fresh,
               coalesce(sum(case when p.box in (2, 3) then 1 else 0 end), 0) as learning,
               coalesce(sum(case when p.box >= 4 then 1 else 0 end), 0) as mastered,
               coalesce(sum(case when p.next_review_at <= :now then 1 else 0 end), 0) as dueNow
        from user_word_progress p
        where p.user_id = :userId
        """,
        nativeQuery = true
    )
    SummaryView summary(@Param("userId") String userId, @Param("now") Instant now);

    /** Sends every started word of the topic back to box 1, due now. Rows and answer counters are kept. */
    @Modifying
    @Query(
        value = """
        update user_word_progress p
        join vocab_word w on w.id = p.word_id
        set p.box = 1, p.next_review_at = :now
        where p.user_id = :userId and w.topic_id = :topicId
        """,
        nativeQuery = true
    )
    int resetTopic(@Param("userId") String userId, @Param("topicId") Long topicId, @Param("now") Instant now);

    /** Practice answers feed the mistake counters used to pick future practice words; boxes are untouched. */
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
        @Param("correctIds") java.util.Collection<Long> correctIds,
        @Param("wrongIds") java.util.Collection<Long> wrongIds
    );

    /** Word ids to prioritise in practice: most mistakes first, then cards already due. */
    @Query(
        value = """
        select p.word_id from user_word_progress p
        join vocab_word w on w.id = p.word_id
        where p.user_id = :userId and (:topicId is null or w.topic_id = :topicId)
        order by p.wrong_count desc, p.next_review_at
        limit :limit
        """,
        nativeQuery = true
    )
    List<Long> findPracticePriority(@Param("userId") String userId, @Param("topicId") Long topicId, @Param("limit") int limit);
}
