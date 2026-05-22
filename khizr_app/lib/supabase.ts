import { createBrowserClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// Helper to check if a string is a valid URL
const isValidUrl = (url?: string) => {
  if (!url) return false;
  return (url.startsWith('http://') || url.startsWith('https://')) && !url.includes('placeholder') && !url.includes('supabase url');
};

// Helper to check if a key is a valid key (not placeholder)
const isValidKey = (key?: string) => {
  if (!key) return false;
  return key.length > 20 && !key.includes('placeholder') && !key.includes('annon key');
};

const getSupabaseConfig = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const safeUrl = isValidUrl(url) ? url! : 'https://placeholder-project.supabase.co';
  // A valid-looking placeholder JWT token to prevent supabase-js initialization crash
  const safeKey = isValidKey(key) ? key! : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBsYWNlaG9sZGVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE2MDAwMDAwMDAsImV4cCI6MTkwMDAwMDAwMH0.placeholder';

  return { url: safeUrl, key: safeKey };
};

// ============================================================================
// Browser Client — Use in Client Components ('use client')
// ============================================================================
export function createSupabaseBrowserClient() {
  const { url, key } = getSupabaseConfig();
  return createBrowserClient<Database>(url, key);
}

// ============================================================================
// Generic Client — Fallback / simple usage
// ============================================================================
const { url, key } = getSupabaseConfig();
export const supabase = createClient<Database>(url, key);

// Re-export types
export type { Database };