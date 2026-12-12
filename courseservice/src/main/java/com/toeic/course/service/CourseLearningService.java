package com.toeic.course.service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.toeic.course.domain.Course;
import com.toeic.course.domain.CourseEnrollment;
import com.toeic.course.domain.Lesson;
import com.toeic.course.domain.LessonProgress;
import com.toeic.course.domain.enumeration.EnrollmentSource;
import com.toeic.course.domain.enumeration.EnrollmentStatus;
import com.toeic.course.repository.ChapterRepository;
import com.toeic.course.repository.CourseEnrollmentRepository;
import com.toeic.course.repository.CourseRepository;
import com.toeic.course.repository.LessonProgressRepository;
import com.toeic.course.repository.LessonRepository;
import com.toeic.course.security.AuthoritiesConstants;
import com.toeic.course.security.SecurityUtils;
import com.toeic.course.service.dto.CourseCurriculumDTO;
import com.toeic.course.service.dto.CourseProgressDTO;
import com.toeic.course.service.dto.LessonContentDTO;
import com.toeic.course.service.dto.LessonProgressDTO;
import com.toeic.course.service.dto.LessonProgressUpdateDTO;
import com.toeic.course.service.dto.MyEnrollmentDTO;
import com.toeic.course.service.mapper.LessonProgressMapper;
import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Learner-facing course flows. Access rule: a lesson is learnable when it is a free preview, its course is free,
 * the user bought the course (PURCHASE enrollment, permanent), or the user holds an active VIP subscription.
 * Only PURCHASE enrollments grant access by themselves; SUBSCRIPTION/FREE ones just keep "my courses" and progress.
 * Methods that call subscriptionservice are deliberately not transactional.
 */
@Service
public class CourseLearningService {

    // Public view only. Same 60s staleness as the frontend's page revalidation, so admin edits need no eviction.
    private final Cache<String, CourseCurriculumDTO> curricula = Caffeine.newBuilder()
        .maximumSize(500)
        .expireAfterWrite(Duration.ofSeconds(60))
        .build();

    private final CourseRepository courseRepository;
    private final ChapterRepository chapterRepository;
    private final LessonRepository lessonRepository;
    private final CourseEnrollmentRepository courseEnrollmentRepository;
    private final LessonProgressRepository lessonProgressRepository;
    private final LessonProgressMapper lessonProgressMapper;
    private final SubscriptionClient subscriptionClient;
    private final MediaUrlSigner mediaUrlSigner;

    public CourseLearningService(
        CourseRepository courseRepository,
        ChapterRepository chapterRepository,
        LessonRepository lessonRepository,
        CourseEnrollmentRepository courseEnrollmentRepository,
        LessonProgressRepository lessonProgressRepository,
        LessonProgressMapper lessonProgressMapper,
        SubscriptionClient subscriptionClient,
        MediaUrlSigner mediaUrlSigner
    ) {
        this.courseRepository = courseRepository;
        this.chapterRepository = chapterRepository;
        this.lessonRepository = lessonRepository;
        this.courseEnrollmentRepository = courseEnrollmentRepository;
        this.lessonProgressRepository = lessonProgressRepository;
        this.lessonProgressMapper = lessonProgressMapper;
        this.subscriptionClient = subscriptionClient;
        this.mediaUrlSigner = mediaUrlSigner;
    }

    public CourseCurriculumDTO getCurriculum(String slug) {
        if (isAdmin()) {
            return buildCurriculum(courseRepository.findBySlug(slug), slug);
        }
        return curricula.get(slug, key -> buildCurriculum(courseRepository.findBySlugAndIsPublishedTrue(key), key));
    }

