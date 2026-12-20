// Local offline queue (Dexie). Transactions are written here first, then synced.
import { db } from './db.js'
import * as supabaseStorage from '../supabase/storage.js'

export async function enqueue(tx) {
  await db.queue.put({
    ...tx,
    status: 'pending',
    created_at: tx.created_at ?? new Date().toISOString(),
  })
}

export async function listPending(shopId) {
  return db.queue.where('shop_id').equals(shopId).and((r) => r.status === 'pending').toArray()
}

export async function listRejected(shopId) {
  return db.queue.where('shop_id').equals(shopId).and((r) => r.status === 'rejected').toArray()
}

export async function listQueue(shopId) {
  return db.queue.where('shop_id').equals(shopId).sortBy('created_at')
}

export async function pendingCount(shopId) {
  return db.queue.where('shop_id').equals(shopId).and((r) => r.status === 'pending').count()
}

export async function deleteQueueItem(id) {
  await db.queue.delete(id)
}

export async function flush(shopId, storage = supabaseStorage) {
  if (!shopId) return { uploaded: 0, rejected: 0 }
  const pending = await db.queue
    .where('shop_id')
    .equals(shopId)
    .and((row) => row.status === 'pending')
    .sortBy('created_at')

  let uploaded = 0
  let rejected = 0
  for (const row of pending) {
    try {
      const { status: _status, created_at: _created_at, reject_reason: _rr, ...tx } = row
      await storage.addTransaction({ ...tx, shop_id: shopId })
      await db.queue.delete(row.id)
      uploaded++
    } catch (err) {
      const msg = String(err?.message ?? err)
      await db.queue.put({ ...row, status: 'rejected', reject_reason: msg })
      rejected++
    }
  }
  return { uploaded, rejected }
}

export function startAutoFlush(getShopId, { intervalMs = 60000, storage = supabaseStorage } = {}) {
  let running = false
  const run = async () => {
    const shopId = getShopId?.()
    if (!shopId || running || (typeof navigator !== 'undefined' && navigator.onLine === false)) return
    running = true
    try {
      await flush(shopId, storage)
    } finally {
      running = false
    }
  }

  const onOnline = () => { void run() }
  const onVisible = () => { if (document.visibilityState === 'visible') void run() }
  window.addEventListener('online', onOnline)
  document.addEventListener('visibilitychange', onVisible)
  const timer = window.setInterval(() => { void run() }, intervalMs)
  void run()
  return () => {
    window.removeEventListener('online', onOnline)
    document.removeEventListener('visibilitychange', onVisible)
    window.clearInterval(timer)
  }
}
