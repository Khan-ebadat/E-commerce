/**
 * Resolves a Supabase Storage image URL.
 *
 * Supabase stores images in one of two formats:
 *  1. A full public URL already — e.g., https://<project>.supabase.co/storage/v1/object/public/products/img.jpg
 *  2. A relative storage path — e.g., "products/img.jpg"
 *
 * This util normalises both into a fully-qualified URL so <img src> always gets a valid href.
 *
 * If the value is null/undefined/empty the fallback is returned instead.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';

/**
 * @param path        Raw image_url value from the database column
 * @param bucket      Storage bucket name (default: 'products')
 * @param fallback    Returned when path is empty (default: '/images/khizr.png')
 */
export function resolveSupabaseImage(
  path: string | null | undefined,
  bucket = 'products',
  fallback = '/images/khizr.png'
): string {
  if (!path || path.trim() === '') return fallback;

  // Already a full URL — return as-is
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  // Relative storage path — build the public URL
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}
