// FX rates (JOD/USD) per day
import { useEffect, useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { ar, currencyNames } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Button from '@/ui/Button.jsx'

export default function FX({ onBack, showToast }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10))
  const [jod, setJod] = useState('')
  const [usd, setUsd] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!shopId) return
    storage.getFxRates(shopId, day).then((rows) => {
      const map = new Map((rows || []).map((r) => [r.currency, String(r.rate)]))
      setJod(map.get('JOD') || '')
      setUsd(map.get('USD') || '')
    }).catch(() => {})
  }, [shopId, day, storage])

  const save = async () => {
    setBusy(true)
    try {
      if (jod) await storage.setFxRate(shopId, day, 'JOD', Number(jod))
      if (usd) await storage.setFxRate(shopId, day, 'USD', Number(usd))
      showToast?.(ar.savedOk, 'success')
    } catch (e) { showToast?.(String(e?.message ?? e), 'error') }
    finally { setBusy(false) }
  }

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{ar.fxToday}</h1>
      </div>
      <Card className="space-y-3">
        <div>
          <label className="block text-sm text-white/70 mb-1">{ar.today}</label>
          <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" />
        </div>
        <div>
          <label className="block text-sm text-white/70 mb-1">{currencyNames.JOD}</label>
          <input type="text" inputMode="decimal" value={jod} onChange={(e) => setJod(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" dir="ltr" placeholder="0" />
        </div>
        <div>
          <label className="block text-sm text-white/70 mb-1">{currencyNames.USD}</label>
          <input type="text" inputMode="decimal" value={usd} onChange={(e) => setUsd(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" dir="ltr" placeholder="0" />
        </div>
        <Button onClick={save} disabled={busy}>{busy ? ar.loading : ar.save}</Button>
      </Card>
    </main>
  )
}
