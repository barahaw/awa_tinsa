// سجل أنواع الحركات — نقطة تسجيل وحيدة
// نوع حركة جديد = ملف واحد في types/ + سطر تسجيل هنا. ما في تعديل بأي مكان ثاني.

// engine نقي: ممنوع react / supabase / dexie / features / adapters / ui / app

import cashSale from './types/cashSale.js'
import creditSale from './types/creditSale.js'
import receipt from './types/receipt.js'
import cashPurchase from './types/cashPurchase.js'
import creditPurchase from './types/creditPurchase.js'
import supplierPayment from './types/supplierPayment.js'
import expense from './types/expense.js'
import openingReceivable from './types/openingReceivable.js'
import openingPayable from './types/openingPayable.js'

const registry = new Map()

/**
 * تسجيل نوع حركة
 * @param {{type: string, validate: Function, effects: Function, describe: Function}} spec
 */
export function registerTxType(spec) {
  if (!spec?.type) throw new Error('tx type بدون type')
  registry.set(spec.type, spec)
}

/**
 * جلب نوع حركة مسجّل
 * @param {string} type
 */
export function getTxType(type) {
  return registry.get(type) ?? null
}

/** كل الأنواع المسجّلة */
export function getAllTxTypes() {
  return [...registry.values()]
}

// تسجيل الأنواع المدمجة
for (const spec of [cashSale, creditSale, receipt, cashPurchase, creditPurchase, supplierPayment, expense, openingReceivable, openingPayable]) {
  registerTxType(spec)
}
