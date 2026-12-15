package com.toeic.exam.service;

import com.toeic.exam.repository.ExamRepository;
import com.toeic.exam.security.AuthoritiesConstants;
import com.toeic.exam.security.SecurityUtils;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;

/**
 * Blocks VIP-only exams for non-members. Deliberately not transactional: the VIP check is an HTTP call.
 */
@Component
public class VipAccessGuard {

    public static final String VIP_ONLY_MESSAGE = "Đề thi này dành riêng cho thành viên VIP";

    private final ExamRepository examRepository;
    private final SubscriptionClient subscriptionClient;

    public VipAccessGuard(ExamRepository examRepository, SubscriptionClient subscriptionClient) {
        this.examRepository = examRepository;
        this.subscriptionClient = subscriptionClient;
    }

    public void requireVipForExam(Long examId) {
        requireVip(examRepository.findIsVipOnlyById(examId));
    }

    /**
     * An unknown VIP status (subscriptionservice down) is treated as "not VIP": the exam stays locked rather than leaking.
     */
    public void requireVip(Boolean vipOnly) {
        if (!Boolean.TRUE.equals(vipOnly) || SecurityUtils.hasCurrentUserThisAuthority(AuthoritiesConstants.ADMIN)) {
            return;
        }
        boolean vip = SecurityUtils.getCurrentUserLogin().map(subscriptionClient::hasActiveSubscription).map(Boolean.TRUE::equals).orElse(false);
        if (!vip) {
            throw new AccessDeniedException(VIP_ONLY_MESSAGE);
        }
    }
}
