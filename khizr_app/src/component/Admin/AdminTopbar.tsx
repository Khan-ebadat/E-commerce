'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Menu,
  Search,
  RefreshCw,
  Bell,
  LogOut,
  ShoppingCart,
  User,
  Star,
  ChevronRight,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '../../../lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface AdminTopbarProps {
  title: string;
  sidebarCollapsed: boolean;
  onSidebarToggle: () => void;
}

interface NotificationItem {
  id: number;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  title: string;
  meta: string;
  unread: boolean;
}

// ─────────────────────────────────────────────────────────────────────────────
// Mock Notifications
// ─────────────────────────────────────────────────────────────────────────────

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 1,
    icon: ShoppingCart,
    iconColor: 'var(--admin-info)',
    iconBg: 'var(--admin-info-bg)',
    title: 'New order #ORD-2847 received from Ahmed K.',
    meta: '2 minutes ago',
    unread: true,
  },
  {
    id: 2,
    icon: Star,
    iconColor: 'var(--admin-warning)',
    iconBg: 'var(--admin-warning-bg)',
    title: 'New 1-star review requires moderation.',
    meta: '14 minutes ago',
    unread: true,
  },
  {
    id: 3,
    icon: User,
    iconColor: 'var(--admin-success)',
    iconBg: 'var(--admin-success-bg)',
    title: 'New user registered: sara.malik@email.com',
    meta: '1 hour ago',
    unread: false,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminTopbar({
  title,
  sidebarCollapsed,
  onSidebarToggle,
}: AdminTopbarProps) {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [notifOpen, setNotifOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [unreadCount, setUnreadCount] = useState(
    MOCK_NOTIFICATIONS.filter((n) => n.unread).length
  );

  const notifRef = useRef<HTMLDivElement>(null);

  // Close notification panel on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const handleNotifToggle = () => {
    setNotifOpen((prev) => !prev);
    if (!notifOpen) setUnreadCount(0); // mark all as read on open
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <header className="admin-topbar">
      {/* ── Left: toggle + title ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          className="topbar-icon-btn"
          onClick={onSidebarToggle}
          aria-label="Toggle sidebar"
          title="Toggle sidebar"
        >
          <Menu size={18} />
        </button>

        <h1 className="topbar-title">{title}</h1>
      </div>

      {/* ── Center: search ── */}
      <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
        <div className="topbar-search">
          <Search size={14} style={{ color: 'var(--admin-text-3)', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search orders, products, users…"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            aria-label="Search"
          />
        </div>
      </div>

      {/* ── Right: actions + avatar ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Refresh */}
        <button
          className="topbar-icon-btn"
          onClick={handleRefresh}
          aria-label="Refresh page"
          title="Refresh"
          style={{
            transition: 'var(--admin-trans)',
          }}
        >
          <RefreshCw
            size={16}
            style={{
              transition: 'transform 0.6s ease',
              transform: isRefreshing ? 'rotate(360deg)' : 'rotate(0deg)',
            }}
          />
        </button>

        {/* Notifications */}
        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            className="topbar-icon-btn"
            onClick={handleNotifToggle}
            aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
            title="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && <span className="topbar-notif-dot" />}
          </button>

          {/* Notification Dropdown Panel */}
          {notifOpen && (
            <div className="notif-panel">
              {/* Header */}
              <div className="notif-header">
                <span>Notifications</span>
                <span
                  style={{
                    fontSize: 11,
                    color: 'var(--admin-text-3)',
                    fontWeight: 400,
                  }}
                >
                  {MOCK_NOTIFICATIONS.length} total
                </span>
              </div>

              {/* Items */}
              {MOCK_NOTIFICATIONS.map((notif) => {
                const Icon = notif.icon;
                return (
                  <div key={notif.id} className="notif-item">
                    {/* Icon */}
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: notif.iconBg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        color: notif.iconColor,
                      }}
                    >
                      <Icon size={16} />
                    </div>

                    {/* Text */}
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: notif.unread ? 600 : 400,
                          color: notif.unread
                            ? 'var(--admin-text)'
                            : 'var(--admin-text-2)',
                          lineHeight: 1.4,
                        }}
                      >
                        {notif.title}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: 'var(--admin-text-3)',
                          marginTop: 3,
                        }}
                      >
                        {notif.meta}
                      </div>
                    </div>

                    {/* Unread dot */}
                    {notif.unread && (
                      <div
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: '50%',
                          background: 'var(--admin-accent)',
                          flexShrink: 0,
                          alignSelf: 'center',
                        }}
                      />
                    )}
                  </div>
                );
              })}

              {/* Footer */}
              <div
                style={{
                  padding: '10px 18px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--admin-accent)',
                  gap: 4,
                  transition: 'var(--admin-trans)',
                }}
                onClick={() => setNotifOpen(false)}
              >
                View all notifications
                <ChevronRight size={12} />
              </div>
            </div>
          )}
        </div>

        {/* Divider */}
        <div
          style={{
            width: 1,
            height: 24,
            background: 'var(--admin-border)',
            margin: '0 4px',
          }}
        />

        {/* Admin Avatar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            padding: '6px 10px',
            borderRadius: 10,
            transition: 'var(--admin-trans)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLDivElement).style.background =
              'var(--admin-card-hover)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLDivElement).style.background = 'transparent';
          }}
        >
          <div
            className="sidebar-avatar"
            style={{ width: 34, height: 34, fontSize: 12 }}
          >
            KA
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: 'var(--admin-text)',
                whiteSpace: 'nowrap',
              }}
            >
              Khizr Admin
            </span>
            <span
              style={{
                fontSize: 11,
                color: 'var(--admin-text-3)',
                marginTop: 2,
              }}
            >
              Super Admin
            </span>
          </div>
        </div>

        {/* Logout */}
        <button
          className="topbar-icon-btn"
          onClick={handleLogout}
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut size={16} />
        </button>
      </div>
    </header>
  );
}
