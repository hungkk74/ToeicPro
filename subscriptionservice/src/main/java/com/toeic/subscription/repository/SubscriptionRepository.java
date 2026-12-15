package com.toeic.subscription.repository;

import com.toeic.subscription.domain.Subscription;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

/**
 * Spring Data JPA repository for the Subscription entity.
 */
@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    @Query(
        value = "select subscription from Subscription subscription left join fetch subscription.plan",
        countQuery = "select count(subscription) from Subscription subscription"
    )
    Page<Subscription> findAllWithToOneRelationships(Pageable pageable);

    @Query("select subscription from Subscription subscription left join fetch subscription.plan where subscription.id =:id")
    Optional<Subscription> findOneWithToOneRelationships(@Param("id") Long id);

    @Query("SELECT COUNT(s) > 0 FROM Subscription s WHERE s.userId = :userId AND s.status = com.toeic.subscription.domain.enumeration.SubscriptionStatus.ACTIVE AND s.expiresAt > :now")
    boolean hasActiveSubscription(@Param("userId") String userId, @Param("now")Instant now);

    @Transactional
    @Modifying
    @Query("UPDATE Subscription s SET s.status = com.toeic.subscription.domain.enumeration.SubscriptionStatus.EXPIRED WHERE s.status = com.toeic.subscription.domain.enumeration.SubscriptionStatus.ACTIVE AND s.expiresAt <= :now")
    int markExpired(@Param("now") Instant now);

    @EntityGraph(attributePaths = "plan")
    @Query("SELECT s FROM Subscription s WHERE s.status = com.toeic.subscription.domain.enumeration.SubscriptionStatus.ACTIVE AND s.email IS NOT NULL AND s.expiresAt > :now AND s.expiresAt <= :until ORDER BY s.id")
    List<Subscription> findExpiringBetween(@Param("now") Instant now, @Param("until") Instant until, Pageable pageable);

    boolean existsByUserId(String userId);

    @EntityGraph(attributePaths = "plan")
    Optional<Subscription> findFirstByUserIdOrderByExpiresAtDesc(String userId);
}


