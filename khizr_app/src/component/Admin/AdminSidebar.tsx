'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Archive,
  Tag,
  Users,
  CreditCard,
  Ticket,
  Zap,
  Image,
  Star,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { createSupabaseBrowserClient } from '../../../lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  currentPath: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Navigation Config
// ─────────────────────────────────────────────────────────────────────────────

const NAV_GROUPS: NavGroup[] = [
  {
    heading: 'Overview',
    items: [
      { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    heading: 'Commerce',
    items: [
      { label: 'Orders', href: '/admin/orders', icon: ShoppingCart, badge: 5 },
      { label: 'Products', href: '/admin/products', icon: Package },
      { label: 'Inventory', href: '/admin/inventory', icon: Archive },
      { label: 'Categories', href: '/admin/categories', icon: Tag },
    ],
  },
  {
    heading: 'Customers',
    items: [
      { label: 'Users', href: '/admin/users', icon: Users },
    ],
  },
  {
    heading: 'Finance',
    items: [
      { label: 'Payments', href: '/admin/payments', icon: CreditCard },
      { label: 'Coupons', href: '/admin/coupons', icon: Ticket },
    ],
  },
  {
    heading: 'Marketing',
    items: [
      { label: 'Deals', href: '/admin/deals', icon: Zap },
      { label: 'Advertisements', href: '/admin/ads', icon: Image },
    ],
  },
  {
    heading: 'Moderation',
    items: [
      { label: 'Reviews', href: '/admin/reviews', icon: Star },
    ],
  },
  {
    heading: 'System',
    items: [
      { label: 'Settings', href: '/admin/settings', icon: Settings },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

export default function AdminSidebar({
  collapsed,
  onToggle,
  currentPath,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const activePath = currentPath || pathname;

  const isActive = (href: string) =>
    activePath === href || activePath.startsWith(href + '/');

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/admin/login');
  };

  return (
    <aside className={`admin-sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* ── Logo ── */}
      <div className="admin-logo">
        <div className="admin-logo-icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden', flex: 1 }}>
            <div className="admin-logo-text">Khizr</div>
            <div className="admin-logo-sub">Admin Panel</div>
          </div>
        )}
        {/* Toggle button */}
        <button
          onClick={onToggle}
          className="topbar-icon-btn"
          style={{
            width: 28,
            height: 28,
            flexShrink: 0,
            marginLeft: collapsed ? 'auto' : 0,
          }}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight size={14} />
          ) : (
            <ChevronLeft size={14} />
          )}
        </button>
      </div>

      {/* ── Navigation ── */}
      <nav className="sidebar-nav">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            {/* Section heading — hidden when collapsed */}
            {!collapsed && (
              <div className="sidebar-section-label">{group.heading}</div>
            )}
            {collapsed && (
              <div
                style={{
                  height: 1,
                  background: 'var(--admin-divider)',
                  margin: '8px 4px',
                }}
              />
            )}

            {group.items.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-link${active ? ' active' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="sidebar-link-icon">
                    <Icon size={18} />
                  </span>
                  {!collapsed && (
                    <>
                      <span className="sidebar-link-text">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="sidebar-badge">{item.badge}</span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* ── User Section ── */}
      <div className="sidebar-user">
        <div className="sidebar-avatar">KA</div>
        {!collapsed && (
          <>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--admin-text)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Khizr Admin
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: 'var(--admin-text-3)',
                  marginTop: 1,
                }}
              >
                Super Admin
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="topbar-icon-btn"
              style={{ width: 30, height: 30, flexShrink: 0 }}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={14} />
            </button>
          </>
        )}
        {collapsed && (
          <button
            onClick={handleLogout}
            style={{
              display: 'none', // hidden in collapsed; logout accessible from topbar
            }}
            aria-hidden="true"
          />
        )}
      </div>
    </aside>
  );
}
