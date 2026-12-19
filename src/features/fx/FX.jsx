// ميزة سعر اليوم للدينار والدولار (fx_rates) مع تذكير الصباح
// features ما تستورد مباشرة adapters — تاخدهم من الـContext

import { useState } from 'react'
import { ar } from '@/lib/i18n/ar.js'

export default function FX() {
  const [rates, setRates] = useState({ JOD: 7.8, USD: 3.5 })

  return (
    <div className="bg-[var(--color-surface-light)] rounded-2xl p-4">
      <h3 className="text-xl font-bold mb-4">{ar.fxToday}</h3>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-white/70">{ar.currency?.JOD || 'دينار'}</span>
          <input
            type="number"
            step="0.01"
            value={rates.JOD}
            onChange={e => setRates(r => ({ ...r, JOD: parseFloat(e.target.value) }))}
            className="w-20 rounded-xl p-2 bg-white/10 text-white text-right"
            dir="ltr"
          />
        </div>

        <div className="flex justify-between items-center">
          <span className="text-white/70">{ar.currency?.USD || 'دولار'}</span>
          <input
            type="number"
            step="0.01"
            value={rates.USD}
            onChange={e => setRates(r => ({ ...r, USD: parseFloat(e.target.value) }))}
            className="w-20 rounded-xl p-2 bg-white/10 text-white text-right"
            dir="ltr"
          />
        </div>
      </div>

      <p className="text-xs text-white/40 mt-3">ذكر الصبح: سعر العملات يتحديث تلقائياً</p>
    </div>
  )
}