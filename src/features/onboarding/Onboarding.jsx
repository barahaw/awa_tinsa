// Onboarding: create shop (name + mode)
import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { ar } from '@/lib/i18n/ar.js'
import Button from '@/ui/Button.jsx'
import Card from '@/ui/Card.jsx'

const MODES = [
  { id: 'feeds', label: 'أعلاف', icon: '🌾' },
  { id: 'grocery', label: 'بقالة', icon: '🛒' },
  { id: 'sheep', label: 'أغنام', icon: '🐑', disabled: true },
]

export default function Onboarding({ onCreated, showToast }) {
  const { createShop } = useShop()
  const [name, setName] = useState('')
  const [mode, setMode] = useState('grocery')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true); setError('')
    try {
      await createShop(name.trim(), mode)
      onCreated?.()
    } catch (err) {
      const msg = String(err?.message ?? err)
      setError(msg)
      showToast?.(ar.error, 'error')
    } finally { setBusy(false) }
  }

  return (
    <div className="min-h-screen p-4 bg-[var(--color-primary-dark)] text-white flex flex-col justify-center">
      <div className="max-w-md w-full mx-auto">
        <h1 className="text-2xl font-bold mb-2">{ar.appName}</h1>
        <p className="text-white/70 mb-6">{ar.onboardingTitle}</p>
        <Card>
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-white/70 mb-2">{ar.shopNameLabel}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full rounded-xl px-4 py-3 bg-black/20 text-white" placeholder={ar.shopNameLabel} />
            </div>
            <div>
              <p className="block text-sm text-white/70 mb-2">{ar.shopModeLabel}</p>
              <div className="grid grid-cols-3 gap-2">
                {MODES.map((m) => (
                  <button key={m.id} type="button" disabled={m.disabled} onClick={() => setMode(m.id)}
                    className={`rounded-xl p-3 min-h-[72px] border text-center ${mode === m.id ? 'border-[var(--accent)] bg-white/10' : 'border-white/10 bg-black/10'} ${m.disabled ? 'opacity-40' : ''}`}>
                    <div className="text-2xl mb-1">{m.icon}</div>
                    <div className="text-sm font-medium">{m.label}</div>
                    {m.disabled && <div className="text-xs text-white/50">{ar.comingSoon}</div>}
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="text-red-300 text-sm">{error}</p>}
            <Button type="submit" disabled={busy || !name.trim()}>{busy ? ar.loading : ar.createShop}</Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
