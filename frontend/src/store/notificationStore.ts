import { create } from 'zustand';

export interface Notification {
    id: string;
    title: string;
    message: string;
    time: string;
    type: 'order' | 'stock' | 'user' | 'system';
    read: boolean;
}

interface NotificationState {
    notifications: Notification[];
    unreadCount: number;
    fetchNotifications: (isAdmin?: boolean) => Promise<void>;
    addNotification: (n: Omit<Notification, 'id' | 'read' | 'time'>) => void;
    setNotifications: (notifications: Notification[]) => void;
    markAsRead: (id: string, sync?: boolean) => Promise<void>;
    markAllAsRead: () => void;
    discardNotification: (id: string) => void;
}

import { supportAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

export const useNotificationStore = create<NotificationState>((set, get) => ({
    notifications: [],
    unreadCount: 0,
    fetchNotifications: async (isAdmin = false) => {
        try {
            const { data } = isAdmin ? await supportAPI.adminNotifications() : await supportAPI.getNotifications();
            const results = Array.isArray(data) ? data : (data.results || []);
            const mapped = results.map((n: any) => ({
                id: n.id,
                title: n.title,
                message: n.message,
                time: n.created_at ? formatDistanceToNow(new Date(n.created_at), { addSuffix: true }) : 'Just now',
                type: n.type?.toLowerCase() || 'system',
                read: n.is_read
            }));
            set({
                notifications: mapped,
                unreadCount: mapped.filter((n: any) => !n.read).length
            });
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        }
    },
    setNotifications: (notifications) => set({
        notifications,
        unreadCount: notifications.filter(n => !n.read).length
    }),
    addNotification: (n) => set((state) => {
        const newN: Notification = {
            ...n,
            id: Math.random().toString(36).substr(2, 9),
            read: false,
            time: 'Just now'
        };
        return {
            notifications: [newN, ...state.notifications],
            unreadCount: state.unreadCount + 1
        };
    }),
    markAsRead: async (id) => {
        const state = get();
        const n = state.notifications.find(notif => notif.id === id);
        if (n && !n.read) {
            try {
                await supportAPI.markNotificationRead(id);
                set({
                    notifications: state.notifications.map(notif => notif.id === id ? { ...notif, read: true } : notif),
                    unreadCount: Math.max(0, state.unreadCount - 1)
                });
            } catch (error) {
                console.error('Failed to sync notification status:', error);
            }
        }
    },
    markAllAsRead: () => set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true })),
        unreadCount: 0
    })),
    discardNotification: (id) => set((state) => {
        const n = state.notifications.find(notif => notif.id === id);
        return {
            notifications: state.notifications.filter(notif => notif.id !== id),
            unreadCount: n && !n.read ? Math.max(0, state.unreadCount - 1) : state.unreadCount
        };
    }),
}));
