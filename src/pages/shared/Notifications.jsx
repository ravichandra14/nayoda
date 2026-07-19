import React, { useState, useEffect } from 'react';
import { Bell, Briefcase, IndianRupee, MessageSquare, Star, CheckCircle, Clock } from 'lucide-react';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { api } from '../../utils/api';
import './SharedPages.css';

export function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const data = await api.notifications.list();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to load notifications:', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.notifications.markAllRead();
      loadNotifications();
    } catch (error) {
      alert(`Failed to mark read: ${error.message}`);
    }
  };

  const handleClearAll = async () => {
    try {
      await api.notifications.clearAll();
      setNotifications([]);
    } catch (error) {
      alert(`Failed to clear: ${error.message}`);
    }
  };

  const handleMarkRead = async (notifId) => {
    try {
      await api.notifications.markRead(notifId);
      loadNotifications();
    } catch (error) {
      alert(`Failed to mark read: ${error.message}`);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle size={20} />;
      case 'info': return <IndianRupee size={20} />;
      case 'warning': return <Clock size={20} />;
      case 'primary': return <Briefcase size={20} />;
      case 'neutral': return <MessageSquare size={20} />;
      default: return <Bell size={20} />;
    }
  };

  if (isLoading) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>Loading notifications...</div>;
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle">Stay updated on your projects, payments, and messages.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Button variant="outline" onClick={handleMarkAllRead}>Mark all as read</Button>
          <Button variant="outline" style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger)' }} onClick={handleClearAll}>Clear all</Button>
        </div>
      </div>

      <Card>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {notifications.length === 0 ? (
            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
              <Bell size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <p>You have no notifications at the moment.</p>
            </div>
          ) : (
            notifications.map((notif, index) => (
              <div key={notif._id} style={{ 
                padding: '1.5rem', 
                borderBottom: index !== notifications.length - 1 ? '1px solid var(--color-border)' : 'none',
                backgroundColor: notif.unread ? 'rgba(99, 102, 241, 0.05)' : 'var(--color-bg-surface)',
                display: 'flex',
                gap: '1.5rem',
                alignItems: 'flex-start',
                transition: 'background-color var(--transition-fast)'
              }}>
                <div style={{ 
                  width: '48px', height: '48px', borderRadius: '50%', flexShrink: 0,
                  backgroundColor: notif.type === 'success' ? 'rgba(16, 185, 129, 0.1)' :
                                 notif.type === 'info' ? 'rgba(59, 130, 246, 0.1)' :
                                 notif.type === 'warning' ? 'rgba(245, 158, 11, 0.1)' :
                                 notif.type === 'primary' ? 'rgba(99, 102, 241, 0.1)' : 'var(--color-bg-subtle)',
                  color: notif.type === 'success' ? 'var(--color-success)' :
                         notif.type === 'info' ? 'var(--color-info)' :
                         notif.type === 'warning' ? 'var(--color-warning)' :
                         notif.type === 'primary' ? 'var(--color-accent)' : 'var(--color-text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {getIcon(notif.type)}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <h4 style={{ fontWeight: 600, fontSize: '1rem', color: notif.unread ? 'var(--color-text-base)' : 'var(--color-text-muted)' }}>{notif.title}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{notif.time || new Date(notif.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--color-text-base)', lineHeight: 1.5, margin: 0 }}>
                    {notif.message}
                  </p>
                  {notif.unread && (
                    <div style={{ marginTop: '1rem' }}>
                      <Button variant="primary" size="sm" onClick={() => handleMarkRead(notif._id)}>Mark as Read</Button>
                    </div>
                  )}
                </div>
                {notif.unread && (
                  <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: 'var(--color-accent)', alignSelf: 'center' }}></div>
                )}
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
