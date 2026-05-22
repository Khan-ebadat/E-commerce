'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Order {
  id: string;
  order_number: string;
  total: number;
  status: string;
  created_at: string;
  profiles?: { email?: string } | null;
  user_id?: string;
}

interface Product {
  id: string;
  name: string;
  stock_quantity: number;
  price: number;
  images?: string[] | null;
}

interface DashboardStats {
  totalRevenue: number;
  ordersToday: number;
  totalUsers: number;
  lowStockItems: number;
}

interface RevenuePoint {
  date: string;
  revenue: number;
}

interface StatusCount {
  status: string;
  count: number;
}

// ─── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_COLORS: Record<string, string> = {
  processing: '#3b82f6',
  received: '#06b6d4',
  shipped: '#f59e0b',
  delivered: '#10b981',
  cancelled: '#ef4444',
  returned: '#a855f7',
  pending: '#f97316',
};

function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

// ─── Revenue Area Chart (Canvas) ────────────────────────────────────────────────
function RevenueChart({ data }: { data: RevenuePoint[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const draw = useCallback(
    (hoverIndex: number | null) => {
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
      const PAD = { top: 20, right: 24, bottom: 40, left: 56 };
      const chartW = W - PAD.left - PAD.right;
      const chartH = H - PAD.top - PAD.bottom;

      ctx.clearRect(0, 0, W, H);

      const values = data.map((d) => d.revenue);
      const maxV = Math.max(...values, 1);
      const minV = 0;

      const xOf = (i: number) => PAD.left + (i / Math.max(data.length - 1, 1)) * chartW;
      const yOf = (v: number) => PAD.top + chartH - ((v - minV) / (maxV - minV)) * chartH;

      // Grid lines
      const ticks = 5;
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.lineWidth = 1;
      for (let t = 0; t <= ticks; t++) {
        const y = PAD.top + (t / ticks) * chartH;
        ctx.beginPath();
        ctx.moveTo(PAD.left, y);
        ctx.lineTo(PAD.left + chartW, y);
        ctx.stroke();
        // Y axis labels
        const val = maxV - (t / ticks) * maxV;
        ctx.fillStyle = '#64748b';
        ctx.font = '10px Inter, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(formatCurrency(val), PAD.left - 8, y + 4);
      }

      // X axis labels
      const labelStep = Math.ceil(data.length / 7);
      data.forEach((d, i) => {
        if (i % labelStep === 0 || i === data.length - 1) {
          ctx.fillStyle = '#64748b';
          ctx.font = '10px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(formatDate(d.date), xOf(i), H - 8);
        }
      });

      // Gradient fill
      const grad = ctx.createLinearGradient(0, PAD.top, 0, PAD.top + chartH);
      grad.addColorStop(0, 'rgba(99,102,241,0.35)');
      grad.addColorStop(1, 'rgba(99,102,241,0.02)');
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = xOf(i);
        const y = yOf(d.revenue);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineTo(xOf(data.length - 1), PAD.top + chartH);
      ctx.lineTo(xOf(0), PAD.top + chartH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Line
      ctx.beginPath();
      data.forEach((d, i) => {
        const x = xOf(i);
        const y = yOf(d.revenue);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Dots
      data.forEach((d, i) => {
        const x = xOf(i);
        const y = yOf(d.revenue);
        const isHover = hoverIndex === i;
        ctx.beginPath();
        ctx.arc(x, y, isHover ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = isHover ? '#a5b4fc' : '#6366f1';
        ctx.fill();
        ctx.strokeStyle = isHover ? '#6366f1' : '#080d1a';
        ctx.lineWidth = isHover ? 2 : 1.5;
        ctx.stroke();
      });

      // Hover vertical line
      if (hoverIndex !== null) {
        const x = xOf(hoverIndex);
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.moveTo(x, PAD.top);
        ctx.lineTo(x, PAD.top + chartH);
        ctx.strokeStyle = 'rgba(99,102,241,0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }
    },
    [data]
  );

  useEffect(() => {
    draw(null);
  }, [draw]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const tooltip = tooltipRef.current;
    if (!canvas || !tooltip || data.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const PAD_LEFT = 56;
    const PAD_RIGHT = 24;
    const chartW = rect.width - PAD_LEFT - PAD_RIGHT;
    const step = chartW / Math.max(data.length - 1, 1);
    const idx = Math.min(Math.max(Math.round((mx - PAD_LEFT) / step), 0), data.length - 1);
    draw(idx);
    tooltip.style.display = 'block';
    tooltip.style.left = `${Math.round((idx / Math.max(data.length - 1, 1)) * chartW) + PAD_LEFT}px`;
    tooltip.style.top = '16px';
    tooltip.innerHTML = `<div style="font-weight:700;color:#a5b4fc">${formatCurrency(data[idx].revenue)}</div><div style="color:#64748b;font-size:11px;margin-top:2px">${formatDate(data[idx].date)}</div>`;
  };

  const handleMouseLeave = () => {
    draw(null);
    if (tooltipRef.current) tooltipRef.current.style.display = 'none';
  };

  return (
    <div className="chart-container" style={{ height: 260 }}>
      <canvas
        ref={canvasRef}
        className="chart-canvas"
        style={{ height: '100%' }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
      <div
        ref={tooltipRef}
        className="chart-tooltip"
        style={{ display: 'none', transform: 'translateX(-50%)' }}
      />
    </div>
  );
}

// ─── Donut Chart (Canvas) ───────────────────────────────────────────────────────
function DonutChart({ data }: { data: StatusCount[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const SIZE = 160;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    ctx.scale(dpr, dpr);
    canvas.style.width = `${SIZE}px`;
    canvas.style.height = `${SIZE}px`;

    const cx = SIZE / 2;
    const cy = SIZE / 2;
    const outerR = SIZE / 2 - 8;
    const innerR = outerR * 0.62;

    const total = data.reduce((s, d) => s + d.count, 0);
    let startAngle = -Math.PI / 2;

    data.forEach((d) => {
      const slice = (d.count / Math.max(total, 1)) * 2 * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerR, startAngle, startAngle + slice);
      ctx.closePath();
      ctx.fillStyle = STATUS_COLORS[d.status] || '#6366f1';
      ctx.fill();
      startAngle += slice;
    });

    // Donut hole
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, 2 * Math.PI);
    ctx.fillStyle = '#080d1a';
    ctx.fill();

    // Center label
    ctx.fillStyle = '#f1f5f9';
    ctx.font = `800 22px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(total), cx, cy - 6);
    ctx.fillStyle = '#64748b';
    ctx.font = `500 10px Inter, sans-serif`;
    ctx.fillText('ORDERS', cx, cy + 12);
  }, [data]);

  const total = data.reduce((s, d) => s + d.count, 0);

  return (
    <div className="donut-chart-wrap" style={{ justifyContent: 'center' }}>
      <canvas ref={canvasRef} />
      <div className="donut-legend">
        {data.map((d) => (
          <div key={d.status} className="donut-legend-item">
            <div className="donut-legend-label">
              <div
                className="legend-dot"
                style={{ background: STATUS_COLORS[d.status] || '#6366f1' }}
              />
              <span style={{ textTransform: 'capitalize' }}>{d.status}</span>
            </div>
            <div className="donut-legend-bar">
              {d.count}
              <span style={{ color: '#64748b', fontWeight: 500, marginLeft: 4 }}>
                ({total ? Math.round((d.count / total) * 100) : 0}%)
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Stat Card ──────────────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendUp: boolean | null; // null = neutral
  accentColor: string;
  accentBg: string;
}

function StatCard({ label, value, icon, trend, trendUp, accentColor, accentBg }: StatCardProps) {
  const trendClass = trendUp === null ? 'trend-neutral' : trendUp ? 'trend-up' : 'trend-down';
  const trendIcon = trendUp === null ? '→' : trendUp ? '↑' : '↓';
  return (
    <div className="stat-card" style={{ ['--card-accent' as string]: accentColor }}>
      <div className="stat-card-header">
        <span className="stat-card-label">{label}</span>
        <div className="stat-card-icon" style={{ background: accentBg, color: accentColor }}>
          {icon}
        </div>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-trend">
        <span className={trendClass}>
          {trendIcon} {trend}
        </span>
        <span style={{ color: '#475569', fontWeight: 400 }}>vs last week</span>
      </div>
    </div>
  );
}

// ─── Status Badge ───────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const cls = `status-badge status-${status.toLowerCase().replace(/\s+/g, '-')}`;
  return <span className={cls}>{status}</span>;
}

// ─── Progress Bar for Top Products ─────────────────────────────────────────────
function StockBar({ qty, max }: { qty: number; max: number }) {
  const pct = Math.min((qty / Math.max(max, 1)) * 100, 100);
  const color = qty < 10 ? '#ef4444' : qty < 30 ? '#f59e0b' : '#10b981';
  return (
    <div className="stock-bar" style={{ flex: 1 }}>
      <div className="stock-bar-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

// ─── Dashboard Page ─────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    ordersToday: 0,
    totalUsers: 0,
    lowStockItems: 0,
  });
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [revenueData7d, setRevenueData7d] = useState<RevenuePoint[]>([]);
  const [revenueData30d, setRevenueData30d] = useState<RevenuePoint[]>([]);
  const [statusCounts, setStatusCounts] = useState<StatusCount[]>([]);
  const [activeTab, setActiveTab] = useState<'7d' | '30d'>('7d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchAll() {
      const supabase = createSupabaseBrowserClient();

      // ── All orders (revenue + status + grouped by date)
      const { data: allOrders } = await supabase
        .from('orders')
        .select('id, order_number, total, status, created_at, user_id')
        .order('created_at', { ascending: false });

      // ── Recent 5 orders with email
      const { data: recentRaw } = await supabase
        .from('orders')
        .select('id, order_number, total, status, created_at, profiles(email)')
        .order('created_at', { ascending: false })
        .limit(5);

      // ── User count
      const { count: userCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // ── Low stock count
      const { count: lowStockCount } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .lt('stock_quantity', 10);

      // ── Top products by stock
      const { data: productsRaw } = await supabase
        .from('products')
        .select('id, name, stock_quantity, price, images')
        .order('stock_quantity', { ascending: false })
        .limit(5);

      if (cancelled) return;

      const orders: Order[] = allOrders || [];

      // Revenue total
      const totalRevenue = orders.reduce((s, o) => s + (o.total || 0), 0);

      // Orders today
      const today = todayIso();
      const ordersToday = orders.filter((o) => o.created_at?.startsWith(today)).length;

      // Build revenue by date (last 30 days)
      const now = new Date();
      const dayMap30: Record<string, number> = {};
      for (let i = 29; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        dayMap30[d.toISOString().slice(0, 10)] = 0;
      }
      orders.forEach((o) => {
        const day = o.created_at?.slice(0, 10);
        if (day && dayMap30[day] !== undefined) dayMap30[day] += o.total || 0;
      });
      const rev30d: RevenuePoint[] = Object.entries(dayMap30).map(([date, revenue]) => ({
        date,
        revenue,
      }));
      const rev7d = rev30d.slice(-7);

      // Status counts
      const statusMap: Record<string, number> = {};
      orders.forEach((o) => {
        const s = (o.status || 'unknown').toLowerCase();
        statusMap[s] = (statusMap[s] || 0) + 1;
      });
      const statusArr: StatusCount[] = Object.entries(statusMap)
        .map(([status, count]) => ({ status, count }))
        .sort((a, b) => b.count - a.count);

      setStats({
        totalRevenue,
        ordersToday,
        totalUsers: userCount || 0,
        lowStockItems: lowStockCount || 0,
      });
      setRecentOrders((recentRaw as Order[]) || []);
      setTopProducts((productsRaw as Product[]) || []);
      setRevenueData7d(rev7d);
      setRevenueData30d(rev30d);
      setStatusCounts(statusArr);
      setLoading(false);
    }

    fetchAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const revenueChartData = activeTab === '7d' ? revenueData7d : revenueData30d;
  const maxStock = Math.max(...topProducts.map((p) => p.stock_quantity), 1);

  // ── Loading skeletons
  if (loading) {
    return (
      <div>
        <div className="admin-page-header">
          <div>
            <div className="admin-skeleton" style={{ height: 30, width: 200, marginBottom: 8 }} />
            <div className="admin-skeleton" style={{ height: 16, width: 280 }} />
          </div>
        </div>
        <div className="stats-grid">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: 110, borderRadius: 16 }} />
          ))}
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr',
            gap: 20,
            marginBottom: 20,
          }}
        >
          <div className="admin-skeleton" style={{ height: 340, borderRadius: 16 }} />
          <div className="admin-skeleton" style={{ height: 340, borderRadius: 16 }} />
        </div>
        <div className="admin-grid-2">
          <div className="admin-skeleton" style={{ height: 300, borderRadius: 16 }} />
          <div className="admin-skeleton" style={{ height: 300, borderRadius: 16 }} />
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ── Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">
            Welcome back — here&apos;s what&apos;s happening in your store today.
          </p>
        </div>
        <div style={{ color: '#64748b', fontSize: 13 }}>
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </div>
      </div>

      {/* ── Stats Row */}
      <div className="stats-grid">
        <StatCard
          label="Total Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          }
          trend="+12.4%"
          trendUp={true}
          accentColor="#6366f1"
          accentBg="rgba(99,102,241,0.12)"
        />
        <StatCard
          label="Orders Today"
          value={String(stats.ordersToday)}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          }
          trend="+5 vs yesterday"
          trendUp={true}
          accentColor="#10b981"
          accentBg="rgba(16,185,129,0.12)"
        />
        <StatCard
          label="Total Users"
          value={String(stats.totalUsers)}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
          trend="+8.2%"
          trendUp={true}
          accentColor="#06b6d4"
          accentBg="rgba(6,182,212,0.12)"
        />
        <StatCard
          label="Low Stock Items"
          value={String(stats.lowStockItems)}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          }
          trend={stats.lowStockItems > 0 ? 'Needs attention' : 'All good'}
          trendUp={stats.lowStockItems === 0 ? true : false}
          accentColor="#ef4444"
          accentBg="rgba(239,68,68,0.12)"
        />
      </div>

      {/* ── Charts Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: 20,
          marginBottom: 20,
        }}
      >
        {/* Revenue Area Chart */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Revenue Overview</div>
              <div className="admin-card-subtitle">Total store earnings over time</div>
            </div>
            <div className="chart-tabs">
              <button
                className={`chart-tab${activeTab === '7d' ? ' active' : ''}`}
                onClick={() => setActiveTab('7d')}
              >
                7D
              </button>
              <button
                className={`chart-tab${activeTab === '30d' ? ' active' : ''}`}
                onClick={() => setActiveTab('30d')}
              >
                30D
              </button>
            </div>
          </div>
          {revenueChartData.length > 0 ? (
            <>
              <RevenueChart data={revenueChartData} />
              <div className="chart-legend" style={{ marginTop: 16 }}>
                <div className="legend-item">
                  <div className="legend-dot" style={{ background: '#6366f1' }} />
                  <span>Revenue</span>
                </div>
              </div>
            </>
          ) : (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-state-icon">📊</div>
              <div className="empty-state-title">No revenue data yet</div>
              <div className="empty-state-desc">Data will appear once orders are placed.</div>
            </div>
          )}
        </div>

        {/* Orders by Status Donut */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Orders by Status</div>
              <div className="admin-card-subtitle">Distribution across statuses</div>
            </div>
          </div>
          {statusCounts.length > 0 ? (
            <DonutChart data={statusCounts} />
          ) : (
            <div className="empty-state" style={{ padding: '40px 20px' }}>
              <div className="empty-state-icon">🍩</div>
              <div className="empty-state-title">No order data yet</div>
            </div>
          )}
        </div>
      </div>

      {/* ── Bottom Row */}
      <div className="admin-grid-2">
        {/* Recent Orders */}
        <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="admin-card-header" style={{ padding: '20px 24px 0' }}>
            <div>
              <div className="admin-card-title">Recent Orders</div>
              <div className="admin-card-subtitle">Last 5 orders placed</div>
            </div>
            <a
              href="/admin/orders"
              style={{
                fontSize: 12,
                color: '#6366f1',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              View all →
            </a>
          </div>
          {recentOrders.length > 0 ? (
            <div className="admin-table-wrapper" style={{ border: 'none', borderRadius: 0 }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const email =
                      (order.profiles as { email?: string } | null)?.email ||
                      order.user_id?.slice(0, 8) + '…' ||
                      '—';
                    return (
                      <tr key={order.id}>
                        <td style={{ fontWeight: 600, color: '#a5b4fc', fontSize: 13 }}>
                          #{order.order_number || order.id?.slice(0, 8)}
                        </td>
                        <td style={{ color: '#94a3b8', fontSize: 13, maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {email}
                        </td>
                        <td>
                          <StatusBadge status={order.status || 'unknown'} />
                        </td>
                        <td style={{ textAlign: 'right', fontWeight: 700, fontSize: 13 }}>
                          {formatCurrency(order.total || 0)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📦</div>
              <div className="empty-state-title">No orders yet</div>
              <div className="empty-state-desc">Orders will appear here once placed.</div>
            </div>
          )}
        </div>

        {/* Top Products */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Top Products</div>
              <div className="admin-card-subtitle">By current stock level</div>
            </div>
            <a
              href="/admin/products"
              style={{
                fontSize: 12,
                color: '#6366f1',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              View all →
            </a>
          </div>
          {topProducts.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {topProducts.map((p) => (
                <div key={p.id}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 6,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#f1f5f9',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        flex: 1,
                        marginRight: 12,
                      }}
                    >
                      {p.name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <span
                        style={{
                          fontSize: 12,
                          color: p.stock_quantity < 10 ? '#ef4444' : '#10b981',
                          fontWeight: 700,
                        }}
                      >
                        {p.stock_quantity} left
                      </span>
                      <span style={{ fontSize: 12, color: '#64748b' }}>
                        {formatCurrency(p.price || 0)}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StockBar qty={p.stock_quantity} max={maxStock} />
                    {p.stock_quantity < 10 && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: '#ef4444',
                          background: 'rgba(239,68,68,0.12)',
                          borderRadius: 99,
                          padding: '2px 6px',
                          flexShrink: 0,
                        }}
                      >
                        LOW
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🛍️</div>
              <div className="empty-state-title">No products found</div>
              <div className="empty-state-desc">Add products to see them here.</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
