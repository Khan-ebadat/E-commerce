'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface OrderItem {
  id: string;
  product_name: string;
  product_image: string | null;
  price: number;
  quantity: number;
  selected_size: string | null;
  selected_color: string | null;
}

interface Profile {
  email: string | null;
  first_name: string | null;
  last_name: string | null;
}

interface DeliveryAddress {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  province?: string;
  postal_code?: string;
  country?: string;
}

interface Order {
  id: string;
  order_number: string;
  user_id: string;
  status: string;
  total: number;
  payment_method: string;
  created_at: string;
  delivery_address: DeliveryAddress | null;
  order_items: OrderItem[];
  profiles: Profile | null;
}

type SortKey = 'order_number' | 'created_at' | 'status' | 'payment_method' | 'total';
type SortDir = 'asc' | 'desc';

const STATUS_OPTIONS = ['all', 'processing', 'received', 'shipped', 'delivered', 'cancelled', 'returned'];
const PAYMENT_OPTIONS = ['all', 'card', 'netbanking', 'wallet', 'cod'];
const STATUS_STEPS = ['processing', 'received', 'shipped', 'delivered'];
const PAGE_SIZE = 20;

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString('en-PK', { minimumFractionDigits: 0 })}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusClass(status: string) {
  const map: Record<string, string> = {
    processing: 'status-processing',
    received: 'status-received',
    shipped: 'status-shipped',
    delivered: 'status-delivered',
    cancelled: 'status-cancelled',
    returned: 'status-returned',
  };
  return map[status] ?? 'status-processing';
}

function customerName(profile: Profile | null) {
  if (!profile) return 'Unknown';
  const full = [profile.first_name, profile.last_name].filter(Boolean).join(' ');
  return full || profile.email || 'Unknown';
}