    private CourseCurriculumDTO buildCurriculum(Optional<Course> found, String slug) {
        Course course = found.orElseThrow(() -> new EntityNotFoundException("Khóa học không tồn tại: " + slug));

        Map<Long, List<CourseCurriculumDTO.LessonItem>> lessonsByChapter = new HashMap<>();
        int totalDurationSeconds = 0;
        List<LessonRepository.CurriculumLesson> lessons = lessonRepository.findCurriculumLessons(course.getId());
        for (LessonRepository.CurriculumLesson lesson : lessons) {
            lessonsByChapter
                .computeIfAbsent(lesson.getChapterId(), chapterId -> new ArrayList<>())
                .add(
                    new CourseCurriculumDTO.LessonItem(
                        lesson.getId(),
                        lesson.getTitle(),
                        lesson.getLessonType(),
                        lesson.getDurationSeconds(),
                        lesson.getIsFreePreview(),
                        lesson.getSortOrder()
                    )
                );
            totalDurationSeconds += lesson.getDurationSeconds() != null ? lesson.getDurationSeconds() : 0;
        }

        List<CourseCurriculumDTO.ChapterItem> chapters = chapterRepository
            .findByCourseIdOrderBySortOrderAscIdAsc(course.getId())
            .stream()
            .map(chapter ->
                new CourseCurriculumDTO.ChapterItem(
                    chapter.getId(),
                    chapter.getTitle(),
                    chapter.getDescription(),
                    chapter.getSortOrder(),
                    lessonsByChapter.getOrDefault(chapter.getId(), List.of())
                )
            )
            .toList();

        return new CourseCurriculumDTO(
            course.getId(),
            course.getCode(),
            course.getTitle(),
            course.getSlug(),
            course.getDescription(),
            course.getPrice(),
            course.getDiscountPrice(),
            course.getThumbnailUrl(),
            course.getLevel(),
            lessons.size(),
            totalDurationSeconds,
            chapters
        );
    }

    /**
     * Idempotent: an existing enrollment (any status) is returned unchanged, so admin cancellations stick.
     */
    public MyEnrollmentDTO enroll(Long courseId) {
        String userId = currentUserId();
        Course course = courseRepository
            .findByIdAndIsPublishedTrue(courseId)
            .orElseThrow(() -> new EntityNotFoundException("Khóa học không tồn tại hoặc chưa mở: " + courseId));

        Optional<CourseEnrollment> existing = courseEnrollmentRepository.findByUserIdAndCourseId(userId, courseId);
        if (existing.isPresent()) {
            return toMyEnrollment(existing.orElseThrow(), course);
        }

        requireFullAccess(userId, course);
        CourseEnrollment enrollment = new CourseEnrollment()
            .userId(userId)
            .course(course)
            .source(isFree(course) ? EnrollmentSource.FREE : EnrollmentSource.SUBSCRIPTION)
            .status(EnrollmentStatus.ACTIVE)
            .enrolledAt(Instant.now());
        try {
            return toMyEnrollment(courseEnrollmentRepository.save(enrollment), course);
        } catch (DataIntegrityViolationException concurrentEnroll) {
            return courseEnrollmentRepository
                .findByUserIdAndCourseId(userId, courseId)
                .map(winner -> toMyEnrollment(winner, course))
                .orElseThrow(() -> concurrentEnroll);
        }
    }

    @Transactional(readOnly = true)
    public Page<MyEnrollmentDTO> getMyEnrollments(Pageable pageable) {
        return courseEnrollmentRepository
            .findMyEnrollments(currentUserId(), pageable)
            .map(view ->
                new MyEnrollmentDTO(
                    view.getId(),
                    view.getStatus(),
                    view.getEnrolledAt(),
                    view.getCourseId(),
                    view.getCourseTitle(),
                    view.getCourseSlug(),
                    view.getCourseThumbnailUrl()
                )
            );
    }

    public LessonContentDTO getLessonContent(Long lessonId) {
        Lesson lesson = findLesson(lessonId);
        Course course = lesson.getChapter().getCourse();
        if (!isAdmin()) {
            if (!Boolean.TRUE.equals(course.getIsPublished())) {
                throw new EntityNotFoundException("Bài học không tồn tại: " + lessonId);
            }
            if (!Boolean.TRUE.equals(lesson.getIsFreePreview())) {
                requireFullAccess(currentUserId(), course);
            }
        }
        return new LessonContentDTO(
            lesson.getId(),
            course.getId(),
            lesson.getChapter().getId(),
            lesson.getTitle(),
            lesson.getLessonType(),
            mediaUrlSigner.signVideo(lesson.getVideoUrl()),
            lesson.getDurationSeconds(),
            mediaUrlSigner.signDocument(lesson.getDocumentUrl()),
            lesson.getContent(),
            lesson.getExamId()
        );
    }

