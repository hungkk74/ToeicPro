package com.toeic.course.service.impl;

import com.toeic.course.domain.Course;
import com.toeic.course.repository.CourseRepository;
import com.toeic.course.repository.LessonRepository;
import com.toeic.course.security.AuthoritiesConstants;
import com.toeic.course.security.SecurityUtils;
import com.toeic.course.service.CourseService;
import com.toeic.course.service.dto.CourseDTO;
import com.toeic.course.service.mapper.CourseMapper;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service Implementation for managing {@link com.toeic.course.domain.Course}.
 */
@Service
@Transactional
public class CourseServiceImpl implements CourseService {

    private static final Logger LOG = LoggerFactory.getLogger(CourseServiceImpl.class);

    private final CourseRepository courseRepository;

    private final LessonRepository lessonRepository;

    private final CourseMapper courseMapper;

    public CourseServiceImpl(CourseRepository courseRepository, LessonRepository lessonRepository, CourseMapper courseMapper) {
        this.courseRepository = courseRepository;
        this.lessonRepository = lessonRepository;
        this.courseMapper = courseMapper;
    }

    @Override
    public CourseDTO save(CourseDTO courseDTO) {
        LOG.debug("Request to save Course : {}", courseDTO);
        Course course = courseMapper.toEntity(courseDTO);
        validatePricing(course);
        course = courseRepository.save(course);
        return courseMapper.toDto(course);
    }

    @Override
    public CourseDTO update(CourseDTO courseDTO) {
        LOG.debug("Request to update Course : {}", courseDTO);
        Course course = courseMapper.toEntity(courseDTO);
        validatePricing(course);
        course = courseRepository.save(course);
        return courseMapper.toDto(course);
    }

    @Override
    public Optional<CourseDTO> partialUpdate(CourseDTO courseDTO) {
        LOG.debug("Request to partially update Course : {}", courseDTO);

        return courseRepository
            .findById(courseDTO.getId())
            .map(existingCourse -> {
                courseMapper.partialUpdate(existingCourse, courseDTO);
                validatePricing(existingCourse);
                return existingCourse;
            })
            .map(courseRepository::save)
            .map(courseMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CourseDTO> findAll(Pageable pageable) {
        LOG.debug("Request to get all Courses");
        Page<Course> page = isAdmin() ? courseRepository.findAll(pageable) : courseRepository.findByIsPublishedTrue(pageable);
        return page.map(courseMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<CourseDTO> findOne(Long id) {
        LOG.debug("Request to get Course : {}", id);
        return (isAdmin() ? courseRepository.findById(id) : courseRepository.findByIdAndIsPublishedTrue(id)).map(courseMapper::toDto);
    }

    @Override
    public void delete(Long id) {
        LOG.debug("Request to delete Course : {}", id);
        courseRepository.deleteById(id);
    }

    @Override
    public void refreshTotals(Long courseId) {
        courseRepository
            .findById(courseId)
            .ifPresent(course -> {
                LessonRepository.CourseTotals totals = lessonRepository.sumTotalsByCourseId(courseId);
                course.setTotalLessons(totals.getLessonCount().intValue());
                course.setTotalDurationSeconds(totals.getTotalSeconds().intValue());
            });
    }

    private static void validatePricing(Course course) {
        if (course.getDiscountPrice() != null && course.getPrice() != null && course.getDiscountPrice().compareTo(course.getPrice()) > 0) {
            throw new IllegalArgumentException("Giá khuyến mãi không được lớn hơn giá gốc");
        }
    }

    private static boolean isAdmin() {
        return SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN);
    }
}
