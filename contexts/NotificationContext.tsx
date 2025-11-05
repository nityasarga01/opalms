
import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

export type NotificationType = 'task_assigned' | 'comment_added' | 'mou_action_item_assigned';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
  triggeredByUserId?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notificationData: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const loadNotifications = useCallback(() => {
    const saved = localStorage.getItem('opaims-notifications');
    if (saved) {
      setNotifications(JSON.parse(saved));
    } else {
      // Initialize if it doesn't exist
      localStorage.setItem('opaims-notifications', JSON.stringify([]));
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const saveNotifications = (updatedNotifications: Notification[]) => {
    setNotifications(updatedNotifications);
    localStorage.setItem('opaims-notifications', JSON.stringify(updatedNotifications));
  };

  const addNotification = useCallback((notificationData: Omit<Notification, 'id' | 'createdAt' | 'isRead'>) => {
    // Prevent users from notifying themselves
    if (user && notificationData.userId === user.id && notificationData.triggeredByUserId === user.id) {
        return;
    }

    const newNotification: Notification = {
      ...notificationData,
      id: `notif-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    
    setNotifications(prev => {
        const updated = [newNotification, ...prev];
        localStorage.setItem('opaims-notifications', JSON.stringify(updated));
        return updated;
    });

  }, [user]);

  const markAsRead = useCallback((notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n);
      saveNotifications(updated);
      return updated;
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    if (!user) return;
    setNotifications(prev => {
      const updated = prev.map(n => n.userId === user.id ? { ...n, isRead: true } : n);
      saveNotifications(updated);
      return updated;
    });
  }, [user]);
  
  const userNotifications = user ? notifications.filter(n => n.userId === user.id) : [];
  const unreadCount = userNotifications.filter(n => !n.isRead).length;

  const value = {
    notifications: userNotifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