    /**
     * Idempotent: a redelivered payment event leaves the same PURCHASE enrollment. Upgrades a VIP/free enrollment
     * in place (unique user+course) and reactivates a cancelled one.
     */
    @Transactional
    public void grantPurchase(String userId, Long courseId) {
        Course course = courseRepository
            .findById(courseId)
            .orElseThrow(() -> new EntityNotFoundException("Khóa học không tồn tại: " + courseId));
        CourseEnrollment enrollment = courseEnrollmentRepository
            .findByUserIdAndCourseId(userId, courseId)
            .orElseGet(() -> new CourseEnrollment().userId(userId).course(course).enrolledAt(Instant.now()));
        enrollment.status(EnrollmentStatus.ACTIVE).source(EnrollmentSource.PURCHASE).expiresAt(null);
        courseEnrollmentRepository.save(enrollment);
    }

    @Transactional
    public LessonProgressDTO saveProgress(Long lessonId, LessonProgressUpdateDTO update) {
        String userId = currentUserId();
        Lesson lesson = findLesson(lessonId);
        if (
            !isAdmin() &&
            !courseEnrollmentRepository.existsByUserIdAndCourseIdAndStatus(
                userId,
                lesson.getChapter().getCourse().getId(),
                EnrollmentStatus.ACTIVE
            )
        ) {
            throw new AccessDeniedException("Bạn chưa ghi danh khóa học này");
        }

        LessonProgress progress = lessonProgressRepository
            .findByUserIdAndLessonId(userId, lessonId)
            .orElseGet(() -> new LessonProgress().userId(userId).lesson(lesson).isCompleted(false));
        progress.record(update.lastWatchedSecond(), Boolean.TRUE.equals(update.completed()), Instant.now());
        return lessonProgressMapper.toDto(lessonProgressRepository.save(progress));
    }

    @Transactional(readOnly = true)
    public CourseProgressDTO getCourseProgress(Long courseId) {
        String userId = currentUserId();
        if (!courseRepository.existsById(courseId)) {
            throw new EntityNotFoundException("Khóa học không tồn tại: " + courseId);
        }
        List<Long> lessonIds = lessonRepository.findIdsByCourseIdInCurriculumOrder(courseId);
        Set<Long> completed = new HashSet<>(lessonProgressRepository.findCompletedLessonIdsByUserIdAndCourseId(userId, courseId));
        Long nextLessonId = lessonIds.stream().filter(id -> !completed.contains(id)).findFirst().orElse(null);
        boolean enrolled = courseEnrollmentRepository.existsByUserIdAndCourseIdAndStatus(userId, courseId, EnrollmentStatus.ACTIVE);
        return new CourseProgressDTO(courseId, enrolled, completed.size(), lessonIds.size(), nextLessonId);
    }

    private Lesson findLesson(Long lessonId) {
        return lessonRepository
            .findWithChapterAndCourseById(lessonId)
            .orElseThrow(() -> new EntityNotFoundException("Bài học không tồn tại: " + lessonId));
    }

    private void requireFullAccess(String userId, Course course) {
        if (isAdmin() || isFree(course) || hasPurchased(userId, course.getId())) {
            return;
        }
        if (!subscriptionClient.hasActiveSubscription(userId)) {
            throw new AccessDeniedException("Cần mua khóa học hoặc có gói VIP còn hạn để học khóa học này");
        }
    }

    private boolean hasPurchased(String userId, Long courseId) {
        return courseEnrollmentRepository.existsByUserIdAndCourseIdAndStatusAndSource(
            userId,
            courseId,
            EnrollmentStatus.ACTIVE,
            EnrollmentSource.PURCHASE
        );
    }

    private static boolean isFree(Course course) {
        BigDecimal effectivePrice = course.getDiscountPrice() != null ? course.getDiscountPrice() : course.getPrice();
        return effectivePrice.signum() == 0;
    }

    private static MyEnrollmentDTO toMyEnrollment(CourseEnrollment enrollment, Course course) {
        return new MyEnrollmentDTO(
            enrollment.getId(),
            enrollment.getStatus(),
            enrollment.getEnrolledAt(),
            course.getId(),
            course.getTitle(),
            course.getSlug(),
            course.getThumbnailUrl()
        );
    }

    private static String currentUserId() {
        return SecurityUtils.getCurrentUserLogin().orElseThrow(() -> new AccessDeniedException("Yêu cầu đăng nhập"));
    }

    private static boolean isAdmin() {
        return SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN);
    }
}
