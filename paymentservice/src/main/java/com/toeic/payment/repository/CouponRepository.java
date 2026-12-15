package com.toeic.payment.repository;

import com.toeic.payment.domain.Coupon;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CouponRepository extends JpaRepository<Coupon, Long> {
    Optional<Coupon> findByCode(String code);

    @Modifying
    @Query("update Coupon c set c.usedCount = c.usedCount + 1 where c.code = :code")
    void incrementUsed(@Param("code") String code);
}
