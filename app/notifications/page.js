'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/DashboardLayout';
import { LoadingSpinner, EmptyState, ErrorBanner } from '@/components/UiStates';
import { formatDate } from '@/lib/constants';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/notifications', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load notifications.');
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const markAsRead = async (id) => {
    const res = await fetch(`/api/notifications/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isRead: true }),
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    }
  };

  const markAllRead = async () => {
    const res = await fetch('/api/notifications', { method: 'PUT' });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
  };

  const deleteNotification = async (id) => {
    const res = await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardLayout requiredRole="msme">
      <div style={{ maxWidth: 880 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              Notifications
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              {unreadCount} unread alert(s) for tender matches, deadlines, and profile updates.
            </p>
          </div>
          {unreadCount > 0 && (
            <button type="button" className="btn btn-outline btn-sm" onClick={markAllRead}>
              <CheckCheck size={15} /> Mark All Read
            </button>
          )}
        </div>

        {error && <div style={{ marginBottom: 16 }}><ErrorBanner message={error} onRetry={loadNotifications} /></div>}

        {loading ? (
          <LoadingSpinner label="Syncing notifications..." />
        ) : notifications.length === 0 ? (
          <EmptyState
            title="No notifications"
            description="Notifications for new tender matches, approaching deadlines, and profile updates will appear here."
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.map((n) => (
              <div
                key={n._id}
                className="card"
                style={{
                  padding: 18,
                  background: n.isRead ? '#ffffff' : '#f0fdfa',
                  borderColor: n.isRead ? 'var(--border-color)' : '#99f6e4',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 14,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: 1, minWidth: 240 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Bell size={15} color={n.isRead ? '#64748b' : '#0d9488'} />
                    <strong style={{ fontSize: '0.96rem', color: 'var(--navy-900)' }}>{n.title}</strong>
                    {!n.isRead && <span className="badge badge-teal">New</span>}
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                    {n.message}
                  </p>
                  <div style={{ display: 'flex', gap: 14, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <span>{formatDate(n.createdAt)}</span>
                    {n.link && (
                      <Link href={n.link} style={{ color: 'var(--teal-600)', fontWeight: 700 }}>
                        Open Related Page →
                      </Link>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  {!n.isRead && (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => markAsRead(n._id)}
                      title="Mark as read"
                    >
                      <Check size={14} /> Read
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => deleteNotification(n._id)}
                    title="Delete notification"
                  >
                    <Trash2 size={14} color="#dc2626" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
