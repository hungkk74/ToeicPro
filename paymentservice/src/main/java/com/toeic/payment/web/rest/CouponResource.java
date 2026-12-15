package com.toeic.payment.web.rest;

import com.toeic.payment.domain.Coupon;
import com.toeic.payment.security.AuthoritiesConstants;
import com.toeic.payment.service.CouponService;
import com.toeic.payment.service.dto.CouponDTO;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/**
 * Coupons live under /payment-transactions so the existing gateway route covers them.
 */
@RestController
@RequestMapping("/api/payment-transactions/coupons")
public class CouponResource {

    private final CouponService couponService;

    public CouponResource(CouponService couponService) {
        this.couponService = couponService;
    }

    @GetMapping("")
    @PreAuthorize("hasAuthority(\"" + AuthoritiesConstants.ADMIN + "\")")
    public List<CouponDTO> list(Pageable pageable) {
        Page<CouponDTO> page = couponService.findAll(pageable);
        return page.getContent();
    }

    @PostMapping("")
    @PreAuthorize("hasAuthority(\"" + AuthoritiesConstants.ADMIN + "\")")
    public ResponseEntity<CouponDTO> create(@Valid @RequestBody CouponDTO dto) {
        return ResponseEntity.status(201).body(couponService.create(dto));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasAuthority(\"" + AuthoritiesConstants.ADMIN + "\")")
    public CouponDTO setActive(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        return couponService.setActive(id, Boolean.TRUE.equals(body.get("active")));
    }

    /**
     * Lets the checkout page show the discount before paying; any signed-in user may ask.
     */
    @GetMapping("/check")
    public Map<String, Object> check(@RequestParam String code) {
        Coupon coupon = couponService.requireUsable(code);
        return Map.of("code", coupon.getCode(), "percentOff", coupon.getPercentOff());
    }
}
