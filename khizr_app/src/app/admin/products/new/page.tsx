'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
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

const INITIAL_FORM: ProductForm = {
  name: '',
  description: '',
  price: '',
  original_price: '',
  discount_percent: '',
  material: '',
  fit: '',
  length: '',
  occasion: '',
  pattern: '',
  tag: '',
  category_id: '',
  is_active: true,
  stock_quantity: '',
  sizes: [],
  colors: [],
};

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
    const files = Array.from(e.dataTransfer.files);
    for (const file of files) await uploadFile(file);
  }

  async function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) await uploadFile(file);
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
        <div className="image-dropzone-text">
          {uploading ? 'Uploading...' : 'Drag & drop or click to upload'}
        </div>
        <div className="image-dropzone-sub">JPG, PNG, WEBP · Max 5MB each</div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={handleFileInput} />

      {images.length > 0 && (
        <div className="image-preview-grid">
          {images.map((url, idx) => (
            <div key={idx} className="image-preview-item">
              <img src={url} alt={`Preview ${idx + 1}`} />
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
            style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: c.hex, border: '2px solid rgba(255,255,255,0.2)',
              cursor: 'pointer', position: 'relative', flexShrink: 0,
            }}
            title={`Remove ${c.hex}`}
            onClick={() => removeColor(c.id)}
          >
            <span style={{
              position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '12px', color: 'white',
              opacity: 0, transition: 'opacity 0.15s',
              background: 'rgba(0,0,0,0.5)', borderRadius: '50%',
            }}
              className="color-chip-remove"
            >✕</span>
          </div>
        ))}
        {colors.length === 0 && (
          <span style={{ fontSize: '12px', color: 'var(--admin-text-3)' }}>No colors added yet</span>
        )}
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <input
          type="color"
          value={newHex}
          onChange={(e) => setNewHex(e.target.value)}
          style={{
            width: '42px', height: '36px', border: '1px solid var(--admin-border)',
            borderRadius: '8px', cursor: 'pointer', background: 'var(--admin-input-bg)',
            padding: '2px',
          }}
        />
        <input
          type="text"
          className="admin-input"
          value={newHex}
          onChange={(e) => setNewHex(e.target.value)}
          placeholder="#000000"
          style={{ width: '100px', flex: 'none' }}
        />
        <button type="button" className="btn btn-secondary btn-sm" onClick={addColor}>
          + Add
        </button>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function NewProductPage() {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ProductForm>(INITIAL_FORM);
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ProductForm, string>>>({});

  useEffect(() => {
    supabase.from('categories').select('id, name').order('name').then(({ data }) => {
      if (data) setCategories(data);
    });
  }, [supabase]);

  // ── Form Helpers ──────────────────────────────────────────────────────────

  function set<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function toggleSize(size: string) {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  }

  function validate(): boolean {
    const errs: Partial<Record<keyof ProductForm, string>> = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0) errs.price = 'Valid price is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ── Save ──────────────────────────────────────────────────────────────────

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);

    const primaryImage = images[0] ?? '';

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

    const { data: product, error } = await supabase
      .from('products')
      .insert(payload as never)
      .select()
      .single() as any;

    if (error || !product) {
      setSaving(false);
      alert('Error saving product: ' + (error?.message ?? 'Unknown error'));
      return;
    }

    // Insert additional images into product_images table
    if (images.length > 0) {
      const imageRecords = images.map((url, idx) => ({
        product_id: product.id,
        image_url: url,
        display_order: idx,
        is_primary: idx === 0,
      }));
      await supabase.from('product_images').insert(imageRecords as never);
    }

    setSaving(false);
    router.push('/admin/products');
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="admin-content admin-fade-in">
      {/* Breadcrumb */}
      <div className="admin-breadcrumb">
        <Link href="/admin/products" className="breadcrumb-link">Products</Link>
        <span className="breadcrumb-sep">›</span>
        <span className="breadcrumb-current">Add New Product</span>
      </div>

      {/* Header */}
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Add New Product</h1>
          <p className="admin-page-subtitle">Fill in the details below to create a new product listing</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Link href="/admin/products" className="btn btn-secondary">Cancel</Link>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving || uploading}>
            {saving ? 'Saving...' : '💾 Save Product'}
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
                <div className="admin-card-subtitle">Product name and description</div>
              </div>
            </div>

            <div className="form-group">
              <label className="admin-label">Product Name *</label>
              <input
                type="text"
                className={`admin-input${errors.name ? ' error' : ''}`}
                placeholder="e.g. Floral Printed Kurta"
                value={form.name}
                onChange={(e) => set('name', e.target.value)}
              />
              {errors.name && <span style={{ fontSize: '12px', color: 'var(--admin-danger)', marginTop: '4px' }}>{errors.name}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="admin-label">Description</label>
              <textarea
                className="admin-input admin-textarea"
                placeholder="Describe your product in detail..."
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                rows={4}
              />
            </div>
          </div>

          {/* Pricing */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <div className="admin-card-title">Pricing</div>
                <div className="admin-card-subtitle">Set selling price and discounts</div>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="admin-label">Selling Price (₹) *</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className={`admin-input${errors.price ? ' error' : ''}`}
                  placeholder="0.00"
                  value={form.price}
                  onChange={(e) => set('price', e.target.value)}
                />
                {errors.price && <span style={{ fontSize: '12px', color: 'var(--admin-danger)', marginTop: '4px' }}>{errors.price}</span>}
              </div>
              <div className="form-group">
                <label className="admin-label">Original Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="admin-input"
                  placeholder="0.00"
                  value={form.original_price}
                  onChange={(e) => set('original_price', e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="admin-label">Discount %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="admin-input"
                  placeholder="0"
                  value={form.discount_percent}
                  onChange={(e) => set('discount_percent', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Attributes */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <div className="admin-card-title">Product Attributes</div>
                <div className="admin-card-subtitle">Material, fit, and styling details</div>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label className="admin-label">Material</label>
                <input type="text" className="admin-input" placeholder="e.g. Cotton" value={form.material} onChange={(e) => set('material', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="admin-label">Fit</label>
                <input type="text" className="admin-input" placeholder="e.g. Regular" value={form.fit} onChange={(e) => set('fit', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="admin-label">Length</label>
                <input type="text" className="admin-input" placeholder="e.g. Knee Length" value={form.length} onChange={(e) => set('length', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="admin-label">Occasion</label>
                <input type="text" className="admin-input" placeholder="e.g. Casual" value={form.occasion} onChange={(e) => set('occasion', e.target.value)} />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="admin-label">Pattern</label>
                <input type="text" className="admin-input" placeholder="e.g. Floral" value={form.pattern} onChange={(e) => set('pattern', e.target.value)} />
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
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. New Arrival, Best Seller, Sale"
                value={form.tag}
                onChange={(e) => set('tag', e.target.value)}
              />
            </div>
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
                placeholder="0"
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
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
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

          {/* Images */}
          <div className="admin-card">
            <div className="admin-card-header">
              <div>
                <div className="admin-card-title">Product Images</div>
                <div className="admin-card-subtitle">First image is the primary/cover photo</div>
              </div>
            </div>
            <ImageUploadSection
              images={images}
              onAdd={(url) => setImages((prev) => [...prev, url])}
              onRemove={(idx) => setImages((prev) => prev.filter((_, i) => i !== idx))}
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
          {saving ? 'Saving...' : '💾 Save Product'}
        </button>
      </div>
    </div>
  );
}
