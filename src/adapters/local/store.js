// Local meta/balances cache (Dexie). No financial data in localStorage.
import { db } from './db.js'

export async function getMeta(key) {
  const row = await db.meta.get(key)
  return row?.value
}
export async function setMeta(key, value) {
  await db.meta.put({ key, value })
}
export async function getCachedBalances(shopId) {
  const row = await db.balances.get(shopId)
  return row?.data ?? null
}
export async function setCachedBalances(shopId, data) {
  await db.balances.put({ shop_id: shopId, data, updated_at: new Date().toISOString() })
}
