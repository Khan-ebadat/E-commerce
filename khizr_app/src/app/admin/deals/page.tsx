'use client';

import { useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Product {
  id: string;
  name: string;
  image_url: string;
}

interface Category {
  id: string;
  name: string;
}

interface Deal {
  id: string;
  title: string;
  type: string;
  image_url: string;
  discount_range: string;
  product_id: string | null;
  category_id: string | null;
  starts_at: string;
  ends_at: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  products?: { name: string; image_url: string } | null;
  categories?: { name: string } | null;
}

type DealForm = Omit<Deal, 'id' | 'created_at' | 'products' | 'categories'>;

const emptyForm = (): DealForm => ({
  title: '',
  type: 'product',
  image_url: '',
  discount_range: '',
  product_id: null,
  category_id: null,
  starts_at: new Date().toISOString().slice(0, 16),
  ends_at: '',
  is_active: true,
  display_order: 0,
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function isExpired(deal: Deal): boolean {
  if (!deal.ends_at) return false;
  return new Date(deal.ends_at) < new Date();
}

function formatDate(d: string | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// ─── Image Upload ─────────────────────────────────────────────────────────────
async function uploadDealImage(file: File): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  const ext = file.name.split('.').pop();
  const path = `deals/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}

// ─── Deal Card ────────────────────────────────────────────────────────────────
function DealCard({
  deal,
  expired,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
}: {
  deal: Deal;
  expired: boolean;
  onEdit: (d: Deal) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}) {
  return (
    <div
      className="admin-card"
      style={{
        opacity: expired ? 0.55 : 1,
        position: 'relative',
        overflow: 'hidden',
        padding: 0,
      }}
    >
      {/* Image */}
      <div
        style={{
          width: '100%',
          height: 160,
          background: 'var(--admin-input-bg)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {deal.image_url ? (
          <img
            src={deal.image_url}
            alt={deal.title}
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
              fontSize: 36,
              color: 'var(--admin-text-3)',
            }}
          >
            🏷️
          </div>
        )}
        {/* Badge */}
        <div style={{ position: 'absolute', top: 10, right: 10 }}>
          {expired ? (
            <span className="status-badge status-inactive">Expired</span>
          ) : deal.is_active ? (
            <span className="status-badge status-active">Active</span>
          ) : (
            <span className="status-badge status-inactive">Inactive</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '16px' }}>
        <div style={{ fontWeight: 700, fontSize: 15, color: 'var(--admin-text)', marginBottom: 6 }}>
          {deal.title}
        </div>
        <div style={{ fontSize: 13, color: 'var(--admin-text-2)', marginBottom: 4 }}>
          <span
            style={{
              background: 'var(--admin-orange-bg)',
              color: 'var(--admin-orange)',
              borderRadius: 6,
              padding: '2px 8px',
              fontWeight: 700,
              fontSize: 12,
              marginRight: 6,
            }}
          >
            {deal.discount_range || 'N/A'}
          </span>
          <span
            style={{
              background: 'var(--admin-info-bg)',
              color: 'var(--admin-info)',
              borderRadius: 6,
              padding: '2px 8px',
              fontWeight: 600,
              fontSize: 11,
              textTransform: 'capitalize',
            }}
          >
            {deal.type}
          </span>
        </div>

        {deal.type === 'product' && deal.products && (
          <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 6 }}>
            📦 {deal.products.name}
          </div>
        )}
        {deal.type === 'category' && deal.categories && (
          <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 6 }}>
            🗂 {deal.categories.name}
          </div>
        )}

        <div style={{ fontSize: 11, color: 'var(--admin-text-3)', marginTop: 8 }}>
          <span>From: {formatDate(deal.starts_at)}</span>
          <br />
          <span>To: {formatDate(deal.ends_at)}</span>
        </div>

        {/* Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginTop: 14,
            borderTop: '1px solid var(--admin-divider)',
            paddingTop: 12,
          }}
        >
          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => onMoveUp(deal.id)} title="Move Up">
            ▲
          </button>
          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => onMoveDown(deal.id)} title="Move Down">
            ▼
          </button>
          <div style={{ flex: 1 }} />
          <button className="btn btn-secondary btn-sm" onClick={() => onEdit(deal)}>
            ✏️ Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(deal.id)}>
            🗑
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Deal Modal ───────────────────────────────────────────────────────────────
function DealModal({
  initial,
  products,
  categories,
  onClose,
  onSaved,
}: {
  initial: Deal | null;
  products: Product[];
  categories: Category[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<DealForm>(initial ? { ...initial } : emptyForm());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof DealForm, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function handleImage(file: File) {
    setUploading(true);
    try {
      const url = await uploadDealImage(file);
      set('image_url', url);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.title.trim()) return setError('Title is required.');
    setSaving(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const payload = {
      title: form.title.trim(),
      type: form.type,
      image_url: form.image_url,
      discount_range: form.discount_range,
      product_id: form.type === 'product' ? form.product_id : null,
      category_id: form.type === 'category' ? form.category_id : null,
      starts_at: form.starts_at,
      ends_at: form.ends_at || null,
      is_active: form.is_active,
      display_order: Number(form.display_order),
    };
    const { error: err } = initial
      ? await supabase.from('deals_of_the_day').update(payload as never).eq('id', initial.id)
      : await supabase.from('deals_of_the_day').insert(payload as never);
    setSaving(false);
    if (err) return setError(err.message);
    onSaved();
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <span className="modal-title">{initial ? 'Edit Deal' : 'Add Deal'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {error && (
            <div
              style={{
                background: 'var(--admin-danger-bg)',
                color: 'var(--admin-danger)',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 16,
                fontSize: 13,
              }}
            >
              {error}
            </div>
          )}

          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="admin-label">Title</label>
              <input
                className="admin-input"
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                placeholder="e.g. Weekend Blowout Sale"
              />
            </div>

            <div className="form-group">
              <label className="admin-label">Type</label>
              <select
                className="admin-input filter-select"
                value={form.type}
                onChange={(e) => set('type', e.target.value)}
              >
                <option value="product">Product</option>
                <option value="category">Category</option>
              </select>
            </div>

            <div className="form-group">
              <label className="admin-label">Discount Range</label>
              <input
                className="admin-input"
                value={form.discount_range}
                onChange={(e) => set('discount_range', e.target.value)}
                placeholder="e.g. 20–60% OFF"
              />
            </div>

            {form.type === 'product' && (
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="admin-label">Product</label>
                <select
                  className="admin-input filter-select"
                  value={form.product_id ?? ''}
                  onChange={(e) => set('product_id', e.target.value || null)}
                >
                  <option value="">— Select product —</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            )}

            {form.type === 'category' && (
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="admin-label">Category</label>
                <select
                  className="admin-input filter-select"
                  value={form.category_id ?? ''}
                  onChange={(e) => set('category_id', e.target.value || null)}
                >
                  <option value="">— Select category —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label className="admin-label">Starts At</label>
              <input
                type="datetime-local"
                className="admin-input"
                value={form.starts_at?.slice(0, 16) ?? ''}
                onChange={(e) => set('starts_at', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="admin-label">Ends At</label>
              <input
                type="datetime-local"
                className="admin-input"
                value={form.ends_at?.slice(0, 16) ?? ''}
                onChange={(e) => set('ends_at', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="admin-label">Display Order</label>
              <input
                type="number"
                className="admin-input"
                value={form.display_order}
                onChange={(e) => set('display_order', parseInt(e.target.value) || 0)}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 20 }}>
              <label className="admin-label" style={{ margin: 0 }}>Active</label>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => set('is_active', e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          {/* Image Upload */}
          <div className="form-group" style={{ marginTop: 4 }}>
            <label className="admin-label">Deal Image</label>
            {form.image_url ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                <img
                  src={form.image_url}
                  alt=""
                  style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--admin-border)' }}
                />
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => set('image_url', '')}
                >
                  Remove
                </button>
              </div>
            ) : null}
            <div
              className={`image-dropzone${uploading ? '' : ''}`}
              onClick={() => fileRef.current?.click()}
            >
              <div className="image-dropzone-icon">🖼️</div>
              <div className="image-dropzone-text">
                {uploading ? 'Uploading…' : 'Click to upload deal image'}
              </div>
              <div className="image-dropzone-sub">JPEG, PNG, WebP — max 5MB</div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImage(f);
                }}
              />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving || uploading}>
            {saving ? 'Saving…' : initial ? 'Update Deal' : 'Create Deal'}
          </button>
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
          <span className="modal-title">Delete Deal</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🗑️</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--admin-text)', marginBottom: 8 }}>
            Are you sure?
          </div>
          <div style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>
            This deal will be permanently removed.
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
export default function DealsPage() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editDeal, setEditDeal] = useState<Deal | null | 'new'>('new' as never);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const supabase = createSupabaseBrowserClient();

  async function load() {
    setLoading(true);
    const [dealsRes, productsRes, categoriesRes] = await Promise.all([
      supabase
        .from('deals_of_the_day')
        .select('*, products(name, image_url), categories(name)')
        .order('display_order', { ascending: true }),
      supabase.from('products').select('id, name, image_url').eq('is_active', true).order('name'),
      supabase.from('categories').select('id, name').order('name'),
    ]);
    setDeals((dealsRes.data as Deal[]) ?? []);
    setProducts((productsRes.data as Product[]) ?? []);
    setCategories((categoriesRes.data as Category[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    await supabase.from('deals_of_the_day').delete().eq('id', deleteId);
    setDeleteId(null);
    setDeleting(false);
    load();
  }

  async function handleMoveUp(id: string) {
    const idx = deals.findIndex((d) => d.id === id);
    if (idx <= 0) return;
    const a = deals[idx - 1];
    const b = deals[idx];
    await Promise.all([
      supabase.from('deals_of_the_day').update({ display_order: b.display_order } as never).eq('id', a.id),
      supabase.from('deals_of_the_day').update({ display_order: a.display_order } as never).eq('id', b.id),
    ]);
    load();
  }

  async function handleMoveDown(id: string) {
    const idx = deals.findIndex((d) => d.id === id);
    if (idx < 0 || idx >= deals.length - 1) return;
    const a = deals[idx];
    const b = deals[idx + 1];
    await Promise.all([
      supabase.from('deals_of_the_day').update({ display_order: b.display_order } as never).eq('id', a.id),
      supabase.from('deals_of_the_day').update({ display_order: a.display_order } as never).eq('id', b.id),
    ]);
    load();
  }

  const activeDeals = deals.filter((d) => !isExpired(d));
  const expiredDeals = deals.filter((d) => isExpired(d));

  return (
    <>
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Deals of the Day</h1>
          <p className="admin-page-subtitle">
            Manage flash deals and promotional banners
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditDeal(null);
            setShowModal(true);
          }}
        >
          + Add Deal
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: 280, borderRadius: 16 }} />
          ))}
        </div>
      ) : (
        <>
          {/* Active Deals */}
          <div style={{ marginBottom: 32 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginBottom: 16,
              }}
            >
              <h2
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: 'var(--admin-text)',
                }}
              >
                Active &amp; Upcoming
              </h2>
              <span
                style={{
                  background: 'var(--admin-success-bg)',
                  color: 'var(--admin-success)',
                  borderRadius: 99,
                  padding: '2px 10px',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {activeDeals.length}
              </span>
            </div>

            {activeDeals.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">🏷️</div>
                <div className="empty-state-title">No Active Deals</div>
                <div className="empty-state-desc">Create a deal to get started.</div>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: 20,
                }}
              >
                {activeDeals.map((deal) => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    expired={false}
                    onEdit={(d) => {
                      setEditDeal(d);
                      setShowModal(true);
                    }}
                    onDelete={(id) => setDeleteId(id)}
                    onMoveUp={handleMoveUp}
                    onMoveDown={handleMoveDown}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Expired Deals */}
          {expiredDeals.length > 0 && (
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <h2
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: 'var(--admin-text-2)',
                  }}
                >
                  Expired Deals
                </h2>
                <span
                  style={{
                    background: 'var(--admin-danger-bg)',
                    color: 'var(--admin-danger)',
                    borderRadius: 99,
                    padding: '2px 10px',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  {expiredDeals.length}
                </span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: 20,
                }}
              >
                {expiredDeals.map((deal) => (
                  <DealCard
                    key={deal.id}
                    deal={deal}
                    expired={true}
                    onEdit={(d) => {
                      setEditDeal(d);
                      setShowModal(true);
                    }}
                    onDelete={(id) => setDeleteId(id)}
                    onMoveUp={handleMoveUp}
                    onMoveDown={handleMoveDown}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <DealModal
          initial={editDeal as Deal | null}
          products={products}
          categories={categories}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            load();
          }}
        />
      )}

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
