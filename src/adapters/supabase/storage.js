// تنفيذ عقد ports/storage على Supabase — يستهلك فقط من app/providers
// الواجهة لا تحسب أرصدة: كل الأرصدة من الـViews. الحركات insert فقط.

import { getSupabase } from './client.js'

export async function listPersons(shopId) {
  const { data, error } = await getSupabase()
    .from('persons')
    .select('id, name:display_name, name_key')
    .eq('shop_id', shopId)
    .order('display_name')
  if (error) throw error
  return data ?? []
}

export async function addTransaction(tx) {
  // insert فقط بـid - هذا يضمن مقاومة التكرار (منع تكرار)
  const row = { currency: 'ILS', ...tx, id: tx.id ?? crypto.randomUUID(), shop_id: tx.shop_id }
  if (!row.shop_id) throw new Error('shop_id is required')
  const { error } = await getSupabase()
    .from('transactions')
    .insert(row)
  if (error) {
    if (error.code === '23505') return // تكرار = تجاهل
    throw error
  }
}

export async function voidTransaction(id, reason) {
  const { error } = await getSupabase().rpc('void_transaction', {
    p_id: id,
    p_reason: reason
  })
  if (error) throw error
}

export async function getBalances(shopId) {
  const sb = getSupabase()
  const [cash, persons, totals] = await Promise.all([
    sb.from('cash_balances').select('currency, balance').eq('shop_id', shopId),
    sb.from('person_balances').select('person_id, currency, balance').eq('shop_id', shopId),
    sb.from('shop_totals').select('currency, receivable, payable').eq('shop_id', shopId)
  ])
  for (const r of [cash, persons, totals]) if (r.error) throw r.error
  return { cash: cash.data ?? [], persons: persons.data ?? [], totals: totals.data ?? [] }
}

export async function getPersonLedger(shopId, personId) {
  const { data, error } = await getSupabase()
    .from('ledger_effects')
    .select('*')
    .eq('shop_id', shopId)
    .eq('person_id', personId)
    .order('occurred_on')
  if (error) throw error
  return data ?? []
}
