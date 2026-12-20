// Composer + confirmation. Offline-first: enqueue then background flush.
import { useEffect, useMemo, useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { useMode } from '@/app/providers/ModeProvider.jsx'
import { getTxType, getAllTxTypes } from '@/engine/tx/registry.js'
import { normalizeForSearch } from '@/engine/nlu/normalize.js'
import { ar, currencyNames, txLabels } from '@/lib/i18n/ar.js'
import Sheet from '@/ui/Sheet.jsx'
import Button from '@/ui/Button.jsx'

const CURRENCIES = ['ILS', 'JOD', 'USD']
const NEEDS_PERSON = new Set(['credit_sale', 'receipt', 'credit_purchase', 'supplier_payment', 'opening_receivable', 'opening_payable'])
const NEEDS_PAID = new Set(['credit_sale', 'credit_purchase'])

export default function Composer({ onClose, onSaved, showToast, seed, onRetrySpeech }) {
  const { shopId } = useShop()
  const { storage, queue } = useAdapters()
  const { config } = useMode()
  const [persons, setPersons] = useState([])
  const [type, setType] = useState(config?.txTypes?.[0] || 'cash_sale')
  const [personQuery, setPersonQuery] = useState('')
  const [selectedPerson, setSelectedPerson] = useState(null)
  const [amount, setAmount] = useState('')
  const [paid, setPaid] = useState('')
  const [currency, setCurrency] = useState('ILS')
  const [fxRate, setFxRate] = useState('')
  const [note] = useState('')
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [matches, setMatches] = useState([])
  const [askPick, setAskPick] = useState(false)
  const [warning, setWarning] = useState('')
  const [heardText] = useState(seed?.heardText || '')

  const allowed = useMemo(() => getAllTxTypes().filter((t) => (config?.txTypes || []).includes(t.type)), [config])
  useEffect(() => { if (allowed.length && !allowed.find((t) => t.type === type)) setType(allowed[0].type) }, [allowed, type])

  useEffect(() => {
    if (!shopId) return
    storage.listPersons(shopId).then(setPersons).catch(() => {})
  }, [shopId, storage])

  useEffect(() => {
    if (currency === 'ILS') { setFxRate(''); return }
    const today = new Date().toISOString().slice(0, 10)
    storage.getFxRates(shopId, today).then((rows) => {
      const r = (rows || []).find((x) => x.currency === currency)
      if (r) setFxRate(String(r.rate))
    }).catch(() => {})
  }, [currency, shopId, storage])

  const filteredPersons = useMemo(() => {
    const q = normalizeForSearch(personQuery)
    if (!q) return []
    return persons.filter((p) => normalizeForSearch(p.name || p.display_name || '').includes(q)).slice(0, 8)
  }, [persons, personQuery])

  const needsPerson = NEEDS_PERSON.has(type)
  const needsPaid = NEEDS_PAID.has(type)
  const spec = getTxType(type)

  const validateAndConfirm = async () => {
    setError(''); setWarning('')
    const amt = Number(amount)
    const paidAmt = needsPaid ? Number(paid || 0) : 0
    if (!Number.isFinite(amt) || amt <= 0) { setError(ar.amount); return }
    if (needsPaid && (!Number.isFinite(paidAmt) || paidAmt < 0 || paidAmt > amt)) { setError(ar.paid); return }
    let person = selectedPerson
    if (needsPerson) {
      const q = normalizeForSearch(personQuery)
      if (!q && !person) { setError(ar.person); return }
      if (!person) {
        const exact = persons.filter((p) => normalizeForSearch(p.name || p.display_name || '') === q)
        if (exact.length === 1) person = exact[0]
        else if (exact.length > 1) { setMatches(exact); setAskPick(true); return }
        else {
          // create new person
          try { person = await storage.addPerson(shopId, personQuery.trim(), type.includes('purchase') || type.includes('supplier') || type.includes('payable') ? 'supplier' : 'customer') }
          catch (e) { setError(String(e?.message ?? e)); return }
          setPersons((ps) => [...ps, person])
        }
        setSelectedPerson(person)
      }
    }
    if (currency !== 'ILS' && (!fxRate || Number(fxRate) <= 0)) { setError(ar.needFxRate); return }

    // unusual amount warning
    if (person?.id) {
      try {
        const prev = await storage.listTransactions(shopId, { personId: person.id, limit: 5 })
        const same = (prev || []).filter((t) => !t.voided_at && t.type === type)
        if (same.length >= 3) {
          const avg = same.reduce((s, t) => s + Number(t.amount || 0), 0) / same.length
          if (avg > 0 && amt > avg * 5) setWarning(ar.unusualAmount)
        }
      } catch { /* ignore */ }
    }

    // validate via spec
    const tx = buildTx({ person, amt, paidAmt })
    if (spec?.validate && !spec.validate(tx)) { setError(ar.error); return }
    setConfirmOpen(true)
  }

  const buildTx = ({ person = selectedPerson, amt = Number(amount), paidAmt = needsPaid ? Number(paid || 0) : 0 } = {}) => {
    const tx = {
      id: crypto.randomUUID(),
      shop_id: shopId,
      type,
      amount: amt,
      paid_amount: paidAmt,
      currency,
      note: note || null,
    }
    if (needsPerson && person?.id) tx.person_id = person.id
    if (currency !== 'ILS' && fxRate) tx.fx_rate = Number(fxRate)
    return tx
  }

  const onSave = async () => {
    const tx = buildTx()
    setSaving(true); setError('')
    try {
      await queue.enqueue(tx)
      // background flush
      void queue.flush(shopId, storage)
      onSaved?.(ar.savedOk)
    } catch (e) {
      setError(String(e?.message ?? e))
      showToast?.(ar.error, 'error')
    } finally { setSaving(false) }
  }

  const personLabel = selectedPerson?.name || selectedPerson?.display_name || personQuery
  const direction = (type === 'cash_sale' || type === 'credit_sale' || type === 'receipt' || type === 'opening_receivable') ? 'in' : 'out'

  return (
    <Sheet open title={ar.compose} onClose={onClose}>
      <div className="space-y-3">
        {heardText && (
          <div className="rounded-xl bg-sky-900/30 border border-sky-500/30 p-3 text-sm">
            <div className="text-sky-100">{ar.heard} {heardText}</div>
            {onRetrySpeech && <button type="button" className="mt-2 min-h-[40px] px-3 rounded-lg bg-white/10" onClick={onRetrySpeech}>{ar.tryAgain}</button>}
          </div>
        )}
        <div>
          <label className="block text-sm text-white/70 mb-1">{ar.txType}</label>
          <select value={type} onChange={(e) => { setType(e.target.value); setSelectedPerson(null) }} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]">
            {allowed.map((t) => <option key={t.type} value={t.type}>{txLabels[t.type] || t.type}</option>)}
          </select>
        </div>

        {needsPerson && (
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.person}</label>
            <input value={personQuery} onChange={(e) => { setPersonQuery(e.target.value); setSelectedPerson(null) }} placeholder={ar.personSearch}
              className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" />
            {filteredPersons.length > 0 && !selectedPerson && (
              <div className="mt-2 bg-black/20 rounded-xl overflow-hidden">
                {filteredPersons.map((p) => (
                  <button key={p.id} type="button" className="w-full text-start px-3 py-3 min-h-[48px] hover:bg-white/10" onClick={() => { setSelectedPerson(p); setPersonQuery(p.name || p.display_name) }}>
                    {p.name || p.display_name}
                  </button>
                ))}
              </div>
            )}
            {!selectedPerson && personQuery.trim() && filteredPersons.length === 0 && (
              <div className="mt-2 text-sm text-white/60">{ar.addNewPerson}: {personQuery.trim()}</div>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm text-white/70 mb-1">{ar.amount}</label>
          <input type="text" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-xl p-3 bg-black/20 text-white text-3xl font-bold min-h-[56px]" dir="ltr" placeholder="0" />
        </div>

        {needsPaid && (
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.paid}</label>
            <input type="text" inputMode="decimal" value={paid} onChange={(e) => setPaid(e.target.value)}
              className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" dir="ltr" placeholder="0" />
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.currency}</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]">
              {CURRENCIES.map((c) => <option key={c} value={c}>{currencyNames[c]}</option>)}
            </select>
          </div>
          {currency !== 'ILS' && (
            <div>
              <label className="block text-sm text-white/70 mb-1">{ar.fxToday}</label>
              <input type="text" inputMode="decimal" value={fxRate} onChange={(e) => setFxRate(e.target.value)}
                className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" dir="ltr" placeholder="0" />
            </div>
          )}
        </div>

        {warning && <div className="text-amber-200 text-sm bg-amber-900/30 rounded-xl p-3">{warning}</div>}
        {error && <div className="text-red-300 text-sm">{error}</div>}

        <Button onClick={validateAndConfirm}>{ar.confirmSave}</Button>
      </div>

      <Sheet open={askPick} title={ar.whichPerson} onClose={() => setAskPick(false)}>
        <div className="space-y-2">
          {matches.map((p) => (
            <button key={p.id} type="button" className="w-full text-start rounded-xl bg-white/10 px-4 py-3 min-h-[48px]"
              onClick={() => { setSelectedPerson(p); setPersonQuery(p.name || p.display_name); setAskPick(false); setConfirmOpen(true) }}>
              {p.name || p.display_name}
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={confirmOpen} title={ar.confirmSave} onClose={() => setConfirmOpen(false)}>
        <div className="space-y-4">
          <div className="rounded-2xl bg-black/20 p-4">
            <div className="text-white/70 text-sm mb-1">{txLabels[type] || type}</div>
            <div className={`text-3xl font-bold ${direction === 'in' ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
              {amount} {currencyNames[currency] || currency}
            </div>
            {needsPerson && <div className="text-lg mt-2">{personLabel}</div>}
            {needsPaid && <div className="text-white/70 mt-1">{ar.paid}: {paid || 0} — {ar.remaining}: {Math.max(0, Number(amount || 0) - Number(paid || 0))}</div>}
            {currency !== 'ILS' && fxRate && <div className="text-white/60 text-sm mt-1">{ar.fxToday}: {fxRate}</div>}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="ghost" onClick={() => setConfirmOpen(false)}>{ar.edit}</Button>
            <Button variant="ghost" onClick={() => {
              const opposites = {cash_sale:'cash_purchase',cash_purchase:'cash_sale',credit_sale:'credit_purchase',credit_purchase:'credit_sale',receipt:'supplier_payment',supplier_payment:'receipt',opening_receivable:'opening_payable',opening_payable:'opening_receivable',expense:'expense'};
              setType(opposites[type] || type); setConfirmOpen(false);
            }}>{ar.reverse}</Button>
            <Button onClick={onSave} disabled={saving}>{saving ? ar.saving : ar.save}</Button>
          </div>
        </div>
      </Sheet>
    </Sheet>
  )
}
