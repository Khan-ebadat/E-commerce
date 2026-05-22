'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';
import '../admin.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Category {
  name: string;
}

interface Product {
  id: string;
  name: string;
  price: number;
  original_price: number | null;
  discount_percent: number;
  stock_quantity: number;
  is_active: boolean;
  image_url: string;
  tag: string;
  category_id: string | null;
  created_at: string;
  categories: Category | null;
}

type ViewMode = 'grid' | 'table';
type StockFilter = 'all' | 'in-stock' | 'low-stock' | 'out-of-stock';
type StatusFilter = 'all' | 'active' | 'inactive';

const ITEMS_PER_PAGE = 12;

// ─── Helper Functions ─────────────────────────────────────────────────────────

function getStockBadge(qty: number): { label: string; cls: string } {
  if (qty === 0) return { label: 'Out of Stock', cls: 'status-cancelled' };
  if (qty <= 9) return { label: 'Low Stock', cls: 'status-low' };
  return { label: 'In Stock', cls: 'status-ok' };
}

function formatCurrency(n: number) {
  return `₹${n.toLocaleString('en-IN')}`;
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ProductsPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [page, setPage] = useState(1);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  // ── Data Fetching ─────────────────────────────────────────────────────────

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('id, name, price, original_price, discount_percent, stock_quantity, is_active, image_url, tag, category_id, created_at, categories(name)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProducts(data as unknown as Product[]);
    }
    setLoading(false);
  }, [supabase]);

  const fetchCategories = useCallback(async () => {
    const { data } = await supabase.from('categories').select('id, name').order('name');
    if (data) setCategories(data);
  }, [supabase]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [fetchProducts, fetchCategories]);

  // ── Filtering ─────────────────────────────────────────────────────────────

  const filtered = products.filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === 'all' || p.category_id === categoryFilter;
    const matchStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && p.is_active) ||
      (statusFilter === 'inactive' && !p.is_active);
    const matchStock =
      stockFilter === 'all' ||
      (stockFilter === 'in-stock' && p.stock_quantity > 9) ||
      (stockFilter === 'low-stock' && p.stock_quantity > 0 && p.stock_quantity <= 9) ||
      (stockFilter === 'out-of-stock' && p.stock_quantity === 0);
    return matchSearch && matchCat && matchStatus && matchStock;
  });

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // ── Actions ───────────────────────────────────────────────────────────────

  async function toggleActive(product: Product) {
    const { error } = await supabase
      .from('products')
      .update({ is_active: !product.is_active } as never)
      .eq('id', product.id);
    if (!error) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, is_active: !p.is_active } : p))
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    await supabase.from('products').delete().eq('id', deleteTarget.id);
    setProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
    setDeleteTarget(null);
    setDeleting(false);
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="admin-content admin-fade-in">
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Products</h1>
          <p className="admin-page-subtitle">
            {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          {/* View Toggle */}
          <div style={{ display: 'flex', background: 'var(--admin-input-bg)', border: '1px solid var(--admin-border)', borderRadius: '8px', padding: '3px', gap: '2px' }}>
            <button
              className={`chart-tab${viewMode === 'grid' ? ' active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid view"
            >
              ⊞ Grid
            </button>
            <button
              className={`chart-tab${viewMode === 'table' ? ' active' : ''}`}
              onClick={() => setViewMode('table')}
              title="Table view"
            >
              ☰ Table
            </button>
          </div>
          <Link href="/admin/products/new" className="btn btn-primary">
            <span>＋</span> Add Product
          </Link>
        </div>
      </div>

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
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        <select
          className="filter-select"
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as StatusFilter); setPage(1); }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        <select
          className="filter-select"
          value={stockFilter}
          onChange={(e) => { setStockFilter(e.target.value as StockFilter); setPage(1); }}
        >
          <option value="all">All Stock</option>
          <option value="in-stock">In Stock</option>
          <option value="low-stock">Low Stock</option>
          <option value="out-of-stock">Out of Stock</option>
        </select>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: '280px', borderRadius: '12px' }} />
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && filtered.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <div className="empty-state-title">No products found</div>
          <div className="empty-state-desc">Try adjusting your filters or add a new product.</div>
        </div>
      )}

      {/* Grid View */}
      {!loading && viewMode === 'grid' && filtered.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '16px' }}>
          {paginated.map((product) => {
            const stock = getStockBadge(product.stock_quantity);
            return (
              <div key={product.id} className="product-card-admin">
                {/* Image */}
                <div style={{ position: 'relative' }}>
                  {product.image_url ? (
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="product-card-img"
                    />
                  ) : (
                    <div
                      className="product-card-img"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px' }}
                    >
                      🖼️
                    </div>
                  )}
                  <span
                    className={`status-badge ${stock.cls}`}
                    style={{ position: 'absolute', top: '8px', left: '8px' }}
                  >
                    {stock.label}
                  </span>
                  {!product.is_active && (
                    <span
                      className="status-badge status-inactive"
                      style={{ position: 'absolute', top: '8px', right: '8px' }}
                    >
                      Inactive
                    </span>
                  )}
                </div>

                {/* Body */}
                <div className="product-card-body">
                  <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--admin-text)', marginBottom: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {product.name}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--admin-text-3)', marginBottom: '8px' }}>
                    {(product.categories as unknown as Category | null)?.name ?? 'Uncategorized'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--admin-text)' }}>
                      {formatCurrency(product.price)}
                    </span>
                    {product.discount_percent > 0 && (
                      <span style={{ fontSize: '11px', color: 'var(--admin-success)', fontWeight: 600 }}>
                        -{product.discount_percent}%
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <label className="toggle-switch" title={product.is_active ? 'Deactivate' : 'Activate'}>
                      <input
                        type="checkbox"
                        checked={product.is_active}
                        onChange={() => toggleActive(product)}
                      />
                      <span className="toggle-slider" />
                    </label>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      ✏️ Edit
                    </Link>
                    <button
                      className="btn btn-danger btn-sm btn-icon"
                      onClick={() => setDeleteTarget(product)}
                      title="Delete"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Table View */}
      {!loading && viewMode === 'table' && filtered.length > 0 && (
        <div className="admin-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Discount</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((product) => {
                  const stock = getStockBadge(product.stock_quantity);
                  return (
                    <tr key={product.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '40px', height: '40px', borderRadius: '8px',
                            overflow: 'hidden', flexShrink: 0,
                            background: 'var(--admin-input-bg)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            {product.image_url
                              ? <img src={product.image_url} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              : <span>🖼️</span>
                            }
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '13px', maxWidth: '180px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {product.name}
                            </div>
                            {product.tag && (
                              <div style={{ fontSize: '11px', color: 'var(--admin-accent)' }}>{product.tag}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--admin-text-2)', fontSize: '13px' }}>
                        {(product.categories as unknown as Category | null)?.name ?? '—'}
                      </td>
                      <td style={{ fontWeight: 700 }}>{formatCurrency(product.price)}</td>
                      <td>
                        {product.discount_percent > 0
                          ? <span style={{ color: 'var(--admin-success)', fontWeight: 600 }}>{product.discount_percent}%</span>
                          : <span style={{ color: 'var(--admin-text-3)' }}>—</span>
                        }
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 600 }}>{product.stock_quantity}</span>
                          <span className={`status-badge ${stock.cls}`} style={{ fontSize: '10px' }}>{stock.label}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge ${product.is_active ? 'status-active' : 'status-inactive'}`}>
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td style={{ color: 'var(--admin-text-2)', fontSize: '12px' }}>{formatDate(product.created_at)}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <label className="toggle-switch" title="Toggle active">
                            <input
                              type="checkbox"
                              checked={product.is_active}
                              onChange={() => toggleActive(product)}
                            />
                            <span className="toggle-slider" />
                          </label>
                          <Link href={`/admin/products/${product.id}`} className="btn btn-secondary btn-sm btn-icon" title="Edit">
                            ✏️
                          </Link>
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => setDeleteTarget(product)}
                            title="Delete"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <span className="pagination-info">
                Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
              </span>
              <div className="pagination-controls">
                <button
                  className="page-btn"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ‹
                </button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                  const num = i + 1;
                  return (
                    <button
                      key={num}
                      className={`page-btn${page === num ? ' active' : ''}`}
                      onClick={() => setPage(num)}
                    >
                      {num}
                    </button>
                  );
                })}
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
      )}

      {/* Grid Pagination */}
      {!loading && viewMode === 'grid' && totalPages > 1 && (
        <div className="pagination" style={{ borderTop: 'none', marginTop: '20px' }}>
          <span className="pagination-info">
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of {filtered.length}
          </span>
          <div className="pagination-controls">
            <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
              <button
                key={i + 1}
                className={`page-btn${page === i + 1 ? ' active' : ''}`}
                onClick={() => setPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => !deleting && setDeleteTarget(null)}>
          <div className="modal-box" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Delete Product</span>
              <button className="modal-close" onClick={() => !deleting && setDeleteTarget(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🗑️</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--admin-text)', marginBottom: '8px' }}>
                  Delete &quot;{deleteTarget.name}&quot;?
                </div>
                <div style={{ fontSize: '13px', color: 'var(--admin-text-2)' }}>
                  This action cannot be undone. All associated product images and data will also be removed.
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
