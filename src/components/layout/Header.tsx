import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Download,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { ROUTE_TITLES } from '../../config/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useAppData } from '../../contexts/AppDataContext';
import { Avatar, Breadcrumb, Dropdown } from '../ui';
import { GlobalSearchModal } from './GlobalSearchModal';
import { cn } from '../../utils/cn';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export function Header({ onOpenMobileMenu }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { resolvedTheme, toggleMode } = useTheme();
  const { notifications, markNotificationRead, markAllNotificationsRead, settings } =
    useAppData();
  const [searchOpen, setSearchOpen] = useState(false);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Dashboard';
  const unreadNotifications = notifications.filter((n) => !n.read);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-[#0D131F]/95 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Breadcrumb
            items={
              location.pathname === '/'
                ? [{ label: 'NexaPilot' }, { label: 'Overview' }]
                : [
                    { label: 'NexaPilot', href: '/' },
                    { label: pageTitle },
                  ]
            }
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/downloads"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5 text-[var(--np-accent)]" />
            <span className="hidden sm:inline">Download Kit</span>
          </Link>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-500 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search workspace...</span>
            <kbd className="hidden md:inline-block rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400 dark:border-slate-700 dark:bg-slate-800">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={toggleMode}
            aria-label={
              resolvedTheme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Notification Dropdown */}
          <Dropdown
            align="right"
            menuClassName="w-80 p-0 overflow-hidden"
            trigger={
              <button
                type="button"
                aria-label="Notifications"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--np-accent)] px-1 font-mono text-[10px] font-semibold text-white">
                    {unreadNotifications.length}
                  </span>
                )}
              </button>
            }
          >
            {(close: () => void) => (
              <div>
                <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2.5 dark:border-slate-800">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Notifications ({unreadNotifications.length} unread)
                  </span>
                  {unreadNotifications.length > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[var(--np-accent)] hover:underline cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.slice(0, 5).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id, true);
                        close();
                        if (item.actionHref) navigate(item.actionHref);
                      }}
                      className={cn(
                        'w-full px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 cursor-pointer',
                        !item.read && 'bg-blue-50/40 dark:bg-blue-950/20'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {item.title}
                        </span>
                        <span className="text-[11px] text-slate-400 whitespace-nowrap">
                          {item.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {item.message}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        {item.timestamp}
                      </p>
                    </button>
                  ))}
                </div>
                <div className="border-t border-slate-100 px-3.5 py-2 dark:border-slate-800">
                  <Link
                    to="/notifications"
                    onClick={close}
                    className="block text-center text-xs font-medium text-[var(--np-accent)] hover:underline"
                  >
                    View notification center
                  </Link>
                </div>
              </div>
            )}
          </Dropdown>

          {/* User Profile Dropdown */}
          <Dropdown
            align="right"
            trigger={
              <button
                type="button"
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white pl-1.5 pr-2.5 text-left hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <Avatar
                  src={settings.adminAvatar}
                  name={settings.adminName}
                  size="xs"
                />
                <span className="hidden md:block text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {settings.adminName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
            }
            items={[
              {
                id: 'profile',
                label: 'Profile & Account',
                icon: <UserIcon className="h-3.5 w-3.5" />,
                onClick: () => navigate('/settings?tab=profile'),
              },
              {
                id: 'settings',
                label: 'Workspace Settings',
                icon: <Settings className="h-3.5 w-3.5" />,
                onClick: () => navigate('/settings'),
              },
              {
                id: 'logout',
                label: 'Sign out (Auth Demo)',
                icon: <LogOut className="h-3.5 w-3.5" />,
                danger: true,
                onClick: () => navigate('/auth/login'),
              },
            ]}
          />
        </div>
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
