import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { AlertCircle, CheckCircle, CheckCheck, Bell } from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  GradientButton,
  LoadingState,
  ErrorState,
  EmptyState,
} from '../components/ui';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/notifications?limit=50');
      if (res.data?.success) {
        setNotifications(res.data.data.notifications || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      fetchNotifications();
    } catch (err) {
      // Silent error
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-8">
      <PageHeader
        eyebrow="Alert Telemetry"
        icon={Bell}
        title="Security Notifications & System Alerts"
        description="Operational alert feed capturing real-time security triggers, threat warnings, and cluster status updates."
        actions={
          notifications.some((n) => !n.read) && (
            <GradientButton size="sm" onClick={handleMarkAllRead}>
              <CheckCheck className="w-4 h-4" />
              <span>Mark All as Read</span>
            </GradientButton>
          )
        }
      />

      {loading ? (
        <LoadingState message="Loading notification records..." />
      ) : error ? (
        <ErrorState title="Notifications Load Error" message={error} onRetry={fetchNotifications} />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications recorded yet"
          description="Notifications will appear here automatically when security evaluations run."
        />
      ) : (
        <div className="space-y-3.5">
          {notifications.map((n) => (
            <GlassCard
              key={n._id}
              padding="p-5"
              className={`flex items-start space-x-4 ${
                !n.read ? 'border-l-4 border-l-[#C77C9B]' : 'opacity-80'
              }`}
            >
              <div
                className={`p-2.5 rounded-xl shrink-0 border ${
                  n.severity === 'critical'
                    ? 'bg-[#FCEEEF] text-[#C53F52] border-[#F2BDC4]'
                    : n.severity === 'warning'
                    ? 'bg-[#FEF6E8] text-[#B87514] border-[#F3D6A4]'
                    : 'bg-[#EBF7F1] text-[#2E7D5B] border-[#BBE5D0]'
                }`}
              >
                {n.severity === 'critical' || n.severity === 'warning' ? (
                  <AlertCircle className="w-5 h-5 stroke-[1.75]" />
                ) : (
                  <CheckCircle className="w-5 h-5 stroke-[1.75]" />
                )}
              </div>

              <div className="flex-1 space-y-1 min-w-0">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <h3 className="font-display text-sm font-semibold text-[#17151D]">{n.title}</h3>
                  <span className="text-[11px] text-[#77727E] font-mono">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-[#5C5470] leading-relaxed">{n.message}</p>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
