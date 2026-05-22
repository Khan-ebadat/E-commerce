'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';
import AdminBreadcrumb from '@/component/Admin/AdminBreadcrumb';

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

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = ['processing', 'received', 'shipped', 'delivered', 'cancelled', 'returned'];
const STATUS_STEPS = ['processing', 'received', 'shipped', 'delivered'];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

function formatCurrency(amount: number) {
  return `Rs. ${amount.toLocaleString('en-PK', { minimumFractionDigits: 0 })}`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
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

// ─────────────────────────────────────────────────────────────────────────────
// Status Stepper
// ─────────────────────────────────────────────────────────────────────────────

function StatusStepper({ currentStatus }: { currentStatus: string }) {
  const stepIndex = STATUS_STEPS.indexOf(currentStatus);
  const isCancelled = currentStatus === 'cancelled' || currentStatus === 'returned';

  return (
    <div style={{ padding: '8px 0 16px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative' }}>
        {STATUS_STEPS.map((step, i) => {
          const isDone = stepIndex >= i && !isCancelled;
          const isCurrent = stepIndex === i && !isCancelled;

          return (
            <div
              key={step}
              style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}
            >
              {/* Left connector */}
              {i > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 18,
                    width: '50%',
                    height: 3,
                    background: isDone && !isCancelled ? 'var(--admin-success)' : 'rgba(255,255,255,0.08)',
                    transform: 'translateX(-100%)',
                    zIndex: 0,
                    borderRadius: 2,
                    transition: 'background 0.4s ease',
                  }}
                />
              )}
              {/* Right connector */}
              {i < STATUS_STEPS.length - 1 && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 18,
                    width: '50%',
                    height: 3,
                    background:
                      stepIndex > i && !isCancelled
                        ? 'var(--admin-success)'
                        : 'rgba(255,255,255,0.08)',
                    transform: 'translateX(100%)',
                    zIndex: 0,
                    borderRadius: 2,
                    transition: 'background 0.4s ease',
                  }}
                />
              )}

              {/* Circle */}
              <div
                style={{
                  width: 36,
                  height: 36,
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
                      : 'rgba(255,255,255,0.12)'
                  }`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1,
                  fontSize: 14,
                  fontWeight: 700,
                  color:
                    isDone && !isCancelled
                      ? 'white'
                      : isCancelled
                      ? 'var(--admin-danger)'
                      : 'var(--admin-text-3)',
                  boxShadow: isCurrent
                    ? '0 0 0 5px rgba(16,185,129,0.15), 0 0 16px rgba(16,185,129,0.2)'
                    : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                {isDone && !isCancelled ? '✓' : i + 1}
              </div>

              {/* Step label */}
              <div style={{ marginTop: 10, textAlign: 'center' }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: isCurrent ? 700 : 500,
                    color: isCancelled
                      ? 'var(--admin-text-3)'
                      : isCurrent
                      ? 'var(--admin-success)'
                      : isDone
                      ? 'var(--admin-text-2)'
                      : 'var(--admin-text-3)',
                    textTransform: 'capitalize',
                    letterSpacing: '0.03em',
                    transition: 'color 0.3s ease',
                  }}
                >
                  {step}
                </div>
                {isCurrent && !isCancelled && (
                  <div
                    style={{
                      fontSize: 10,
                      color: 'var(--admin-success)',
                      marginTop: 2,
                      fontWeight: 600,
                    }}
                  >
                    Current
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isCancelled && (
        <div
          style={{
            marginTop: 20,
            padding: '10px 16px',
            background: 'var(--admin-danger-bg)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 'var(--admin-radius-sm)',
            fontSize: 13,
            color: 'var(--admin-danger)',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>⚠</span>
          <span>
            This order has been {currentStatus}.
          </span>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Info Card helper
// ─────────────────────────────────────────────────────────────────────────────

function InfoCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="admin-card" style={{ padding: 0 }}>
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--admin-divider)',
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase' as const,
          letterSpacing: '0.08em',
          color: 'var(--admin-text-3)',
        }}
      >
        {title}
      </div>
      <div style={{ padding: '18px 20px' }}>{children}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────────────────────

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // ── Fetch ────────────────────────────────────────────────────────────────

  useEffect(() => {
    if (!orderId) return;

    async function fetchOrder() {
      setLoading(true);
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from('orders')
        .select(
          `id, order_number, user_id, status, total, payment_method, created_at, delivery_address,
           order_items(id, product_name, product_image, price, quantity, selected_size, selected_color),
           profiles:user_id(email, first_name, last_name)`
        )
        .eq('id', orderId)
        .single();

      if (error || !data) {
        setNotFound(true);
      } else {
        const o = data as unknown as Order;
        setOrder(o);
        setSelectedStatus(o.status);
      }
      setLoading(false);
    }

    fetchOrder();
  }, [orderId]);

  // ── Save status ──────────────────────────────────────────────────────────

  const handleSaveStatus = async () => {
    if (!order || selectedStatus === order.status) return;
    setSaving(true);
    setSaveSuccess(false);

    const supabase = createSupabaseBrowserClient();
    const { error } = await supabase
      .from('orders')
      .update({ status: selectedStatus } as never)
      .eq('id', order.id);

    if (!error) {
      setOrder((prev) => (prev ? { ...prev, status: selectedStatus } : prev));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }
    setSaving(false);
  };

  // ─────────────────────────────────────────────────────────────────────────
  // Loading
  // ─────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div>
        <div className="admin-skeleton" style={{ height: 20, width: 280, borderRadius: 8, marginBottom: 24 }} />
        <div className="admin-skeleton" style={{ height: 40, width: '60%', borderRadius: 10, marginBottom: 28 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 20 }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: 120, borderRadius: 16 }} />
          ))}
        </div>
        <div className="admin-skeleton" style={{ height: 280, borderRadius: 16 }} />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div>
        <AdminBreadcrumb
          items={[
            { label: 'Home', href: '/admin/dashboard' },
            { label: 'Orders', href: '/admin/orders' },
            { label: 'Not Found' },
          ]}
        />
        <div className="empty-state" style={{ paddingTop: 80 }}>
          <div className="empty-state-icon">🔍</div>
          <div className="empty-state-title">Order Not Found</div>
          <div className="empty-state-desc">
            The order you&apos;re looking for doesn&apos;t exist or has been removed.
          </div>
          <button
            className="btn btn-primary"
            style={{ marginTop: 20 }}
            onClick={() => router.push('/admin/orders')}
          >
            ← Back to Orders
          </button>
        </div>
      </div>
    );
  }

  const addr = order.delivery_address;

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="admin-fade-in">
      {/* Breadcrumb */}
      <AdminBreadcrumb
        items={[
          { label: 'Home', href: '/admin/dashboard' },
          { label: 'Orders', href: '/admin/orders' },
          { label: `#${order.order_number}` },
        ]}
      />

      {/* Page header */}
      <div className="admin-page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <h1 className="admin-page-title">Order #{order.order_number}</h1>
            <span className={`status-badge ${getStatusClass(order.status)}`}>
              {order.status}
            </span>
          </div>
          <p className="admin-page-subtitle">{formatDate(order.created_at)}</p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={() => router.push('/admin/orders')}
        >
          ← Back to Orders
        </button>
      </div>

      {/* Top row: 3 info cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 20 }}>
        {/* Customer */}
        <InfoCard title="Customer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'var(--admin-accent-grad)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 16,
                fontWeight: 700,
                color: 'white',
                flexShrink: 0,
              }}
            >
              {(order.profiles?.first_name?.[0] ?? order.profiles?.email?.[0] ?? '?').toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--admin-text)' }}>
                {customerName(order.profiles)}
              </div>
              <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 2 }}>
                {order.profiles?.email ?? '—'}
              </div>
            </div>
          </div>
        </InfoCard>

        {/* Payment */}
        <InfoCard title="Payment">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'var(--admin-text-2)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {order.payment_method}
              </div>
              <div style={{ fontSize: 11, color: 'var(--admin-text-3)', marginTop: 4 }}>
                {order.order_items.length} item{order.order_items.length !== 1 ? 's' : ''}
              </div>
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--admin-text)' }}>
              {formatCurrency(order.total)}
            </div>
          </div>
        </InfoCard>

        {/* Delivery */}
        <InfoCard title="Delivery Address">
          {addr ? (
            <div style={{ fontSize: 13, color: 'var(--admin-text)', lineHeight: 1.7 }}>
              {addr.name && (
                <div style={{ fontWeight: 600, color: 'var(--admin-text)' }}>{addr.name}</div>
              )}
              {addr.phone && (
                <div style={{ color: 'var(--admin-text-2)', fontSize: 12 }}>{addr.phone}</div>
              )}
              {addr.address && <div>{addr.address}</div>}
              {(addr.city || addr.province || addr.postal_code) && (
                <div style={{ color: 'var(--admin-text-2)' }}>
                  {[addr.city, addr.province, addr.postal_code].filter(Boolean).join(', ')}
                </div>
              )}
              {addr.country && (
                <div style={{ color: 'var(--admin-text-2)' }}>{addr.country}</div>
              )}
            </div>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--admin-text-3)' }}>No address provided</div>
          )}
        </InfoCard>
      </div>

      {/* Status stepper card */}
      <div className="admin-card" style={{ marginBottom: 20 }}>
        <div className="admin-card-header">
          <div>
            <div className="admin-card-title">Order Progress</div>
            <div className="admin-card-subtitle">Track the current order status</div>
          </div>
        </div>
        <StatusStepper currentStatus={order.status} />
      </div>

      {/* Items table */}
      <div className="admin-card" style={{ padding: 0, marginBottom: 20, overflow: 'hidden' }}>
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--admin-divider)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div className="admin-card-title">Order Items</div>
            <div className="admin-card-subtitle">
              {order.order_items.length} item{order.order_items.length !== 1 ? 's' : ''}
            </div>
          </div>
        </div>

        <div className="admin-table-wrapper" style={{ border: 'none' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ cursor: 'default' }}>Product</th>
                <th style={{ cursor: 'default' }}>Size</th>
                <th style={{ cursor: 'default' }}>Color</th>
                <th style={{ cursor: 'default' }}>Qty</th>
                <th style={{ cursor: 'default' }}>Unit Price</th>
                <th style={{ cursor: 'default', textAlign: 'right' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.order_items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <div
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 10,
                          overflow: 'hidden',
                          background: 'var(--admin-input-bg)',
                          border: '1px solid var(--admin-border)',
                          flexShrink: 0,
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
                              fontSize: 22,
                            }}
                          >
                            📦
                          </div>
                        )}
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 14,
                            fontWeight: 600,
                            color: 'var(--admin-text)',
                            maxWidth: 260,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.product_name}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--admin-text-3)', marginTop: 3 }}>
                          ID: {item.id.slice(0, 8)}…
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                    {item.selected_size ?? '—'}
                  </td>
                  <td>
                    {item.selected_color ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: '50%',
                            background: item.selected_color.toLowerCase(),
                            border: '1px solid rgba(255,255,255,0.15)',
                          }}
                        />
                        <span style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>
                          {item.selected_color}
                        </span>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--admin-text-3)', fontSize: 13 }}>—</span>
                    )}
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 28,
                        height: 28,
                        background: 'var(--admin-input-bg)',
                        border: '1px solid var(--admin-border)',
                        borderRadius: 6,
                        fontSize: 13,
                        fontWeight: 700,
                        color: 'var(--admin-text)',
                      }}
                    >
                      {item.quantity}
                    </span>
                  </td>
                  <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>
                    {formatCurrency(item.price)}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--admin-text)' }}>
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Total */}
        <div
          style={{
            padding: '16px 20px',
            borderTop: '1px solid var(--admin-divider)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            alignItems: 'flex-end',
          }}
        >
          <div style={{ display: 'flex', gap: 32, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>Subtotal</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)', minWidth: 100, textAlign: 'right' }}>
              {formatCurrency(order.total)}
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              gap: 32,
              alignItems: 'center',
              paddingTop: 8,
              borderTop: '1px solid var(--admin-divider)',
            }}
          >
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--admin-text)' }}>
              Total
            </span>
            <span
              style={{
                fontSize: 20,
                fontWeight: 800,
                background: 'var(--admin-accent-grad)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                minWidth: 100,
                textAlign: 'right',
              }}
            >
              {formatCurrency(order.total)}
            </span>
          </div>
        </div>
      </div>

      {/* Update Status */}
      <div className="admin-card">
        <div className="admin-card-header">
          <div>
            <div className="admin-card-title">Update Order Status</div>
            <div className="admin-card-subtitle">
              Currently:{' '}
              <span className={`status-badge ${getStatusClass(order.status)}`} style={{ marginLeft: 4 }}>
                {order.status}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <select
            className="filter-select"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            style={{ minWidth: 200 }}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>

          <button
            className="btn btn-primary"
            onClick={handleSaveStatus}
            disabled={saving || selectedStatus === order.status}
          >
            {saving ? (
              <>
                <span
                  style={{
                    width: 14,
                    height: 14,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white',
                    borderRadius: '50%',
                    display: 'inline-block',
                    animation: 'spin 0.7s linear infinite',
                  }}
                />
                Saving…
              </>
            ) : (
              'Save Status'
            )}
          </button>

          {saveSuccess && (
            <span
              style={{
                fontSize: 13,
                color: 'var(--admin-success)',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              ✓ Status updated
            </span>
          )}
        </div>
      </div>

      {/* Inline spinner keyframe */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
