package com.itsm.deskpro.service;

import com.itsm.deskpro.entity.Notification;
import com.itsm.deskpro.enums.NotificationCategory;
import com.itsm.deskpro.enums.NotificationStatus;

import java.util.List;

public interface NotificationService {
    void createNotification(Long userID, String message, NotificationCategory category);
    List<Notification> getMyNotifications(Long userID);
    Notification markAsRead(Long notificationID, Long userID);
    Notification dismiss(Long notificationID, Long userID);
    long countUnread(Long userID);
}
