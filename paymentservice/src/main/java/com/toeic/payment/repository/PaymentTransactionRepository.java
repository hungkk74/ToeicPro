package com.toeic.payment.repository;

import com.toeic.payment.domain.PaymentTransaction;
import jakarta.persistence.QueryHint;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the PaymentTransaction entity.
 */
@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Long> {
    Optional<PaymentTransaction> findByOrderCode(String orderCode);

    // Serializes concurrent gateway callbacks for the same order so it is confirmed (and published) once.
    // Native "FOR UPDATE": @Lock(PESSIMISTIC_WRITE) emits "FOR UPDATE OF <alias>", which TiDB rejects.
    @QueryHints(@QueryHint(name = "jakarta.persistence.query.timeout", value = "5000"))
    @Query(value = "select * from payment_transaction where order_code = :orderCode for update", nativeQuery = true)
    Optional<PaymentTransaction> findByOrderCodeForUpdate(@Param("orderCode") String orderCode);
}
