import { describe, it, expect } from 'vitest'
import { applyPending } from './index.js'

describe('applyPending', () => {
  it('applies pending tx effects to base balance', () => {
    const base = { box: 100, person: 0 }
    const pending = [
      { type: 'cash_sale', amount: 50 },
      { type: 'expense', amount: 20 },
    ]
    expect(applyPending(base, pending)).toEqual({ box: 130, person: 0 })
  })

  it('handles credit sale pending', () => {
    const base = { box: 0, person: 0 }
    const pending = [{ type: 'credit_sale', amount: 100, paid_amount: 30 }]
    expect(applyPending(base, pending)).toEqual({ box: 30, person: 70 })
  })
})
