'use client';

import { useCallback, useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Coupon {
  id: string;
  code: string;
  description: string | null;
  type: 'flat' | 'percentage';
  value: number;
  min_order_value: number | null;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

type CouponStatus = 'active' | 'expired' | 'upcoming' | 'inactive';

// ─── Helpers ───────────────────────────────────────────────────────────────────
function getCouponStatus(coupon: Coupon): CouponStatus {
  if (!coupon.is_active) return 'inactive';
  const now = new Date();
  if (coupon.valid_until && new Date(coupon.valid_until) < now) return 'expired';
  if (coupon.valid_from && new Date(coupon.valid_from) > now) return 'upcoming';
  return 'active';
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function formatValue(coupon: Coupon): string {
  return coupon.type === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`;
}

const STATUS_CLASS: Record<CouponStatus, string> = {
  active: 'status-active',
  expired: 'status-cancelled',
  upcoming: 'status-received',
  inactive: 'status-inactive',
};

// ─── Empty coupon form ─────────────────────────────────────────────────────────
const EMPTY_FORM: Omit<Coupon, 'id' | 'used_count' | 'created_at'> = {
  code: '',
  description: null,
  type: 'percentage',
  value: 10,
  min_order_value: null,
  max_discount: null,
  usage_limit: null,
  valid_from: null,
  valid_until: null,
  is_active: true,
};

// ─── Usage Bar ─────────────────────────────────────────────────────────────────
function UsageBar({ used, limit }: { used: number; limit: number | null }) {
  if (!limit) {
    return <span style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>{used} <span style={{ color: 'var(--admin-text-3)' }}>/ ∞</span></span>;
  }
  const pct = Math.min((used / limit) * 100, 100);
  const color = pct >= 90 ? 'var(--admin-danger)' : pct >= 70 ? 'var(--admin-warning)' : 'var(--admin-success)';

  return (
    <div style={{ minWidth: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
        <span style={{ color: 'var(--admin-text-2)', fontWeight: 600 }}>{used}</span>
        <span style={{ color: 'var(--admin-text-3)' }}>/ {limit}</span>
      </div>
      <div className="stock-bar">
        <div className="stock-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

// ─── Copy Button ───────────────────────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={handleCopy}
      className="btn btn-secondary btn-sm btn-icon"
      title="Copy code"
      style={{ color: copied ? 'var(--admin-success)' : undefined }}
    >
      {copied ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
        </svg>
      )}
    </button>
  );
}

// ─── Coupon Form Modal ─────────────────────────────────────────────────────────
function CouponModal({
  coupon,
  onClose,
  onSaved,
}: {
  coupon: Coupon | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!coupon;
  const [form, setForm] = useState<Omit<Coupon, 'id' | 'used_count' | 'created_at'>>(
    coupon
      ? {
          code: coupon.code,
          description: coupon.description,
          type: coupon.type,
          value: coupon.value,
          min_order_value: coupon.min_order_value,
          max_discount: coupon.max_discount,
          usage_limit: coupon.usage_limit,
          valid_from: coupon.valid_from,
          valid_until: coupon.valid_until,
          is_active: coupon.is_active,
        }
      : EMPTY_FORM
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = <K extends keyof typeof form>(key: K, val: typeof form[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async () => {
    if (!form.code.trim()) { setError('Coupon code is required'); return; }
    if (form.value <= 0) { setError('Discount value must be positive'); return; }
    setSaving(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const payload = { ...form, code: form.code.toUpperCase().trim() };
      if (isEdit && coupon) {
        const { error: e } = await supabase.from('coupons').update(payload as never).eq('id', coupon.id);
        if (e) throw e;
      } else {
        const { error: e } = await supabase.from('coupons').insert({ ...payload, used_count: 0 } as never);
        if (e) throw e;
      }
      onSaved();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to save coupon');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 580 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{isEdit ? 'Edit Coupon' : 'Create Coupon'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Code + Description */}
          <div className="form-grid">
            <div className="form-group">
              <label className="admin-label">Coupon Code *</label>
              <input
                className="admin-input"
                placeholder="e.g. SAVE20"
                value={form.code}
                onChange={(e) => set('code', e.target.value.toUpperCase())}
                style={{ fontFamily: 'monospace', letterSpacing: '0.08em', fontWeight: 700 }}
              />
            </div>
            <div className="form-group">
              <label className="admin-label">Description</label>
              <input
                className="admin-input"
                placeholder="Optional label"
                value={form.description ?? ''}
                onChange={(e) => set('description', e.target.value || null)}
              />
            </div>
          </div>

          {/* Type radio */}
          <div className="form-group">
            <label className="admin-label">Discount Type</label>
            <div style={{ display: 'flex', gap: 10 }}>
              {([['percentage', '% Percentage'], ['flat', '₹ Flat Amount']] as const).map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => set('type', val)}
                  style={{
                    flex: 1, padding: '10px 16px', borderRadius: 'var(--admin-radius-sm)',
                    border: `1px solid ${form.type === val ? 'var(--admin-accent)' : 'var(--admin-border)'}`,
                    background: form.type === val ? 'rgba(99,102,241,0.15)' : 'var(--admin-input-bg)',
                    color: form.type === val ? '#a5b4fc' : 'var(--admin-text-2)',
                    fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'all 0.2s',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Values row */}
          <div className="form-grid">
            <div className="form-group">
              <label className="admin-label">Discount Value *</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  className="admin-input"
                  placeholder={form.type === 'percentage' ? '10' : '100'}
                  value={form.value || ''}
                  onChange={(e) => set('value', parseFloat(e.target.value) || 0)}
                  style={{ paddingRight: 40 }}
                  min={0}
                />
                <span style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--admin-text-3)', fontSize: 13, fontWeight: 700,
                }}>
                  {form.type === 'percentage' ? '%' : '₹'}
                </span>
              </div>
            </div>
            <div className="form-group">
              <label className="admin-label">Min Order Value</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  className="admin-input"
                  placeholder="Optional"
                  value={form.min_order_value ?? ''}
                  onChange={(e) => set('min_order_value', e.target.value ? parseFloat(e.target.value) : null)}
                  style={{ paddingLeft: 28 }}
                  min={0}
                />
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--admin-text-3)', fontSize: 13 }}>₹</span>
              </div>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="admin-label">Max Discount Cap</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="number"
                  className="admin-input"
                  placeholder="Optional"
                  value={form.max_discount ?? ''}
                  onChange={(e) => set('max_discount', e.target.value ? parseFloat(e.target.value) : null)}
                  style={{ paddingLeft: 28 }}
                  min={0}
                />
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
                  color: 'var(--admin-text-3)', fontSize: 13 }}>₹</span>
              </div>
            </div>
            <div className="form-group">
              <label className="admin-label">Usage Limit</label>
              <input
                type="number"
                className="admin-input"
                placeholder="Unlimited"
                value={form.usage_limit ?? ''}
                onChange={(e) => set('usage_limit', e.target.value ? parseInt(e.target.value) : null)}
                min={1}
              />
            </div>
          </div>

          {/* Dates */}
          <div className="form-grid">
            <div className="form-group">
              <label className="admin-label">Valid From</label>
              <input
                type="datetime-local"
                className="admin-input"
                value={form.valid_from ? form.valid_from.slice(0, 16) : ''}
                onChange={(e) => set('valid_from', e.target.value ? new Date(e.target.value).toISOString() : null)}
              />
            </div>
            <div className="form-group">
              <label className="admin-label">Valid Until</label>
              <input
                type="datetime-local"
                className="admin-input"
                value={form.valid_until ? form.valid_until.slice(0, 16) : ''}
                onChange={(e) => set('valid_until', e.target.value ? new Date(e.target.value).toISOString() : null)}
              />
            </div>
          </div>

          {/* Active toggle */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 16px', background: 'var(--admin-input-bg)', borderRadius: 'var(--admin-radius-sm)',
            border: '1px solid var(--admin-border)' }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>Active</div>
              <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 2 }}>Enable this coupon for use</div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>

          {error && (
            <div style={{ marginTop: 16, background: 'var(--admin-danger-bg)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--admin-radius-sm)', padding: '10px 14px', color: 'var(--admin-danger)', fontSize: 13 }}>
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Coupon'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteModal({ coupon, onClose, onDeleted }: { coupon: Coupon; onClose: () => void; onDeleted: () => void }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    const supabase = createSupabaseBrowserClient();
    await supabase.from('coupons').delete().eq('id', coupon.id);
    onDeleted();
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Delete Coupon</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 8 }}>
              Delete <code style={{ background: 'var(--admin-input-bg)', padding: '2px 8px', borderRadius: 6 }}>{coupon.code}</code>?
            </div>
            <div style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>
              This coupon has been used {coupon.used_count} time{coupon.used_count !== 1 ? 's' : ''}. This action cannot be undone.
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete Coupon'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'expired' | 'upcoming' | 'inactive'>('all');

  const [showModal, setShowModal] = useState(false);
  const [editCoupon, setEditCoupon] = useState<Coupon | null>(null);
  const [deleteCoupon, setDeleteCoupon] = useState<Coupon | null>(null);

  const [stats, setStats] = useState({ total: 0, active: 0, expired: 0, totalSavings: 0 });

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.from('coupons').select('*').order('created_at', { ascending: false });
      const list: Coupon[] = data ?? [];

      // Stats
      const activeList = list.filter((c) => getCouponStatus(c) === 'active');
      const expiredList = list.filter((c) => getCouponStatus(c) === 'expired');

      // Approximate total savings: sum(used_count * value) for flat; hard to estimate for % without order data
      const totalSavings = list.reduce((s, c) => {
        if (c.type === 'flat') return s + c.used_count * c.value;
        return s; // can't compute without order totals
      }, 0);

      setStats({
        total: list.length,
        active: activeList.length,
        expired: expiredList.length,
        totalSavings,
      });
      setCoupons(list);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCoupons(); }, [fetchCoupons]);

  const filtered = coupons.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = c.code.toLowerCase().includes(q) || (c.description ?? '').toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || getCouponStatus(c) === statusFilter;
    return matchSearch && matchStatus;
  });

  const statCards = [
    { label: 'Total Coupons', value: stats.total, icon: '🎫', color: 'var(--admin-accent)' },
    { label: 'Active', value: stats.active, icon: '✅', color: 'var(--admin-success)' },
    { label: 'Expired', value: stats.expired, icon: '⏰', color: 'var(--admin-danger)' },
    { label: 'Total Savings Given', value: `₹${stats.totalSavings.toLocaleString()}`, icon: '💰', color: 'var(--admin-warning)' },
  ];

  return (
    <>
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Coupons</h1>
          <p className="admin-page-subtitle">Create and manage discount coupons</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditCoupon(null); setShowModal(true); }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Coupon
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((s) => (
          <div key={s.label} className="stat-card" style={{ '--card-accent': s.color } as React.CSSProperties}>
            <div className="stat-card-header">
              <span className="stat-card-label">{s.label}</span>
              <div className="stat-card-icon" style={{ background: `${s.color}20` }}>{s.icon}</div>
            </div>
            <div className="stat-card-value" style={{ fontSize: typeof s.value === 'string' ? 22 : undefined }}>
              {loading ? '—' : s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
            style={{ color: 'var(--admin-text-3)', flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            placeholder="Search by code or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {([['all', 'All'], ['active', 'Active'], ['expired', 'Expired'], ['upcoming', 'Upcoming'], ['inactive', 'Inactive']] as const).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setStatusFilter(val)}
              className={statusFilter === val ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ marginLeft: 'auto', color: 'var(--admin-text-3)', fontSize: 13 }}>
          {filtered.length} coupon{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-wrapper" style={{ borderRadius: 'var(--admin-radius-lg)', border: 'none' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Type</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Max Cap</th>
                <th>Usage</th>
                <th>Valid Until</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 9 }).map((__, j) => (
                      <td key={j}><div className="admin-skeleton" style={{ height: 16, borderRadius: 6 }} /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <div className="empty-state">
                      <div className="empty-state-icon">🎫</div>
                      <div className="empty-state-title">No coupons found</div>
                      <div className="empty-state-desc">Create your first coupon to get started</div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((coupon) => {
                  const status = getCouponStatus(coupon);
                  return (
                    <tr key={coupon.id}>
                      {/* Code */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <code style={{
                            background: 'rgba(99,102,241,0.12)', color: '#a5b4fc',
                            padding: '3px 9px', borderRadius: 6, fontSize: 12,
                            fontWeight: 700, letterSpacing: '0.06em',
                          }}>
                            {coupon.code}
                          </code>
                          <CopyButton text={coupon.code} />
                        </div>
                        {coupon.description && (
                          <div style={{ fontSize: 11, color: 'var(--admin-text-3)', marginTop: 3 }}>
                            {coupon.description}
                          </div>
                        )}
                      </td>

                      {/* Type */}
                      <td>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 4,
                          fontSize: 11, fontWeight: 700, padding: '3px 9px',
                          borderRadius: 99, textTransform: 'uppercase',
                          background: coupon.type === 'percentage' ? 'var(--admin-purple-bg)' : 'var(--admin-cyan-bg)',
                          color: coupon.type === 'percentage' ? 'var(--admin-purple)' : 'var(--admin-cyan)',
                        }}>
                          {coupon.type === 'percentage' ? '% Percent' : '₹ Flat'}
                        </span>
                      </td>

                      {/* Discount */}
                      <td>
                        <span style={{ fontWeight: 700, fontSize: 15, color: 'var(--admin-success)' }}>
                          {formatValue(coupon)}
                        </span>
                      </td>

                      {/* Min Order */}
                      <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                        {coupon.min_order_value ? `₹${coupon.min_order_value.toLocaleString()}` : '—'}
                      </td>

                      {/* Max Cap */}
                      <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                        {coupon.max_discount ? `₹${coupon.max_discount.toLocaleString()}` : '—'}
                      </td>

                      {/* Usage bar */}
                      <td>
                        <UsageBar used={coupon.used_count} limit={coupon.usage_limit} />
                      </td>

                      {/* Valid Until */}
                      <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                        {formatDate(coupon.valid_until)}
                      </td>

                      {/* Status */}
                      <td>
                        <span className={`status-badge ${STATUS_CLASS[status]}`}>
                          {status}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => { setEditCoupon(coupon); setShowModal(true); }}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => setDeleteCoupon(coupon)}
                            title="Delete coupon"
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {showModal && (
        <CouponModal
          coupon={editCoupon}
          onClose={() => { setShowModal(false); setEditCoupon(null); }}
          onSaved={fetchCoupons}
        />
      )}
      {deleteCoupon && (
        <DeleteModal
          coupon={deleteCoupon}
          onClose={() => setDeleteCoupon(null)}
          onDeleted={fetchCoupons}
        />
      )}
    </>
  );
}
