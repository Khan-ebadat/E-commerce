'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Review {
  id: string;
  rating: number;
  comment: string;
  created_at: string;
  image_url: string;
  products: { id: string; name: string; image_url: string } | null;
  profiles: { first_name: string; last_name: string; email: string } | null;
}

// ─── Star Rating ──────────────────────────────────────────────────────────────
function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          style={{
            fontSize: size,
            color: s <= Math.round(rating) ? '#f59e0b' : 'var(--admin-text-3)',
          }}
        >
          {s <= Math.round(rating) ? '★' : '☆'}
        </span>
      ))}
    </span>
  );
}

// ─── Rating Distribution Chart ─────────────────────────────────────────────--
function RatingBarChart({ reviews }: { reviews: Review[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Count per rating
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of reviews) {
      const star = Math.round(r.rating);
      if (star >= 1 && star <= 5) counts[star]++;
    }
    const max = Math.max(...Object.values(counts), 1);

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const barColors = ['#ef4444', '#f97316', '#f59e0b', '#6366f1', '#10b981'];
    const rowH = h / 5;
    const labelW = 40;
    const countW = 40;
    const chartW = w - labelW - countW - 16;
    const barH = Math.min(rowH * 0.5, 22);

    for (let i = 5; i >= 1; i--) {
      const row = 5 - i;
      const y = row * rowH + (rowH - barH) / 2;
      const count = counts[i];
      const barW = (count / max) * chartW;
      const color = barColors[i - 1];

      // Star label
      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${i}★`, 0, y + barH / 2);

      // Background bar
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.beginPath();
      ctx.roundRect(labelW, y, chartW, barH, 4);
      ctx.fill();

      // Value bar
      if (barW > 0) {
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.roundRect(labelW, y, barW, barH, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Count label
      ctx.font = '600 11px Inter, sans-serif';
      ctx.fillStyle = '#f1f5f9';
      ctx.textAlign = 'right';
      ctx.fillText(String(count), w - 4, y + barH / 2);
    }
  }, [reviews]);

  return (
    <canvas
      ref={canvasRef}
      className="chart-canvas"
      style={{ height: 150, width: '100%' }}
    />
  );
}

// ─── Review Detail Modal ──────────────────────────────────────────────────────
function ReviewModal({ review, onClose }: { review: Review; onClose: () => void }) {
  const customer = review.profiles
    ? `${review.profiles.first_name} ${review.profiles.last_name}`.trim() || review.profiles.email
    : 'Unknown';

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <span className="modal-title">Review Detail</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {/* Product */}
          {review.products && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: 'var(--admin-input-bg)',
                borderRadius: 12,
                padding: 14,
                marginBottom: 20,
                border: '1px solid var(--admin-border)',
              }}
            >
              {review.products.image_url && (
                <img
                  src={review.products.image_url}
                  alt={review.products.name}
                  style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }}
                />
              )}
              <div>
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--admin-text)' }}>
                  {review.products.name}
                </div>
                <div style={{ marginTop: 4 }}>
                  <StarRating rating={review.rating} size={16} />
                  <span
                    style={{
                      fontSize: 12,
                      color: 'var(--admin-text-2)',
                      marginLeft: 8,
                    }}
                  >
                    {review.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Customer */}
          <div style={{ marginBottom: 16 }}>
            <div className="admin-label">Customer</div>
            <div style={{ fontSize: 14, color: 'var(--admin-text)', fontWeight: 600 }}>{customer}</div>
            {review.profiles?.email && (
              <div style={{ fontSize: 12, color: 'var(--admin-text-3)' }}>{review.profiles.email}</div>
            )}
          </div>

          {/* Comment */}
          <div style={{ marginBottom: 16 }}>
            <div className="admin-label">Comment</div>
            <div
              style={{
                fontSize: 14,
                color: 'var(--admin-text)',
                lineHeight: 1.6,
                background: 'var(--admin-input-bg)',
                borderRadius: 8,
                padding: '12px 14px',
                border: '1px solid var(--admin-border)',
                minHeight: 60,
              }}
            >
              {review.comment || <span style={{ color: 'var(--admin-text-3)', fontStyle: 'italic' }}>No comment</span>}
            </div>
          </div>

          {/* Review image */}
          {review.image_url && (
            <div style={{ marginBottom: 16 }}>
              <div className="admin-label">Review Image</div>
              <img
                src={review.image_url}
                alt=""
                style={{ maxWidth: 240, borderRadius: 10, border: '1px solid var(--admin-border)' }}
              />
            </div>
          )}

          {/* Date */}
          <div style={{ fontSize: 12, color: 'var(--admin-text-3)' }}>
            Posted on{' '}
            {new Date(review.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────
function DeleteConfirm({
  onConfirm,
  onCancel,
  deleting,
}: {
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal-box" style={{ maxWidth: 420 }}>
        <div className="modal-header">
          <span className="modal-title">Delete Review</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--admin-text)', marginBottom: 8 }}>
            Delete this review?
          </div>
          <div style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>
            This will permanently remove the review and update the product rating.
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [searchProduct, setSearchProduct] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewReview, setViewReview] = useState<Review | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const supabase = createSupabaseBrowserClient();

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('reviews')
      .select(`
        id, rating, comment, created_at, image_url,
        products(id, name, image_url),
        profiles:user_id(first_name, last_name, email)
      `)
      .order('created_at', { ascending: false });
    setReviews((data as unknown as Review[]) ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    await supabase.from('reviews').delete().eq('id', deleteId);
    setDeleteId(null);
    setDeleting(false);
    load();
  }

  // ── Stats ──
  const total = reviews.length;
  const fiveStar = reviews.filter((r) => Math.round(r.rating) === 5).length;
  const avgRating =
    total > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : '0.0';

  // ── Filtered reviews ──
  const filtered = reviews.filter((r) => {
    if (ratingFilter !== null && Math.round(r.rating) !== ratingFilter) return false;
    if (searchProduct && !r.products?.name.toLowerCase().includes(searchProduct.toLowerCase()))
      return false;
    if (dateFrom && new Date(r.created_at) < new Date(dateFrom)) return false;
    if (dateTo && new Date(r.created_at) > new Date(dateTo + 'T23:59:59')) return false;
    return true;
  });

  return (
    <>
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Reviews</h1>
          <p className="admin-page-subtitle">Moderate customer reviews and ratings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 24 }}>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-accent-grad)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Total Reviews</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>💬</div>
          </div>
          <div className="stat-card-value">{total}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': '#f59e0b' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">5-Star</span>
            <div className="stat-card-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>⭐</div>
          </div>
          <div className="stat-card-value">{fiveStar}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-success)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Avg Rating</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-success-bg)' }}>📊</div>
          </div>
          <div className="stat-card-value">{avgRating}</div>
          <div className="stat-card-trend">
            <StarRating rating={parseFloat(avgRating)} size={12} />
          </div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-warning)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Low Ratings</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-warning-bg)' }}>⚠️</div>
          </div>
          <div className="stat-card-value">
            {reviews.filter((r) => r.rating <= 2).length}
          </div>
        </div>
      </div>

      {/* Chart + Filters */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 2fr',
          gap: 20,
          marginBottom: 24,
        }}
      >
        {/* Rating distribution chart */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Rating Distribution</div>
              <div className="admin-card-subtitle">Reviews by star count</div>
            </div>
          </div>
          <div className="chart-container">
            <RatingBarChart reviews={reviews} />
          </div>
        </div>

        {/* Filters */}
        <div className="admin-card">
          <div className="admin-card-header">
            <div>
              <div className="admin-card-title">Filters</div>
              <div className="admin-card-subtitle">Narrow down reviews</div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setRatingFilter(null);
                setSearchProduct('');
                setDateFrom('');
                setDateTo('');
              }}
            >
              Reset
            </button>
          </div>

          <div className="form-group">
            <label className="admin-label">Search by Product</label>
            <div className="filter-search">
              <span style={{ color: 'var(--admin-text-3)', fontSize: 14 }}>🔍</span>
              <input
                placeholder="Product name…"
                value={searchProduct}
                onChange={(e) => setSearchProduct(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="admin-label">Filter by Rating</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className={`btn btn-sm ${ratingFilter === null ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setRatingFilter(null)}
              >
                All
              </button>
              {[5, 4, 3, 2, 1].map((s) => (
                <button
                  key={s}
                  className={`btn btn-sm ${ratingFilter === s ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setRatingFilter(ratingFilter === s ? null : s)}
                >
                  {'★'.repeat(s)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="admin-label">Date From</label>
              <input
                type="date"
                className="admin-input"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="admin-label">Date To</label>
              <input
                type="date"
                className="admin-input"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Table */}
      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-card-header" style={{ padding: '18px 24px', borderBottom: '1px solid var(--admin-divider)' }}>
          <div>
            <div className="admin-card-title">All Reviews</div>
            <div className="admin-card-subtitle">
              Showing {filtered.length} of {total} reviews
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: 24 }}>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="admin-skeleton" style={{ height: 60, borderRadius: 8, marginBottom: 10 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💬</div>
            <div className="empty-state-title">No Reviews Found</div>
            <div className="empty-state-desc">Try adjusting the filters.</div>
          </div>
        ) : (
          <div className="admin-table-wrapper" style={{ borderRadius: 0, border: 'none' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Customer</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((review) => {
                  const customer = review.profiles
                    ? `${review.profiles.first_name} ${review.profiles.last_name}`.trim() ||
                      review.profiles.email
                    : 'Unknown';
                  return (
                    <tr key={review.id}>
                      {/* Product */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {review.products?.image_url ? (
                            <img
                              src={review.products.image_url}
                              alt={review.products?.name}
                              style={{
                                width: 40,
                                height: 40,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: '1px solid var(--admin-border)',
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: 40,
                                height: 40,
                                borderRadius: 8,
                                background: 'var(--admin-input-bg)',
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 18,
                              }}
                            >
                              📦
                            </div>
                          )}
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: 'var(--admin-text)',
                              maxWidth: 140,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {review.products?.name ?? '—'}
                          </span>
                        </div>
                      </td>

                      {/* Customer */}
                      <td>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>
                          {customer}
                        </div>
                        {review.profiles?.email && (
                          <div style={{ fontSize: 11, color: 'var(--admin-text-3)' }}>
                            {review.profiles.email}
                          </div>
                        )}
                      </td>

                      {/* Rating */}
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <StarRating rating={review.rating} size={14} />
                          <span style={{ fontSize: 11, color: 'var(--admin-text-3)' }}>
                            {review.rating.toFixed(1)}
                          </span>
                        </div>
                      </td>

                      {/* Comment preview */}
                      <td>
                        <div
                          style={{
                            fontSize: 13,
                            color: 'var(--admin-text-2)',
                            maxWidth: 220,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {review.comment || (
                            <span style={{ color: 'var(--admin-text-3)', fontStyle: 'italic' }}>
                              No comment
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Date */}
                      <td>
                        <span style={{ fontSize: 12, color: 'var(--admin-text-3)', whiteSpace: 'nowrap' }}>
                          {new Date(review.created_at).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setViewReview(review)}
                          >
                            👁 View
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeleteId(review.id)}
                          >
                            🗑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Review Detail Modal */}
      {viewReview && <ReviewModal review={viewReview} onClose={() => setViewReview(null)} />}

      {/* Delete Confirm */}
      {deleteId && (
        <DeleteConfirm
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
          deleting={deleting}
        />
      )}
    </>
  );
}
