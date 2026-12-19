import { describe, it, expect } from 'vitest'
import { normalizeAr, generateNameKey, normalizeForSearch } from './normalize.js'

describe('normalizeAr', () => {
  it('normalizes alef variants to plain alef', () => {
    expect(normalizeAr('أحمد')).toBe('احمد')
    expect(normalizeAr('إبراهيم')).toBe('ابراهيم')
    expect(normalizeAr('آمنة')).toBe('امنه')
  })

  it('normalizes yeh to alef maksura', () => {
    expect(normalizeAr('على')).toBe('علي')
  })

  it('normalizes taa marbuta to haa', () => {
    expect(normalizeAr('فاطمة')).toBe('فاطمه')
  })

  it('handles empty input', () => {
    expect(normalizeAr('')).toBe('')
    expect(normalizeAr(null)).toBe('')
  })
})

describe('generateNameKey', () => {
  it('creates normalized key', () => {
    expect(generateNameKey('حمدان')).toBe('حمدان')
  })
})

describe('normalizeForSearch', () => {
  it('lowercases and normalizes', () => {
    expect(normalizeForSearch('أحمد')).toBe('احمد')
  })
})