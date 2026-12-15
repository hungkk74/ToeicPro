package com.toeic.notification.service;

import com.toeic.notification.domain.enumeration.NotificationType;
import com.toeic.notification.service.dto.ExamFinishedEvent;
import com.toeic.notification.service.dto.PaymentCompletedEvent;
import com.toeic.notification.service.dto.SubscriptionExpiringEvent;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import tech.jhipster.config.JHipsterProperties;

/**
 * Turns domain events into an in-app notification (always) and an email (when the event carries an address).
 * Each event is notified once: a redelivered event finds its eventKey and is skipped, email included.
 */
@Service
public class NotificationEventConsumer {

    private static final Logger LOG = LoggerFactory.getLogger(NotificationEventConsumer.class);
    private static final String GROUP_ID = "notification-service-group";
    private static final DateTimeFormatter VN_TIME = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm").withZone(ZoneId.of("Asia/Ho_Chi_Minh"));

    private final NotificationService notificationService;
    private final EmailNotifier emailNotifier;
    private final String frontendUrl;

    public NotificationEventConsumer(NotificationService notificationService, EmailNotifier emailNotifier, JHipsterProperties jHipsterProperties) {
        this.notificationService = notificationService;
        this.emailNotifier = emailNotifier;
        this.frontendUrl = jHipsterProperties.getMail().getBaseUrl();
    }

    @KafkaListener(topics = "payment-completed-topic", groupId = GROUP_ID, properties = "spring.json.value.default.type=com.toeic.notification.service.dto.PaymentCompletedEvent")
    public void onPaymentCompleted(PaymentCompletedEvent event) {
        if (event == null || !StringUtils.hasText(event.orderCode()) || !StringUtils.hasText(event.userId())) {
            LOG.warn("Skipping malformed PaymentCompletedEvent");
            return;
        }
        String amount = formatVnd(event.amount());
        String targetUrl = "/tai-khoan";
        deliver(
            event.userId(),
            event.email(),
            "PAYMENT:" + event.orderCode(),
            NotificationType.PAYMENT_SUCCESS,
            "Thanh toán thành công",
            "Đơn " + event.orderCode() + " (" + amount + ") đã được thanh toán. Gói VIP của bạn sẽ được kích hoạt trong giây lát.",
            targetUrl,
            "PAYMENT_SUCCESS_EMAIL",
            Map.of(
                "orderCode",
                event.orderCode(),
                "amount",
                amount,
                "paidAt",
                VN_TIME.format(event.paidAt() != null ? event.paidAt() : Instant.now()),
                "accountUrl",
                frontendUrl + targetUrl
            )
        );
    }

    @KafkaListener(topics = "exam-finished-topic", groupId = GROUP_ID, properties = "spring.json.value.default.type=com.toeic.notification.service.dto.ExamFinishedEvent")
    public void onExamFinished(ExamFinishedEvent event) {
        if (event == null || event.attemptId() == null || !StringUtils.hasText(event.userId())) {
            LOG.warn("Skipping malformed ExamFinishedEvent");
            return;
        }
        String examTitle = !StringUtils.hasText(event.examTitle()) ? "đề thi" : event.examTitle();
        String targetUrl = "/exam/" + event.examId() + "?review=" + event.attemptId();
        deliver(
            event.userId(),
            event.email(),
            "EXAM:" + event.attemptId(),
            NotificationType.EXAM_RESULT,
            "Kết quả bài thi",
            "Bạn đạt " +
            event.totalScore() +
            "/990 điểm (Listening " +
            event.listeningScore() +
            ", Reading " +
            event.readingScore() +
            ") ở " +
            examTitle +
            ".",
            targetUrl,
            "EXAM_RESULT_EMAIL",
            Map.of(
                "examTitle",
                examTitle,
                "totalScore",
                String.valueOf(event.totalScore()),
                "listeningScore",
                String.valueOf(event.listeningScore()),
                "readingScore",
                String.valueOf(event.readingScore()),
                "correctAnswers",
                String.valueOf(event.correctAnswers()),
                "wrongAnswers",
                String.valueOf(event.wrongAnswers()),
                "skippedAnswers",
                String.valueOf(event.skippedAnswers()),
                "reviewUrl",
                frontendUrl + targetUrl
            )
        );
    }

    @KafkaListener(topics = "subscription-expiring-topic", groupId = GROUP_ID, properties = "spring.json.value.default.type=com.toeic.notification.service.dto.SubscriptionExpiringEvent")
    public void onSubscriptionExpiring(SubscriptionExpiringEvent event) {
        if (event == null || event.subscriptionId() == null || event.expiresAt() == null || !StringUtils.hasText(event.userId())) {
            LOG.warn("Skipping malformed SubscriptionExpiringEvent");
            return;
        }
        String expiresAt = VN_TIME.format(event.expiresAt());
        String targetUrl = "/goi-vip";
        // Keyed by expiry instant: renewing moves expiresAt, so the next period gets its own reminder.
        deliver(
            event.userId(),
            event.email(),
            "VIP_EXPIRING:" + event.subscriptionId() + ":" + event.expiresAt().getEpochSecond(),
            NotificationType.SYSTEM_ANNOUNCEMENT,
            "Gói VIP sắp hết hạn",
            "Gói VIP của bạn hết hạn lúc " + expiresAt + ". Gia hạn để không bị gián đoạn.",
            targetUrl,
            "VIP_EXPIRING_EMAIL",
            Map.of("expiresAt", expiresAt, "planName", event.planName() == null ? "VIP" : event.planName(), "renewUrl", frontendUrl + targetUrl)
        );
    }

    private void deliver(
        String userId,
        String email,
        String eventKey,
        NotificationType type,
        String title,
        String content,
        String targetUrl,
        String emailTemplate,
        Map<String, String> emailVariables
    ) {
        boolean created;
        try {
            created = notificationService.createFromEvent(userId, eventKey, type, title, content, targetUrl);
        } catch (DataIntegrityViolationException ex) {
            if (!notificationService.isEventProcessed(eventKey)) {
                throw ex;
            }
            created = false;
        }
        if (!created) {
            LOG.debug("Event {} already notified, skipping", eventKey);
            return;
        }
        if (StringUtils.hasText(email)) {
            emailNotifier.send(userId, email, emailTemplate, emailVariables);
        }
    }

    private static String formatVnd(BigDecimal amount) {
        return amount == null ? "0 VND" : NumberFormat.getIntegerInstance(Locale.forLanguageTag("vi-VN")).format(amount) + " VND";
    }
}
