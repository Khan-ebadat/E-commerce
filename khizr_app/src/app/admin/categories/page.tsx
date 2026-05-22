'use client';

import { useCallback, useEffect, useState, useRef } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';
import '../admin.css';

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Category {
  id: string;
  name: string;
  icon: string | null;
  image_url: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  product_count?: number;
}

const EMPTY_FORM: Omit<Category, 'id' | 'created_at'> = {
  name: '',
  icon: '🏷️',
  image_url: null,
  display_order: 0,
  is_active: true,
};

// ─── Preset Icons ─────────────────────────────────────────────────────────────
const PRESET_ICONS = [
  '🏷️', '👕', '👠', '👜', '🕶️', '⌚', '💎', '💄', '📱', '💻', 
  '🎧', '🎮', '🏠', '🍳', '🛋️', '⚽', '🚗', '🧸', '📚', '🎁'
];

// ─── Category Form Modal ─────────────────────────────────────────────────────────
interface CategoryModalProps {
  category: Category | null;
  onClose: () => void;
  onSaved: () => void;
}

function CategoryModal({ category, onClose, onSaved }: CategoryModalProps) {
  const isEdit = !!category;
  const supabase = createSupabaseBrowserClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Omit<Category, 'id' | 'created_at'>>(
    category
      ? {
          name: category.name,
          icon: category.icon ?? '🏷️',
          image_url: category.image_url,
          display_order: category.display_order,
          is_active: category.is_active,
        }
      : EMPTY_FORM
  );
  
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const set = <K extends keyof typeof form>(key: K, val: typeof form[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  // Handle upload category image
  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('File must be an image.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const ext = file.name.split('.').pop();
      const path = `categories/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error: uploadErr, data } = await supabase.storage.from('product-images').upload(path, file, { upsert: false });
      if (uploadErr) throw uploadErr;
      if (data) {
        const { data: publicData } = supabase.storage.from('product-images').getPublicUrl(data.path);
        set('image_url', publicData.publicUrl);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError('Category name is required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        name: form.name.trim(),
        icon: form.icon?.trim() || '🏷️',
        image_url: form.image_url,
        display_order: Number(form.display_order) || 0,
        is_active: form.is_active,
      };

      if (isEdit && category) {
        const { error: e } = await supabase.from('categories').update(payload as never).eq('id', category.id);
        if (e) throw e;
      } else {
        const { error: e } = await supabase.from('categories').insert(payload as never);
        if (e) throw e;
      }
      onSaved();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{isEdit ? 'Edit Category' : 'Create Category'}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Name */}
          <div className="form-group">
            <label className="admin-label">Category Name *</label>
            <input
              type="text"
              className="admin-input"
              placeholder="e.g. Menswear, Electronics..."
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </div>

          {/* Preset Icon Selector */}
          <div className="form-group">
            <label className="admin-label">Select Icon / Emoji</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
              {PRESET_ICONS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => set('icon', emoji)}
                  style={{
                    width: 38, height: 38, fontSize: 18, display: 'flex', alignItems: 'center',
                    justifyContent: 'center', borderRadius: 'var(--admin-radius-sm)',
                    border: `1px solid ${form.icon === emoji ? 'var(--admin-accent)' : 'var(--admin-border)'}`,
                    background: form.icon === emoji ? 'rgba(99,102,241,0.15)' : 'var(--admin-input-bg)',
                    cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: 'var(--admin-text-3)' }}>Custom Icon:</span>
              <input
                type="text"
                className="admin-input"
                value={form.icon ?? ''}
                onChange={(e) => set('icon', e.target.value)}
                placeholder="🏷️"
                style={{ width: 64, textAlign: 'center', flex: 'none' }}
              />
            </div>
          </div>

          {/* Image Upload */}
          <div className="form-group">
            <label className="admin-label">Category Banner / Image</label>
            <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
              <div
                style={{
                  width: 80, height: 80, borderRadius: 'var(--admin-radius)',
                  background: 'var(--admin-input-bg)', border: '1px dashed var(--admin-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden', position: 'relative', flexShrink: 0
                }}
              >
                {form.image_url ? (
                  <img src={form.image_url} alt="Category" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 24 }}>🖼️</span>
                )}
              </div>
              <div style={{ flex: 1 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  style={{ marginBottom: 8 }}
                >
                  {uploading ? 'Uploading...' : 'Choose Image'}
                </button>
                <div style={{ fontSize: 11, color: 'var(--admin-text-3)' }}>
                  JPG, PNG or WebP. Recommend square proportions.
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleFileUpload} />
              </div>
              {form.image_url && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => set('image_url', null)}
                  style={{ padding: '6px 10px' }}
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          {/* Display Order */}
          <div className="form-group">
            <label className="admin-label">Display Order</label>
            <input
              type="number"
              className="admin-input"
              value={form.display_order}
              onChange={(e) => set('display_order', parseInt(e.target.value) || 0)}
              min={0}
            />
          </div>

          {/* Active Switch */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 16px', background: 'var(--admin-input-bg)', borderRadius: 'var(--admin-radius-sm)',
            border: '1px solid var(--admin-border)', marginTop: 12
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>Active Status</div>
              <div style={{ fontSize: 12, color: 'var(--admin-text-3)', marginTop: 2 }}>
                Show this category and its products in shop menu
              </div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>

          {error && (
            <div style={{
              marginTop: 16, background: 'var(--admin-danger-bg)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--admin-radius-sm)', padding: '10px 14px', color: 'var(--admin-danger)', fontSize: 13
            }}>
              {error}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || uploading}>
            {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Category'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Delete Confirm Modal ──────────────────────────────────────────────────────
interface DeleteModalProps {
  category: Category;
  onClose: () => void;
  onDeleted: () => void;
}

function DeleteModal({ category, onClose, onDeleted }: DeleteModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: err } = await supabase.from('categories').delete().eq('id', category.id);
      if (err) throw err;
      onDeleted();
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to delete category');
      setDeleting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">Delete Category</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🗑️</div>
            <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--admin-text)', marginBottom: 8 }}>
              Delete category &ldquo;{category.name}&rdquo;?
            </div>
            <div style={{ fontSize: 13, color: 'var(--admin-text-2)', marginBottom: 12 }}>
              This category currently contains {category.product_count ?? 0} product(s). 
              Deleting the category will set their category fields to null.
            </div>
            {error && (
              <div style={{
                background: 'var(--admin-danger-bg)', border: '1px solid rgba(239,68,68,0.3)',
                borderRadius: 'var(--admin-radius-sm)', padding: '10px 14px', color: 'var(--admin-danger)', fontSize: 12
              }}>
                {error}
              </div>
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Delete Category'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────────
export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [showModal, setShowModal] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<Category | null>(null);

  const [stats, setStats] = useState({ total: 0, active: 0, averageProducts: 0 });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      
      // Get all categories ordered by display_order
      const { data: catData, error: catErr } = await supabase
        .from('categories')
        .select('*')
        .order('display_order', { ascending: true });
        
      if (catErr) throw catErr;
      const list: Category[] = catData ?? [];

      // Get count of products per category
      const { data: prodData, error: prodErr } = await supabase
        .from('products')
        .select('category_id');

      if (prodErr) throw prodErr;

      const counts: Record<string, number> = {};
      (prodData ?? []).forEach((p: { category_id: string | null }) => {
        if (p.category_id) {
          counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
        }
      });

      const enriched = list.map((c) => ({
        ...c,
        product_count: counts[c.id] ?? 0,
      }));

      // Calculate stats
      const total = enriched.length;
      const active = enriched.filter((c) => c.is_active).length;
      const totalProducts = (prodData ?? []).length;
      const averageProducts = total > 0 ? Math.round((totalProducts / total) * 10) / 10 : 0;

      setStats({ total, active, averageProducts });
      setCategories(enriched);
    } catch (err) {
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Handle reorder display order
  const handleReorder = async (category: Category, direction: 'up' | 'down') => {
    const currentIndex = categories.findIndex((c) => c.id === category.id);
    if (currentIndex === -1) return;
    
    const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return; // Out of bounds

    const currentCat = categories[currentIndex];
    const targetCat = categories[targetIndex];

    // Swap display order values
    const tempOrder = currentCat.display_order;
    currentCat.display_order = targetCat.display_order;
    targetCat.display_order = tempOrder;

    // Optimistically update state
    const updated = [...categories];
    updated[currentIndex] = targetCat;
    updated[targetIndex] = currentCat;
    setCategories(updated);

    try {
      const supabase = createSupabaseBrowserClient();
      await Promise.all([
        supabase.from('categories').update({ display_order: currentCat.display_order } as never).eq('id', currentCat.id),
        supabase.from('categories').update({ display_order: targetCat.display_order } as never).eq('id', targetCat.id)
      ]);
    } catch (err) {
      console.error('Error saving new display orders:', err);
      // Re-fetch if error to ensure data integrity
      fetchCategories();
    }
  };

  // Inline status active toggle
  const handleToggleActive = async (category: Category, isChecked: boolean) => {
    // Optimistic state update
    setCategories((prev) =>
      prev.map((c) => (c.id === category.id ? { ...c, is_active: isChecked } : c))
    );
    setStats((prev) => ({
      ...prev,
      active: prev.active + (isChecked ? 1 : -1)
    }));

    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.from('categories').update({ is_active: isChecked } as never).eq('id', category.id);
    } catch (err) {
      console.error('Error updating status:', err);
      fetchCategories();
    }
  };

  const filtered = categories.filter((c) => {
    return c.name.toLowerCase().includes(search.toLowerCase());
  });

  const statCards = [
    { label: 'Total Categories', value: stats.total, icon: '📂', color: 'var(--admin-accent)' },
    { label: 'Active in Store', value: stats.active, icon: '🟢', color: 'var(--admin-success)' },
    { label: 'Inactive / Hidden', value: stats.total - stats.active, icon: '🔴', color: 'var(--admin-danger)' },
    { label: 'Avg Products / Cat', value: stats.averageProducts, icon: '🛍️', color: 'var(--admin-warning)' },
  ];

  return (
    <>
      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Categories</h1>
          <p className="admin-page-subtitle">Group products and control menu hierarchy</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setEditCategory(null); setShowModal(true); }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Category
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
            <div className="stat-card-value">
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
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={{ marginLeft: 'auto', color: 'var(--admin-text-3)', fontSize: 13 }}>
          {filtered.length} categor{filtered.length !== 1 ? 'ies' : 'y'}
        </div>
      </div>

      {/* Grid view of categories */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20, marginBottom: 30 }}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: 180, borderRadius: 'var(--admin-radius-lg)' }} />
          ))
        ) : filtered.length === 0 ? (
          <div style={{ gridColumn: '1 / -1' }} className="admin-card">
            <div className="empty-state">
              <div className="empty-state-icon">📂</div>
              <div className="empty-state-title">No categories found</div>
              <div className="empty-state-desc">Create your first product category to get started</div>
            </div>
          </div>
        ) : (
          filtered.map((cat, idx) => (
            <div
              key={cat.id}
              className="admin-card"
              style={{
                padding: 0, overflow: 'hidden', position: 'relative',
                display: 'flex', flexDirection: 'column', height: '100%',
                opacity: cat.is_active ? 1 : 0.75, transition: 'var(--admin-trans)'
              }}
            >
              {/* Banner image or fallback gradient */}
              <div
                style={{
                  height: 100, width: '100%',
                  background: cat.image_url 
                    ? `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.7)), url(${cat.image_url}) center/cover`
                    : 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.25))',
                  display: 'flex', alignItems: 'flex-end', padding: '16px 20px',
                  position: 'relative'
                }}
              >
                <div style={{ fontSize: 24, background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)',
                  width: 44, height: 44, borderRadius: 'var(--admin-radius-sm)', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', marginRight: 12, border: '1px solid rgba(255,255,255,0.15)' }}>
                  {cat.icon ?? '🏷️'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'white',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat.name}
                  </h3>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 }}>
                    Order: {cat.display_order}
                  </div>
                </div>

                {/* Status Badge top right */}
                <span
                  style={{
                    position: 'absolute', top: 12, right: 12,
                    fontSize: 10, fontWeight: 700, padding: '2px 7px', borderRadius: 99,
                    background: cat.is_active ? 'var(--admin-success-bg)' : 'var(--admin-border)',
                    color: cat.is_active ? 'var(--admin-success)' : 'var(--admin-text-3)',
                    border: cat.is_active ? '1px solid rgba(16,185,129,0.3)' : '1px solid rgba(255,255,255,0.05)'
                  }}
                >
                  {cat.is_active ? 'Active' : 'Hidden'}
                </span>
              </div>

              {/* Info & stats */}
              <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <span style={{ fontSize: 11, color: 'var(--admin-text-3)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Products</span>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--admin-text)', marginTop: 2 }}>{cat.product_count ?? 0} items</div>
                  </div>

                  {/* Inline Toggle active */}
                  <div>
                    <span style={{ fontSize: 11, color: 'var(--admin-text-3)', display: 'block', marginBottom: 4, textAlign: 'right' }}>Visibility</span>
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={cat.is_active}
                        onChange={(e) => handleToggleActive(cat, e.target.checked)}
                      />
                      <span className="toggle-slider" />
                    </label>
                  </div>
                </div>

                {/* Footer action buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, borderTop: '1px solid var(--admin-divider)', paddingTop: 12 }}>
                  {/* Reordering display order buttons */}
                  <button
                    className="btn btn-secondary btn-sm btn-icon"
                    onClick={() => handleReorder(cat, 'up')}
                    disabled={idx === 0}
                    title="Move Up"
                  >
                    ↑
                  </button>
                  <button
                    className="btn btn-secondary btn-sm btn-icon"
                    onClick={() => handleReorder(cat, 'down')}
                    disabled={idx === categories.length - 1}
                    title="Move Down"
                  >
                    ↓
                  </button>

                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => { setEditCategory(cat); setShowModal(true); }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="btn btn-danger btn-sm btn-icon"
                      onClick={() => setDeleteCategory(cat)}
                      title="Delete category"
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Modals */}
      {showModal && (
        <CategoryModal
          category={editCategory}
          onClose={() => { setShowModal(false); setEditCategory(null); }}
          onSaved={fetchCategories}
        />
      )}
      {deleteCategory && (
        <DeleteModal
          category={deleteCategory}
          onClose={() => setDeleteCategory(null)}
          onDeleted={fetchCategories}
        />
      )}
    </>
  );
}
