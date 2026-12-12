package com.toeic.exam.service;

import com.toeic.exam.domain.Exam;
import com.toeic.exam.domain.Part;
import com.toeic.exam.domain.Question;
import com.toeic.exam.domain.QuestionGroup;
import com.toeic.exam.domain.enumeration.AttemptStatus;
import com.toeic.exam.repository.ExamRepository;
import com.toeic.exam.repository.PartRepository;
import com.toeic.exam.repository.QuestionGroupRepository;
import com.toeic.exam.repository.QuestionRepository;
import com.toeic.exam.security.AuthoritiesConstants;
import com.toeic.exam.security.SecurityUtils;
import com.toeic.exam.service.dto.ExamDTO;
import com.toeic.exam.service.dto.take.ExamTakeDTO;
import com.toeic.exam.service.mapper.ExamMapper;
import com.toeic.exam.service.util.ExamTakeDtoBuilder;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityNotFoundException;
import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

/**
// Service điều phối quản lý {@link com.toeic.exam.domain.Exam}.
 */
@Service
@Transactional
public class ExamService {

    private static final Logger LOG = LoggerFactory.getLogger(ExamService.class);

    private final ExamRepository examRepository;
    private final ExamMapper examMapper;
    private final PartRepository partRepository;
    private final QuestionGroupRepository questionGroupRepository;
    private final QuestionRepository questionRepository;
    private final ExamTakeDtoBuilder examTakeDtoBuilder;
    private final EntityManager entityManager;
    private final FileStorageService fileStorageService;

    public ExamService(
        ExamRepository examRepository,
        ExamMapper examMapper,
        PartRepository partRepository,
        QuestionGroupRepository questionGroupRepository,
        QuestionRepository questionRepository,
        ExamTakeDtoBuilder examTakeDtoBuilder,
        EntityManager entityManager,
        FileStorageService fileStorageService
    ) {
        this.examRepository = examRepository;
        this.examMapper = examMapper;
        this.partRepository = partRepository;
        this.questionGroupRepository = questionGroupRepository;
        this.questionRepository = questionRepository;
        this.examTakeDtoBuilder = examTakeDtoBuilder;
        this.entityManager = entityManager;
        this.fileStorageService = fileStorageService;
    }

    public ExamDTO save(ExamDTO examDTO) {
        LOG.debug("Request to save Exam : {}", examDTO);
        Exam exam = examMapper.toEntity(examDTO);
        exam = examRepository.save(exam);
        return examMapper.toDto(exam);
    }

    @CacheEvict(cacheNames = "examTake", key = "#examDTO.id")
    public ExamDTO update(ExamDTO examDTO) {
        LOG.debug("Request to update Exam : {}", examDTO);
        Exam exam = examMapper.toEntity(examDTO);
        exam = examRepository.save(exam);
        return examMapper.toDto(exam);
    }

