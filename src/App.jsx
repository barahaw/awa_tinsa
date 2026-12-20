// App shell: auth gate + hash routing + PWA/offline wiring
import { useEffect, useState } from 'react'
import { AppProviders, useAuth, useShop, ModeProvider } from './app/providers/index.jsx'
import { useAdapters } from './app/providers/AdaptersProvider.jsx'
import { ar } from './lib/i18n/ar.js'
import Toast from './ui/Toast.jsx'
import Sheet from './ui/Sheet.jsx'
import Button from './ui/Button.jsx'
import UpdateBanner from './app/pwa/UpdateBanner.jsx'
import InstallPrompt from './app/pwa/InstallPrompt.jsx'
import { setupSW } from './app/pwa/registerSW.js'
import { startAutoFlush } from './adapters/local/queue.js'
import Onboarding from './features/onboarding/Onboarding.jsx'
import Home from './features/home/Home.jsx'
import PersonList from './features/person/PersonList.jsx'
import PersonDetail from './features/person/PersonDetail.jsx'
import Transactions from './features/transactions/Transactions.jsx'
import CloseDay from './features/close-day/CloseDay.jsx'
import FX from './features/fx/FX.jsx'
import Backup from './features/backup/Backup.jsx'
import Composer from './features/composer/Composer.jsx'
import OpeningBalances from './features/opening/OpeningBalances.jsx'

