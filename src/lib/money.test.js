import { describe, it, expect } from 'vitest'
import { formatMoney, formatNum, currencyLabel } from './money.js'

describe('formatMoney', () => {
  it('ينسّق عدداً صحيحاً بدون كسور', () => {
    expect(formatMoney(500, 'ILS')).toBe('500 شيكل')
  })

  it('ينسّق كسور بخانتين', () => {
    expect(formatMoney(12.5, 'JOD')).toBe('12.50 دينار')
  })

  it('يعرض السالب بعلامة ناقص', () => {
    expect(formatMoney(-100, 'USD')).toBe('-100 دولار')
  })

  it('يعيد نص فاضي لقيم ناقصة', () => {
    expect(formatMoney(null)).toBe('')
    expect(formatMoney(undefined)).toBe('')
  })
})

describe('formatNum', () => {
  it('عدد صحيح بدون كسور', () => {
    expect(formatNum(7)).toBe('7')
  })
  it('عدد عشري بخانتين', () => {
    expect(formatNum(3.75)).toBe('3.75')
  })
})

describe('currencyLabel', () => {
  it('يعرف الشيكل والدينار والدولار', () => {
    expect(currencyLabel('ILS')).toBe('شيكل')
    expect(currencyLabel('JOD')).toBe('دينار')
    expect(currencyLabel('USD')).toBe('دولار')
  })
})
