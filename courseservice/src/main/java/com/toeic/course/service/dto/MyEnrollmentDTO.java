package com.toeic.course.service.dto;

import com.toeic.course.domain.enumeration.EnrollmentStatus;
import java.time.Instant;

/**
 * An enrollment of the current user, with the course summary needed for a "my courses" list.
 */
public record MyEnrollmentDTO(
    Long id,
    EnrollmentStatus status,
    Instant enrolledAt,
    Long courseId,
    String courseTitle,
    String courseSlug,
    String courseThumbnailUrl
) {}
