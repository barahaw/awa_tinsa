import { describe, it, expect } from 'vitest'
import { getTxType, getAllTxTypes } from './registry.js'

describe('tx types', () => {
  it('has 9 types registered', () => {
    expect(getAllTxTypes().length).toBe(9)
  })

  const cases = [
    ['cash_sale', { amount: 100 }, { box: 100, person: 0 }],
    ['credit_sale', { amount: 100, paid_amount: 30 }, { box: 30, person: 70 }],
    ['receipt', { amount: 50 }, { box: 50, person: -50 }],
    ['cash_purchase', { amount: 80 }, { box: -80, person: 0 }],
    ['credit_purchase', { amount: 100, paid_amount: 20 }, { box: -20, person: -80 }],
    ['supplier_payment', { amount: 40 }, { box: -40, person: 40 }],
    ['expense', { amount: 25 }, { box: -25, person: 0 }],
    ['opening_receivable', { amount: 200 }, { box: 0, person: 200 }],
    ['opening_payable', { amount: 150 }, { box: 0, person: -150 }],
  ]

  for (const [type, tx, expected] of cases) {
    it(`${type} effects match spec`, () => {
      const spec = getTxType(type)
      expect(spec).toBeTruthy()
      expect(spec.effects({ type, ...tx })).toEqual(expected)
    })
  }

  it('cash_sale validate', () => {
    const s = getTxType('cash_sale')
    expect(s.validate({ amount: 10 })).toBe(true)
    expect(s.validate({ amount: 0 })).toBe(false)
    expect(s.validate({ amount: 10, person_id: 'x' })).toBe(false)
  })

  it('credit_sale validate', () => {
    const s = getTxType('credit_sale')
    expect(s.validate({ amount: 100, paid_amount: 20, person_id: 'p' })).toBe(true)
    expect(s.validate({ amount: 100, paid_amount: 120, person_id: 'p' })).toBe(false)
    expect(s.validate({ amount: 100, paid_amount: 20 })).toBe(false)
  })

  it('receipt validate', () => {
    const s = getTxType('receipt')
    expect(s.validate({ amount: 50, person_id: 'p' })).toBe(true)
    expect(s.validate({ amount: 50 })).toBe(false)
  })

  it('credit_purchase validate', () => {
    const s = getTxType('credit_purchase')
    expect(s.validate({ amount: 100, paid_amount: 30, person_id: 'p' })).toBe(true)
    expect(s.validate({ amount: 100, paid_amount: -1, person_id: 'p' })).toBe(false)
  })
})
