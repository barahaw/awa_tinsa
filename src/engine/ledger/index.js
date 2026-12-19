// حساب أثر الحركات والأرصدة المحلية (فوق أرصدة السيرفر للـpending فقط)
// الواجهة لا تحسب أرصدة — هذا فقط لأثر الحركات الـpending المحلية
// engine نقي

import { getTxType } from '../tx/registry.js'

/**
 * أثر حركة على الصندوق والشخص حسب نوعها
 * @param {{type: string, amount: number, paid_amount?: number}} tx
 * @returns {{box: number, person: number}}
 */
export function txEffect(tx) {
  const spec = getTxType(tx.type)
  if (!spec) return { box: 0, person: 0 }
  return spec.effects(tx)
}

/**
 * أثر حركات pending على رصيد معروف من السيرفر
 * @param {{box: number, person: number}} baseBalance رصيد السيرفر
 * @param {Array} pendingTxs الحركات غير المرفوعة بعد
 * @returns {{box: number, person: number}}
 */
export function applyPending(baseBalance, pendingTxs) {
  return pendingTxs.reduce(
    (acc, tx) => {
      const eff = txEffect(tx)
      return { box: acc.box + eff.box, person: acc.person + eff.person }
    },
    { box: baseBalance.box ?? 0, person: baseBalance.person ?? 0 }
  )
}
