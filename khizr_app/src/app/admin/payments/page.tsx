'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Order {
  id: string;
  created_at: string;
  total: number;
  status: string;
  payment_method: string | null;
  user_id: string;
  profiles?: { first_name: string | null; last_name: string | null; email: string | null } | null;
}

interface DailyRevenue {
  date: string; // YYYY-MM-DD
  revenue: number;
}

interface MethodBreakdown {
  method: string;
  total: number;
  count: number;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
function formatCurrency(v: number): string {
  return `₹${v.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}

function getCustomerName(order: Order): string {
  const p = order.profiles;
  if (!p) return 'Guest';
  if (p.first_name || p.last_name) return `${p.first_name ?? ''} ${p.last_name ?? ''}`.trim();
  return p.email ?? 'Unknown';
}

const METHOD_CONFIG: Record<string, { icon: string; label: string; color: string }> = {
  card: { icon: '💳', label: 'Card', color: '#6366f1' },
  netbanking: { icon: '🏦', label: 'Net Banking', color: '#06b6d4' },
  wallet: { icon: '👛', label: 'Wallet', color: '#f59e0b' },
  cod: { icon: '💵', label: 'COD', color: '#10b981' },
  upi: { icon: '📱', label: 'UPI', color: '#a855f7' },
};

function getMethodConfig(method: string | null) {
  const key = (method ?? 'cod').toLowerCase().replace(/[\s_-]/g, '');
  return METHOD_CONFIG[key] ?? { icon: '💰', label: method ?? 'Other', color: '#64748b' };
}

// ─── Revenue Area Chart (Canvas) ───────────────────────────────────────────────
function RevenueChart({ data }: { data: DailyRevenue[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const W = rect.width;
    const H = rect.height;
    const PAD = { top: 20, right: 16, bottom: 40, left: 56 };
    const chartW = W - PAD.left - PAD.right;
    const chartH = H - PAD.top - PAD.bottom;

    const maxVal = Math.max(...data.map((d) => d.revenue), 1);
    const minVal = 0;
    const range = maxVal - minVal;

    const xStep = chartW / Math.max(data.length - 1, 1);

    const toX = (i: number) => PAD.left + i * xStep;
    const toY = (v: number) => PAD.top + chartH - ((v - minVal) / range) * chartH;

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    const gridLines = 4;
    for (let i = 0; i <= gridLines; i++) {
      const y = PAD.top + (chartH / gridLines) * i;
      ctx.beginPath();
      ctx.moveTo(PAD.left, y);
      ctx.lineTo(W - PAD.right, y);
      ctx.stroke();

      const val = maxVal - (range / gridLines) * i;
      ctx.fillStyle = 'rgba(148,163,184,0.5)';
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        val >= 1000 ? `₹${(val / 1000).toFixed(0)}k` : `₹${val.toFixed(0)}`,
        PAD.left - 6, y + 3
      );
    }

    // X axis labels (show every ~5 days)
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(148,163,184,0.5)';
    ctx.font = '9px Inter, sans-serif';
    data.forEach((d, i) => {
      if (i % 5 === 0 || i === data.length - 1) {
        const x = toX(i);
        const label = new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        ctx.fillText(label, x, H - PAD.bottom + 16);
      }
    });

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, PAD.top, 0, PAD.top + chartH);
    gradient.addColorStop(0, 'rgba(99,102,241,0.35)');
    gradient.addColorStop(1, 'rgba(99,102,241,0.01)');

    ctx.beginPath();
    data.forEach((d, i) => {
      const x = toX(i);
      const y = toY(d.revenue);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    const lastX = toX(data.length - 1);
    ctx.lineTo(lastX, PAD.top + chartH);
    ctx.lineTo(PAD.left, PAD.top + chartH);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.strokeStyle = '#6366f1';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    data.forEach((d, i) => {
      const x = toX(i);
      const y = toY(d.revenue);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Tooltip interaction
    const handleMouseMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      let closest = 0;
      let closestDist = Infinity;
      data.forEach((_, i) => {
        const dist = Math.abs(toX(i) - mx);
        if (dist < closestDist) { closestDist = dist; closest = i; }
      });

      if (closestDist < 30 && tooltipRef.current) {
        const pt = data[closest];
        tooltipRef.current.style.display = 'block';
        tooltipRef.current.style.left = `${toX(closest)}px`;
        tooltipRef.current.style.top = `${toY(pt.revenue) - 8}px`;
        tooltipRef.current.style.transform = 'translate(-50%, -100%)';
        tooltipRef.current.innerHTML = `
          <div style="font-weight:700;color:var(--admin-text)">${formatCurrency(pt.revenue)}</div>
          <div style="color:var(--admin-text-3);font-size:11px">${new Date(pt.date).toLocaleDateString('en-US',{month:'short',day:'numeric'})}</div>
        `;
        // Draw hover dot
        ctx.clearRect(0, 0, W * dpr, H * dpr);
      }
    };
    const handleMouseLeave = () => {
      if (tooltipRef.current) tooltipRef.current.style.display = 'none';
    };
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [data]);

  return (
    <div className="chart-container" style={{ height: 220, position: 'relative' }}>
      <canvas ref={canvasRef} className="chart-canvas" style={{ height: '100%', width: '100%' }} />
      <div ref={tooltipRef} className="chart-tooltip" style={{ display: 'none', position: 'absolute', pointerEvents: 'none' }} />
    </div>
  );
}

// ─── Donut Chart (Canvas) ──────────────────────────────────────────────────────
function DonutChart({ data }: { data: MethodBreakdown[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const SIZE = 160;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);

    const total = data.reduce((s, d) => s + d.total, 0);
    const cx = SIZE / 2, cy = SIZE / 2, r = 62, inner = 38;
    let startAngle = -Math.PI / 2;
    const colors = data.map((d) => getMethodConfig(d.method).color);

    // Draw segments
    data.forEach((seg, i) => {
      const slice = (seg.total / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = colors[i];
      ctx.fill();
      startAngle += slice;
    });

    // Inner hole
    ctx.beginPath();
    ctx.arc(cx, cy, inner, 0, Math.PI * 2);
    ctx.fillStyle = '#0d1526';
    ctx.fill();

    // Center label
    ctx.fillStyle = 'rgba(241,245,249,0.9)';
    ctx.font = `bold 13px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatCurrency(total).replace('₹', '₹'), cx, cy - 8);
    ctx.fillStyle = 'rgba(148,163,184,0.7)';
    ctx.font = '9px Inter, sans-serif';
    ctx.fillText('Total', cx, cy + 8);
  }, [data]);

  const total = data.reduce((s, d) => s + d.total, 0);

  return (
    <div className="donut-chart-wrap">
      <canvas ref={canvasRef} style={{ width: SIZE, height: SIZE, flexShrink: 0 }} />
      <div className="donut-legend">
        {data.map((d) => {
          const cfg = getMethodConfig(d.method);
          const pct = total > 0 ? ((d.total / total) * 100).toFixed(1) : '0';
          return (
            <div key={d.method} className="donut-legend-item">
              <div className="donut-legend-label">
                <div className="legend-dot" style={{ background: cfg.color }} />
                <span>{cfg.icon} {cfg.label}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span className="donut-legend-bar">{formatCurrency(d.total)}</span>
                <span style={{ fontSize: 11, color: 'var(--admin-text-3)' }}>{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── CSV Export ────────────────────────────────────────────────────────────────
function exportCSV(orders: Order[]) {
  const header = ['Order ID', 'Customer', 'Payment Method', 'Amount', 'Date', 'Status'];
  const rows = orders.map((o) => [
    o.id,
    getCustomerName(o),
    o.payment_method ?? 'N/A',
    o.total,
    new Date(o.created_at).toISOString().slice(0, 10),
    o.status,
  ]);
  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function PaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [methodFilter, setMethodFilter] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;

  const [stats, setStats] = useState({ totalRevenue: 0, todayRevenue: 0, avgOrderValue: 0, pendingCount: 0 });
  const [dailyData, setDailyData] = useState<DailyRevenue[]>([]);
  const [methodBreakdown, setMethodBreakdown] = useState<MethodBreakdown[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: orderData } = await supabase
        .from('orders')
        .select('id, created_at, total, status, payment_method, user_id, profiles(first_name, last_name, email)')
        .order('created_at', { ascending: false });

      const allOrders: Order[] = (orderData ?? []).map((o: Order) => ({
        ...o,
        profiles: Array.isArray(o.profiles) ? o.profiles[0] : o.profiles,
      }));

      // Stats
      const today = new Date().toISOString().slice(0, 10);
      const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
      setStats({
        totalRevenue: allOrders.reduce((s, o) => s + (o.total ?? 0), 0),
        todayRevenue: allOrders.filter((o) => o.created_at.slice(0, 10) === today).reduce((s, o) => s + (o.total ?? 0), 0),
        avgOrderValue: allOrders.length > 0 ? allOrders.reduce((s, o) => s + (o.total ?? 0), 0) / allOrders.length : 0,
        pendingCount: allOrders.filter((o) => ['processing', 'received'].includes(o.status?.toLowerCase())).length,
      });

      // Daily revenue (last 30 days)
      const days: DailyRevenue[] = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().slice(0, 10);
        const revenue = allOrders
          .filter((o) => o.created_at.slice(0, 10) === dateStr)
          .reduce((s, o) => s + (o.total ?? 0), 0);
        days.push({ date: dateStr, revenue });
      }
      setDailyData(days);

      // Method breakdown
      const methodMap: Record<string, MethodBreakdown> = {};
      allOrders.forEach((o) => {
        const m = (o.payment_method ?? 'cod').toLowerCase();
        if (!methodMap[m]) methodMap[m] = { method: m, total: 0, count: 0 };
        methodMap[m].total += o.total ?? 0;
        methodMap[m].count += 1;
      });
      setMethodBreakdown(Object.values(methodMap).sort((a, b) => b.total - a.total));

      setOrders(allOrders);
      _ = startOfMonth;
    } finally {
      setLoading(false);
    }
  }, []);

  // Suppress unused variable warning
  let _ = '';

  useEffect(() => { fetchData(); }, [fetchData]);

  // Filter
  const filtered = orders.filter((o) => {
    const matchMethod = methodFilter === 'all' || (o.payment_method ?? 'cod').toLowerCase() === methodFilter;
    const matchFrom = !dateFrom || o.created_at.slice(0, 10) >= dateFrom;
    const matchTo = !dateTo || o.created_at.slice(0, 10) <= dateTo;
    return matchMethod && matchFrom && matchTo;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const statCards = [
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: '₹', color: 'var(--admin-success)' },
    { label: "Today's Revenue", value: formatCurrency(stats.todayRevenue), icon: '📈', color: 'var(--admin-accent)' },
    { label: 'Avg Order Value', value: formatCurrency(Math.round(stats.avgOrderValue)), icon: '📊', color: 'var(--admin-info)' },
    { label: 'Pending Payments', value: stats.pendingCount.toString(), icon: '⏳', color: 'var(--admin-warning)' },
  ];

  return (
    <>
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Payments & Revenue</h1>
          <p className="admin-page-subtitle">Track transactions, revenue trends and payment methods</p>
        </div>
        <button className="btn btn-secondary" onClick={() => exportCSV(filtered)}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
          </svg>
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {statCards.map((s) => (
          <div key={s.label} className="stat-card" style={{ '--card-accent': s.color } as React.CSSProperties}>
            <div className="stat-card-header">
              <span className="stat-card-label">{s.label}</span>
              <div className="stat-card-icon" style={{ background: `${s.color}20`, fontSize: 16 }}>{s.icon}</div>
            </div>
            <div className="stat-card-value" style={{ fontSize: 24 }}>{loading ? '—' : s.value}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="admin-grid-2" style={{ marginBottom: 24 }}>
        {/* Revenue Area Chart */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Revenue Trend</div>
              <div className="admin-card-subtitle">Last 30 days</div>
            </div>
          </div>
          {loading ? (
            <div className="admin-skeleton" style={{ height: 220, borderRadius: 8 }} />
          ) : (
            <RevenueChart data={dailyData} />
          )}
        </div>

        {/* Donut Chart */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Payment Methods</div>
              <div className="admin-card-subtitle">Revenue by method</div>
            </div>
          </div>
          {loading ? (
            <div className="admin-skeleton" style={{ height: 160, borderRadius: 8 }} />
          ) : methodBreakdown.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">📊</div><div className="empty-state-title">No data</div></div>
          ) : (
            <DonutChart data={methodBreakdown} />
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <select
          className="filter-select"
          value={methodFilter}
          onChange={(e) => { setMethodFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Methods</option>
          <option value="card">💳 Card</option>
          <option value="netbanking">🏦 Net Banking</option>
          <option value="wallet">👛 Wallet</option>
          <option value="cod">💵 COD</option>
          <option value="upi">📱 UPI</option>
        </select>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            type="date"
            className="filter-select"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            style={{ paddingRight: 14, backgroundImage: 'none' }}
          />
          <span style={{ color: 'var(--admin-text-3)', fontSize: 13 }}>to</span>
          <input
            type="date"
            className="filter-select"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            style={{ paddingRight: 14, backgroundImage: 'none' }}
          />
        </div>

        {(methodFilter !== 'all' || dateFrom || dateTo) && (
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => { setMethodFilter('all'); setDateFrom(''); setDateTo(''); setPage(1); }}
          >
            Clear Filters
          </button>
        )}

        <div style={{ marginLeft: 'auto', color: 'var(--admin-text-3)', fontSize: 13 }}>
          {filtered.length} transactions
        </div>
      </div>

      {/* Transactions Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-wrapper" style={{ borderRadius: 'var(--admin-radius-lg)', border: 'none' }}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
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
                      <div className="empty-state-icon">💳</div>
                      <div className="empty-state-title">No transactions found</div>
                      <div className="empty-state-desc">Try adjusting your filters</div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((order) => {
                  const cfg = getMethodConfig(order.payment_method);
                  return (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--admin-accent)', fontWeight: 600 }}>
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                      </td>
                      <td style={{ fontSize: 13 }}>{getCustomerName(order)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 15 }}>{cfg.icon}</span>
                          <span style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>{cfg.label}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge status-${order.status?.toLowerCase()}`}>{order.status}</span>
                      </td>
                      <td style={{ color: 'var(--admin-text-2)', fontSize: 13 }}>{formatDate(order.created_at)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--admin-success)' }}>
                        {formatCurrency(order.total ?? 0)}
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
              Showing {Math.min((page - 1) * PAGE_SIZE + 1, filtered.length)}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
            </div>
            <div className="pagination-controls">
              <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                .reduce<(number | '...')[]>((acc, p, idx, arr) => {
                  if (idx > 0 && typeof arr[idx - 1] === 'number' && (p as number) - (arr[idx - 1] as number) > 1) acc.push('...');
                  acc.push(p);
                  return acc;
                }, [])
                .map((p, i) =>
                  p === '...' ? (
                    <span key={`e-${i}`} style={{ color: 'var(--admin-text-3)', padding: '0 4px', fontSize: 13 }}>…</span>
                  ) : (
                    <button key={p} className={`page-btn${page === p ? ' active' : ''}`} onClick={() => setPage(p as number)}>{p}</button>
                  )
                )}
              <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
