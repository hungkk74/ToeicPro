package com.toeic.course.service.dto;

import com.toeic.course.domain.enumeration.LessonType;

/**
 * Learnable lesson content, returned only to users allowed to study the lesson.
 */
public record LessonContentDTO(
    Long id,
    Long courseId,
    Long chapterId,
    String title,
    LessonType lessonType,
    String videoUrl,
    Integer durationSeconds,
    String documentUrl,
    String content,
    Long examId
) {}
