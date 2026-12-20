// Backup / restore
import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { ar } from '@/lib/i18n/ar.js'
import Card from '@/ui/Card.jsx'
import Button from '@/ui/Button.jsx'

export default function Backup({ onBack, showToast }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const [busy, setBusy] = useState(false)

  const onExport = async () => {
    setBusy(true)
    try {
      const data = await storage.exportBackup(shopId)
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `awa-tensa-backup-${data.exported_at?.slice(0,10) || 'backup'}.json`
      a.click()
      URL.revokeObjectURL(url)
      showToast?.(ar.savedOk, 'success')
    } catch (e) { showToast?.(String(e?.message ?? e), 'error') }
    finally { setBusy(false) }
  }

  const onImport = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!window.confirm(ar.restoreConfirm)) return
    setBusy(true)
    try {
      const text = await file.text()
      const json = JSON.parse(text)
      await storage.restoreBackup(shopId, json)
      showToast?.(ar.savedOk, 'success')
    } catch (err) {
      showToast?.(ar.invalidBackup, 'error')
      void err
    } finally { setBusy(false) }
  }

  return (
    <main className="min-h-screen p-4 pb-24">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} className="min-h-[48px] px-3 rounded-xl bg-white/10">←</button>
        <h1 className="text-xl font-bold">{ar.backup}</h1>
      </div>
      <Card className="space-y-3">
        <p className="text-white/70 text-sm">{ar.backupReminder}</p>
        <Button onClick={onExport} disabled={busy}>{busy ? ar.loading : ar.downloadBackup}</Button>
        <label className="block">
          <span className="sr-only">{ar.restore}</span>
          <input type="file" accept="application/json" onChange={onImport} disabled={busy} className="block w-full text-sm text-white/70" />
        </label>
      </Card>
    </main>
  )
}
