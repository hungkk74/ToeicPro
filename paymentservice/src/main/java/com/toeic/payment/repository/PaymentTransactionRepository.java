package com.toeic.payment.repository;

import com.toeic.payment.domain.PaymentTransaction;
import jakarta.persistence.QueryHint;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Limit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * Spring Data JPA repository for the PaymentTransaction entity.
 */
@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByOrderCode(String orderCode);

    Page<PaymentTransaction> findByUserIdAndPlanIdIsNotNullOrderByCreatedAtDesc(String userId, Pageable pageable);

    // Serializes concurrent gateway callbacks for the same order so it is confirmed (and published) once.
    // Native "FOR UPDATE": @Lock(PESSIMISTIC_WRITE) emits "FOR UPDATE OF <alias>", which TiDB rejects.
    @QueryHints(@QueryHint(name = "jakarta.persistence.query.timeout", value = "5000"))
    @Query(value = "select * from payment_transaction where order_code = :orderCode for update", nativeQuery = true)
    Optional<PaymentTransaction> findByOrderCodeForUpdate(@Param("orderCode") String orderCode);

    @Query(
        "select t from PaymentTransaction t where t.status = com.toeic.payment.domain.enumeration.PaymentStatus.SUCCESS" +
        " and t.eventPublishedAt is null and coalesce(t.paymentTime, t.createdAt) < :before order by t.id"
    )
    List<PaymentTransaction> findUnpublishedSuccess(@Param("before") Instant before, Limit limit);

    @Transactional
    @Modifying
    @Query("update PaymentTransaction t set t.eventPublishedAt = :at where t.orderCode = :orderCode")
    void markEventPublished(@Param("orderCode") String orderCode, @Param("at") Instant at);
}
