'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';
import '../admin.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface InventoryProduct {
  id: string;
  name: string;
  stock_quantity: number;
  is_active: boolean;
  category_id: string | null;
  categories: { name: string } | null;
}

type StockFilter = 'all' | 'low' | 'out';

const LOW_STOCK_THRESHOLD = 10;
const CRITICAL_STOCK_THRESHOLD = 5;
const MAX_STOCK_DISPLAY = 100;

// ─── Stock Bar ────────────────────────────────────────────────────────────────

function StockBar({ qty }: { qty: number }) {
  const percent = Math.min((qty / MAX_STOCK_DISPLAY) * 100, 100);
  const color =
    qty === 0
      ? 'var(--admin-danger)'
      : qty < LOW_STOCK_THRESHOLD
      ? 'var(--admin-warning)'
      : 'var(--admin-success)';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '120px' }}>
      <div className="stock-bar" style={{ flex: 1 }}>
        <div className="stock-bar-fill" style={{ width: `${percent}%`, background: color }} />
      </div>
      <span style={{ fontSize: '11px', color: 'var(--admin-text-3)', minWidth: '30px', textAlign: 'right' }}>
        {percent.toFixed(0)}%
      </span>
    </div>
  );
}

function StockBadge({ qty }: { qty: number }) {
  if (qty === 0) return <span className="status-badge status-critical">Out of Stock</span>;
  if (qty < LOW_STOCK_THRESHOLD) return <span className="status-badge status-low">Low Stock</span>;
  return <span className="status-badge status-ok">In Stock</span>;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function InventoryPage() {
  const supabase = createSupabaseBrowserClient();

  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editQty, setEditQty] = useState<string>('');
  const [savingId, setSavingId] = useState<string | null>(null);

  // Bulk update state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkQty, setBulkQty] = useState('');
  const [bulkSaving, setBulkSaving] = useState(false);

  // ── Fetch ─────────────────────────────────────────────────────────────────

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('id, name, stock_quantity, is_active, category_id, categories(name)')
      .order('stock_quantity', { ascending: true });
    if (data) setProducts(data as unknown as InventoryProduct[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── Filtering ─────────────────────────────────────────────────────────────

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchStock =
      stockFilter === 'all' ||
      (stockFilter === 'low' && p.stock_quantity > 0 && p.stock_quantity < LOW_STOCK_THRESHOLD) ||
      (stockFilter === 'out' && p.stock_quantity === 0);
    return matchSearch && matchStock;
  });

  // ── Summary Stats ─────────────────────────────────────────────────────────

  const totalProducts = products.length;
  const inStockCount = products.filter((p) => p.stock_quantity > LOW_STOCK_THRESHOLD).length;
  const lowStockCount = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity < LOW_STOCK_THRESHOLD).length;
  const outOfStockCount = products.filter((p) => p.stock_quantity === 0).length;
  const criticalProducts = products.filter((p) => p.stock_quantity > 0 && p.stock_quantity < CRITICAL_STOCK_THRESHOLD);

  // ── Inline Save ───────────────────────────────────────────────────────────

  async function saveQty(id: string) {
    const qty = parseInt(editQty, 10);
    if (isNaN(qty) || qty < 0) return;
    setSavingId(id);
    const { error } = await supabase.from('products').update({ stock_quantity: qty } as never).eq('id', id);
    if (!error) {
      setProducts((prev) => prev.map((p) => p.id === id ? { ...p, stock_quantity: qty } : p));
    }
    setEditingId(null);
    setEditQty('');
    setSavingId(null);
  }

  // ── Bulk Save ─────────────────────────────────────────────────────────────

  async function applyBulkUpdate() {
    const qty = parseInt(bulkQty, 10);
    if (isNaN(qty) || qty < 0 || selectedIds.size === 0) return;
    setBulkSaving(true);
    const ids = Array.from(selectedIds);
    await supabase.from('products').update({ stock_quantity: qty } as never).in('id', ids);
    setProducts((prev) => prev.map((p) => selectedIds.has(p.id) ? { ...p, stock_quantity: qty } : p));
    setSelectedIds(new Set());
    setBulkQty('');
    setBulkSaving(false);
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((p) => p.id)));
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="admin-content admin-fade-in">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Inventory</h1>
          <p className="admin-page-subtitle">Monitor and manage product stock levels</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchProducts} disabled={loading}>
          {loading ? 'Loading...' : '↻ Refresh'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '24px' }}>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-accent-grad)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Total Products</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--admin-accent)' }}>📦</div>
          </div>
          <div className="stat-card-value">{totalProducts}</div>
          <div className="stat-card-trend trend-neutral">All catalog items</div>
        </div>

        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg, #10b981, #059669)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">In Stock</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-success-bg)', color: 'var(--admin-success)' }}>✅</div>
          </div>
          <div className="stat-card-value">{inStockCount}</div>
          <div className="stat-card-trend trend-up">Stock &gt; {LOW_STOCK_THRESHOLD} units</div>
        </div>

        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg, #f59e0b, #d97706)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Low Stock</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-warning-bg)', color: 'var(--admin-warning)' }}>⚠️</div>
          </div>
          <div className="stat-card-value">{lowStockCount}</div>
          <div className="stat-card-trend" style={{ color: 'var(--admin-warning)' }}>1–{LOW_STOCK_THRESHOLD - 1} units remaining</div>
        </div>

        <div className="stat-card" style={{ '--card-accent': 'linear-gradient(135deg, #ef4444, #dc2626)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Out of Stock</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-danger-bg)', color: 'var(--admin-danger)' }}>🚫</div>
          </div>
          <div className="stat-card-value">{outOfStockCount}</div>
          <div className="stat-card-trend trend-down">Needs restocking</div>
        </div>
      </div>

      {/* Low Stock Alert Banner */}
      {criticalProducts.length > 0 && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.25)',
          borderRadius: 'var(--admin-radius)',
          padding: '12px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <span style={{ fontSize: '20px' }}>⚠️</span>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--admin-warning)' }}>
              Critical Stock Alert
            </div>
            <div style={{ fontSize: '12px', color: 'var(--admin-text-2)', marginTop: '2px' }}>
              {criticalProducts.length} product{criticalProducts.length !== 1 ? 's are' : ' is'} critically low (&lt;{CRITICAL_STOCK_THRESHOLD} units):{' '}
              <strong style={{ color: 'var(--admin-text)' }}>
                {criticalProducts.slice(0, 3).map((p) => p.name).join(', ')}
                {criticalProducts.length > 3 ? ` +${criticalProducts.length - 3} more` : ''}
              </strong>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Update Bar */}
      {selectedIds.size > 0 && (
        <div style={{
          background: 'rgba(99,102,241,0.1)',
          border: '1px solid rgba(99,102,241,0.25)',
          borderRadius: 'var(--admin-radius)',
          padding: '12px 18px',
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
        }}>
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--admin-accent)' }}>
            {selectedIds.size} product{selectedIds.size !== 1 ? 's' : ''} selected
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: 'auto' }}>
            <label style={{ fontSize: '12px', color: 'var(--admin-text-2)' }}>Set all to:</label>
            <input
              type="number"
              min={0}
              className="admin-input"
              placeholder="Quantity"
              value={bulkQty}
              onChange={(e) => setBulkQty(e.target.value)}
              style={{ width: '100px' }}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={applyBulkUpdate}
              disabled={bulkSaving || !bulkQty}
            >
              {bulkSaving ? 'Applying...' : 'Apply All'}
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setSelectedIds(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="filter-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: 'var(--admin-text-3)', flexShrink: 0 }}>
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', gap: '4px', background: 'var(--admin-input-bg)', border: '1px solid var(--admin-border)', borderRadius: '8px', padding: '3px' }}>
          {(['all', 'low', 'out'] as const).map((f) => (
            <button
              key={f}
              className={`chart-tab${stockFilter === f ? ' active' : ''}`}
              onClick={() => setStockFilter(f)}
            >
              {f === 'all' ? 'All' : f === 'low' ? '⚠️ Low Stock' : '🚫 Out of Stock'}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="admin-card" style={{ padding: '0' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ display: 'flex', gap: '16px', padding: '14px 16px', borderBottom: '1px solid var(--admin-divider)', alignItems: 'center' }}>
              <div className="admin-skeleton" style={{ width: '24px', height: '24px', borderRadius: '6px' }} />
              <div className="admin-skeleton" style={{ flex: 1, height: '20px' }} />
              <div className="admin-skeleton" style={{ width: '80px', height: '20px' }} />
              <div className="admin-skeleton" style={{ width: '120px', height: '20px' }} />
              <div className="admin-skeleton" style={{ width: '80px', height: '20px' }} />
              <div className="admin-skeleton" style={{ width: '120px', height: '36px', borderRadius: '8px' }} />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <div className="empty-state-title">No products match your filter</div>
          <div className="empty-state-desc">Try changing your search or filter options.</div>
        </div>
      )}

      {/* Table */}
      {!loading && filtered.length > 0 && (
        <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filtered.length && filtered.length > 0}
                      onChange={toggleSelectAll}
                      style={{ accentColor: 'var(--admin-accent)', width: '16px', height: '16px', cursor: 'pointer' }}
                    />
                  </th>
                  <th>Product Name</th>
                  <th>Category</th>
                  <th>Stock Qty</th>
                  <th>Stock Level</th>
                  <th>Status</th>
                  <th>Update Stock</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => {
                  const isEditing = editingId === product.id;
                  const isSaving = savingId === product.id;
                  const isSelected = selectedIds.has(product.id);

                  return (
                    <tr
                      key={product.id}
                      style={{
                        background: isSelected ? 'rgba(99,102,241,0.05)' : undefined,
                        opacity: !product.is_active ? 0.6 : 1,
                      }}
                    >
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(product.id)}
                          style={{ accentColor: 'var(--admin-accent)', width: '16px', height: '16px', cursor: 'pointer' }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '13px', maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {product.name}
                        </div>
                        {!product.is_active && (
                          <span className="status-badge status-inactive" style={{ fontSize: '10px', marginTop: '3px' }}>
                            Inactive
                          </span>
                        )}
                      </td>
                      <td style={{ color: 'var(--admin-text-2)', fontSize: '13px' }}>
                        {(product.categories as unknown as { name: string } | null)?.name ?? '—'}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, fontSize: '16px', color: product.stock_quantity === 0 ? 'var(--admin-danger)' : product.stock_quantity < LOW_STOCK_THRESHOLD ? 'var(--admin-warning)' : 'var(--admin-text)' }}>
                          {product.stock_quantity}
                        </span>
                      </td>
                      <td style={{ minWidth: '160px' }}>
                        <StockBar qty={product.stock_quantity} />
                      </td>
                      <td>
                        <StockBadge qty={product.stock_quantity} />
                      </td>
                      <td>
                        {isEditing ? (
                          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                            <input
                              type="number"
                              min={0}
                              className="admin-input"
                              value={editQty}
                              onChange={(e) => setEditQty(e.target.value)}
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveQty(product.id);
                                if (e.key === 'Escape') { setEditingId(null); setEditQty(''); }
                              }}
                              style={{ width: '80px', padding: '6px 10px' }}
                            />
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => saveQty(product.id)}
                              disabled={isSaving}
                            >
                              {isSaving ? '...' : '✓'}
                            </button>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => { setEditingId(null); setEditQty(''); }}
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => { setEditingId(product.id); setEditQty(String(product.stock_quantity)); }}
                          >
                            ✏️ Edit Qty
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid var(--admin-divider)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '12px',
            color: 'var(--admin-text-3)',
          }}>
            <span>Showing {filtered.length} of {products.length} products</span>
            <span>
              {outOfStockCount > 0 && (
                <span style={{ color: 'var(--admin-danger)', marginRight: '16px' }}>
                  🚫 {outOfStockCount} out of stock
                </span>
              )}
              {lowStockCount > 0 && (
                <span style={{ color: 'var(--admin-warning)' }}>
                  ⚠️ {lowStockCount} low stock
                </span>
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
