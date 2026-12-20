// Transactions list with filters and void action.
import { useCallback, useEffect, useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { ar, txLabels, currencyNames } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Money from '@/ui/Money.jsx'
import Sheet from '@/ui/Sheet.jsx'
import Button from '@/ui/Button.jsx'

export default function Transactions({ onBack, showToast }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [type, setType] = useState('')
  const [target, setTarget] = useState(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!shopId) return
    setLoading(true); setErr('')
    try {
      const rows = await storage.listTransactions(shopId, { limit: 100, type: type || undefined })
      setItems(rows || [])
    } catch (e) { setErr(String(e?.message ?? e)) }
    finally { setLoading(false) }
  }, [shopId, storage, type])

  useEffect(() => { void load() }, [load])

  const onVoid = async () => {
    if (!target) return
    setBusy(true)
    try {
      await storage.voidTransaction(target.id, reason.trim() || '-')
      setTarget(null); setReason('')
      showToast?.(ar.voided, 'success')
      await load()
    } catch (e) {
      const msg = String(e?.message ?? e)
      if (msg.toLowerCase().includes('closed')) showToast?.(ar.dayClosedError, 'error')
      else showToast?.(msg, 'error')
    } finally { setBusy(false) }
  }

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{ar.allTransactions}</h1>
      </div>

      <div className="mb-3">
        <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-xl p-3 bg-[var(--color-surface-light)] text-white min-h-[48px]">
          <option value="">{ar.filter} — {ar.allTransactions}</option>
          {Object.entries(txLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {err && <p className="text-red-300 text-sm mb-3">{err}</p>}
      {loading ? <p className="text-white/60">{ar.loading}</p> : items.length === 0 ? <p className="text-white/60">{ar.noResults}</p> : (
        <div className="space-y-2">
          {items.map((t) => (
            <Card key={t.id} className={t.voided_at ? 'opacity-50' : ''}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className={`font-medium ${t.voided_at ? 'line-through' : ''}`}>{t.person_name ? `${t.person_name} — ` : ''}{txLabels[t.type] || t.type}</div>
                  <div className="text-xs text-white/60">{t.occurred_on} • {currencyNames[t.currency] || t.currency}</div>
                  {t.voided_at && <div className="text-xs text-amber-200 mt-1">{ar.voided}: {t.void_reason || ''}</div>}
                </div>
                <div className="text-end">
                  <div className="font-bold"><Money amount={t.amount} currency={t.currency || 'ILS'} /></div>
                  {!t.voided_at && <button type="button" className="mt-2 min-h-[48px] px-3 rounded-lg bg-white/10 text-sm" onClick={() => setTarget(t)}>{ar.void}</button>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Sheet open={!!target} title={ar.void} onClose={() => setTarget(null)}>
        <div className="space-y-3">
          <p className="text-white/70 text-sm">{target ? `${txLabels[target.type] || target.type} — ${target.amount} ${target.currency}` : ''}</p>
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={ar.voidReason} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" />
          <div className="grid grid-cols-2 gap-3">
            <Button variant="ghost" onClick={() => setTarget(null)}>{ar.cancel}</Button>
            <Button variant="danger" onClick={onVoid} disabled={busy}>{busy ? ar.loading : ar.void}</Button>
          </div>
        </div>
      </Sheet>
    </main>
  )
}
