// عقد التخزين — عقود JSDoc فقط، التنفيذ في adapters/supabase وadapters/local
// ports تستورد من engine فقط

/**
 * قائمة الأشخاص للمحل
 * @param {string} shopId
 * @returns {Promise<Array<{id: string, name: string, name_key: string}>>}
 */
// export async function listPersons(shopId) {}

/**
 * إضافة حركة (insert فقط — ممنوع update/delete من الواجهة)
 * الحركة id بتولّد عند الجهاز (crypto.randomUUID) وإعادة الإرسال بنفس id ليست خطأ
 * @param {{id: string, shop_id: string, type: string, person_id?: string,
 *          amount: number, paid_amount?: number, currency: string, fx_rate?: number}} tx
 * @returns {Promise<void>}
 */
// export async function addTransaction(tx) {}

/**
 * إلغاء حركة (void) مع سبب — الحركة تبقى بالسجل مشطوبة
 * @param {string} id
 * @param {string} reason
 * @returns {Promise<void>}
 */
// export async function voidTransaction(id, reason) {}

/**
 * الأرصدة من الـViews (الواجهة لا تحسب أرصدة أبداً)
 * @param {string} shopId
 * @returns {Promise<{
 *   cash: Array<{currency: string, balance: number}>,
 *   persons: Array<{person_id: string, currency: string, balance: number}>,
 *   totals: Array<{currency: string, receivable: number, payable: number}>
 * }>}
 */
// export async function getBalances(shopId) {}

/**
 * كشف حركات شخص من ledger_effects مع الرصيد الجاري
 * @param {string} shopId
 * @param {string} personId
 * @returns {Promise<Array>}
 */
// export async function getPersonLedger(shopId, personId) {}

export {}
