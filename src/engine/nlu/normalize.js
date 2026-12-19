// Arabic text normalization for person names
// DO NOT import from react, @supabase, dexie, features, adapters, ui

/**
 * Normalize Arabic name to match DB normalize_ar():
 * - Alef variants (أ إ آ ٱ) -> ا
 * - ى -> ي (alef maqsura to yeh)
 * - ة -> ه
 * - ؤ -> و, ئ -> ي
 * - strip tatweel and tashkeel
 * - collapse spaces, trim, lowercase
 * @param {string} name
 * @returns {string}
 */
function normalizeAr(name) {
  if (!name) return ''
  return String(name)
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\u0640/g, '') // tatweel
    .replace(/[\u064B-\u0652]/g, '') // tashkeel
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
}

function generateNameKey(name) {
  return normalizeAr(name)
}

function normalizeForSearch(name) {
  return normalizeAr(name)
}

export { normalizeAr, generateNameKey, normalizeForSearch }
