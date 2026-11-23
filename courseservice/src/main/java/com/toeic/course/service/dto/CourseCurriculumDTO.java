package com.toeic.course.service.dto;

import com.toeic.course.domain.enumeration.CourseLevel;
import com.toeic.course.domain.enumeration.LessonType;
import java.math.BigDecimal;
import java.util.List;

/**
 * Public course page: course info plus the chapter/lesson outline, without any lesson content or media URLs.
 */
public record CourseCurriculumDTO(
    Long id,
    String code,
    String title,
    String slug,
    String description,
    BigDecimal price,
    BigDecimal discountPrice,
    String thumbnailUrl,
    CourseLevel level,
    int totalLessons,
    int totalDurationSeconds,
    List<ChapterItem> chapters
) {
    public record ChapterItem(Long id, String title, String description, Integer sortOrder, List<LessonItem> lessons) {}

    public record LessonItem(Long id, String title, LessonType lessonType, Integer durationSeconds, Boolean isFreePreview, Integer sortOrder) {}
}