function useHashRoute() {
  const get = () => (window.location.hash.replace('#', '') || 'home')
  const [route, setRoute] = useState(get)
  useEffect(() => {
    const onHash = () => setRoute(get())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const nav = (r) => { window.location.hash = r }
  return [route, nav]
}

function SignInScreen() {
  const { trialMode, startTrial, error: authError, sendCode, verifyCode } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(t)
  }, [cooldown])

  const onGuest = async () => {
    setBusy(true); setError('')
    try { await startTrial() } catch (e) { setError(e?.message ? String(e.message) : ar.error) } finally { setBusy(false) }
  }
  const onSend = async (e) => {
    e?.preventDefault(); setBusy(true); setError('')
    try { await sendCode(email.trim()); setStep('code'); setCooldown(30) } catch (e) { setError(e?.message ? String(e.message) : ar.error) } finally { setBusy(false) }
  }
  const onVerify = async (e) => {
    e?.preventDefault(); setBusy(true); setError('')
    try { await verifyCode(email.trim(), code.trim()) } catch (e) { setError(e?.message ? String(e.message) : ar.invalidCode) } finally { setBusy(false) }
  }

  if (trialMode) {
    return (
      <div className="min-h-screen p-4 bg-[var(--color-primary-dark)] text-white flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-2">{ar.appName}</h1>
        <p className="mb-6 text-white/70 text-center">{ar.guestWelcome}</p>
        {(error || authError) && <p className="text-red-300 mb-3 text-sm text-center">{error || authError}</p>}
        <button type="button" onClick={onGuest} disabled={busy} className="w-full max-w-xs min-h-[48px] bg-[var(--color-primary)] text-white rounded-xl px-6 py-3 font-bold disabled:opacity-50">
          {busy ? ar.loading : ar.retry}
        </button>
        <p className="text-white/50 text-xs mt-4 text-center max-w-xs">{ar.trialBanner}</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 bg-[var(--color-primary-dark)] text-white flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-2">{ar.appName}</h1>
      <p className="mb-6 text-white/70">{ar.signInTitle}</p>
      {step === 'email' ? (
        <form onSubmit={onSend} className="w-full max-w-xs">
          <input type="email" required placeholder={ar.emailLabel} value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl px-4 py-3 mb-4 bg-[var(--color-surface-light)] text-white" autoComplete="email" />
          {(error || authError) && <p className="text-red-300 mb-3 text-sm">{error || authError}</p>}
          <button type="submit" disabled={busy} className="w-full min-h-[48px] bg-[var(--color-primary)] text-white rounded-xl px-6 py-3 font-bold disabled:opacity-50">
            {busy ? ar.loading : ar.sendCode}
          </button>
        </form>
      ) : (
        <form onSubmit={onVerify} className="w-full max-w-xs">
          <p className="text-white/70 mb-3 text-sm text-center">{email}</p>
          <input type="text" required placeholder={ar.codeLabel} value={code} onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-xl px-4 py-3 mb-4 bg-[var(--color-surface-light)] text-white text-center text-2xl" maxLength={6} inputMode="numeric" autoComplete="one-time-code" />
          {(error || authError) && <p className="text-red-300 mb-3 text-sm">{error || authError}</p>}
          <button type="submit" disabled={busy} className="w-full min-h-[48px] bg-[var(--color-primary)] text-white rounded-xl px-6 py-3 font-bold disabled:opacity-50 mb-3">
            {busy ? ar.loading : ar.verify}
          </button>
          <button type="button" disabled={busy || cooldown > 0} onClick={onSend} className="w-full min-h-[48px] text-white/80 underline disabled:opacity-50">
            {cooldown > 0 ? `${ar.resendIn} ${cooldown}` : ar.resendCode}
          </button>
        </form>
      )}
    </div>
  )
}

function SaveAccountSheet({ open, onClose, showToast }) {
  const { saveAccountEmail, verifyEmailChange } = useAuth()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (open) { setStep('email'); setCode(''); setError('') } }, [open])
  const onSend = async (e) => { e.preventDefault(); setBusy(true); setError(''); try { await saveAccountEmail(email.trim()); setStep('code'); showToast?.(ar.saveAccountEmailSent, 'success') } catch (err) { setError(err?.message ? String(err.message) : ar.error) } finally { setBusy(false) } }
  const onVerify = async (e) => { e.preventDefault(); setBusy(true); setError(''); try { await verifyEmailChange(email.trim(), code.trim()); showToast?.(ar.saveAccountDone, 'success'); onClose() } catch (err) { setError(err?.message ? String(err.message) : ar.invalidCode) } finally { setBusy(false) } }
  return (
    <Sheet open={open} title={ar.saveAccountTitle} onClose={onClose}>
      {step === 'email' ? (
        <form onSubmit={onSend} className="space-y-3">
          <input type="email" required placeholder={ar.emailLabel} value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px]" autoComplete="email" />
          {error && <p className="text-red-300 text-sm">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? ar.loading : ar.sendCode}</Button>
        </form>
      ) : (
        <form onSubmit={onVerify} className="space-y-3">
          <p className="text-white/70 text-sm">{email}</p>
          <input type="text" required placeholder={ar.codeLabel} value={code} onChange={(e) => setCode(e.target.value)} className="w-full rounded-xl p-3 bg-black/20 text-white min-h-[48px] text-center text-2xl" maxLength={6} inputMode="numeric" autoComplete="one-time-code" />
          {error && <p className="text-red-300 text-sm">{error}</p>}
          <Button type="submit" disabled={busy}>{busy ? ar.loading : ar.verify}</Button>
        </form>
      )}
    </Sheet>
  )
}

