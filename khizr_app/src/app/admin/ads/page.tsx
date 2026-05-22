'use client';

import { useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Ad {
  id: string;
  title: string;
  image_url: string;
  link_url: string;
  display_order: number;
  is_active: boolean;
  starts_at: string;
  ends_at: string | null;
  created_at: string;
}

type AdForm = Omit<Ad, 'id' | 'created_at'>;

const emptyForm = (): AdForm => ({
  title: '',
  image_url: '',
  link_url: '',
  display_order: 0,
  is_active: true,
  starts_at: new Date().toISOString().slice(0, 16),
  ends_at: '',
});

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(d: string | null | undefined): string {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

async function uploadAdImage(file: File): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  const ext = file.name.split('.').pop();
  const path = `ads/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const { error } = await supabase.storage.from('product-images').upload(path, file, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}

// ─── Preview Modal ────────────────────────────────────────────────────────────
function PreviewModal({ ad, onClose }: { ad: Ad; onClose: () => void }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 760 }}>
        <div className="modal-header">
          <span className="modal-title">Ad Preview — {ad.title || 'Untitled'}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div
            style={{
              width: '100%',
              borderRadius: 12,
              overflow: 'hidden',
              background: 'var(--admin-input-bg)',
              border: '1px solid var(--admin-border)',
            }}
          >
            {ad.image_url ? (
              <img
                src={ad.image_url}
                alt={ad.title}
                style={{ width: '100%', maxHeight: 360, objectFit: 'cover', display: 'block' }}
              />
            ) : (
              <div
                style={{
                  height: 200,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 48,
                  color: 'var(--admin-text-3)',
                }}
              >
                🖼️
              </div>
            )}
          </div>
          {ad.link_url && (
            <div style={{ marginTop: 14, fontSize: 13, color: 'var(--admin-text-2)' }}>
              🔗 <a href={ad.link_url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--admin-accent)' }}>{ad.link_url}</a>
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── Ad Modal ─────────────────────────────────────────────────────────────────
function AdModal({
  initial,
  onClose,
  onSaved,
}: {
  initial: Ad | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<AdForm>(initial ? { ...initial } : emptyForm());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof AdForm, v: unknown) => setForm((f) => ({ ...f, [k]: v }));

  async function handleImage(file: File) {
    setUploading(true);
    try {
      const url = await uploadAdImage(file);
      set('image_url', url);
    } catch (e: unknown) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!form.image_url) return setError('Please upload an image.');
    setSaving(true);
    setError('');
    const supabase = createSupabaseBrowserClient();
    const payload = {
      title: form.title.trim(),
      image_url: form.image_url,
      link_url: form.link_url.trim(),
      display_order: Number(form.display_order),
      is_active: form.is_active,
      starts_at: form.starts_at,
      ends_at: form.ends_at || null,
    };
    const { error: err } = initial
      ? await supabase.from('advertisements').update(payload as never).eq('id', initial.id)
      : await supabase.from('advertisements').insert(payload as never);
    setSaving(false);
    if (err) return setError(err.message);
    onSaved();
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <span className="modal-title">{initial ? 'Edit Ad' : 'Add Advertisement'}</span>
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

          <div className="form-group">
            <label className="admin-label">Title (optional)</label>
            <input
              className="admin-input"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="e.g. Summer Sale Banner"
            />
          </div>

          <div className="form-group">
            <label className="admin-label">Link URL</label>
            <input
              className="admin-input"
              value={form.link_url}
              onChange={(e) => set('link_url', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="form-grid">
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
          </div>

          {/* Image Upload */}
          <div className="form-group">
            <label className="admin-label">Banner Image</label>
            {form.image_url && (
              <div style={{ marginBottom: 10, position: 'relative' }}>
                <img
                  src={form.image_url}
                  alt=""
                  style={{
                    width: '100%',
                    maxHeight: 160,
                    objectFit: 'cover',
                    borderRadius: 10,
                    border: '1px solid var(--admin-border)',
                    display: 'block',
                  }}
                />
                <button
                  className="btn btn-danger btn-sm"
                  style={{ position: 'absolute', top: 8, right: 8 }}
                  onClick={() => set('image_url', '')}
                >
                  Remove
                </button>
              </div>
            )}
            {!form.image_url && (
              <div className="image-dropzone" onClick={() => fileRef.current?.click()}>
                <div className="image-dropzone-icon">🖼️</div>
                <div className="image-dropzone-text">
                  {uploading ? 'Uploading…' : 'Click to upload banner image'}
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
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving || uploading}>
            {saving ? 'Saving…' : initial ? 'Update Ad' : 'Create Ad'}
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
          <span className="modal-title">Delete Advertisement</span>
          <button className="modal-close" onClick={onCancel}>✕</button>
        </div>
        <div className="modal-body" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🗑️</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--admin-text)', marginBottom: 8 }}>
            Delete this advertisement?
          </div>
          <div style={{ fontSize: 13, color: 'var(--admin-text-2)' }}>
            This action cannot be undone.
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
export default function AdsPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [editAd, setEditAd] = useState<Ad | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [previewAd, setPreviewAd] = useState<Ad | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const supabase = createSupabaseBrowserClient();

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from('advertisements')
      .select('*')
      .order('display_order', { ascending: true });
    setAds((data as Ad[]) ?? []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    await supabase.from('advertisements').delete().eq('id', deleteId);
    setDeleteId(null);
    setDeleting(false);
    load();
  }

  async function handleMoveUp(id: string) {
    const idx = ads.findIndex((a) => a.id === id);
    if (idx <= 0) return;
    const a = ads[idx - 1];
    const b = ads[idx];
    await Promise.all([
      supabase.from('advertisements').update({ display_order: b.display_order } as never).eq('id', a.id),
      supabase.from('advertisements').update({ display_order: a.display_order } as never).eq('id', b.id),
    ]);
    load();
  }

  async function handleMoveDown(id: string) {
    const idx = ads.findIndex((a) => a.id === id);
    if (idx < 0 || idx >= ads.length - 1) return;
    const a = ads[idx];
    const b = ads[idx + 1];
    await Promise.all([
      supabase.from('advertisements').update({ display_order: b.display_order } as never).eq('id', a.id),
      supabase.from('advertisements').update({ display_order: a.display_order } as never).eq('id', b.id),
    ]);
    load();
  }

  const filtered = ads.filter((a) => {
    if (filter === 'active') return a.is_active;
    if (filter === 'inactive') return !a.is_active;
    return true;
  });

  const activeCount = ads.filter((a) => a.is_active).length;
  const inactiveCount = ads.filter((a) => !a.is_active).length;

  return (
    <>
      {/* Page Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Advertisements</h1>
          <p className="admin-page-subtitle">Manage promotional banners and ad placements</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditAd(null);
            setShowModal(true);
          }}
        >
          + Add Ad
        </button>
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-accent-grad)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Total Ads</span>
            <div className="stat-card-icon" style={{ background: 'rgba(99,102,241,0.15)' }}>📢</div>
          </div>
          <div className="stat-card-value">{ads.length}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-success)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Active</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-success-bg)' }}>✅</div>
          </div>
          <div className="stat-card-value">{activeCount}</div>
        </div>
        <div className="stat-card" style={{ '--card-accent': 'var(--admin-danger)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Inactive</span>
            <div className="stat-card-icon" style={{ background: 'var(--admin-danger-bg)' }}>⏸️</div>
          </div>
          <div className="stat-card-value">{inactiveCount}</div>
        </div>
      </div>

      {/* Filter chips */}
      <div className="filter-bar">
        {(['all', 'active', 'inactive'] as const).map((f) => (
          <button
            key={f}
            className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter(f)}
            style={{ textTransform: 'capitalize' }}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
          {[...Array(4)].map((_, i) => (
            <div key={i} className="admin-skeleton" style={{ height: 240, borderRadius: 16 }} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📢</div>
          <div className="empty-state-title">No Advertisements</div>
          <div className="empty-state-desc">Create your first ad to display banners on the storefront.</div>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: 20,
          }}
        >
          {filtered.map((ad) => (
            <div
              key={ad.id}
              className="admin-card"
              style={{ padding: 0, overflow: 'hidden', opacity: ad.is_active ? 1 : 0.6 }}
            >
              {/* Banner preview */}
              <div
                style={{
                  width: '100%',
                  height: 160,
                  background: 'var(--admin-input-bg)',
                  overflow: 'hidden',
                  position: 'relative',
                  cursor: 'pointer',
                }}
                onClick={() => setPreviewAd(ad)}
              >
                {ad.image_url ? (
                  <img
                    src={ad.image_url}
                    alt={ad.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 40,
                      color: 'var(--admin-text-3)',
                    }}
                  >
                    🖼️
                  </div>
                )}
                {/* Preview overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'rgba(0,0,0,0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'white',
                    gap: 6,
                  }}
                  className="ad-preview-hover"
                >
                  👁 Preview
                </div>
                <style>{`.admin-card:hover .ad-preview-hover { opacity: 1 !important; }`}</style>
                {/* Status badge */}
                <div style={{ position: 'absolute', top: 10, right: 10 }}>
                  {ad.is_active ? (
                    <span className="status-badge status-active">Active</span>
                  ) : (
                    <span className="status-badge status-inactive">Inactive</span>
                  )}
                </div>
                {/* Order badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    left: 10,
                    background: 'rgba(0,0,0,0.6)',
                    color: 'white',
                    borderRadius: 6,
                    padding: '2px 8px',
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  #{ad.display_order}
                </div>
              </div>

              {/* Details */}
              <div style={{ padding: '14px 16px' }}>
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 14,
                    color: 'var(--admin-text)',
                    marginBottom: 4,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {ad.title || <span style={{ color: 'var(--admin-text-3)', fontStyle: 'italic' }}>No title</span>}
                </div>
                {ad.link_url && (
                  <div
                    style={{
                      fontSize: 11,
                      color: 'var(--admin-accent)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      marginBottom: 6,
                    }}
                  >
                    🔗 {ad.link_url}
                  </div>
                )}
                <div style={{ fontSize: 11, color: 'var(--admin-text-3)', marginBottom: 12 }}>
                  {formatDate(ad.starts_at)} → {formatDate(ad.ends_at)}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    borderTop: '1px solid var(--admin-divider)',
                    paddingTop: 12,
                  }}
                >
                  <button
                    className="btn btn-secondary btn-sm btn-icon"
                    onClick={() => handleMoveUp(ad.id)}
                    title="Move Up"
                  >
                    ▲
                  </button>
                  <button
                    className="btn btn-secondary btn-sm btn-icon"
                    onClick={() => handleMoveDown(ad.id)}
                    title="Move Down"
                  >
                    ▼
                  </button>
                  <div style={{ flex: 1 }} />
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => setPreviewAd(ad)}
                  >
                    👁 Preview
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEditAd(ad);
                      setShowModal(true);
                    }}
                  >
                    ✏️
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(ad.id)}>
                    🗑
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <AdModal
          initial={editAd}
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            load();
          }}
        />
      )}

      {/* Preview Modal */}
      {previewAd && <PreviewModal ad={previewAd} onClose={() => setPreviewAd(null)} />}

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
