'use client';

import './admin.css';
import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/../lib/supabase';
import AdminSidebar from '@/component/Admin/AdminSidebar';
import AdminTopbar from '@/component/Admin/AdminTopbar';

// ─── Page title map ───────────────────────────────────────────────────────────
const PAGE_TITLES: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/orders': 'Orders Management',
  '/admin/products': 'Products',
  '/admin/categories': 'Categories',
  '/admin/users': 'Users',
  '/admin/inventory': 'Inventory',
  '/admin/reviews': 'Reviews',
  '/admin/settings': 'Settings',
  '/admin/analytics': 'Analytics',
};

function getPageTitle(pathname: string): string {
  // Exact match first
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  // Prefix match (e.g. /admin/orders/123)
  for (const [key, label] of Object.entries(PAGE_TITLES)) {
    if (pathname.startsWith(key + '/')) return label;
  }
  return 'Admin Panel';
}

// ─── Loading Skeleton ─────────────────────────────────────────────────────────
function AdminLoadingSkeleton() {
  return (
    <div className="admin-shell" style={{ alignItems: 'stretch' }}>
      {/* Sidebar skeleton */}
      <div
        className="admin-sidebar"
        style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: 16 }}
      >
        <div className="admin-skeleton" style={{ height: 38, width: '80%', borderRadius: 10, marginBottom: 8 }} />
        {[...Array(6)].map((_, i) => (
          <div key={i} className="admin-skeleton" style={{ height: 40, borderRadius: 8 }} />
        ))}
      </div>
      {/* Main area skeleton */}
      <div className="admin-main" style={{ padding: 28 }}>
        <div className="admin-skeleton" style={{ height: 64, marginBottom: 28, borderRadius: 12 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 28 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: 110, borderRadius: 16 }} />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
          <div className="admin-skeleton" style={{ height: 280, borderRadius: 16 }} />
          <div className="admin-skeleton" style={{ height: 280, borderRadius: 16 }} />
        </div>
      </div>
    </div>
  );
}

// ─── Layout ───────────────────────────────────────────────────────────────────
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const pageTitle = getPageTitle(pathname);

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      try {
        const supabase = createSupabaseBrowserClient();

        // 1. Get current session
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          if (!cancelled) router.replace('/login');
          return;
        }

        const { data: roleData, error: roleError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('id', user.id)
          .single();

        const role = roleData ? (roleData as any).role : null;

        if (roleError || !roleData || role !== 'admin') {
          if (!cancelled) router.replace('/login');
          return;
        }

        if (!cancelled) setAuthChecked(true);
      } catch {
        if (!cancelled) router.replace('/login');
      }
    }

    checkAuth();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!authChecked) return <AdminLoadingSkeleton />;

  return (
    <div className="admin-shell">
      <AdminSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
        currentPath={pathname}
      />
      <div className={`admin-main${collapsed ? ' sidebar-collapsed' : ''}`}>
        <AdminTopbar
          title={pageTitle}
          sidebarCollapsed={collapsed}
          onSidebarToggle={() => setCollapsed((c) => !c)}
        />
        <main className="admin-content admin-fade-in">{children}</main>
      </div>
    </div>
  );
}
