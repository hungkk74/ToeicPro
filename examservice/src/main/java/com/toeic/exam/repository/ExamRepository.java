package com.toeic.exam.repository;

import com.toeic.exam.domain.Exam;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Exam entity.
 */
@Repository
public interface ExamRepository extends JpaRepository<Exam, Long> {
    boolean existsByIdAndIsPublishedTrue(Long id);

    @org.springframework.data.jpa.repository.Query("select e.isVipOnly from Exam e where e.id = :id")
    Boolean findIsVipOnlyById(@org.springframework.data.repository.query.Param("id") Long id);

    Page<Exam> findByIsPublishedTrue(Pageable pageable);

    // LIKE, not MATCH ... AGAINST: TiDB does not run MySQL full-text queries. Spring escapes % and _ in the keyword.
    Page<Exam> findByTitleContainingIgnoreCase(String keyword, Pageable pageable);

    Page<Exam> findByTitleContainingIgnoreCaseAndIsPublishedTrue(String keyword, Pageable pageable);
}
