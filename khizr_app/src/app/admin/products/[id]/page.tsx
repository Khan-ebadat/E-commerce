'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/../../lib/supabase';
import '../../admin.css';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Category {
  id: string;
  name: string;
}

interface ColorChip {
  id: string;
  hex: string;
}

interface ProductImage {
  id: string;
  image_url: string;
  display_order: number;
  is_primary: boolean;
}

interface ProductForm {
  name: string;
  description: string;
  price: string;
  original_price: string;
  discount_percent: string;
  material: string;
  fit: string;
  length: string;
  occasion: string;
  pattern: string;
  tag: string;
  category_id: string;
  is_active: boolean;
  stock_quantity: string;
  sizes: string[];
  colors: ColorChip[];
}

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

// ─── Image Upload Section ─────────────────────────────────────────────────────

interface ImageUploadProps {
  images: string[];
  onAdd: (url: string) => void;
  onRemove: (idx: number) => void;
  supabase: ReturnType<typeof createSupabaseBrowserClient>;
  uploading: boolean;
  setUploading: (v: boolean) => void;
}

function ImageUploadSection({ images, onAdd, onRemove, supabase, uploading, setUploading }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  async function uploadFile(file: File) {
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `products/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error, data } = await supabase.storage.from('product-images').upload(path, file, { upsert: false });
    if (!error && data) {
      const { data: publicData } = supabase.storage.from('product-images').getPublicUrl(data.path);
      onAdd(publicData.publicUrl);
    }
    setUploading(false);
  }

  async function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    for (const file of Array.from(e.dataTransfer.files)) await uploadFile(file);
  }

  async function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    for (const file of Array.from(e.target.files ?? [])) await uploadFile(file);
    if (inputRef.current) inputRef.current.value = '';
  }

  return (
    <div>
      <div
        className={`image-dropzone${dragOver ? ' drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <div className="image-dropzone-icon">📸</div>
        <div className="image-dropzone-text">{uploading ? 'Uploading...' : 'Drag & drop or click to upload'}</div>
        <div className="image-dropzone-sub">JPG, PNG, WEBP · Max 5MB each</div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleFileInput} />

      {images.length > 0 && (
        <div className="image-preview-grid">
          {images.map((url, idx) => (
            <div key={idx} className="image-preview-item">
              <img src={url} alt={`Preview ${idx + 1}`} />
              {idx === 0 && (
                <span style={{
                  position: 'absolute', bottom: '4px', left: '4px',
                  background: 'rgba(99,102,241,0.9)', color: 'white',
                  fontSize: '9px', fontWeight: 700, padding: '2px 5px', borderRadius: '4px',
                }}>PRIMARY</span>
              )}
              <button className="image-preview-remove" onClick={() => onRemove(idx)} type="button">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Color Picker Component ───────────────────────────────────────────────────

interface ColorPickerProps {
  colors: ColorChip[];
  onChange: (colors: ColorChip[]) => void;
}

function ColorPicker({ colors, onChange }: ColorPickerProps) {
  const [newHex, setNewHex] = useState('#6366f1');

  function addColor() {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    onChange([...colors, { id, hex: newHex }]);
  }

  function removeColor(id: string) {
    onChange(colors.filter((c) => c.id !== id));
  }

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
        {colors.map((c) => (
          <div
            key={c.id}
            title={`Remove ${c.hex}`}
            style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: c.hex, border: '2px solid rgba(255,255,255,0.2)',
              cursor: 'pointer', position: 'relative', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}
            onClick={() => removeColor(c.id)}
          >
            <span style={{ fontSize: '11px', color: 'white', textShadow: '0 0 3px #000', userSelect: 'none' }}>✕</span>
          </div>
        ))}
        {colors.length === 0 && <span style={{ fontSize: '12px', color: 'var(--admin-text-3)' }}>No colors added</span>}
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="color"
          value={newHex}
          onChange={(e) => setNewHex(e.target.value)}
          style={{ width: '42px', height: '36px', border: '1px solid var(--admin-border)', borderRadius: '8px', cursor: 'pointer', background: 'var(--admin-input-bg)', padding: '2px' }}
        />
        <input
          type="text"
          className="admin-input"
          value={newHex}
          onChange={(e) => setNewHex(e.target.value)}
          placeholder="#000000"
          style={{ width: '100px', flex: 'none' }}
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addColor}>+ Add</button>
      </div>
    </div>
  );
}

// ─── Gallery Section ──────────────────────────────────────────────────────────

interface GalleryProps {
  productId: string;
  gallery: ProductImage[];
  onRefresh: () => void;
  supabase: ReturnType<typeof createSupabaseBrowserClient>;
}

function ProductGallery({ productId, gallery, onRefresh, supabase }: GalleryProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function uploadFile(file: File) {
    if (!file.type.startsWith('image/')) return;
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `products/${productId}/${Date.now()}.${ext}`;
    const { error, data } = await supabase.storage.from('product-images').upload(path, file, { upsert: false });
    if (!error && data) {
      const { data: pub } = supabase.storage.from('product-images').getPublicUrl(data.path);
      await supabase.from('product_images').insert({
        product_id: productId,
        image_url: pub.publicUrl,
        display_order: gallery.length,
        is_primary: gallery.length === 0,
      } as never);
      onRefresh();
    }
    setUploading(false);
  }

  async function removeImage(img: ProductImage) {
    await supabase.from('product_images').delete().eq('id', img.id);
    onRefresh();
  }

  async function setPrimary(img: ProductImage) {
    await supabase.from('product_images').update({ is_primary: false } as never).eq('product_id', productId);
    await supabase.from('product_images').update({ is_primary: true } as never).eq('id', img.id);
    await supabase.from('products').update({ image_url: img.image_url } as never).eq('id', productId);
    onRefresh();
  }

  return (
    <div>
      <div
        className={`image-dropzone${dragOver ? ' drag-over' : ''}`}
        style={{ padding: '20px' }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={async (e) => { e.preventDefault(); setDragOver(false); for (const f of Array.from(e.dataTransfer.files)) await uploadFile(f); }}
        onClick={() => inputRef.current?.click()}
      >
        <div className="image-dropzone-icon" style={{ fontSize: '24px' }}>📸</div>
        <div className="image-dropzone-text" style={{ fontSize: '13px' }}>{uploading ? 'Uploading...' : 'Click or drag to add images'}</div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={async (e) => { for (const f of Array.from(e.target.files ?? [])) await uploadFile(f); if (inputRef.current) inputRef.current.value = ''; }} />

      {gallery.length > 0 && (
        <div className="image-preview-grid" style={{ marginTop: '12px' }}>
          {gallery.sort((a, b) => a.display_order - b.display_order).map((img) => (
            <div key={img.id} className="image-preview-item">
              <img src={img.image_url} alt="" />
              {img.is_primary && (
                <span style={{ position: 'absolute', bottom: '4px', left: '4px', background: 'rgba(99,102,241,0.9)', color: 'white', fontSize: '9px', fontWeight: 700, padding: '2px 5px', borderRadius: '4px' }}>
                  PRIMARY
                </span>
              )}
              <button className="image-preview-remove" type="button" onClick={() => removeImage(img)}>✕</button>
              {!img.is_primary && (
                <button
                  type="button"
                  onClick={() => setPrimary(img)}
                  style={{
                    position: 'absolute', bottom: '4px', left: '4px',
                    background: 'rgba(0,0,0,0.6)', color: 'white',
                    fontSize: '9px', fontWeight: 700, padding: '2px 5px',
                    borderRadius: '4px', border: 'none', cursor: 'pointer',
                  }}
                >
                  Set Primary
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {gallery.length === 0 && !uploading && (
        <div style={{ textAlign: 'center', padding: '12px 0', fontSize: '12px', color: 'var(--admin-text-3)' }}>
          No images in gallery yet
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const productId = params.id as string;
  const supabase = createSupabaseBrowserClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductForm | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [gallery, setGallery] = useState<ProductImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<keyof ProductForm, string>>>({});

  // ── Data Fetching ─────────────────────────────────────────────────────────

  const fetchGallery = useCallback(async () => {
    const { data } = await supabase
      .from('product_images')
      .select('*')
      .eq('product_id', productId)
      .order('display_order');
    if (data) setGallery(data);
  }, [supabase, productId]);

  useEffect(() => {
    async function load() {
      const [{ data: cats }, { data: product }] = await Promise.all([
        supabase.from('categories').select('id, name').order('name'),
        supabase
          .from('products')
          .select('*')
          .eq('id', productId)
          .single(),
      ]) as any;

      if (cats) setCategories(cats);

      if (product) {
        setForm({
          name: product.name ?? '',
          description: product.description ?? '',
          price: String(product.price ?? ''),
          original_price: product.original_price != null ? String(product.original_price) : '',
          discount_percent: String(product.discount_percent ?? ''),
          material: product.material ?? '',
          fit: product.fit ?? '',
          length: product.length ?? '',
          occasion: product.occasion ?? '',
          pattern: product.pattern ?? '',
          tag: product.tag ?? '',
          category_id: product.category_id ?? '',
          is_active: product.is_active ?? true,
          stock_quantity: String(product.stock_quantity ?? 0),
          sizes: Array.isArray(product.sizes) ? product.sizes : [],
          colors: Array.isArray(product.colors) ? product.colors : [],
        });
        if (product.image_url) setImages([product.image_url]);
      }

      await fetchGallery();
      setLoading(false);
    }
    load();
  }, [supabase, productId, fetchGallery]);

  // ── Form Helpers ──────────────────────────────────────────────────────────

  function set<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((prev) => prev ? { ...prev, [key]: value } : prev);
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function toggleSize(size: string) {
    if (!form) return;
    set('sizes', form.sizes.includes(size)
      ? form.sizes.filter((s) => s !== size)
      : [...form.sizes, size]
    );
  }

  function validate(): boolean {
    if (!form) return false;
    const errs: Partial<Record<keyof ProductForm, string>> = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0) errs.price = 'Valid price is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Save ──────────────────────────────────────────────────────────────────

  async function handleSave() {
    if (!form || !validate()) return;
    setSaving(true);

    const primaryImage = images[0] ?? gallery.find((g) => g.is_primary)?.image_url ?? '';

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      discount_percent: form.discount_percent ? Number(form.discount_percent) : 0,
      material: form.material.trim(),
      fit: form.fit.trim(),
      length: form.length.trim(),
      occasion: form.occasion.trim(),
      pattern: form.pattern.trim(),
      tag: form.tag.trim(),
      category_id: form.category_id || null,
      is_active: form.is_active,
      stock_quantity: form.stock_quantity ? Number(form.stock_quantity) : 0,
      sizes: form.sizes,
      colors: form.colors,
      image_url: primaryImage,
    };

    const { error } = await supabase.from('products').update(payload as never).eq('id', productId);

    if (error) {
      setSaving(false);
      alert('Error updating product: ' + error.message);
      return;
    }

    setSaving(false);
    router.push('/admin/products');
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="admin-content">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="admin-skeleton" style={{ height: '40px', width: '200px', borderRadius: '8px' }} />
          <div className="admin-skeleton" style={{ height: '200px', borderRadius: '12px' }} />
          <div className="admin-skeleton" style={{ height: '160px', borderRadius: '12px' }} />
        </div>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="admin-content">
        <div className="empty-state">
          <div className="empty-state-icon">❌</div>
          <div className="empty-state-title">Product not found</div>
          <Link href="/admin/products" className="btn btn-secondary" style={{ marginTop: '16px' }}>
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-content admin-fade-in">
      {/* Breadcrumb */}
      <div className="admin-breadcrumb">
        <Link href="/admin/products" className="breadcrumb-link">Products</Link>
        <span className="breadcrumb-sep">›</span>
        <span className="breadcrumb-current">Edit Product</span>
      </div>

      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Edit Product</h1>
          <p className="admin-page-subtitle" style={{ maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {form.name}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link href="/admin/products" className="btn btn-secondary">Cancel</Link>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || uploading}>
            {saving ? 'Saving...' : '💾 Update Product'}
          </button>
        </div>
      </div>

      {/* Two-column layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '20px', alignItems: 'start' }}>

        {/* ── Left Column ──────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Basic Info */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <div className="admin-card-title">Basic Information</div>
              </div>
            </div>
            <div className="form-group">
              <label className="admin-label">Product Name *</label>
              <input
                type="text"
                className="admin-input"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
              />
              {errors.name && <span style={{ fontSize: '12px', color: 'var(--admin-danger)', marginTop: '4px' }}>{errors.name}</span>}
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="admin-label">Description</label>
              <textarea
                className="admin-input admin-textarea"
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={4}
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Pricing</div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="admin-label">Selling Price (₹) *</label>
                <input type="number" min={0} step="0.01" className="admin-input" value={form.price} onChange={(e) => set('price', e.target.value)} />
                {errors.price && <span style={{ fontSize: '12px', color: 'var(--admin-danger)', marginTop: '4px' }}>{errors.price}</span>}
              </div>
              <div className="form-group">
                <label className="admin-label">Original Price (₹)</label>
                <input type="number" min={0} step="0.01" className="admin-input" value={form.original_price} onChange={(e) => set('original_price', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="admin-label">Discount %</label>
                <input type="number" min={0} max={100} className="admin-input" value={form.discount_percent} onChange={(e) => set('discount_percent', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Attributes */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Product Attributes</div>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="admin-label">Material</label>
                <input type="text" className="admin-input" value={form.material} onChange={(e) => set('material', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="admin-label">Fit</label>
                <input type="text" className="admin-input" value={form.fit} onChange={(e) => set('fit', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="admin-label">Length</label>
                <input type="text" className="admin-input" value={form.length} onChange={(e) => set('length', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="admin-label">Occasion</label>
                <input type="text" className="admin-input" value={form.occasion} onChange={(e) => set('occasion', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="admin-label">Pattern</label>
                <input type="text" className="admin-input" value={form.pattern} onChange={(e) => set('pattern', e.target.value)} />
              </div>
            </div>
          </div>

          {/* Tag */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Tags &amp; Labels</div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="admin-label">Tag / Label</label>
              <input type="text" className="admin-input" value={form.tag} onChange={(e) => set('tag', e.target.value)} />
            </div>
          </div>

          {/* Image Gallery */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <div className="admin-card-title">Product Gallery</div>
                <div className="admin-card-subtitle">Manage all product images · click &quot;Set Primary&quot; to change cover</div>
              </div>
            </div>
            <ProductGallery
              productId={productId}
              gallery={gallery}
              onRefresh={fetchGallery}
              supabase={supabase}
            />
          </div>

        </div>

        {/* ── Right Column ─────────────────────────────────────────────────── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Category */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Category</div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="admin-label">Select Category</label>
              <select
                className="admin-input"
                value={form.category_id}
                onChange={(e) => set('category_id', e.target.value)}
                style={{ appearance: 'none', cursor: 'pointer' }}
              >
                <option value="">— No Category —</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Status */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Visibility</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--admin-text)' }}>
                  {form.is_active ? 'Active — Visible to customers' : 'Inactive — Hidden from store'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--admin-text-3)', marginTop: '3px' }}>
                  Toggle to publish or unpublish
                </div>
              </div>
              <label className="toggle-switch">
                <input type="checkbox" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          {/* Stock */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Inventory</div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="admin-label">Stock Quantity</label>
              <input
                type="number"
                min={0}
                className="admin-input"
                value={form.stock_quantity}
                onChange={(e) => set('stock_quantity', e.target.value)}
              />
            </div>
          </div>

          {/* Sizes */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Available Sizes</div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {SIZE_OPTIONS.map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={() => toggleSize(size)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: `1px solid ${form.sizes.includes(size) ? 'var(--admin-accent)' : 'var(--admin-border)'}`,
                    background: form.sizes.includes(size) ? 'rgba(99,102,241,0.15)' : 'var(--admin-input-bg)',
                    color: form.sizes.includes(size) ? 'var(--admin-accent)' : 'var(--admin-text-2)',
                    fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                    transition: 'var(--admin-trans)',
                  }}
                >
                  {size}
                </button>
              ))}
            </div>
            {form.sizes.length > 0 && (
              <div style={{ fontSize: '11px', color: 'var(--admin-text-3)', marginTop: '8px' }}>
                Selected: {form.sizes.join(', ')}
              </div>
            )}
          </div>

          {/* Colors */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div className="admin-card-title">Colors</div>
            </div>
            <ColorPicker colors={form.colors} onChange={(colors) => set('colors', colors)} />
          </div>

          {/* Primary Image (new upload overrides cover) */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <div className="admin-card-title">Override Cover Image</div>
                <div className="admin-card-subtitle">Replaces the primary listing image</div>
              </div>
            </div>
            <ImageUploadSection
              images={images}
              onAdd={(url) => setImages([url])}
              onRemove={() => setImages([])}
              supabase={supabase}
              uploading={uploading}
              setUploading={setUploading}
            />
          </div>

        </div>
      </div>

      {/* Bottom Action Bar */}
      <div style={{
        display: 'flex', justifyContent: 'flex-end', gap: '10px',
        marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--admin-divider)',
      }}>
        <Link href="/admin/products" className="btn btn-secondary">Cancel</Link>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving || uploading}>
          {saving ? 'Saving...' : '💾 Update Product'}
        </button>
      </div>
    </div>
  );
}
