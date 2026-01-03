
'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';

type Notification = {
    id: string;
    type: 'order' | 'user' | 'system' | 'traffic';
    title: string;
    message: string;
    isRead: boolean;
    link?: string;
    createdAt: string;
};

interface NotificationContextType {
    notifications: Notification[];
    unreadCount: number;
    markAsRead: (id: string) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    deleteNotification: (id: string) => Promise<void>;
    refresh: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Track previous count to detect NEW notifications
    const prevUnreadCountRef = useRef(0);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications');
            if (res.ok) {
                const data: Notification[] = await res.json();
                setNotifications(data);

                const newUnreadCount = data.filter(n => !n.isRead).length;

                // If count increased, trigger alerts
                if (newUnreadCount > prevUnreadCountRef.current) {
                    // 1. Browser Notification
                    if ('Notification' in window && Notification.permission === 'granted') {
                        // Find the newest unread
                        const newest = data.find(n => !n.isRead);
                        if (newest) {
                            new Notification(newest.title, {
                                body: newest.message,
                                icon: '/favicon.ico'
                            });
                        }
                    }

                    // 2. Play Sound
                    try {
                        const audio = new Audio('/notification.mp3');
                        audio.play().catch(e => console.log("Audio play failed (user interaction needed first)", e));
                    } catch (e) {
                        // Ignore
                    }
                }

                prevUnreadCountRef.current = newUnreadCount;
            }
        } catch (error) {
            console.error('Failed to fetch notifications', error);
        }
    };

    useEffect(() => {
        fetchNotifications();

        // Request permissions early
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }

        // Poll every 3 seconds for faster updates
        const interval = setInterval(fetchNotifications, 3000);
        return () => clearInterval(interval);
    }, []);

    const markAsRead = async (id: string) => {
        // Optimistic update
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
        await fetch(`/api/notifications/${id}`, { method: 'PATCH' });
    };

    const markAllAsRead = async () => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        await fetch('/api/notifications', { method: 'PATCH' });
    };

    const deleteNotification = async (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
        await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
    };

    const unreadCount = notifications.filter(n => !n.isRead).length;

    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, markAsRead, markAllAsRead, deleteNotification, refresh: fetchNotifications }}>
            {children}
        </NotificationContext.Provider>
    );
}

export const useNotifications = () => {
    const context = useContext(NotificationContext);
    if (!context) throw new Error('useNotifications must be used within a NotificationProvider');
    return context;
};