function exportCSV(orders: Order[]) {
  const headers = ['Order #', 'Customer', 'Email', 'Date', 'Status', 'Payment', 'Total', 'Items'];
  const rows = orders.map((o) => [
    o.order_number,
    customerName(o.profiles),
    o.profiles?.email ?? '',
    formatDate(o.created_at),
    o.status,
    o.payment_method,
    o.total,
    o.order_items.length,
  ]);

  const csv = [headers, ...rows]
    .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `orders_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

// ─────────────────────────────────────────────────────────────────────────────
// Status Stepper
// ─────────────────────────────────────────────────────────────────────────────

function StatusStepper({ currentStatus }: { currentStatus: string }) {
  const stepIndex = STATUS_STEPS.indexOf(currentStatus);
  const isCancelled = currentStatus === 'cancelled' || currentStatus === 'returned';

  return (
    <div style={{ padding: '20px 0 8px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 0,
          position: 'relative',
        }}
      >
        {STATUS_STEPS.map((step, i) => {
          const isDone = stepIndex >= i && !isCancelled;
          const isCurrent = stepIndex === i && !isCancelled;

          return (
            <div
              key={step}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
            >
              {/* Connector line left */}
              {i > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 14,
                    width: '50%',
                    height: 2,
                    background: isDone ? 'var(--admin-success)' : 'var(--admin-border)',
                    transform: 'translateX(-100%)',
                    zIndex: 0,
                  }}
                />
              )}
              {/* Connector line right */}
              {i < STATUS_STEPS.length - 1 && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 14,
                    width: '50%',
                    height: 2,
                    background:
                      stepIndex > i && !isCancelled ? 'var(--admin-success)' : 'var(--admin-border)',
                    transform: 'translateX(100%)',
                    zIndex: 0,
                  }}
                />
              )}
              {/* Circle */}
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: isCancelled
                    ? 'var(--admin-danger-bg)'
                    : isDone
                    ? 'var(--admin-success)'
                    : 'var(--admin-input-bg)',
                  border: `2px solid ${
                    isCancelled
                      ? 'var(--admin-danger)'
                      : isCurrent
                      ? 'var(--admin-success)'
                      : isDone
                      ? 'var(--admin-success)'
                      : 'var(--admin-border)'
                  }`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1,
                  fontSize: 12,
                  color: isDone && !isCancelled ? 'white' : 'var(--admin-text-3)',
                  boxShadow: isCurrent ? '0 0 0 4px rgba(16,185,129,0.15)' : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                {isDone && !isCancelled ? '✓' : i + 1}
              </div>
              {/* Label */}
              <span
                style={{
                  marginTop: 8,
                  fontSize: 10,
                  fontWeight: isCurrent ? 700 : 500,
                  color: isCancelled
                    ? 'var(--admin-text-3)'
                    : isCurrent
                    ? 'var(--admin-success)'
                    : isDone
                    ? 'var(--admin-text-2)'
                    : 'var(--admin-text-3)',
                  textTransform: 'capitalize',
                  textAlign: 'center',
                  letterSpacing: '0.04em',
                }}
              >
                {step}
              </span>
            </div>
          );
        })}
      </div>
      {isCancelled && (
        <div
          style={{
            marginTop: 16,
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--admin-danger)',
            fontWeight: 600,
          }}
        >
          Order {currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Order Detail Modal
// ─────────────────────────────────────────────────────────────────────────────

interface OrderDetailModalProps {
  order: Order;
  onClose: () => void;
  onStatusChange: (orderId: string, newStatus: string) => Promise<void>;
}

function OrderDetailModal({ order, onClose, onStatusChange }: OrderDetailModalProps) {
  const [saving, setSaving] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState(order.status);

  const addr = order.delivery_address;

  const handleSave = async () => {
    if (selectedStatus === order.status) return;
    setSaving(true);
    await onStatusChange(order.id, selectedStatus);
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="modal-box"
        style={{ maxWidth: 760 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <div className="modal-title">Order #{order.order_number}</div>
            <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 3 }}>
              {formatDate(order.created_at)} · {order.order_items.length} item
              {order.order_items.length !== 1 ? 's' : ''}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`status-badge ${getStatusClass(order.status)}`}>{order.status}</span>
            <button className="modal-close" onClick={onClose} aria-label="Close">
              ✕
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Status Stepper */}
          <StatusStepper currentStatus={order.status} />

          {/* Info grid */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Customer card */}
            <div
              style={{
                background: 'var(--admin-input-bg)',
                border: '1px solid var(--admin-border)',
                borderRadius: 'var(--admin-radius)',
                padding: 16,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--admin-text-3)',
                  marginBottom: 10,
                }}
              >
                Customer
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 4 }}>
                {customerName(order.profiles)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--admin-text-2)' }}>
                {order.profiles?.email ?? '—'}
              </div>
            </div>

            {/* Payment card */}
            <div
              style={{
                background: 'var(--admin-input-bg)',
                border: '1px solid var(--admin-border)',
                borderRadius: 'var(--admin-radius)',
                padding: 16,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--admin-text-3)',
                  marginBottom: 10,
                }}
              >
                Payment
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 4, textTransform: 'capitalize' }}>
                {order.payment_method}
              </div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--admin-accent)' }}>
                {formatCurrency(order.total)}
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          {addr && (
            <div
              style={{
                background: 'var(--admin-input-bg)',
                border: '1px solid var(--admin-border)',
                borderRadius: 'var(--admin-radius)',
                padding: 16,
              }}
            >
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--admin-text-3)',
                  marginBottom: 10,
                }}
              >
                Delivery Address
              </div>
              <div style={{ fontSize: 13, color: 'var(--admin-text)', lineHeight: 1.7 }}>
                {addr.name && <div style={{ fontWeight: 600 }}>{addr.name}</div>}
                {addr.phone && <div style={{ color: 'var(--admin-text-2)' }}>{addr.phone}</div>}
                {addr.address && <div>{addr.address}</div>}
                {(addr.city || addr.province || addr.postal_code) && (
                  <div>
                    {[addr.city, addr.province, addr.postal_code].filter(Boolean).join(', ')}
                  </div>
                )}
                {addr.country && <div>{addr.country}</div>}
              </div>
            </div>
          )}

          {/* Order Items */}
          <div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--admin-text)',
                marginBottom: 12,
              }}
            >
              Items ({order.order_items.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {order.order_items.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    background: 'var(--admin-input-bg)',
                    border: '1px solid var(--admin-border)',
                    borderRadius: 'var(--admin-radius-sm)',
                    padding: '10px 14px',
                  }}
                >
                  {/* Product image */}
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 8,
                      overflow: 'hidden',
                      background: 'var(--admin-card)',
                      flexShrink: 0,
                      border: '1px solid var(--admin-border)',
                    }}
                  >
                    {item.product_image ? (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 20,
                        }}
                      >
                        📦
                      </div>
                    )}
                  </div>
                  {/* Details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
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
                      {item.product_name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--admin-text-3)', marginTop: 3, display: 'flex', gap: 8 }}>
                      {item.selected_size && <span>Size: {item.selected_size}</span>}
                      {item.selected_color && <span>Color: {item.selected_color}</span>}
                      <span>Qty: {item.quantity}</span>
                    </div>
                  </div>
                  {/* Price */}
                  <div
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: 'var(--admin-text)',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                    }}
                  >
                    {formatCurrency(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
            {/* Total row */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: 12,
                paddingTop: 12,
                borderTop: '1px solid var(--admin-divider)',
                gap: 12,
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>Order Total</span>
              <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--admin-text)' }}>
                {formatCurrency(order.total)}
              </span>
            </div>
          </div>

          {/* Update Status */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: 16,
              background: 'rgba(99,102,241,0.06)',
              border: '1px solid rgba(99,102,241,0.15)',
              borderRadius: 'var(--admin-radius)',
            }}
          >
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)', flexShrink: 0 }}>
              Update Status
            </span>
            <select
              className="filter-select"
              style={{ flex: 1 }}
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              {STATUS_OPTIONS.filter((s) => s !== 'all').map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSave}
              disabled={saving || selectedStatus === order.status}
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Sort
  const [sortKey, setSortKey] = useState<SortKey>('created_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState('processing');
  const [bulkSaving, setBulkSaving] = useState(false);

  // Modal
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  // Pagination
  const [page, setPage] = useState(1);

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase
      .from('orders')
      .select(
        `id, order_number, user_id, status, total, payment_method, created_at, delivery_address,
         order_items(id, product_name, product_image, price, quantity, selected_size, selected_color),
         profiles:user_id(email, first_name, last_name)`
      )
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as Order[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // ── Filter + Sort ──────────────────────────────────────────────────────────

  const filtered = useMemo(() => {
    let list = [...orders];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          (o.profiles?.email ?? '').toLowerCase().includes(q) ||
          customerName(o.profiles).toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') list = list.filter((o) => o.status === statusFilter);
    if (paymentFilter !== 'all') list = list.filter((o) => o.payment_method === paymentFilter);

    if (dateFrom) {
      const from = new Date(dateFrom).getTime();
      list = list.filter((o) => new Date(o.created_at).getTime() >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo).getTime() + 86399999; // end of day
      list = list.filter((o) => new Date(o.created_at).getTime() <= to);
    }

    list.sort((a, b) => {
      let av: string | number = a[sortKey] ?? '';
      let bv: string | number = b[sortKey] ?? '';
      if (sortKey === 'total') {
        av = Number(av);
        bv = Number(bv);
      } else {
        av = String(av).toLowerCase();
        bv = String(bv).toLowerCase();
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

    return list;
  }, [orders, search, statusFilter, paymentFilter, dateFrom, dateTo, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
    setSelectedIds(new Set());
  }, [search, statusFilter, paymentFilter, dateFrom, dateTo]);

  // ── Sort handler ───────────────────────────────────────────────────────────

  const handleSort = (key: SortKey) => {
    if (key === sortKey) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortIcon = (key: SortKey) => {
    if (key !== sortKey) return ' ↕';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  // ── Selection ──────────────────────────────────────────────────────────────

  const allPageSelected =
    paginated.length > 0 && paginated.every((o) => selectedIds.has(o.id));

  const toggleSelectAll = () => {
    if (allPageSelected) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((o) => next.delete(o.id));
        return next;
      });
    } else {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        paginated.forEach((o) => next.add(o.id));
        return next;
      });
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // ── Status update ──────────────────────────────────────────────────────────

  const updateStatus = async (orderId: string, newStatus: string) => {
    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus } as never)
      .eq('id', orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      if (detailOrder?.id === orderId) {
        setDetailOrder((prev) => (prev ? { ...prev, status: newStatus } : prev));
      }
    }
  };

  const bulkUpdateStatus = async () => {
    if (selectedIds.size === 0) return;
    setBulkSaving(true);
    const supabase = createSupabaseBrowserClient();
    const ids = [...selectedIds];
    const { error } = await supabase
      .from('orders')
      .update({ status: bulkStatus } as never)
      .in('id', ids);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) => (selectedIds.has(o.id) ? { ...o, status: bulkStatus } : o))
      );
      setSelectedIds(new Set());
    }
    setBulkSaving(false);
  };

  // ── Stat counts ────────────────────────────────────────────────────────────

  const stats = useMemo(() => {
    const total = orders.length;
    const processing = orders.filter((o) => o.status === 'processing').length;
    const shipped = orders.filter((o) => o.status === 'shipped').length;
    const delivered = orders.filter((o) => o.status === 'delivered').length;
    const revenue = orders
      .filter((o) => o.status === 'delivered')
      .reduce((sum, o) => sum + o.total, 0);
    return { total, processing, shipped, delivered, revenue };
  }, [orders]);

  // ─────────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Orders</h1>
          <p className="admin-page-subtitle">
            {loading ? 'Loading orders…' : `${filtered.length} of ${orders.length} orders`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {selectedIds.size > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>
                {selectedIds.size} selected
              </span>
              <select
                className="filter-select"
                value={bulkStatus}
                onChange={(e) => setBulkStatus(e.target.value)}
              >
                {STATUS_OPTIONS.filter((s) => s !== 'all').map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
              <button
                className="btn btn-primary btn-sm"
                onClick={bulkUpdateStatus}
                disabled={bulkSaving}
              >
                {bulkSaving ? 'Updating…' : 'Bulk Update'}
              </button>
            </div>
          )}
          <button
            className="btn btn-secondary"
            onClick={() => exportCSV(filtered)}
            disabled={filtered.length === 0}
          >
            <span>⬇</span> Export CSV
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg,#6366f1,#8b5cf6)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Total Orders</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-purple-bg)' }}>📋</div>
          </div>
          <div className="stat-card-value">{stats.total}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg,#3b82f6,#06b6d4)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Processing</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-info-bg)' }}>⏳</div>
          </div>
          <div className="stat-card-value">{stats.processing}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg,#f59e0b,#f97316)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Shipped</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-warning-bg)' }}>🚚</div>
          </div>
          <div className="stat-card-value">{stats.shipped}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg,#10b981,#34d399)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Delivered</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-success-bg)' }}>✅</div>
          </div>
          <div className="stat-card-value">{stats.delivered}</div>
          <div className="stat-card-trend">
            <span className="trend-up">{formatCurrency(stats.revenue)} revenue</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-search" style={{ maxWidth: 340 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--admin-text-3)', flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search order # or customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>

        <select className="filter-select" value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
          {PAYMENT_OPTIONS.map((p) => (
            <option key={p} value={p}>
              {p === 'all' ? 'All Payments' : p.toUpperCase()}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="filter-select"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          title="Date from"
          style={{ cursor: 'pointer' }}
        />
        <input
          type="date"
          className="filter-select"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          title="Date to"
          style={{ cursor: 'pointer' }}
        />

        {(search || statusFilter !== 'all' || paymentFilter !== 'all' || dateFrom || dateTo) && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
              setPaymentFilter('all');
              setDateFrom('');
              setDateTo('');
            }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="admin-table-wrapper" style={{ border: 'none' }}>
          {loading ? (
            <div style={{ padding: 40, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="admin-skeleton" style={{ height: 52, borderRadius: 8 }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <div className="empty-state-title">No orders found</div>
              <div className="empty-state-desc">Try adjusting your filters.</div>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: 40, cursor: 'default' }}>
                    <input
                      type="checkbox"
                      checked={allPageSelected}
                      onChange={toggleSelectAll}
                      style={{ cursor: 'pointer', accentColor: 'var(--admin-accent)' }}
                    />
                  </th>
                  <th onClick={() => handleSort('order_number')}>Order #{sortIcon('order_number')}</th>
                  <th style={{ cursor: 'default' }}>Customer</th>
                  <th onClick={() => handleSort('created_at')}>Date{sortIcon('created_at')}</th>
                  <th onClick={() => handleSort('status')}>Status{sortIcon('status')}</th>
                  <th onClick={() => handleSort('payment_method')}>Payment{sortIcon('payment_method')}</th>
                  <th onClick={() => handleSort('total')}>Total{sortIcon('total')}</th>
                  <th style={{ cursor: 'default', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((order) => (
                  <tr key={order.id} style={{ opacity: selectedIds.has(order.id) ? 0.85 : 1 }}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(order.id)}
                        onChange={() => toggleSelect(order.id)}
                        style={{ cursor: 'pointer', accentColor: 'var(--admin-accent)' }}
                      />
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, color: 'var(--admin-accent)' }}>
                        #{order.order_number}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{customerName(order.profiles)}</div>
                      <div style={{ fontSize: 11, color: 'var(--admin-text-3)' }}>
                        {order.profiles?.email ?? '—'}
                      </div>
                    </td>
                    <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                      {formatDate(order.created_at)}
                    </td>
                    <td>
                      <span className={`status-badge ${getStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: 'var(--admin-text-2)',
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                        }}
                      >
                        {order.payment_method}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontWeight: 700, fontSize: 14 }}>
                        {formatCurrency(order.total)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setDetailOrder(order)}
                        >
                          View
                        </button>
                        <select
                          className="filter-select"
                          style={{ padding: '5px 28px 5px 10px', fontSize: 12 }}
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.filter((s) => s !== 'all').map((s) => (
                            <option key={s} value={s}>
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className="pagination">
            <div className="pagination-info">
              Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of{' '}
              {filtered.length} orders
            </div>
            <div className="pagination-controls">
              <button
                className="page-btn"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                ‹
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                .reduce<(number | '…')[]>((acc, p, idx, arr) => {
                  if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('…');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '…' ? (
                    <span
                      key={`ellipsis-${i}`}
                      style={{ padding: '0 6px', color: 'var(--admin-text-3)' }}
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={p}
                      className={`page-btn${p === page ? ' active' : ''}`}
                      onClick={() => setPage(p as number)}
                    >
                      {p}
                    </button>
                  )
                )}
              <button
                className="page-btn"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                ›
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {detailOrder && (
        <OrderDetailModal
          order={detailOrder}
          onClose={() => setDetailOrder(null)}
          onStatusChange={async (id, status) => {
            await updateStatus(id, status);
          }}
        />
      )}
    </>
  );
}
