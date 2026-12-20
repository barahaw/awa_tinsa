// Opening balances: quick entry creates opening_receivable / opening_payable
import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { normalizeForSearch } from '@/engine/nlu/normalize.js'
import { ar, currencyNames } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Button from '@/ui/Button.jsx'

export default function OpeningBalances({ onBack, showToast }) {
  const { shopId } = useShop()
  const { storage, queue } = useAdapters()
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [currency, setCurrency] = useState('ILS')
  const [side, setSide] = useState('receivable') // receivable = له (على الشخص), payable = عليه
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const onSave = async (e) => {
    e.preventDefault()
    setErr('')
    const amt = Number(amount)
    if (!name.trim() || !Number.isFinite(amt) || amt <= 0) { setErr(ar.amount); return }
    setBusy(true)
    try {
      const persons = await storage.listPersons(shopId)
      const q = normalizeForSearch(name)
      let person = persons.find((p) => normalizeForSearch(p.name || p.display_name || '') === q)
      if (!person) person = await storage.addPerson(shopId, name.trim(), 'both')
      const tx = {
        id: crypto.randomUUID(),
        shop_id: shopId,
        type: side === 'receivable' ? 'opening_receivable' : 'opening_payable',
        person_id: person.id,
        amount: amt,
        paid_amount: 0,
        currency,
      }
      await queue.enqueue(tx)
      void queue.flush(shopId, storage)
      setName(''); setAmount('')
      showToast?.(ar.savedOk, 'success')
    } catch (e2) {
      setErr(String(e2?.message ?? e2))
    } finally { setBusy(false) }
  }

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{ar.openingBalances}</h1>
      </div>
      <Card>
        <form onSubmit={onSave} className="space-y-3">
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.person}</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" />
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.amount}</label>
            <input type="text" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" dir="ltr" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-white/70 mb-1">{ar.currency}</label>
              <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]">
                {['ILS','JOD','USD'].map((c) => <option key={c} value={c}>{currencyNames[c]}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-white/70 mb-1">{ar.balance}</label>
              <select value={side} onChange={(e) => setSide(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]">
                <option value="receivable">{ar.heOwesMe}</option>
                <option value="payable">{ar.iOweHim}</option>
              </select>
            </div>
          </div>
          {err && <p className="text-red-300 text-sm">{err}</p>}
          <Button type="submit" disabled={busy}>{busy ? ar.loading : ar.save}</Button>
        </form>
      </Card>
    </main>
  )
}