    @CacheEvict(cacheNames = "examTake", key = "#examDTO.id")
    public Optional<ExamDTO> partialUpdate(ExamDTO examDTO) {
        LOG.debug("Request to partially update Exam : {}", examDTO);

        return examRepository
            .findById(examDTO.getId())
            .map(existingExam -> {
                examMapper.partialUpdate(existingExam, examDTO);
                return existingExam;
            })
            .map(examRepository::save)
            .map(examMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<ExamDTO> findAll(Pageable pageable) {
        LOG.debug("Request to get all Exams");
        if (SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN)) {
            return examRepository.findAll(pageable).map(examMapper::toDto);
        }
        return examRepository.findByIsPublishedTrue(pageable).map(examMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Page<ExamDTO> search(String keyword, Pageable pageable) {
        LOG.debug("Request to search Exams by keyword : {}", keyword);
        if (keyword == null || keyword.isBlank()) {
            return findAll(pageable);
        }
        Page<Exam> page = SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN)
            ? examRepository.findByTitleContainingIgnoreCase(keyword.trim(), pageable)
            : examRepository.findByTitleContainingIgnoreCaseAndIsPublishedTrue(keyword.trim(), pageable);
        return page.map(examMapper::toDto);
    }

    @Transactional(readOnly = true)
    public Optional<ExamDTO> findOne(Long id) {
        LOG.debug("Request to get Exam : {}", id);
        return examRepository
            .findById(id)
            .filter(exam -> SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN) || Boolean.TRUE.equals(exam.getIsPublished()))
            .map(examMapper::toDto);
    }

    @CacheEvict(cacheNames = "examTake", key = "#id")
    public void delete(Long id) {
        LOG.debug("Request to delete Exam : {}", id);

        boolean hasCompletedAttempts = !entityManager.createQuery(
            "SELECT a.id FROM ExamAttempt a WHERE a.exam.id = :examId AND a.status = :status",
            Long.class
        ).setParameter("examId", id).setParameter("status", AttemptStatus.COMPLETED).setMaxResults(1).getResultList().isEmpty();
        if (hasCompletedAttempts) {
            throw new IllegalStateException(
                "Đề thi đã có học viên nộp bài, không thể xóa để tránh mất lịch sử điểm. Hãy ẩn đề (isPublished = false)."
            );
        }

        // 1. Thu thập danh sách file URLs/keys trên R2 trước khi xóa dữ liệu DB bằng 1 native UNION query
        String fileUrlsSql = """
            SELECT e.audio_full_url AS url FROM exam e WHERE e.id = :examId AND e.audio_full_url IS NOT NULL
            UNION
            SELECT g.audio_url AS url FROM question_group g JOIN part p ON g.part_id = p.id WHERE p.exam_id = :examId AND g.audio_url IS NOT NULL
            UNION
            SELECT g.image_url AS url FROM question_group g JOIN part p ON g.part_id = p.id WHERE p.exam_id = :examId AND g.image_url IS NOT NULL
            UNION
            SELECT q.audio_url AS url FROM question q JOIN part p ON q.part_id = p.id WHERE p.exam_id = :examId AND q.audio_url IS NOT NULL
            UNION
            SELECT q.image_url AS url FROM question q JOIN part p ON q.part_id = p.id WHERE p.exam_id = :examId AND q.image_url IS NOT NULL
            """;
        @SuppressWarnings("unchecked")
        List<String> fileList = entityManager.createNativeQuery(fileUrlsSql)
            .setParameter("examId", id)
            .getResultList();
        Set<String> filesToDelete = new HashSet<>(fileList);

        // 2. Xóa các thực thể con theo thứ tự khóa ngoại trong DB (tách subquery tránh lock/lỗi MySQL)
        List<Long> attemptIds = entityManager.createQuery(
            "SELECT a.id FROM ExamAttempt a WHERE a.exam.id = :examId",
            Long.class
        ).setParameter("examId", id).getResultList();

        if (!attemptIds.isEmpty()) {
            entityManager.createQuery("DELETE FROM UserAnswer u WHERE u.examAttempt.id IN :attemptIds")
                .setParameter("attemptIds", attemptIds)
                .executeUpdate();
        }

        entityManager.createQuery("DELETE FROM ExamAttempt a WHERE a.exam.id = :examId")
            .setParameter("examId", id)
            .executeUpdate();

        entityManager.createQuery("DELETE FROM Question q WHERE q.part.id IN (SELECT p.id FROM Part p WHERE p.exam.id = :examId)")
            .setParameter("examId", id)
            .executeUpdate();

        entityManager.createQuery("DELETE FROM QuestionGroup g WHERE g.part.id IN (SELECT p.id FROM Part p WHERE p.exam.id = :examId)")
            .setParameter("examId", id)
            .executeUpdate();

        entityManager.createQuery("DELETE FROM Part p WHERE p.exam.id = :examId")
            .setParameter("examId", id)
            .executeUpdate();

        examRepository.deleteById(id);
        examRepository.flush();

        // Imports may reuse a URL across exams: keep every file that is still referenced.
        if (!filesToDelete.isEmpty()) {
            String stillUsedSql = """
                SELECT audio_full_url FROM exam WHERE audio_full_url IN (:urls)
                UNION
                SELECT audio_url FROM question_group WHERE audio_url IN (:urls)
                UNION
                SELECT image_url FROM question_group WHERE image_url IN (:urls)
                UNION
                SELECT audio_url FROM question WHERE audio_url IN (:urls)
                UNION
                SELECT image_url FROM question WHERE image_url IN (:urls)
                """;
            @SuppressWarnings("unchecked")
            List<String> stillUsed = entityManager.createNativeQuery(stillUsedSql).setParameter("urls", filesToDelete).getResultList();
            stillUsed.forEach(filesToDelete::remove);
        }

        // 3. Sau khi commit DB thành công, kích hoạt async xóa file trên R2 (không block và không gọi HTTP trong transaction)
        if (!filesToDelete.isEmpty()) {
            if (TransactionSynchronizationManager.isSynchronizationActive()) {
                TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        fileStorageService.deleteFilesAsync(filesToDelete);
                    }
                });
            } else {
                fileStorageService.deleteFilesAsync(filesToDelete);
            }
        }
    }

    @Cacheable(cacheNames = "examTake", key = "#examId", sync = true)
    @Transactional(readOnly = true)
    public ExamTakeDTO getExamForTaking(Long examId) {
        LOG.debug("Request to get exam for taking: {}", examId);

        Exam exam = examRepository.findById(examId)
            .filter(e -> Boolean.TRUE.equals(e.getIsPublished()))
            .orElseThrow(() -> new EntityNotFoundException("Đề thi không tồn tại hoặc chưa được công bố: " + examId));

        List<Question> questions = questionRepository.findByExamIdOrderByQuestionNumberAsc(examId);
        List<QuestionGroup> groups = questionGroupRepository.findByExamId(examId);
        List<Part> parts = partRepository.findByExamIdOrderByPartNumberAsc(examId);

        return examTakeDtoBuilder.build(exam, parts, groups, questions);
    }
}
