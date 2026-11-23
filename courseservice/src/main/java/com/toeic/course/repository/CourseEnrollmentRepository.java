package com.toeic.course.repository;

import com.toeic.course.domain.CourseEnrollment;
import com.toeic.course.domain.enumeration.EnrollmentStatus;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the CourseEnrollment entity.
 */
@Repository
public interface CourseEnrollmentRepository extends JpaRepository<CourseEnrollment, Long> {
    default Optional<CourseEnrollment> findOneWithEagerRelationships(Long id) {
        return this.findOneWithToOneRelationships(id);
    }

    default List<CourseEnrollment> findAllWithEagerRelationships() {
        return this.findAllWithToOneRelationships();
    }

    default Page<CourseEnrollment> findAllWithEagerRelationships(Pageable pageable) {
        return this.findAllWithToOneRelationships(pageable);
    }

    @Query(
        value = "select courseEnrollment from CourseEnrollment courseEnrollment left join fetch courseEnrollment.course",
        countQuery = "select count(courseEnrollment) from CourseEnrollment courseEnrollment"
    )
    Page<CourseEnrollment> findAllWithToOneRelationships(Pageable pageable);

    @Query("select courseEnrollment from CourseEnrollment courseEnrollment left join fetch courseEnrollment.course")
    List<CourseEnrollment> findAllWithToOneRelationships();

    @Query(
        "select courseEnrollment from CourseEnrollment courseEnrollment left join fetch courseEnrollment.course where courseEnrollment.id =:id"
    )
    Optional<CourseEnrollment> findOneWithToOneRelationships(@Param("id") Long id);

    interface MyEnrollmentView {
        Long getId();
        EnrollmentStatus getStatus();
        Instant getEnrolledAt();
        Long getCourseId();
        String getCourseTitle();
        String getCourseSlug();
        String getCourseThumbnailUrl();
    }

    Optional<CourseEnrollment> findByUserIdAndCourseId(String userId, Long courseId);

    boolean existsByUserIdAndCourseIdAndStatus(String userId, Long courseId, EnrollmentStatus status);

    @Query(
        value = "select e.id as id, e.status as status, e.enrolledAt as enrolledAt, c.id as courseId, c.title as courseTitle, " +
        "c.slug as courseSlug, c.thumbnailUrl as courseThumbnailUrl " +
        "from CourseEnrollment e join e.course c where e.userId = :userId order by e.enrolledAt desc",
        countQuery = "select count(e) from CourseEnrollment e where e.userId = :userId"
    )
    Page<MyEnrollmentView> findMyEnrollments(@Param("userId") String userId, Pageable pageable);
}
