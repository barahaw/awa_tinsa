import { useEffect, useState } from 'react'
import { ar } from '@/lib/i18n/ar.js'

function isIos() {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}
function isStandalone() {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null)
  const [showIos, setShowIos] = useState(false)

  useEffect(() => {
    if (isStandalone()) return undefined
    const onBefore = (e) => { e.preventDefault(); setDeferred(e) }
    window.addEventListener('beforeinstallprompt', onBefore)
    if (isIos()) setShowIos(true)
    return () => window.removeEventListener('beforeinstallprompt', onBefore)
  }, [])

  if (!deferred && !showIos) return null

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    await deferred.userChoice
    setDeferred(null)
  }

  return (
    <div className="fixed bottom-4 inset-x-4 z-50 rounded-xl bg-[var(--color-surface-light)] p-3 text-white shadow-lg flex items-center justify-between gap-3">
      <span className="text-sm">{showIos && !deferred ? ar.iosInstall : ar.install}</span>
      {deferred && (
        <button type="button" onClick={install} className="min-h-[48px] rounded-lg bg-[var(--color-primary)] px-4 font-bold">
          {ar.install}
        </button>
      )}
    </div>
  )
}
