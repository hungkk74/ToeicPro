package com.toeic.vocab.word;

import java.util.Collection;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface WordRepository extends JpaRepository<Word, Long> {

    Page<Word> findByTopicIdOrderById(Long topicId, Pageable pageable);

    List<Word> findByTopicIdIn(Collection<Long> topicIds);

    /** Random words, optionally within one topic, excluding ids already picked (pass [-1] for none). */
    @Query(
        value = """
        select w.* from vocab_word w
        where (:topicId is null or w.topic_id = :topicId) and w.id not in (:excludeIds)
        order by rand()
        limit :limit
        """,
        nativeQuery = true
    )
    List<Word> findRandom(@Param("topicId") Long topicId, @Param("excludeIds") Collection<Long> excludeIds, @Param("limit") int limit);

    /** Words (of one topic, or any topic when topicId is null) this user has never started. */
    @Query(
        value = """
        select w.* from vocab_word w
        where (:topicId is null or w.topic_id = :topicId)
          and not exists (select 1 from user_word_progress p where p.user_id = :userId and p.word_id = w.id)
        order by w.level is null, w.level, w.id
        limit :limit
        """,
        nativeQuery = true
    )
    List<Word> findNewWords(@Param("userId") String userId, @Param("topicId") Long topicId, @Param("limit") int limit);

    /** Words this user already learned, the longest unseen first (never-reviewed rows sort first in MySQL/TiDB). */
    @Query(
        value = """
        select w.* from vocab_word w
        join user_word_progress p on p.word_id = w.id and p.user_id = :userId
        where (:topicId is null or w.topic_id = :topicId)
        order by p.last_reviewed_at, w.id
        limit :limit
        """,
        nativeQuery = true
    )
    List<Word> findLearnedWords(@Param("userId") String userId, @Param("topicId") Long topicId, @Param("limit") int limit);
}
