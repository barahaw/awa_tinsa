// Supabase storage adapter. Matches DB schema (see ARCHITECTURE.md / DB contract).
import { getSupabase } from './client.js'

const TX_SELECT = 'id,shop_id,type,person_id,currency,amount,paid_amount,fx_rate,items,note,occurred_on,device_id,voided_at,void_reason,created_at'

export async function listPersons(shopId) {
  const { data, error } = await getSupabase()
    .from('persons')
    .select('id, shop_id, name:display_name, display_name, kind, phone, name_key')
    .eq('shop_id', shopId)
    .order('display_name')
  if (error) throw error
  return data ?? []
}

export async function addPerson(shopId, displayName, kind = 'customer') {
  const { data, error } = await getSupabase()
    .from('persons')
    .insert({ shop_id: shopId, display_name: displayName, kind })
    .select('id, shop_id, name:display_name, display_name, kind, phone, name_key')
    .single()
  if (error) throw error
  return data
}

export async function addTransaction(tx) {
  const row = { currency: 'ILS', ...tx, id: tx.id ?? crypto.randomUUID() }
  if (!row.shop_id) throw new Error('shop_id is required')
  // Do not send created_at/occurred_on unless provided; DB defaults apply.
  if (row.currency === 'ILS') delete row.fx_rate
  const { error } = await getSupabase().from('transactions').insert(row)
  if (error) {
    if (error.code === '23505') return // idempotent
    throw error
  }
}

export async function voidTransaction(id, reason) {
  const { error } = await getSupabase().rpc('void_transaction', { p_id: id, p_reason: reason })
  if (error) throw error
}

export async function listTransactions(shopId, { from, to, type, personId, limit = 50, offset = 0 } = {}) {
  let q = getSupabase()
    .from('transactions')
    .select(`${TX_SELECT}, person:persons(display_name)`)
    .eq('shop_id', shopId)
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)
  if (from) q = q.gte('occurred_on', from)
  if (to) q = q.lte('occurred_on', to)
  if (type) q = q.eq('type', type)
  if (personId) q = q.eq('person_id', personId)
  const { data, error } = await q
  if (error) throw error
  return (data ?? []).map((r) => ({ ...r, person_name: r.person?.display_name ?? null }))
}

export async function getBalances(shopId) {
  const sb = getSupabase()
  const [cash, persons, totals] = await Promise.all([
    sb.from('cash_balances').select('currency, balance').eq('shop_id', shopId),
    sb.from('person_balances').select('person_id, currency, balance').eq('shop_id', shopId),
    sb.from('shop_totals').select('currency, receivable, payable').eq('shop_id', shopId),
  ])
  for (const r of [cash, persons, totals]) if (r.error) throw r.error
  return { cash: cash.data ?? [], persons: persons.data ?? [], totals: totals.data ?? [] }
}

export async function getPersonLedger(shopId, personId) {
  const sb = getSupabase()
  const [txRes, fxRes] = await Promise.all([
    sb
      .from('transactions')
      .select('id,type,amount,paid_amount,currency,occurred_on,voided_at,void_reason,created_at')
      .eq('shop_id', shopId)
      .eq('person_id', personId)
      .order('occurred_on', { ascending: true })
      .order('created_at', { ascending: true }),
    sb
      .from('ledger_effects')
      .select('id,person_delta,cash_delta,currency,occurred_on')
      .eq('shop_id', shopId)
      .eq('person_id', personId),
  ])
  if (txRes.error) throw txRes.error
  if (fxRes.error) throw fxRes.error
  const deltaById = new Map((fxRes.data ?? []).map((r) => [r.id, r.person_delta]))
  let running = 0
  return (txRes.data ?? []).map((tx) => {
    const delta = Number(deltaById.get(tx.id) ?? 0)
    if (!tx.voided_at) running += delta
    return { ...tx, person_delta: delta, running_balance: running }
  })
}

export async function getDayClose(shopId, day, currency) {
  const { data, error } = await getSupabase()
    .from('day_closes')
    .select('shop_id,day,currency,expected,counted,difference,closed_at,reopened_at')
    .eq('shop_id', shopId)
    .eq('day', day)
    .eq('currency', currency)
    .maybeSingle()
  if (error) throw error
  return data ?? null
}

export async function closeDay(shopId, day, currency, counted) {
  const { data, error } = await getSupabase().rpc('close_day', {
    p_shop: shopId,
    p_day: day,
    p_currency: currency,
    p_counted: counted,
  })
  if (error) throw error
  return data
}

export async function reopenDay(shopId, day, currency) {
  const { error } = await getSupabase().rpc('reopen_day', { p_shop: shopId, p_day: day, p_currency: currency })
  if (error) throw error
}

export async function getFxRates(shopId, day) {
  const { data, error } = await getSupabase()
    .from('fx_rates')
    .select('currency,rate,day')
    .eq('shop_id', shopId)
    .eq('day', day)
  if (error) throw error
  return data ?? []
}

export async function setFxRate(shopId, day, currency, rate) {
  const { error } = await getSupabase()
    .from('fx_rates')
    .upsert({ shop_id: shopId, day, currency, rate }, { onConflict: 'shop_id,day,currency' })
  if (error) throw error
}

export async function exportBackup(shopId) {
  const sb = getSupabase()
  const persons = []
  const transactions = []
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.from('persons').select('*').eq('shop_id', shopId).range(offset, offset + 999)
    if (error) throw error
    persons.push(...(data ?? []))
    if (!data || data.length < 1000) break
  }
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb
      .from('transactions')
      .select('*')
      .eq('shop_id', shopId)
      .is('voided_at', null)
      .range(offset, offset + 999)
    if (error) throw error
    transactions.push(...(data ?? []))
    if (!data || data.length < 1000) break
  }
  return { version: 1, shop_id: shopId, exported_at: new Date().toISOString(), persons, transactions }
}

export async function restoreBackup(shopId, payload) {
  if (!payload || payload.version !== 1 || payload.shop_id !== shopId) {
    throw new Error('invalid_backup')
  }
  if (!Array.isArray(payload.persons) || !Array.isArray(payload.transactions)) {
    throw new Error('invalid_backup')
  }
  const sb = getSupabase()
  for (let i = 0; i < payload.persons.length; i += 200) {
    const chunk = payload.persons.slice(i, i + 200).map((p) => ({ ...p, shop_id: shopId }))
    const { error } = await sb.from('persons').upsert(chunk, { onConflict: 'id', ignoreDuplicates: true })
    if (error) throw error
  }
  for (let i = 0; i < payload.transactions.length; i += 200) {
    const chunk = payload.transactions.slice(i, i + 200).map((t) => ({ ...t, shop_id: shopId }))
    const { error } = await sb.from('transactions').upsert(chunk, { onConflict: 'id', ignoreDuplicates: true })
    if (error) throw error
  }
}
