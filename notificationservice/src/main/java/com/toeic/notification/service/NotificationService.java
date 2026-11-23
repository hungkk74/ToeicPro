package com.toeic.notification.service;

import com.toeic.notification.domain.enumeration.NotificationType;
import com.toeic.notification.service.dto.NotificationDTO;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/**
 * Service Interface for managing {@link com.toeic.notification.domain.Notification}.
 */
public interface NotificationService {
    /**
     * Save a notification.
     *
     * @param notificationDTO the entity to save.
     * @return the persisted entity.
     */
    NotificationDTO save(NotificationDTO notificationDTO);

    /**
     * Updates a notification.
     *
     * @param notificationDTO the entity to update.
     * @return the persisted entity.
     */
    NotificationDTO update(NotificationDTO notificationDTO);

    /**
     * Partially updates a notification.
     *
     * @param notificationDTO the entity to update partially.
     * @return the persisted entity.
     */
    Optional<NotificationDTO> partialUpdate(NotificationDTO notificationDTO);

    /**
     * Get all the notifications.
     *
     * @param pageable the pagination information.
     * @return the list of entities.
     */
    Page<NotificationDTO> findAll(Pageable pageable);

    /**
     * Get the "id" notification.
     *
     * @param id the id of the entity.
     * @return the entity.
     */
    Optional<NotificationDTO> findOne(Long id);

    /**
     * Delete the "id" notification.
     *
     * @param id the id of the entity.
     */
    void delete(Long id);

    /**
     * Get user notifications with pagination.
     */
    Page<NotificationDTO> findByUserId(String userId, Pageable pageable);

    /**
     * Count unread notifications for a user.
     */
    long countUnreadByUserId(String userId);

    /**
     * Mark a notification as read.
     */
    Optional<NotificationDTO> markAsRead(Long id);

    /**
     * Mark all notifications as read for a user.
     */
    int markAllAsRead(String userId);

    /**
     * Create an unread in-app notification for a source event, once per {@code eventKey}.
     *
     * @return false when the event was already notified
     */
    boolean createFromEvent(String userId, String eventKey, NotificationType type, String title, String content, String targetUrl);
}
