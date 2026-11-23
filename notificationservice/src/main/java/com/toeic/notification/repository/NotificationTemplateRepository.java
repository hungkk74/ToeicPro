package com.toeic.notification.repository;

import com.toeic.notification.domain.NotificationTemplate;
import com.toeic.notification.domain.enumeration.NotificationChannel;
import java.util.Optional;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;

/**
 * Spring Data JPA repository for the NotificationTemplate entity.
 */
@Repository
public interface NotificationTemplateRepository extends JpaRepository<NotificationTemplate, Long> {
    Optional<NotificationTemplate> findByCodeAndChannelAndIsActiveTrue(String code, NotificationChannel channel);
}