function Shell() {
  const { user, ready, isAnonymous } = useAuth()
  const { shop, mode, loading: shopLoading, error: shopError, reloadShop } = useShop()
  const { queue } = useAdapters()
  const [route, nav] = useHashRoute()
  const [selectedPerson, setSelectedPerson] = useState(null)
  const [showComposer, setShowComposer] = useState(false)
  const [composerSeed, setComposerSeed] = useState(null)
  const [speechRetryNonce, setSpeechRetryNonce] = useState(0)
  const [showSaveAccount, setShowSaveAccount] = useState(false)
  const [toast, setToast] = useState(null)
  const [updateFn, setUpdateFn] = useState(null)
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  const [lastSaved, setLastSaved] = useState('')

  useEffect(() => { setupSW({ onNeedRefresh: (fn) => setUpdateFn(() => fn) }) }, [])
  useEffect(() => {
    if (!shop?.id) return undefined
    return startAutoFlush(() => shop.id, { intervalMs: 60000, storage: queue })
  }, [shop?.id, queue])
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up); window.addEventListener('offline', down)
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', down) }
  }, [])
  useEffect(() => { if (navigator.storage?.persist) navigator.storage.persist().catch(() => {}) }, [user])
  useEffect(() => { if (mode) document.documentElement.dataset.mode = mode; else delete document.documentElement.dataset.mode }, [mode])

  const showToast = (message, tone = 'info') => { setToast({ message, tone }); window.setTimeout(() => setToast(null), 3000) }

  if (!ready) return <div className="min-h-screen bg-[var(--color-primary-dark)] text-white flex items-center justify-center">{ar.loading}</div>
  if (!user) return <SignInScreen />
  if (shopLoading) return <div className="min-h-screen bg-[var(--color-primary-dark)] text-white flex items-center justify-center">{ar.loading}</div>
  if (shopError) return (
    <div className="min-h-screen bg-[var(--color-primary-dark)] text-white flex flex-col items-center justify-center p-4 gap-4">
      <p className="text-red-300 text-center">{ar.error}</p>
      <p className="text-white/60 text-sm text-center">{shopError}</p>
      <button type="button" onClick={reloadShop} className="min-h-[48px] rounded-xl bg-[var(--color-primary)] px-6 font-bold">{ar.retry}</button>
    </div>
  )
  if (!shop) return <Onboarding onCreated={() => nav('home')} showToast={showToast} />

  let page = null
  if (route === 'people') page = <PersonList onSelect={(p) => { setSelectedPerson(p); nav('person') }} onBack={() => nav('home')} />
  else if (route === 'person' && selectedPerson) page = <PersonDetail person={selectedPerson} onBack={() => { setSelectedPerson(null); nav('people') }} showToast={showToast} />
  else if (route === 'tx') page = <Transactions onBack={() => nav('home')} showToast={showToast} />
  else if (route === 'closeday') page = <CloseDay onBack={() => nav('home')} showToast={showToast} />
  else if (route === 'fx') page = <FX onBack={() => nav('home')} showToast={showToast} />
  else if (route === 'backup') page = <Backup onBack={() => nav('home')} showToast={showToast} />
  else if (route === 'opening') page = <OpeningBalances onBack={() => nav('home')} showToast={showToast} />
  else page = <Home onNavigate={nav} onNewTx={(seed) => { setComposerSeed(seed || null); setShowComposer(true) }} showToast={showToast} lastSaved={lastSaved} speechRetryNonce={speechRetryNonce} />

  return (
    <ModeProvider mode={mode}>
      <div className="min-h-screen bg-[var(--color-primary-dark)] text-white">
        {isAnonymous && (
          <div className="bg-amber-900/50 text-amber-100 text-xs px-3 py-2 flex items-center justify-between gap-2">
            <span className="leading-5">{ar.trialBanner}</span>
            <button type="button" onClick={() => setShowSaveAccount(true)} className="shrink-0 min-h-[40px] px-3 rounded-lg bg-amber-200 text-amber-950 font-bold">{ar.saveAccount}</button>
          </div>
        )}
        {!online && <div className="bg-[var(--color-warning)] text-black text-center text-sm py-2 px-3 font-medium">{ar.offline}</div>}
        {page}
        {showComposer && <Composer seed={composerSeed} onClose={() => { setShowComposer(false); setComposerSeed(null) }} onRetrySpeech={() => { setShowComposer(false); setComposerSeed(null); setSpeechRetryNonce((n) => n + 1) }} onSaved={(msg) => { setShowComposer(false); setComposerSeed(null); setLastSaved(msg || ar.savedOk); showToast(msg || ar.savedOk, 'success') }} showToast={showToast} />}
        <SaveAccountSheet open={showSaveAccount} onClose={() => setShowSaveAccount(false)} showToast={showToast} />
        <Toast message={toast?.message} tone={toast?.tone} onClose={() => setToast(null)} />
        <UpdateBanner onUpdate={updateFn} />
        <InstallPrompt />
      </div>
    </ModeProvider>
  )
}

export default function App() {
  return (
    <AppProviders>
      <Shell />
    </AppProviders>
  )
}
