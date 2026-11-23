package com.toeic.course.service.dto;

/**
 * Current user's progress in a course; {@code nextLessonId} is the first unfinished lesson in curriculum order.
 */
public record CourseProgressDTO(Long courseId, boolean enrolled, int completedLessons, int totalLessons, Long nextLessonId) {}
