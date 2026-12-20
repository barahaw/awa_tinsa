import { describe, it, expect, vi, beforeEach } from 'vitest'

const mem = new Map()
vi.mock('./db.js', () => {
  const rows = () => [...mem.values()]
  const api = {
    queue: {
      put: async (row) => { mem.set(row.id, { ...row }) },
      delete: async (id) => { mem.delete(id) },
      where: (field) => ({
        equals: (val) => ({
          and: (pred) => ({
            async toArray() { return rows().filter((r) => r[field] === val && pred(r)) },
            async sortBy(k) { return rows().filter((r) => r[field] === val && pred(r)).sort((a,b)=>String(a[k]).localeCompare(String(b[k]))) },
            async count() { return rows().filter((r) => r[field] === val && pred(r)).length },
          }),
          async sortBy(k) { return rows().filter((r) => r[field] === val).sort((a,b)=>String(a[k]).localeCompare(String(b[k]))) },
          async toArray() { return rows().filter((r) => r[field] === val) },
        })
      })
    }
  }
  return { db: api }
})

import { enqueue, flush, listPending, listRejected } from './queue.js'

describe('queue flush', () => {
  beforeEach(() => { mem.clear() })

  it('uploads pending and removes on success', async () => {
    const storage = { addTransaction: vi.fn().mockResolvedValue(undefined) }
    await enqueue({ id: 't1', shop_id: 's1', type: 'cash_sale', amount: 10, currency: 'ILS' })
    const res = await flush('s1', storage)
    expect(res).toEqual({ uploaded: 1, rejected: 0 })
    expect(storage.addTransaction).toHaveBeenCalledOnce()
    expect((await listPending('s1')).length).toBe(0)
  })

  it('treats 23505 as success (adapter does) and removes', async () => {
    const storage = { addTransaction: vi.fn().mockResolvedValue(undefined) } // adapter already swallows 23505
    await enqueue({ id: 't2', shop_id: 's1', type: 'cash_sale', amount: 10, currency: 'ILS' })
    await flush('s1', storage)
    expect((await listPending('s1')).length).toBe(0)
  })

  it('marks rejected on error', async () => {
    const storage = { addTransaction: vi.fn().mockRejectedValue(new Error('day closed')) }
    await enqueue({ id: 't3', shop_id: 's1', type: 'cash_sale', amount: 10, currency: 'ILS' })
    const res = await flush('s1', storage)
    expect(res).toEqual({ uploaded: 0, rejected: 1 })
    const rej = await listRejected('s1')
    expect(rej.length).toBe(1)
    expect(rej[0].reject_reason).toContain('day closed')
  })
})
