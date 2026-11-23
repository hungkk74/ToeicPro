package com.toeic.subscription.service.impl;

import com.toeic.subscription.domain.Plan;
import com.toeic.subscription.domain.Subscription;
import com.toeic.subscription.repository.PlanRepository;
import com.toeic.subscription.repository.SubscriptionRepository;
import com.toeic.subscription.service.SubscriptionService;
import com.toeic.subscription.service.dto.MySubscriptionDTO;
import com.toeic.subscription.service.dto.SubscriptionDTO;
import com.toeic.subscription.service.mapper.SubscriptionMapper;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.toeic.subscription.domain.PaymentTransaction;
import com.toeic.subscription.domain.enumeration.PaymentGateway;
import com.toeic.subscription.domain.enumeration.PaymentStatus;
import com.toeic.subscription.domain.enumeration.SubscriptionStatus;
import com.toeic.subscription.repository.PaymentTransactionRepository;
import com.toeic.subscription.service.dto.PaymentCompletedEvent;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

/**
 * Service Implementation for managing {@link com.toeic.subscription.domain.Subscription}.
 */
@Service
@Transactional
public class SubscriptionServiceImpl implements SubscriptionService {

    private static final Logger LOG = LoggerFactory.getLogger(SubscriptionServiceImpl.class);

    private final SubscriptionRepository subscriptionRepository;

    private final SubscriptionMapper subscriptionMapper;

    private final PaymentTransactionRepository paymentTransactionRepository;

    private final PlanRepository planRepository;

    public SubscriptionServiceImpl(
        SubscriptionRepository subscriptionRepository,
        SubscriptionMapper subscriptionMapper,
        PaymentTransactionRepository paymentTransactionRepository,
        PlanRepository planRepository
    ) {
        this.subscriptionRepository = subscriptionRepository;
        this.subscriptionMapper = subscriptionMapper;
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.planRepository = planRepository;
    }

    @Override
    public SubscriptionDTO save(SubscriptionDTO subscriptionDTO) {
        LOG.debug("Request to save Subscription : {}", subscriptionDTO);
        Subscription subscription = subscriptionMapper.toEntity(subscriptionDTO);
        subscription = subscriptionRepository.save(subscription);
        return subscriptionMapper.toDto(subscription);
    }

    @Override
    public SubscriptionDTO update(SubscriptionDTO subscriptionDTO) {
        LOG.debug("Request to update Subscription : {}", subscriptionDTO);
        Subscription subscription = subscriptionMapper.toEntity(subscriptionDTO);
        subscription = subscriptionRepository.save(subscription);
        return subscriptionMapper.toDto(subscription);
    }

