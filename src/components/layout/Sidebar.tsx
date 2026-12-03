import React from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SIDEBAR_NAV_GROUPS } from '../../config/navigation';
import { useTheme } from '../../contexts/ThemeContext';
import { useAppData } from '../../contexts/AppDataContext';
import { cn } from '../../utils/cn';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <div
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--np-accent-contrast)] shrink-0"
        style={{ backgroundColor: 'var(--np-accent)' }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 18L10 6L15 14L20 6"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="18" r="2" fill="currentColor" />
        </svg>
      </div>
      {!compact && (
        <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          NexaPilot
        </span>
      )}
    </div>
  );
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useTheme();
  const { notifications } = useAppData();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navContent = (isMobile: boolean) => {
    const compact = !isMobile && sidebarCollapsed;
    return (
      <div className="flex h-full flex-col bg-white dark:bg-[#0D131F] border-r border-slate-200 dark:border-slate-800">
        <div
          className={cn(
            'flex h-16 items-center border-b border-slate-100 dark:border-slate-800/80 px-4 shrink-0',
            compact ? 'justify-center' : 'justify-between'
          )}
        >
          <NavLink
            to="/"
            onClick={isMobile ? onCloseMobile : undefined}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--np-accent)] rounded-lg"
          >
            <BrandLogo compact={compact} />
          </NavLink>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !compact && (
              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Collapse sidebar"
                className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        <nav
          aria-label="Primary sidebar navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
        >
          {SIDEBAR_NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!compact && (
                <p className="px-3 mb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
                  {group.title}
                </p>
              )}
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const showBadge =
                    item.badgeKey === 'notifications' && unreadCount > 0;
                  return (
                    <li key={item.path}>
                      <NavLink
                        to={item.path}
                        end={item.path === '/'}
                        onClick={isMobile ? onCloseMobile : undefined}
                        title={compact ? item.label : undefined}
                        className={({ isActive }) =>
                          cn(
                            'group flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap',
                            compact ? 'justify-center px-2' : 'justify-between',
                            isActive
                              ? 'bg-[var(--np-accent)]/10 text-[var(--np-accent)] dark:bg-[var(--np-accent)]/15'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                          )
                        }
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon className="h-4 w-4 shrink-0" />
                          {!compact && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </span>
                        {!compact && showBadge && (
                          <span className="ml-2 text-xs font-mono tabular-nums font-semibold text-[var(--np-accent)]">
                            {unreadCount}
                          </span>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {!isMobile && compact && (
          <div className="border-t border-slate-100 p-3 dark:border-slate-800/80 flex justify-center">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-[width] duration-200 ease-out',
          sidebarCollapsed ? 'w-[72px]' : 'w-[256px]'
        )}
      >
        <div className="sticky top-0 h-screen">{navContent(false)}</div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[272px] max-w-[85vw] h-full shadow-2xl">
            {navContent(true)}
          </div>
        </div>
      )}
    </>
  );
}
