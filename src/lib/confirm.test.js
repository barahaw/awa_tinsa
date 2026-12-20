import { describe, it, expect } from 'vitest'
import { buildConfirmLine } from './confirm.js'

describe('buildConfirmLine', () => {
  it('builds a simple cash line', () => {
    expect(buildConfirmLine({ typeLabel: 'بيع نقد', amount: 50, currencyLabel: 'شيكل' })).toBe('بيع نقد — 50 شيكل')
  })
  it('builds credit line with person and paid', () => {
    expect(buildConfirmLine({ typeLabel: 'بيع دين', amount: 100, currencyLabel: 'شيكل', personName: 'أحمد', needsPerson: true, needsPaid: true, paid: 30, remaining: 70 }))
      .toBe('بيع دين — 100 شيكل — أحمد — 30 / 70')
  })
})