    @Override
    public Optional<SubscriptionDTO> partialUpdate(SubscriptionDTO subscriptionDTO) {
        LOG.debug("Request to partially update Subscription : {}", subscriptionDTO);

        return subscriptionRepository
            .findById(subscriptionDTO.getId())
            .map(existingSubscription -> {
                subscriptionMapper.partialUpdate(existingSubscription, subscriptionDTO);

                return existingSubscription;
            })
            .map(subscriptionRepository::save)
            .map(subscriptionMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SubscriptionDTO> findAll(Pageable pageable) {
        LOG.debug("Request to get all Subscriptions");
        return subscriptionRepository.findAll(pageable).map(subscriptionMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SubscriptionDTO> findAllWithEagerRelationships(Pageable pageable) {
        return subscriptionRepository.findAllWithEagerRelationships(pageable).map(subscriptionMapper::toDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SubscriptionDTO> findOne(Long id) {
        LOG.debug("Request to get Subscription : {}", id);
        return subscriptionRepository.findOneWithEagerRelationships(id).map(subscriptionMapper::toDto);
    }

    @Override
    public void delete(Long id) {
        LOG.debug("Request to delete Subscription : {}", id);
        subscriptionRepository.deleteById(id);
    }

    @Override
    public void processPaymentCompleted(PaymentCompletedEvent event) {
        if (event == null || event.orderCode() == null || event.orderCode().isBlank()) {
            LOG.warn("PaymentCompletedEvent or orderCode is null, skipping");
            return;
        }
        if (paymentTransactionRepository.findByOrderCode(event.orderCode()).isPresent()) {
            LOG.info("PaymentCompletedEvent for orderCode {} already processed, skipping", event.orderCode());
            return;
        }
        if (event.planId() != null) {
            activatePlan(event);
            return;
        }
        if (event.subscriptionId() == null) {
            LOG.warn("PaymentCompletedEvent has null subscriptionId for orderCode: {}", event.orderCode());
            return;
        }

        subscriptionRepository
            .findOneWithToOneRelationships(event.subscriptionId())
            .ifPresentOrElse(
                subscription -> {
                    Instant now = Instant.now();
                    paymentTransactionRepository.saveAndFlush(toLedgerEntry(event, subscription, now));

                    subscription.setStatus(SubscriptionStatus.ACTIVE);
                    if (subscription.getStartsAt() == null) {
                        subscription.setStartsAt(now);
                    }
                    int durationDays = 30;
                    if (subscription.getPlan() != null && subscription.getPlan().getDurationDays() != null) {
                        durationDays = subscription.getPlan().getDurationDays();
                    }
                    Instant baseTime = (subscription.getExpiresAt() != null && subscription.getExpiresAt().isAfter(now))
                        ? subscription.getExpiresAt()
                        : now;
                    subscription.setExpiresAt(baseTime.plus(durationDays, ChronoUnit.DAYS));
                    subscriptionRepository.save(subscription);

                    LOG.info("Subscription {} activated and PaymentTransaction created for orderCode: {}", subscription.getId(), event.orderCode());
                },
                () -> LOG.warn("Subscription not found for id: {} on orderCode: {}", event.subscriptionId(), event.orderCode())
            );
    }

    /**
     * Self-service VIP purchase: creates the user's subscription, or extends it. Renewing while still VIP
     * stacks the new period on top of the remaining time. The ledger insert (unique orderCode) makes replays no-ops.
     */
    private void activatePlan(PaymentCompletedEvent event) {
        if (event.userId() == null || event.userId().isBlank()) {
            LOG.error("Paid order {} has no userId, cannot activate VIP", event.orderCode());
            return;
        }
        Plan plan = planRepository
            .findById(event.planId())
            .orElseThrow(() -> new IllegalStateException("Plan " + event.planId() + " not found for paid order " + event.orderCode()));
        Instant now = Instant.now();
        Subscription subscription = subscriptionRepository
            .findFirstByUserIdOrderByExpiresAtDesc(event.userId())
            .orElseGet(() -> new Subscription().userId(event.userId()).createdAt(now));

        boolean stillActive =
            subscription.getStatus() == SubscriptionStatus.ACTIVE &&
            subscription.getExpiresAt() != null &&
            subscription.getExpiresAt().isAfter(now);
        if (!stillActive) {
            subscription.setStartsAt(now);
        }
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setPlan(plan);
        subscription.setExpiresAt((stillActive ? subscription.getExpiresAt() : now).plus(plan.getDurationDays(), ChronoUnit.DAYS));
        subscription = subscriptionRepository.save(subscription);
        paymentTransactionRepository.saveAndFlush(toLedgerEntry(event, subscription, now));

        LOG.info("Subscription {} of user {} active until {} (orderCode {})", subscription.getId(), event.userId(), subscription.getExpiresAt(), event.orderCode());
    }

    private PaymentTransaction toLedgerEntry(PaymentCompletedEvent event, Subscription subscription, Instant now) {
        PaymentTransaction tx = new PaymentTransaction();
        tx.setOrderCode(event.orderCode());
        tx.setGatewayTransId(event.orderCode());
        tx.setAmount(event.amount() != null ? event.amount() : BigDecimal.ZERO);
        PaymentGateway gateway = PaymentGateway.VNPAY;
        if (event.gateway() != null) {
            try {
                gateway = PaymentGateway.valueOf(event.gateway().trim().toUpperCase());
            } catch (IllegalArgumentException e) {
                LOG.warn("Unknown gateway '{}' in PaymentCompletedEvent, defaulting to VNPAY", event.gateway());
            }
        }
        tx.setGateway(gateway);
        tx.setStatus(PaymentStatus.SUCCESS);
        tx.setCreatedAt(event.paidAt() != null ? event.paidAt() : now);
        tx.setSubscription(subscription);
        return tx;
    }

    @Override
    @Transactional(readOnly = true)
    public boolean hasActiveSubscription(String userId) {
        if (userId == null || userId.isBlank()) {
            return false;
        }
        return subscriptionRepository.hasActiveSubscription(userId, Instant.now());
    }

    @Override
    @Transactional(readOnly = true)
    public MySubscriptionDTO getMySubscription(String userId) {
        boolean active = subscriptionRepository.hasActiveSubscription(userId, Instant.now());
        return subscriptionRepository
            .findFirstByUserIdOrderByExpiresAtDesc(userId)
            .map(subscription -> {
                Plan plan = subscription.getPlan();
                SubscriptionStatus status = subscription.getStatus() == SubscriptionStatus.ACTIVE && !active
                    ? SubscriptionStatus.EXPIRED
                    : subscription.getStatus();
                return new MySubscriptionDTO(
                    active,
                    status,
                    plan != null ? plan.getCode() : null,
                    plan != null ? plan.getName() : null,
                    subscription.getStartsAt(),
                    subscription.getExpiresAt()
                );
            })
            .orElseGet(() -> new MySubscriptionDTO(false, null, null, null, null, null));
    }

}
