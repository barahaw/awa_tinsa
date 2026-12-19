// ميزة النسخة الاحتياطية — زر تنزيل JSON بكل الحركات والأشخاص
// features ما تستورد مباشرة adapters — تاخدهم من الـContext

import { useState } from 'react'
import { ar } from '@/lib/i18n/ar.js'

export default function Backup() {
  const [generating, setGenerating] = useState(false)

  async function downloadBackup() {
    setGenerating(true)
    // TODO: جلب جميع الحركات والأشخاص من Supabase
    // ثم تحويلها إلى JSON وحفظها كملف
    const data = {
      transactions: [],
      persons: [],
      created_at: new Date().toISOString()
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `otia-backup-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    setGenerating(false)
  }

  async function restoreBackup() {
    // فتح ملف JSON، ثم إضافة الحركات الناقصة بالـid نفسه
    alert('اختر ملف النسخة الاحتياطية...')
  }

  return (
    <div className="bg-[var(--color-surface-light)] rounded-2xl p-4">
      <h3 className="text-xl font-bold mb-4">{ar.backup}</h3>

      <button
        onClick={downloadBackup}
        disabled={generating}
        className="w-full mb-2 rounded-xl py-3 bg-blue-600 text-white font-medium disabled:opacity-50"
      >
        {generating ? ar.saving : ar.downloadBackup}
      </button>

      <button
        onClick={restoreBackup}
        className="w-full rounded-xl py-3 bg-green-600 text-white font-medium"
      >
        {ar.restore}
      </button>

      <p className="text-xs text-white/40 mt-3">
        {ar.backupReminder}
      </p>
    </div>
  )
}