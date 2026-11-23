package com.toeic.course.repository;

import com.toeic.course.domain.Lesson;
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
    default Optional<Lesson> findOneWithEagerRelationships(Long id) {
        return this.findOneWithToOneRelationships(id);
    }

    default List<Lesson> findAllWithEagerRelationships() {
        return this.findAllWithToOneRelationships();
    }

    default Page<Lesson> findAllWithEagerRelationships(Pageable pageable) {
        return this.findAllWithToOneRelationships(pageable);
    }

    @Query(
        value = "select lesson from Lesson lesson left join fetch lesson.chapter",
        countQuery = "select count(lesson) from Lesson lesson"
    )
    Page<Lesson> findAllWithToOneRelationships(Pageable pageable);

    @Query("select lesson from Lesson lesson left join fetch lesson.chapter")
    List<Lesson> findAllWithToOneRelationships();

    @Query("select lesson from Lesson lesson left join fetch lesson.chapter where lesson.id =:id")
    Optional<Lesson> findOneWithToOneRelationships(@Param("id") Long id);

    interface CourseTotals {
        Number getLessonCount();
        Number getTotalSeconds();
    }

    @Query("select l from Lesson l join fetch l.chapter ch join fetch ch.course where l.id = :id")
    Optional<Lesson> findWithChapterAndCourseById(@Param("id") Long id);

    List<Lesson> findByChapterCourseIdOrderBySortOrderAscIdAsc(Long courseId);

    @Query("select l.id from Lesson l join l.chapter ch where ch.course.id = :courseId order by ch.sortOrder, ch.id, l.sortOrder, l.id")
    List<Long> findIdsByCourseIdInCurriculumOrder(@Param("courseId") Long courseId);

    @Query("select l.chapter.course.id from Lesson l where l.id = :id")
    Optional<Long> findCourseIdById(@Param("id") Long id);

    @Query(
        "select count(l) as lessonCount, coalesce(sum(l.durationSeconds), 0) as totalSeconds from Lesson l where l.chapter.course.id = :courseId"
    )
    CourseTotals sumTotalsByCourseId(@Param("courseId") Long courseId);
}
