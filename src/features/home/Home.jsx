// Home screen: balances + quick actions + voice button.
import { useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { useMode } from '@/app/providers/ModeProvider.jsx'
import { ar, currencyNames } from '@/lib/i18n/ar.js'
import { pickFirstUnderstood } from './pickUnderstood.js'
import { applyPending } from '@/engine/ledger/index.js'
import Card from '@/ui/Card.jsx'
import Money from '@/ui/Money.jsx'
import Button from '@/ui/Button.jsx'

function emptyBalances() { return { cash: [], persons: [], totals: [] } }

function speechErrorMessage(code) {
  const map = { permission: ar.micPermission, insecure: ar.micInsecure, 'no-speech': ar.micNoSpeech, 'no-mic': ar.micNoMic, network: ar.micNetwork, unsupported: ar.micUnsupported, 'already-listening': ar.micNoSpeech, unknown: ar.error }
  return map[code] || ar.error
}

export default function Home({ onNavigate, onNewTx, showToast, lastSaved }) {
  const { shop, shopId } = useShop()
  const { storage, queue, localStore, speech, understand } = useAdapters()
  const { config } = useMode()
  const [balances, setBalances] = useState(emptyBalances())
  const [pending, setPending] = useState([])
  const [rejected, setRejected] = useState([])
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [hideAmounts, setHideAmounts] = useState(false)
  const [speechState, setSpeechState] = useState('idle') // idle|listening|understanding|error
  const [interim, setInterim] = useState('')
  const [heard, setHeard] = useState('')
  const [speechErr, setSpeechErr] = useState('')
  const listenRef = useRef({ running: false })

  const support = speech.isSupported ? speech.isSupported() : { supported: false, reason: 'unsupported' }
  const micBlockedReason = !support.supported ? support.reason : null

  useEffect(() => { localStore.getMeta('hideAmounts').then((v) => setHideAmounts(!!v)).catch(() => {}) }, [localStore])
  const toggleHide = async () => { const next = !hideAmounts; setHideAmounts(next); await localStore.setMeta('hideAmounts', next).catch(() => {}) }

  const load = useCallback(async () => {
    if (!shopId) return
    setLoading(true); setErr('')
    try {
      const [b, p, r, txs] = await Promise.all([
        storage.getBalances(shopId),
        queue.listPending(shopId),
        queue.listRejected ? queue.listRejected(shopId) : [],
        storage.listTransactions(shopId, { limit: 5 }),
      ])
      setBalances(b ?? emptyBalances()); setPending(p ?? []); setRejected(r ?? []); setRecent(txs ?? [])
      await localStore.setCachedBalances(shopId, b ?? emptyBalances()).catch(() => {})
    } catch (e) {
      const cached = await localStore.getCachedBalances(shopId).catch(() => null)
      if (cached) setBalances(cached)
      setErr(String(e?.message ?? e))
    } finally { setLoading(false) }
  }, [shopId, storage, queue, localStore])

  useEffect(() => { void load() }, [load])
  useEffect(() => { const onFocus = () => { void load() }; window.addEventListener('focus', onFocus); return () => window.removeEventListener('focus', onFocus) }, [load])

  const adjustedCash = useMemo(() => {
    const byCur = new Map((balances.cash || []).map((r) => [r.currency, Number(r.balance || 0)]))
    for (const tx of pending) {
      const cur = tx.currency || 'ILS'
      const base = { box: byCur.get(cur) ?? 0, person: 0 }
      const next = applyPending(base, [tx])
      byCur.set(cur, next.box)
    }
    return [...byCur.entries()].map(([currency, balance]) => ({ currency, balance }))
  }, [balances.cash, pending])

  const totals = balances.totals || []
  const ilsCash = adjustedCash.find((c) => c.currency === 'ILS')

  const delRejected = async (id) => { await queue.deleteQueueItem(id); setRejected((xs) => xs.filter((x) => x.id !== id)); showToast?.(ar.savedOk, 'success') }

  const onSpeak = async () => {
    if (speechState === 'listening') { speech.stop?.(); return }
    if (micBlockedReason) { setSpeechErr(speechErrorMessage(micBlockedReason)); setSpeechState('error'); return }
    if (listenRef.current.running) return
    listenRef.current.running = true
    setSpeechErr(''); setHeard(''); setInterim(''); setSpeechState('listening')
    let finalAlts = []
    try {
      for await (const ev of speech.listen({ lang: 'ar-PS', fallbackLang: 'ar-JO' })) {
        if (ev.isFinal) finalAlts = ev.alternatives?.length ? ev.alternatives : (ev.transcript ? [ev.transcript] : finalAlts)
        else setInterim(ev.transcript || ev.alternatives?.[0] || '')
        if (ev.isFinal) setInterim(ev.alternatives?.[0] || ev.transcript || '')
      }
      const text = (finalAlts[0] || interim || '').trim()
      setHeard(text); setInterim('')
      if (!text) { setSpeechErr(speechErrorMessage('no-speech')); setSpeechState('error'); return }
      setSpeechState('understanding')
      const chosen = await pickFirstUnderstood(finalAlts.slice(0, 5), understand, { shopId })
      if (chosen) {
        // engine not wired yet; safe fallback to manual composer
        setSpeechState('idle')
        onNewTx?.({ heardText: chosen.alt, alternatives: finalAlts })
        return
      }
      await localStore.addParseFailure?.(text).catch(() => {})
      setSpeechState('idle')
      onNewTx?.({ heardText: text, alternatives: finalAlts })
    } catch (e) {
      const code = e?.code || 'unknown'
      if (code === 'aborted') { setSpeechState('idle'); return }
      setSpeechErr(speechErrorMessage(code))
      setSpeechState('error')
    } finally {
      listenRef.current.running = false
    }
  }

  return (
    <main className="min-h-screen p-4 pb-36">
      <header className="flex items-center justify-between mb-4 gap-3">
        <div>
          <h1 className="text-2xl font-bold">{shop?.name || ar.appName}</h1>
          <p className="text-sm text-white/70">{config?.tagline || ''}</p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleHide} className="min-h-[48px] px-3 rounded-xl bg-white/10" aria-label={hideAmounts ? ar.showAmounts : ar.hideAmounts}>{hideAmounts ? '***' : '₪'}</button>
          <button type="button" onClick={() => onNavigate('backup')} className="min-h-[48px] px-3 rounded-xl bg-white/10" aria-label={ar.more}>...</button>
        </div>
      </header>

      {err && <div className="mb-3 text-sm text-red-300">{ar.error}: {err}</div>}
      <Card className="mb-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/70">{ar.cash}</span>
          {loading && <span className="text-xs text-white/50">{ar.loading}</span>}
        </div>
        <div className="text-3xl font-bold mb-2">{hideAmounts ? '••••' : <Money amount={ilsCash?.balance ?? 0} currency="ILS" />}</div>
        <div className="flex flex-wrap gap-3 text-sm text-white/80">
          {adjustedCash.filter((c) => c.currency !== 'ILS').map((c) => (
            <span key={c.currency}>{currencyNames[c.currency] || c.currency}: {hideAmounts ? '••••' : <Money amount={c.balance} currency={c.currency} />}</span>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Card><div className="text-sm text-white/70 mb-1">{ar.receivable}</div><div className="text-xl font-bold text-[var(--color-success)]">{hideAmounts ? '••••' : <Money amount={totals.find((t) => t.currency === 'ILS')?.receivable ?? 0} currency="ILS" tone="positive" />}</div></Card>
        <Card><div className="text-sm text-white/70 mb-1">{ar.payable}</div><div className="text-xl font-bold text-[var(--color-danger)]">{hideAmounts ? '••••' : <Money amount={totals.find((t) => t.currency === 'ILS')?.payable ?? 0} currency="ILS" tone="negative" />}</div></Card>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Button variant="success" onClick={() => onNewTx?.()}>{ar.compose}</Button>
        <Button variant="ghost" onClick={() => onNavigate('people')}>{ar.debtBook}</Button>
      </div>
      <div className="grid grid-cols-4 gap-2 mb-4">
        <button type="button" className="min-h-[48px] rounded-xl bg-white/10 text-sm" onClick={() => onNavigate('tx')}>{ar.allTransactions}</button>
        <button type="button" className="min-h-[48px] rounded-xl bg-white/10 text-sm" onClick={() => onNavigate('closeday')}>{ar.closeDay}</button>
        <button type="button" className="min-h-[48px] rounded-xl bg-white/10 text-sm" onClick={() => onNavigate('fx')}>{ar.fxToday}</button>
      </div>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button type="button" className="min-h-[48px] rounded-xl bg-white/10 text-sm" onClick={() => onNavigate('opening')}>{ar.openingBalances}</button>
        <button type="button" className="min-h-[48px] rounded-xl bg-white/10 text-sm" onClick={() => onNavigate('backup')}>{ar.backup}</button>
      </div>

      {pending.length > 0 && <div className="mb-3 text-sm text-amber-200 bg-amber-900/30 rounded-xl px-3 py-2">{pending.length} {ar.pendingUpload}</div>}
      {lastSaved && <div className="mb-3 text-sm text-green-200 bg-green-900/30 rounded-xl px-3 py-2">{ar.savedOk}: {lastSaved}</div>}
      {rejected.length > 0 && (
        <Card className="mb-3 border border-amber-500/40">
          <div className="font-bold text-amber-200 mb-2">{ar.rejectedTx}</div>
          <div className="space-y-2">
            {rejected.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0"><div className="truncate">{r.type} - <Money amount={r.amount} currency={r.currency || 'ILS'} /></div><div className="text-white/50 truncate">{r.reject_reason}</div></div>
                <button type="button" className="min-h-[48px] px-3 rounded-lg bg-white/10" onClick={() => delRejected(r.id)}>{ar.delete}</button>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <div className="flex items-center justify-between mb-3"><h2 className="font-bold">{ar.recentTx}</h2><button type="button" className="min-h-[48px] px-2 text-white/70 text-sm" onClick={() => onNavigate('tx')}>{ar.more}</button></div>
        {recent.length === 0 ? <p className="text-white/50 text-sm">{ar.noResults}</p> : (
          <ul className="space-y-2">
            {recent.map((t) => (
              <li key={t.id} className={`flex items-center justify-between gap-2 text-sm ${t.voided_at ? 'opacity-50 line-through' : ''}`}>
                <span className="truncate">{t.person_name ? `${t.person_name} - ` : ''}{ar[txTypeLabelKey(t.type)] || t.type}</span>
                <Money amount={t.amount} currency={t.currency || 'ILS'} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <div className="fixed left-0 right-0 bottom-0 p-4 bg-gradient-to-t from-[var(--color-primary-dark)] via-[var(--color-primary-dark)] to-transparent">
        {(speechState === 'listening' || speechState === 'understanding' || interim || heard || speechErr) && (
          <div className="mb-2 max-w-md mx-auto rounded-xl bg-black/30 px-3 py-2 text-sm text-center">
            {speechState === 'listening' && <span className="text-amber-200">{ar.listening} {interim ? ` ${interim}` : ''}</span>}
            {speechState === 'understanding' && <span className="text-sky-200">{ar.understanding}</span>}
            {speechState === 'error' && <span className="text-red-300">{speechErr}</span>}
            {speechState === 'idle' && heard && <span className="text-white/80">{ar.heard} {heard}</span>}
          </div>
        )}
        {micBlockedReason ? (
          <div className="max-w-md mx-auto">
            <button type="button" disabled className="w-full min-h-[56px] rounded-2xl bg-white/10 text-white/50 font-bold">{ar.speak}</button>
            <p className="text-xs text-amber-200 text-center mt-2">{speechErrorMessage(micBlockedReason)} — {ar.compose}</p>
          </div>
        ) : (
          <div className="max-w-md mx-auto flex gap-2">
            <button type="button" onClick={onSpeak} className={`flex-1 min-h-[56px] rounded-2xl font-bold text-lg ${speechState === 'listening' ? 'bg-red-600 animate-pulse' : 'bg-[var(--color-primary)]'}`}>
              {speechState === 'listening' ? ar.listening : speechState === 'understanding' ? ar.understanding : ar.speak}
            </button>
            {speechState === 'error' && <button type="button" onClick={onSpeak} className="min-h-[56px] px-4 rounded-2xl bg-white/10 font-bold">{ar.tryAgain}</button>}
          </div>
        )}
      </div>
    </main>
  )
}

function txTypeLabelKey(type) {
  const map = { cash_sale:'cashSaleLabel', credit_sale:'creditSaleLabel', cash_purchase:'cashPurchaseLabel', credit_purchase:'creditPurchaseLabel', receipt:'receiptLabel', supplier_payment:'supplierPaymentLabel', expense:'expenseLabel', opening_receivable:'openingReceivableLabel', opening_payable:'openingPayableLabel' }
  return map[type] || 'allTransactions'
}





