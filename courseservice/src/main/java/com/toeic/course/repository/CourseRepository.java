package com.toeic.course.repository;

import com.toeic.course.domain.Course;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Course entity.
 */
@Repository
public interface CourseRepository extends JpaRepository<Course, Long> {
    Page<Course> findByIsPublishedTrue(Pageable pageable);

    Optional<Course> findByIdAndIsPublishedTrue(Long id);

    Optional<Course> findBySlug(String slug);

    Optional<Course> findBySlugAndIsPublishedTrue(String slug);
}
