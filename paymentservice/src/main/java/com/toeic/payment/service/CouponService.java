package com.toeic.payment.service;

import com.toeic.payment.domain.Coupon;
import com.toeic.payment.repository.CouponRepository;
import com.toeic.payment.service.dto.CouponDTO;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.Locale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CouponService {

    private final CouponRepository couponRepository;

    public CouponService(CouponRepository couponRepository) {
        this.couponRepository = couponRepository;
    }

    public static String normalize(String code) {
        return code.trim().toUpperCase(Locale.ROOT);
    }

    /**
     * @throws ResponseStatusException 400 when the code is unknown, inactive, expired or used up
     */
    @Transactional(readOnly = true)
    public Coupon requireUsable(String code) {
        return couponRepository
            .findByCode(normalize(code))
            .filter(coupon -> coupon.isUsableAt(Instant.now()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã giảm giá không hợp lệ hoặc đã hết hạn"));
    }

    @Transactional(readOnly = true)
    public Page<CouponDTO> findAll(Pageable pageable) {
        return couponRepository.findAll(pageable).map(CouponService::toDto);
    }

    @Transactional
    public CouponDTO create(CouponDTO dto) {
        String code = normalize(dto.code());
        if (couponRepository.findByCode(code).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã giảm giá đã tồn tại");
        }
        Coupon coupon = new Coupon();
        coupon.setCode(code);
        coupon.setPercentOff(dto.percentOff());
        coupon.setMaxUses(dto.maxUses());
        coupon.setExpiresAt(dto.expiresAt());
        coupon.setActive(dto.active());
        return toDto(couponRepository.save(coupon));
    }

    @Transactional
    public CouponDTO setActive(Long id, boolean active) {
        Coupon coupon = couponRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Không tìm thấy mã giảm giá: " + id));
        coupon.setActive(active);
        return toDto(coupon);
    }

    private static CouponDTO toDto(Coupon c) {
        return new CouponDTO(c.getId(), c.getCode(), c.getPercentOff(), c.getMaxUses(), c.getUsedCount(), c.getExpiresAt(), c.isActive());
    }
}
