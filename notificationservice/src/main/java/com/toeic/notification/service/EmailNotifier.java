package com.toeic.notification.service;

import com.toeic.notification.domain.NotificationLog;
import com.toeic.notification.domain.NotificationTemplate;
import com.toeic.notification.domain.enumeration.NotificationChannel;
import com.toeic.notification.domain.enumeration.NotificationStatus;
import com.toeic.notification.repository.NotificationLogRepository;
import com.toeic.notification.repository.NotificationTemplateRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.util.HtmlUtils;
import tech.jhipster.config.JHipsterProperties;

/**
 * Sends templated emails and records each attempt in NotificationLog. Without SMTP configuration
 * (no {@code spring.mail.host}) or an active template, email is skipped and only the in-app notification exists.
 * Not transactional: SMTP calls must not hold a database transaction.
 */
@Service
public class EmailNotifier {

    private static final Logger LOG = LoggerFactory.getLogger(EmailNotifier.class);

    private final ObjectProvider<JavaMailSender> mailSender;
    private final NotificationTemplateRepository templateRepository;
    private final NotificationLogRepository logRepository;
    private final String from;

    public EmailNotifier(
        ObjectProvider<JavaMailSender> mailSender,
        NotificationTemplateRepository templateRepository,
        NotificationLogRepository logRepository,
        JHipsterProperties jHipsterProperties
    ) {
        this.mailSender = mailSender;
        this.templateRepository = templateRepository;
        this.logRepository = logRepository;
        this.from = jHipsterProperties.getMail().getFrom();
    }

    // ponytail: one attempt per email; FAILED rows keep retryCount 0. Add a scheduled retry over FAILED logs if delivery matters.
    public void send(String userId, String recipient, String templateCode, Map<String, String> variables) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            LOG.debug("SMTP not configured, skipping email {}", templateCode);
            return;
        }
        NotificationTemplate template = templateRepository
            .findByCodeAndChannelAndIsActiveTrue(templateCode, NotificationChannel.EMAIL)
            .orElse(null);
        if (template == null) {
            LOG.debug("No active email template {}, skipping", templateCode);
            return;
        }

        NotificationLog log = new NotificationLog()
            .userId(userId)
            .recipient(recipient)
            .channel(NotificationChannel.EMAIL)
            .retryCount(0)
            .createdAt(Instant.now());
        try {
            MimeMessage message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, false, StandardCharsets.UTF_8.name());
            helper.setFrom(from);
            helper.setTo(recipient);
            helper.setSubject(render(template.getSubject(), variables, false));
            helper.setText(render(template.getBodyTemplate(), variables, true), true);
            sender.send(message);
            log.status(NotificationStatus.SENT).sentAt(Instant.now());
        } catch (MailException | MessagingException e) {
            log.status(NotificationStatus.FAILED).errorMessage(e.getMessage());
            LOG.warn("Email {} for user {} failed: {}", templateCode, userId, e.getMessage());
        }
        logRepository.save(log);
    }

    /**
     * Replaces {@code {{name}}} placeholders; values are HTML-escaped in the body.
     */
    static String render(String template, Map<String, String> variables, boolean html) {
        String result = template;
        for (Map.Entry<String, String> variable : variables.entrySet()) {
            String value = variable.getValue() == null ? "" : variable.getValue();
            result = result.replace("{{" + variable.getKey() + "}}", html ? HtmlUtils.htmlEscape(value) : value);
        }
        return result;
    }
}
