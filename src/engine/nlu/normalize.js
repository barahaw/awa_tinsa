// Arabic text normalization for person names
//DO NOT import from react, @supabase, dexie, features, adapters, ui

/**
 * Normalize Arabic name for person key generation
 * Converts: أ/إ/آ → ا، ى → ي، ة → ه
 * @param {string} name - Raw person name
 * @returns {string} Normalized name key
 */
function normalizeAr(name) {
  if (!name) return ''
  return name
    .replace(/[إأآ]/g, 'ا')
    .replace(/[ى]/g, 'ي')
    .replace(/[ة]/g, 'ه')
    .trim()
}

/**
 * Generate person name key
 * @param {string} name - Raw name
 * @returns {string} Normalized key
 */
function generateNameKey(name) {
  return normalizeAr(name)
}

/**
 * Normalize for search (lowercase + normalize)
 * @param {string} name - Raw name
 * @returns {string} Search key
 */
function normalizeForSearch(name) {
  return name ? normalizeAr(name).toLowerCase() : ''
}

export { normalizeAr, generateNameKey, normalizeForSearch }