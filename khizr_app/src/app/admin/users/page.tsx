'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface AdminPermissions {
  orders?: boolean;
  products?: boolean;
  inventory?: boolean;
  categories?: boolean;
  users?: boolean;
  payments?: boolean;
  coupons?: boolean;
  deals?: boolean;
  ads?: boolean;
  reviews?: boolean;
  settings?: boolean;
}

interface UserRole {
  role: 'admin' | 'customer';
  is_super_admin: boolean;
  admin_permissions: AdminPermissions | null;
}

interface UserProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  created_at: string;
  user_roles: UserRole[] | null;
  order_count?: number;
}

interface UserAddress {
  id: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
}

interface UserOrder {
  id: string;
  created_at: string;
  total: number;
  status: string;
}

const PERMISSION_KEYS: (keyof AdminPermissions)[] = [
  'orders', 'products', 'inventory', 'categories', 'users',
  'payments', 'coupons', 'deals', 'ads', 'reviews', 'settings',
];

const PAGE_SIZE = 10;

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getInitials(first: string | null, last: string | null, email: string | null): string {
  if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
  if (first) return first.slice(0, 2).toUpperCase();
  if (email) return email.slice(0, 2).toUpperCase();
  return '??';
}

function getDisplayName(user: UserProfile): string {
  if (user.first_name || user.last_name) {
    return `${user.first_name ?? ''} ${user.last_name ?? ''}`.trim();
  }
  return user.email ?? 'Unknown';
}

