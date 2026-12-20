// People list
import { useEffect, useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { normalizeForSearch } from '@/engine/nlu/normalize.js'
import { ar } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Money from '@/ui/Money.jsx'

export default function PersonList({ onSelect, onBack }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const [persons, setPersons] = useState([])
  const [balances, setBalances] = useState([])
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!shopId) return
    let alive = true
    setLoading(true)
    Promise.all([storage.listPersons(shopId), storage.getBalances(shopId)])
      .then(([ps, b]) => { if (!alive) return; setPersons(ps || []); setBalances(b?.persons || []) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [shopId, storage])

  const balFor = (id) => (balances || []).filter((b) => b.person_id === id)
  const filtered = persons.filter((p) => !q.trim() || normalizeForSearch(p.name || p.display_name || '').includes(normalizeForSearch(q)))

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{ar.people}</h1>
      </div>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar.personSearch}
        className="w-full mb-3 rounded-xl p-3 bg-[var(--color-surface-light)] text-white min-h-[48px]" />
      {loading ? <p className="text-white/60">{ar.loading}</p> : filtered.length === 0 ? <p className="text-white/60">{ar.noResults}</p> : (
        <div className="space-y-2">
          {filtered.map((p) => (
            <button key={p.id} type="button" onClick={() => onSelect?.(p)} className="w-full text-start">
              <Card className="flex items-center justify-between gap-3">
                <div className="font-medium">{p.name || p.display_name}</div>
                <div className="text-sm text-end">
                  {balFor(p.id).length === 0 ? <span className="text-white/40">0</span> : balFor(p.id).map((b) => (
                    <div key={b.currency} className={Number(b.balance) > 0 ? 'text-[var(--color-success)]' : Number(b.balance) < 0 ? 'text-[var(--color-danger)]' : 'text-white/60'}>
                      <Money amount={b.balance} currency={b.currency} />
                    </div>
                  ))}
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}
    </main>
  )
}
