import React, { useEffect, useRef, useState } from 'react';
import { NotificationItem, TabId } from '../types';
import { USER_AVATAR_URL } from '../data/initialData';

interface TopBarProps {
  activeTab: TabId;
  onNavigate: (tab: TabId) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onDismissNotification: (id: string) => void;
  userName: string;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onNavigate,
  notifications,
  onMarkAllRead,
  onDismissNotification,
  userName,
}) => {
  const [open, setOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const initials = userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-full pr-2"
          aria-label="Go to EcoSync Dashboard"
        >
          <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center overflow-hidden border border-outline-variant/20 shrink-0">
            {!avatarError ? (
              <img
                src={USER_AVATAR_URL}
                alt={`${userName} profile avatar`}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-headline text-sm font-bold text-primary">
                {initials}
              </span>
            )}
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-on-surface whitespace-nowrap shrink-0 group-hover:text-primary transition-colors">
            EcoSync
          </span>
        </button>

        {/* Subtle desktop tab indicator links (hidden on mobile where bottom nav dominates, clean single-line text) */}
        <nav
          className="hidden md:flex items-center gap-6 text-sm font-medium text-on-surface-variant"
          aria-label="Primary navigation"
        >
          {(
            [
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'usage', label: 'Usage' },
              { id: 'automations', label: 'Automations' },
              { id: 'settings', label: 'Settings' },
            ] as const
          ).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'border-primary text-primary font-semibold'
                    : 'border-transparent hover:text-on-surface'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container transition-colors relative cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            aria-expanded={open}
          >
            <span className="material-symbols-outlined text-on-surface-variant">
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-primary ring-2 ring-surface" />
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-surface-container-lowest border border-outline-variant/20 editorial-shadow p-4 z-50">
              <div className="flex items-center justify-between pb-3 border-b border-outline-variant/15">
                <div>
                  <h3 className="font-headline font-bold text-base text-on-surface">
                    Notifications
                  </h3>
                  <p className="text-xs text-outline">
                    {unreadCount} unread updates
                  </p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={onMarkAllRead}
                    className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="mt-3 space-y-2 max-h-80 overflow-y-auto no-scrollbar">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-sm text-outline">
                    All caught up. No active alerts.
                  </div>
                ) : (
                  notifications.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3 rounded-xl transition-colors flex items-start gap-3 ${
                        item.read
                          ? 'bg-surface-container-low/50'
                          : 'bg-surface-container-low'
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          item.type === 'water'
                            ? 'bg-secondary/10 text-secondary'
                            : 'bg-primary/10 text-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-base">
                          {item.type === 'water'
                            ? 'water_drop'
                            : item.type === 'energy'
                              ? 'bolt'
                              : 'verified'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-on-surface truncate">
                            {item.title}
                          </p>
                          <span className="text-[11px] text-outline whitespace-nowrap shrink-0">
                            {item.time}
                          </span>
                        </div>
                        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                          {item.message}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDismissNotification(item.id)}
                        className="text-outline hover:text-on-surface p-1 rounded-md cursor-pointer"
                        aria-label={`Dismiss ${item.title}`}
                      >
                        <span className="material-symbols-outlined text-sm">
                          close
                        </span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
