import { apiFetch } from './client';

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  read: boolean;
  link?: string;
  createdAt: Date;
}

export async function fetchNotifications(params?: { unread?: boolean }) {
  const qs = params?.unread ? '?unread=true' : '';
  const res = await apiFetch<{
    success: boolean;
    data: Notification[];
    unreadCount: number;
  }>(`/notifications${qs}`);

  return {
    notifications: res.data.map((n) => ({ ...n, createdAt: new Date(n.createdAt) })),
    unreadCount: res.unreadCount,
  };
}

export async function markNotificationRead(id: string) {
  return apiFetch(`/notifications/${id}/read`, { method: 'PATCH' });
}

export async function markAllNotificationsRead() {
  return apiFetch('/notifications/read-all', { method: 'PATCH' });
}
