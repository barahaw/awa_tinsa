// Dexie local DB (offline queue + cached balances). No financial data in localStorage.
import Dexie from 'dexie'

export const db = new Dexie('awa_tensa')

db.version(1).stores({
  queue: 'id, shop_id, status, created_at',
  balances: 'shop_id'
})

db.version(2).stores({
  queue: 'id, shop_id, status, created_at',
  balances: 'shop_id',
  meta: 'key'
})

