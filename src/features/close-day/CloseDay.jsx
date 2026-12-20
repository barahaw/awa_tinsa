// Close/Reopen day
import { useEffect, useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { ar, currencyNames } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Money from '@/ui/Money.jsx'
import Button from '@/ui/Button.jsx'

export default function CloseDay({ onBack, showToast }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const [currency, setCurrency] = useState('ILS')
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10))
  const [counted, setCounted] = useState('')
  const [status, setStatus] = useState(null)
  const [balances, setBalances] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (!shopId) return
    storage.getBalances(shopId).then((b) => setBalances(b?.cash || [])).catch(() => {})
  }, [shopId, storage])

  useEffect(() => {
    if (!shopId) return
    storage.getDayClose(shopId, day, currency).then(setStatus).catch(() => setStatus(null))
  }, [shopId, day, currency, storage])

  const expected = Number((balances || []).find((b) => b.currency === currency)?.balance ?? 0)

  const onCloseDay = async () => {
    setBusy(true); setErr('')
    try {
      const res = await storage.closeDay(shopId, day, currency, Number(counted))
      setStatus(res)
      showToast?.(ar.savedOk, 'success')
    } catch (e) { setErr(String(e?.message ?? e)) }
    finally { setBusy(false) }
  }
  const onReopen = async () => {
    setBusy(true); setErr('')
    try {
      await storage.reopenDay(shopId, day, currency)
      setStatus(null)
      showToast?.(ar.savedOk, 'success')
    } catch (e) { setErr(String(e?.message ?? e)) }
    finally { setBusy(false) }
  }

  const diff = status ? Number(status.difference) : (counted !== '' ? Number(counted) - expected : null)

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{ar.closeDay}</h1>
      </div>

      <Card className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.today}</label>
            <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" />
          </div>
          <div>
            <label className="block text-sm text-white/70 mb-1">{ar.currency}</label>
            <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]">
              {['ILS','JOD','USD'].map((c) => <option key={c} value={c}>{currencyNames[c]}</option>)}
            </select>
          </div>
        </div>

        <div className="rounded-xl bg-black/20 p-3">
          <div className="text-sm text-white/70">{ar.expected}</div>
          <div className="text-2xl font-bold"><Money amount={status?.expected ?? expected} currency={currency} /></div>
        </div>

        {!status?.closed_at || status?.reopened_at ? (
          <>
            <div>
              <label className="block text-sm text-white/70 mb-1">{ar.counted}</label>
              <input type="text" inputMode="decimal" value={counted} onChange={(e) => setCounted(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" dir="ltr" />
            </div>
            {diff !== null && counted !== '' && (
              <div className={`text-sm font-medium ${diff === 0 ? 'text-white/70' : diff > 0 ? 'text-[var(--color-success)]' : 'text-[var(--color-danger)]'}`}>
                {ar.difference}: <Money amount={diff} currency={currency} />
              </div>
            )}
            {err && <p className="text-red-300 text-sm">{err}</p>}
            <Button onClick={onCloseDay} disabled={busy || counted === ''}>{busy ? ar.loading : ar.closeDay}</Button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-black/20 p-2"><div className="text-xs text-white/60">{ar.expected}</div><div className="font-bold"><Money amount={status.expected} currency={currency} /></div></div>
              <div className="rounded-xl bg-black/20 p-2"><div className="text-xs text-white/60">{ar.counted}</div><div className="font-bold"><Money amount={status.counted} currency={currency} /></div></div>
              <div className="rounded-xl bg-black/20 p-2"><div className="text-xs text-white/60">{ar.difference}</div><div className={`font-bold ${Number(status.difference) < 0 ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}`}><Money amount={status.difference} currency={currency} /></div></div>
            </div>
            {err && <p className="text-red-300 text-sm">{err}</p>}
            <Button variant="ghost" onClick={onReopen} disabled={busy}>{busy ? ar.loading : ar.openDay}</Button>
          </>
        )}
      </Card>
    </main>
  )
}
