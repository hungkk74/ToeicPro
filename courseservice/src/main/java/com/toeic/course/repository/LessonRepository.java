package com.toeic.course.repository;

import com.toeic.course.domain.Lesson;
import com.toeic.course.domain.enumeration.LessonType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Lesson entity.
 */
@Repository
public interface LessonRepository extends JpaRepository<Lesson, Long> {
    @Query(
        value = "select lesson from Lesson lesson left join fetch lesson.chapter",
        countQuery = "select count(lesson) from Lesson lesson"
    )
    Page<Lesson> findAllWithToOneRelationships(Pageable pageable);

    @Query("select lesson from Lesson lesson left join fetch lesson.chapter where lesson.id =:id")
    Optional<Lesson> findOneWithToOneRelationships(@Param("id") Long id);

    interface CourseTotals {
        Number getLessonCount();
        Number getTotalSeconds();
    }

    @Query("select l from Lesson l join fetch l.chapter ch join fetch ch.course where l.id = :id")
    Optional<Lesson> findWithChapterAndCourseById(@Param("id") Long id);

    interface CurriculumLesson {
        Long getId();
        Long getChapterId();
        String getTitle();
        LessonType getLessonType();
        Integer getDurationSeconds();
        Boolean getIsFreePreview();
        Integer getSortOrder();
    }

    // Projection: the public curriculum must not load every lesson's content.
    @Query(
        "select l.id as id, l.chapter.id as chapterId, l.title as title, l.lessonType as lessonType, " +
        "l.durationSeconds as durationSeconds, l.isFreePreview as isFreePreview, l.sortOrder as sortOrder " +
        "from Lesson l where l.chapter.course.id = :courseId order by l.sortOrder, l.id"
    )
    List<CurriculumLesson> findCurriculumLessons(@Param("courseId") Long courseId);

    @Query("select l.id from Lesson l join l.chapter ch where ch.course.id = :courseId order by ch.sortOrder, ch.id, l.sortOrder, l.id")
    List<Long> findIdsByCourseIdInCurriculumOrder(@Param("courseId") Long courseId);

    @Query("select l.chapter.course.id from Lesson l where l.id = :id")
    Optional<Long> findCourseIdById(@Param("id") Long id);

    @Query(
        "select count(l) as lessonCount, coalesce(sum(l.durationSeconds), 0) as totalSeconds from Lesson l where l.chapter.course.id = :courseId"
    )
    CourseTotals sumTotalsByCourseId(@Param("courseId") Long courseId);
}
