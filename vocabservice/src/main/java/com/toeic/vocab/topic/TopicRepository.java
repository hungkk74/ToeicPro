package com.toeic.vocab.topic;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TopicRepository extends JpaRepository<Topic, Long> {

    interface TopicProgressView {
        Long getId();
        String getName();
        Short getLevel();
        long getWordCount();
        long getLearnedCount();
        long getMasteredCount();
    }

    /** One aggregate query for all topics plus the user progress; box >= 4 counts as mastered. */
    @Query(
        value = """
        select t.id as id, t.name as name, t.level as level,
               count(w.id) as wordCount,
               count(p.word_id) as learnedCount,
               coalesce(sum(case when p.box >= 4 then 1 else 0 end), 0) as masteredCount
        from vocab_topic t
        left join vocab_word w on w.topic_id = t.id
        left join user_word_progress p on p.word_id = w.id and p.user_id = :userId
        group by t.id, t.name, t.level, t.sort_order
        order by t.sort_order, t.id
        """,
        nativeQuery = true
    )
    List<TopicProgressView> findAllWithProgress(@Param("userId") String userId);
}