function getRole(user: UserProfile): UserRole | null {
  return user.user_roles && user.user_roles.length > 0 ? user.user_roles[0] : null;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function avatarColor(id: string): string {
  const colors = [
    'linear-gradient(135deg,#6366f1,#8b5cf6)',
    'linear-gradient(135deg,#06b6d4,#3b82f6)',
    'linear-gradient(135deg,#10b981,#06b6d4)',
    'linear-gradient(135deg,#f59e0b,#f97316)',
    'linear-gradient(135deg,#ef4444,#f97316)',
    'linear-gradient(135deg,#a855f7,#6366f1)',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

// ─── Kebab Menu ────────────────────────────────────────────────────────────────
function KebabMenu({ onView, onEdit }: { onView: () => void; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="btn btn-secondary btn-sm btn-icon"
        onClick={() => setOpen((o) => !o)}
        title="More actions"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" />
        </svg>
      </button>
      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '100%', marginTop: 4, zIndex: 50,
          background: 'var(--admin-bg-2)', border: '1px solid var(--admin-card-border)',
          borderRadius: 'var(--admin-radius)', minWidth: 160, boxShadow: 'var(--admin-shadow-md)',
          overflow: 'hidden',
        }}>
          <button
            onClick={() => { onView(); setOpen(false); }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 14px',
              background: 'none', border: 'none', color: 'var(--admin-text)', fontSize: 13,
              cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'none')}
          >
            👤 View Profile
          </button>
          <button
            onClick={() => { onEdit(); setOpen(false); }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 14px',
              background: 'none', border: 'none', color: 'var(--admin-text)', fontSize: 13,
              cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.05)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'none')}
          >
            ✏️ Edit Role
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Edit Role Modal ───────────────────────────────────────────────────────────
function EditRoleModal({
  user,
  onClose,
  onSaved,
}: {
  user: UserProfile;
  onClose: () => void;
  onSaved: () => void;
}) {
  const role = getRole(user);
  const [newRole, setNewRole] = useState<'admin' | 'customer'>(role?.role ?? 'customer');
  const [isSuperAdmin, setIsSuperAdmin] = useState(role?.is_super_admin ?? false);
  const [perms, setPerms] = useState<AdminPermissions>(role?.admin_permissions ?? {});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const togglePerm = (key: keyof AdminPermissions) => {
    setPerms((p) => ({ ...p, [key]: !p[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
       const { error: upsertError } = await supabase.from('user_roles').upsert({
        id: user.id,
        role: newRole,
        is_super_admin: newRole === 'admin' ? isSuperAdmin : false,
        admin_permissions: newRole === 'admin' ? perms : null,
      } as never, { onConflict: 'id' });
      if (upsertError) throw upsertError;
      onSaved();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to save role');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <div className="modal-title">Edit Role</div>
            <div style={{ fontSize: 12, color: 'var(--admin-text-2)', marginTop: 2 }}>
              {getDisplayName(user)} · {user.email}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Role toggle */}
          <div className="form-group">
            <label className="admin-label">Role</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {(['customer', 'admin'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setNewRole(r)}
                  style={{
                    flex: 1, padding: '10px 16px', borderRadius: 'var(--admin-radius-sm)',
                    border: `1px solid ${newRole === r ? 'var(--admin-accent)' : 'var(--admin-border)'}`,
                    background: newRole === r ? 'rgba(99,102,241,0.15)' : 'var(--admin-input-bg)',
                    color: newRole === r ? '#a5b4fc' : 'var(--admin-text-2)',
                    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'all 0.2s',
                  }}
                >
                  {r === 'admin' ? '🛡️ Admin' : '👤 Customer'}
                </button>
              ))}
            </div>
          </div>

          {newRole === 'admin' && (
            <>
              {/* Super admin */}
              <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>Super Admin</div>
                    <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 2 }}>
                      Full access to all sections
                    </div>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" checked={isSuperAdmin} onChange={(e) => setIsSuperAdmin(e.target.checked)} />
                    <span className="toggle-slider" />
                  </label>
                </div>
              </div>

              {/* Permissions */}
              {!isSuperAdmin && (
                <div className="form-group">
                  <label className="admin-label">Admin Permissions</label>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8,
                    background: 'var(--admin-input-bg)', borderRadius: 'var(--admin-radius-sm)',
                    border: '1px solid var(--admin-border)', padding: 14,
                  }}>
                    {PERMISSION_KEYS.map((key) => (
                      <label
                        key={key}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                          fontSize: 13, color: 'var(--admin-text-2)', userSelect: 'none' }}
                      >
                        <input
                          type="checkbox"
                          checked={!!perms[key]}
                          onChange={() => togglePerm(key)}
                          style={{ accentColor: 'var(--admin-accent)', width: 14, height: 14 }}
                        />
                        <span style={{ textTransform: 'capitalize' }}>{key}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {error && (
            <div style={{ background: 'var(--admin-danger-bg)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--admin-radius-sm)', padding: '10px 14px', color: 'var(--admin-danger)', fontSize: 13 }}>
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── User Detail Modal ─────────────────────────────────────────────────────────
function UserDetailModal({ user, onClose }: { user: UserProfile; onClose: () => void }) {
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const supabase = createSupabaseBrowserClient();
      const [{ data: addrData }, { data: orderData }] = await Promise.all([
        supabase.from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false }),
        supabase.from('orders').select('id,created_at,total,status').eq('user_id', user.id)
          .order('created_at', { ascending: false }).limit(5),
      ]);
      setAddresses(addrData ?? []);
      setOrders(orderData ?? []);
      setLoading(false);
    }
    load();
  }, [user.id]);

  const role = getRole(user);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">User Profile</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Profile header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24,
            padding: 16, background: 'var(--admin-card)', borderRadius: 'var(--admin-radius)', border: '1px solid var(--admin-card-border)' }}>
            <div style={{ width: 56, height: 56, borderRadius: '50%', background: avatarColor(user.id),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, fontWeight: 700, color: 'white', flexShrink: 0 }}>
              {getInitials(user.first_name, user.last_name, user.email)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--admin-text)' }}>{getDisplayName(user)}</div>
              <div style={{ fontSize: 13, color: 'var(--admin-text-2)', marginTop: 2 }}>{user.email}</div>
              {user.phone && <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 2 }}>{user.phone}</div>}
            </div>
            <div>
              {role?.is_super_admin ? (
                <span className="status-badge status-super-admin">Super Admin</span>
              ) : role?.role === 'admin' ? (
                <span className="status-badge status-admin">Admin</span>
              ) : (
                <span className="status-badge status-customer">Customer</span>
              )}
              <div style={{ fontSize: 11, color: 'var(--admin-text-3)', textAlign: 'right', marginTop: 4 }}>
                Joined {formatDate(user.created_at)}
              </div>
            </div>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--admin-text-3)' }}>Loading…</div>
          ) : (
            <>
              {/* Addresses */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--admin-text-2)', marginBottom: 10,
                  textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  📍 Addresses ({addresses.length})
                </div>
                {addresses.length === 0 ? (
                  <div style={{ color: 'var(--admin-text-3)', fontSize: 13 }}>No addresses saved.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {addresses.map((addr) => (
                      <div key={addr.id} style={{
                        padding: '10px 14px', background: 'var(--admin-input-bg)',
                        borderRadius: 'var(--admin-radius-sm)', border: '1px solid var(--admin-border)',
                        fontSize: 13, color: 'var(--admin-text-2)',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}</span>
                          {addr.is_default && (
                            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
                              background: 'var(--admin-success-bg)', color: 'var(--admin-success)' }}>Default</span>
                          )}
                        </div>
                        <div style={{ color: 'var(--admin-text-3)', marginTop: 2 }}>
                          {addr.city}, {addr.state} {addr.postal_code}, {addr.country}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Order history */}
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--admin-text-2)', marginBottom: 10,
                  textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  🛒 Recent Orders
                </div>
                {orders.length === 0 ? (
                  <div style={{ color: 'var(--admin-text-3)', fontSize: 13 }}>No orders yet.</div>
                ) : (
                  <div className="admin-table-wrapper">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Order ID</th>
                          <th>Date</th>
                          <th>Status</th>
                          <th style={{ textAlign: 'right' }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((o) => (
                          <tr key={o.id}>
                            <td style={{ fontFamily: 'monospace', fontSize: 12 }}>#{o.id.slice(0, 8).toUpperCase()}</td>
                            <td style={{ color: 'var(--admin-text-2)' }}>{formatDate(o.created_at)}</td>
                            <td>
                              <span className={`status-badge status-${o.status?.toLowerCase()}`}>
                                {o.status}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{o.total?.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function UsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'admin'>('all');
  const [sortBy, setSortBy] = useState<'created_at' | 'name'>('created_at');
  const [page, setPage] = useState(1);

  const [editUser, setEditUser] = useState<UserProfile | null>(null);
  const [detailUser, setDetailUser] = useState<UserProfile | null>(null);

  // Stats
  const [stats, setStats] = useState({ total: 0, admins: 0, customers: 0, newThisMonth: 0 });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: profileData } = await supabase
        .from('profiles')
        .select(`id, first_name, last_name, email, phone, created_at, user_roles(role, is_super_admin, admin_permissions)`)
        .order('created_at', { ascending: false }) as any;

      if (!profileData) { setLoading(false); return; }

      // Get order counts
      const { data: orderCounts } = await supabase
        .from('orders')
        .select('user_id')
        .in('user_id', profileData.map((p: any) => p.id));

      const countMap: Record<string, number> = {};
      (orderCounts ?? []).forEach((o: { user_id: string }) => {
        countMap[o.user_id] = (countMap[o.user_id] ?? 0) + 1;
      });

      const enriched: UserProfile[] = profileData.map((p: any) => ({
        ...p,
        user_roles: Array.isArray(p.user_roles) ? p.user_roles : p.user_roles ? [p.user_roles] : null,
        order_count: countMap[p.id] ?? 0,
      }));

      // Compute stats
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      setStats({
        total: enriched.length,
        admins: enriched.filter((u) => getRole(u)?.role === 'admin').length,
        customers: enriched.filter((u) => !getRole(u) || getRole(u)?.role === 'customer').length,
        newThisMonth: enriched.filter((u) => new Date(u.created_at) >= startOfMonth).length,
      });

      setUsers(enriched);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // Filter + sort
  const filtered = users
    .filter((u) => {
      const name = getDisplayName(u).toLowerCase();
      const email = (u.email ?? '').toLowerCase();
      const q = search.toLowerCase();
      return name.includes(q) || email.includes(q);
    })
    .filter((u) => {
      if (roleFilter === 'all') return true;
      const r = getRole(u)?.role ?? 'customer';
      return r === roleFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return getDisplayName(a).localeCompare(getDisplayName(b));
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const statCards = [
    { label: 'Total Users', value: stats.total, icon: '👥', color: 'var(--admin-accent)' },
    { label: 'Admins', value: stats.admins, icon: '🛡️', color: 'var(--admin-purple)' },
    { label: 'Customers', value: stats.customers, icon: '👤', color: 'var(--admin-info)' },
    { label: 'New This Month', value: stats.newThisMonth, icon: '📅', color: 'var(--admin-success)' },
  ];

  return (
    <>
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Users</h1>
          <p className="admin-page-subtitle">Manage user accounts, roles and permissions</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((s) => (
          <div key={s.label} className="stat-card" style={{ '--card-accent': s.color } as React.CSSProperties}>
            <div className="stat-card-header">
              <span className="stat-card-label">{s.label}</span>
              <div className="stat-card-icon" style={{ background: `${s.color}20` }}>{s.icon}</div>
            </div>
            <div className="stat-card-value">{loading ? '—' : s.value.toLocaleString()}</div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--admin-text-3)', flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <select className="filter-select" value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value as typeof roleFilter); setPage(1); }}>
          <option value="all">All Roles</option>
          <option value="customer">Customers</option>
          <option value="admin">Admins</option>
        </select>

        <select className="filter-select" value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
          <option value="created_at">Sort: Newest First</option>
          <option value="name">Sort: Name A–Z</option>
        </select>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-wrapper" style={{ borderRadius: 'var(--admin-radius-lg)', border: 'none' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Orders</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 6 }).map((__, j) => (
                      <td key={j}><div className="admin-skeleton" style={{ height: 16, borderRadius: 6 }} /></td>
                    ))}
                  </tr>
                ))
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <div className="empty-state">
                      <div className="empty-state-icon">👥</div>
                      <div className="empty-state-title">No users found</div>
                      <div className="empty-state-desc">Try adjusting your filters</div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((user) => {
                  const role = getRole(user);
                  return (
                    <tr key={user.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: avatarColor(user.id),
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 13, fontWeight: 700, color: 'white', flexShrink: 0,
                          }}>
                            {getInitials(user.first_name, user.last_name, user.email)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{getDisplayName(user)}</div>
                            {user.phone && (
                              <div style={{ fontSize: 11, color: 'var(--admin-text-3)' }}>{user.phone}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>{user.email}</td>
                      <td>
                        {role?.is_super_admin ? (
                          <span className="status-badge status-super-admin">Super Admin</span>
                        ) : role?.role === 'admin' ? (
                          <span className="status-badge status-admin">Admin</span>
                        ) : (
                          <span className="status-badge status-customer">Customer</span>
                        )}
                      </td>
                      <td>
                        <span style={{ fontWeight: 600, fontSize: 13 }}>{user.order_count ?? 0}</span>
                      </td>
                      <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                        {formatDate(user.created_at)}
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setDetailUser(user)}
                          >
                            View
                          </button>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setEditUser(user)}
                          >
                            Edit Role
                          </button>
                          <KebabMenu
                            onView={() => setDetailUser(user)}
                            onEdit={() => setEditUser(user)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > PAGE_SIZE && (
          <div className="pagination">
            <div className="pagination-info">
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} users
            </div>
            <div className="pagination-controls">
              <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                  if (idx > 0 && typeof arr[idx - 1] === 'number' && (p as number) - (arr[idx - 1] as number) > 1) {
                    acc.push('...');
                  }
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '...' ? (
                    <span key={`ellipsis-${i}`} style={{ color: 'var(--admin-text-3)', padding: '0 4px', fontSize: 13 }}>…</span>
                  ) : (
                    <button key={p} className={`page-btn${page === p ? ' active' : ''}`} onClick={() => setPage(p as number)}>{p}</button>
                  )
                )}
              <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {editUser && (
        <EditRoleModal user={editUser} onClose={() => setEditUser(null)} onSaved={fetchUsers} />
      )}
      {detailUser && (
        <UserDetailModal user={detailUser} onClose={() => setDetailUser(null)} />
      )}
    </>
  );
}
