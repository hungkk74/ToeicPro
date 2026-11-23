package com.toeic.course.service.impl;

import com.toeic.course.domain.Lesson;
import com.toeic.course.repository.ChapterRepository;
import com.toeic.course.repository.LessonRepository;
import com.toeic.course.service.CourseService;
import com.toeic.course.service.LessonService;
import com.toeic.course.service.dto.LessonDTO;
import com.toeic.course.service.mapper.LessonMapper;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Stream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

/**
 * Service Implementation for managing {@link com.toeic.course.domain.Lesson}.
 */
@Service
@Transactional
public class LessonServiceImpl implements LessonService {

    private static final Logger LOG = LoggerFactory.getLogger(LessonServiceImpl.class);

    private final LessonRepository lessonRepository;

    private final ChapterRepository chapterRepository;

    private final CourseService courseService;

    private final LessonMapper lessonMapper;

    public LessonServiceImpl(
        LessonRepository lessonRepository,
        ChapterRepository chapterRepository,
        CourseService courseService,
        LessonMapper lessonMapper
    ) {
        this.lessonRepository = lessonRepository;
        this.chapterRepository = chapterRepository;
        this.courseService = courseService;
        this.lessonMapper = lessonMapper;
    }

    @Override
    public LessonDTO save(LessonDTO lessonDTO) {
        LOG.debug("Request to save Lesson : {}", lessonDTO);
        Lesson lesson = lessonMapper.toEntity(lessonDTO);
        validateContent(lesson);
        lesson = lessonRepository.save(lesson);
        refreshCourseTotals(null, lesson);
        return lessonMapper.toDto(lesson);
    }

    @Override
    public LessonDTO update(LessonDTO lessonDTO) {
        LOG.debug("Request to update Lesson : {}", lessonDTO);
        Long previousCourseId = lessonRepository.findCourseIdById(lessonDTO.getId()).orElse(null);
        Lesson lesson = lessonMapper.toEntity(lessonDTO);
        validateContent(lesson);
        lesson = lessonRepository.save(lesson);
        refreshCourseTotals(previousCourseId, lesson);
        return lessonMapper.toDto(lesson);
    }

    @Override
    public Optional<LessonDTO> partialUpdate(LessonDTO lessonDTO) {
        LOG.debug("Request to partially update Lesson : {}", lessonDTO);
        Long previousCourseId = lessonRepository.findCourseIdById(lessonDTO.getId()).orElse(null);

        return lessonRepository
            .findById(lessonDTO.getId())
            .map(existingLesson -> {
                lessonMapper.partialUpdate(existingLesson, lessonDTO);
                validateContent(existingLesson);
                return existingLesson;
            })
            .map(lessonRepository::save)
            .map(saved -> {
                refreshCourseTotals(previousCourseId, saved);
                return lessonMapper.toDto(saved);
            });
    }

    @Override
    @Transactional(readOnly = true)
    public Page<LessonDTO> findAll(Pageable pageable) {
        LOG.debug("Request to get all Lessons");
        return lessonRepository.findAll(pageable).map(lessonMapper::toDto);
    }

    public Page<LessonDTO> findAllWithEagerRelationships(Pageable pageable) {
        return lessonRepository.findAllWithEagerRelationships(pageable).map(lessonMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<LessonDTO> findOne(Long id) {
        LOG.debug("Request to get Lesson : {}", id);
        return lessonRepository.findOneWithEagerRelationships(id).map(lessonMapper::toDto);
    }

    @Override
    public void delete(Long id) {
        LOG.debug("Request to delete Lesson : {}", id);
        Optional<Long> courseId = lessonRepository.findCourseIdById(id);
        lessonRepository.deleteById(id);
        courseId.ifPresent(courseService::refreshTotals);
    }

    // A lesson moved to a chapter of another course changes the totals of both courses.
    private void refreshCourseTotals(Long previousCourseId, Lesson lesson) {
        Long currentCourseId = chapterRepository.findCourseIdById(lesson.getChapter().getId()).orElse(null);
        Stream.of(previousCourseId, currentCourseId).filter(Objects::nonNull).distinct().forEach(courseService::refreshTotals);
    }

    private static void validateContent(Lesson lesson) {
        String missing = switch (lesson.getLessonType()) {
            case VIDEO -> StringUtils.hasText(lesson.getVideoUrl()) && lesson.getDurationSeconds() != null && lesson.getDurationSeconds() > 0
                ? null
                : "Bài VIDEO cần videoUrl và durationSeconds > 0";
            case DOCUMENT -> StringUtils.hasText(lesson.getDocumentUrl()) ? null : "Bài DOCUMENT cần documentUrl";
            case QUIZ -> lesson.getExamId() != null ? null : "Bài QUIZ cần examId (đề thi bên examservice)";
        };
        if (missing != null) {
            throw new IllegalArgumentException(missing);
        }
    }
}
