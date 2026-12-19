// Dexie — قاعدة IndexedDB المحلية: طابور الحركات بدون نت
// لا تُخزن مبالغ أو أسماء خارج Dexie.

import Dexie from 'dexie'

export const db = new Dexie('awa_tensa')

db.version(1).stores({
  // الحركات المحلية: status = pending | rejected
  queue: 'id, shop_id, status, created_at',
  // آخر أرصدة معروفة من السيرفر (cache للفتح بدون نت)
  balances: 'shop_id'
})
