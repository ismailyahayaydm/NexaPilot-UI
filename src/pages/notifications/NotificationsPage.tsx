import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useToast } from '../../contexts/ToastContext';
import { NotificationCategory } from '../../types';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Switch,
  Tabs,
} from '../../components/ui';
import { cn } from '../../utils/cn';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    settings,
    updateSettings,
  } = useAppData();

  const [readFilter, setReadFilter] = useState<'all' | 'unread'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'All' | NotificationCategory>('All');

  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (readFilter === 'unread' && n.read) return false;
      if (categoryFilter !== 'All' && n.category !== categoryFilter)
        return false;
      return true;
    });
  }, [notifications, readFilter, categoryFilter]);

  const togglePref = (key: keyof typeof settings.notificationPrefs) => {
    updateSettings({
      notificationPrefs: {
        ...settings.notificationPrefs,
        [key]: !settings.notificationPrefs[key],
      },
    });
    toast({
      title: 'Preference saved',
      description: 'Notification delivery rule updated.',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review workspace alerts, billing updates, and delivery preferences.
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            leftIcon={<CheckCheck className="h-4 w-4" />}
            onClick={() => {
              markAllNotificationsRead();
              toast({
                title: 'All notifications marked as read',
                variant: 'success',
              });
            }}
          >
            Mark all as read ({unreadCount})
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <Card>
            <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Tabs
                tabs={[
                  { id: 'all', label: 'All', count: notifications.length },
                  { id: 'unread', label: 'Unread', count: unreadCount },
                ]}
                activeTab={readFilter}
                onChange={(v) => setReadFilter(v as 'all' | 'unread')}
              />

              <Tabs
                tabs={[
                  { id: 'All', label: 'All Types' },
                  { id: 'Billing', label: 'Billing' },
                  { id: 'Users', label: 'Users' },
                  { id: 'Security', label: 'Security' },
                  { id: 'System', label: 'System' },
                ]}
                activeTab={categoryFilter}
                onChange={(v) =>
                  setCategoryFilter(v as 'All' | NotificationCategory)
                }
              />
            </CardContent>
          </Card>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Bell className="h-5 w-5" />}
              title="No notifications to review"
              description="You are caught up across the selected filters."
            />
          ) : (
            <Card className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    'flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between transition-colors',
                    !item.read && 'bg-blue-50/40 dark:bg-blue-950/20'
                  )}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {item.title}
                      </h3>
                      <Badge variant={item.read ? 'neutral' : 'info'}>
                        {item.read ? 'Read' : 'Unread'}
                      </Badge>
                      <span className="text-xs text-slate-400">
                        {item.category} · {item.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.message}
                    </p>
                    {item.actionHref && (
                      <button
                        type="button"
                        onClick={() => {
                          markNotificationRead(item.id, true);
                          navigate(item.actionHref!);
                        }}
                        className="mt-1 inline-block text-xs font-medium text-[var(--np-accent)] hover:underline cursor-pointer"
                      >
                        Open related module
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Check className="h-3.5 w-3.5" />}
                      onClick={() => markNotificationRead(item.id, !item.read)}
                    >
                      {item.read ? 'Mark unread' : 'Mark read'}
                    </Button>
                    <button
                      type="button"
                      onClick={() => deleteNotification(item.id)}
                      aria-label="Delete notification"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </Card>
          )}
        </div>

        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <div>
              <CardTitle>Delivery Preferences</CardTitle>
              <CardDescription>
                Choose which events trigger notifications
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <Switch
              label="Invoice & payment alerts"
              description="Email receipt confirmations and overdue reminders"
              checked={settings.notificationPrefs.emailInvoices}
              onChange={() => togglePref('emailInvoices')}
            />
            <Switch
              label="Security notifications"
              description="SSO key rotations, logins, and role updates"
              checked={settings.notificationPrefs.emailSecurity}
              onChange={() => togglePref('emailSecurity')}
            />
            <Switch
              label="In-app team mentions"
              description="Real-time toast alerts when teammates assign items"
              checked={settings.notificationPrefs.inAppMentions}
              onChange={() => togglePref('inAppMentions')}
            />
            <Switch
              label="Weekly executive digest"
              description="Monday morning MRR and user growth summary"
              checked={settings.notificationPrefs.weeklyDigest}
              onChange={() => togglePref('weeklyDigest')}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
