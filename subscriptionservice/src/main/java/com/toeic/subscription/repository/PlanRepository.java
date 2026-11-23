package com.toeic.subscription.repository;

import com.toeic.subscription.domain.Plan;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the Plan entity.
 */
@Repository
public interface PlanRepository extends JpaRepository<Plan, Long> {
    Page<Plan> findByIsActiveTrue(Pageable pageable);

    Optional<Plan> findByIdAndIsActiveTrue(Long id);
}
