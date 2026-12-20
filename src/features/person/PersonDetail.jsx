// Person ledger
import { useEffect, useMemo, useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { ar, txLabels } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Money from '@/ui/Money.jsx'

export default function PersonDetail({ person, onBack }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const [rows, setRows] = useState([])
  const [balances, setBalances] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!shopId || !person?.id) return
    let alive = true
    setLoading(true)
    Promise.all([storage.getPersonLedger(shopId, person.id), storage.getBalances(shopId)])
      .then(([ledger, b]) => {
        if (!alive) return
        setRows(ledger || [])
        setBalances((b?.persons || []).filter((x) => x.person_id === person.id))
      }).finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [shopId, person?.id, storage])

  const net = useMemo(() => balances, [balances])

  const share = async () => {
    const lines = net.map((b) => `${b.balance} ${b.currency}`).join(' / ') || '0'
    const text = `${person.name || person.display_name}: ${lines}`
    if (navigator.share) { try { await navigator.share({ text }) } catch { /* ignore */ } return }
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener')
  }

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{person?.name || person?.display_name}</h1>
      </div>

      <Card className="mb-4">
        <div className="text-sm text-white/70 mb-1">{ar.balance}</div>
        <div className="space-y-1">
          {net.length === 0 ? <div className="text-2xl font-bold">0</div> : net.map((b) => (
            <div key={b.currency} className={`text-2xl font-bold ${Number(b.balance) > 0 ? 'text-[var(--color-success)]' : Number(b.balance) < 0 ? 'text-[var(--color-danger)]' : ''}`}>
              <Money amount={b.balance} currency={b.currency} />
              <span className="text-sm text-white/60 ms-2">{Number(b.balance) > 0 ? ar.receivable : Number(b.balance) < 0 ? ar.payable : ''}</span>
            </div>
          ))}
        </div>
        <button type="button" onClick={share} className="mt-3 min-h-[48px] rounded-xl bg-white/10 px-4">{ar.share}</button>
      </Card>

      <h2 className="font-bold mb-2">{ar.ledger}</h2>
      {loading ? <p className="text-white/60">{ar.loading}</p> : rows.length === 0 ? <p className="text-white/60">{ar.noTxPerson}</p> : (
        <div className="space-y-2">
          {rows.map((r) => (
            <Card key={r.id} className={r.voided_at ? 'opacity-50' : ''}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className={`font-medium ${r.voided_at ? 'line-through' : ''}`}>{txLabels[r.type] || r.type}</div>
                  <div className="text-xs text-white/60">{r.occurred_on}</div>
                </div>
                <div className="text-end">
                  <div className="font-bold"><Money amount={r.amount} currency={r.currency || 'ILS'} /></div>
                  <div className={`text-xs ${Number(r.person_delta) > 0 ? 'text-[var(--color-success)]' : Number(r.person_delta) < 0 ? 'text-[var(--color-danger)]' : 'text-white/50'}`}>
                    {Number(r.person_delta) > 0 ? '+' : ''}{r.person_delta} • {ar.balance}: <Money amount={r.running_balance} currency={r.currency || 'ILS'} />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}
