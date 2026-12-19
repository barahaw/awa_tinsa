// الطابور المحلي — تنفيذ الشغل بدون نت فوق Dexie
// كل حركة جديدة تُكتب أولاً هنا بـstatus=pending، ثم تُرفع بالخلفية بنفس الـid.

import { db } from './db.js'
import * as storage from '../supabase/storage.js'

/**
 * إضافة حركة للطابور (تنادى قبل أي إرسال)
 */
export async function enqueue(tx) {
  await db.queue.put({ ...tx, status: 'pending', created_at: tx.created_at ?? new Date().toISOString() })
}

/**
 * الحركات قيد الانتظار والرفوضة لمحل معين
 */
export async function listPending(shopId) {
  return db.queue.where('shop_id').equals(shopId).toArray()
}

/**
 * رفع الطابور: يعيد عدد ما انرفع بنجاح
 * المرفوضة (يوم مغلق مثلاً) تبقى بstatus=rejected مع السبب
 */
export async function flush(shopId) {
  const pending = await db.queue
    .where('shop_id').equals(shopId)
    .and((row) => row.status === 'pending')
    .toArray()

  let uploaded = 0
  for (const row of pending) {
    try {
      const { id, shop_id, status: _status, created_at: _created_at, reject_reason: _reject_reason, ...tx } = row
      await storage.addTransaction({ id, shop_id, ...tx })
      await db.queue.delete(id)
      uploaded++
    } catch (err) {
      await db.queue.put({ ...row, status: 'rejected', reject_reason: String(err?.message ?? err) })
    }
  }
  return uploaded
}

/** عدد الحركات بانتظار الرفع (للمؤشر) */
export async function pendingCount(shopId) {
  return db.queue
    .where('shop_id').equals(shopId)
    .and((row) => row.status === 'pending')
    .count()
}
