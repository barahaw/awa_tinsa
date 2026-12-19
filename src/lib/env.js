// Environment config. Supports anon or publishable Supabase key.
export function getEnv() {
  const url = import.meta.env?.VITE_SUPABASE_URL
  const anonKey =
    import.meta.env?.VITE_SUPABASE_ANON_KEY ||
    import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !anonKey) {
    throw new Error('Missing env: VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (or VITE_SUPABASE_PUBLISHABLE_KEY)')
  }
  return { url, anonKey }
}
