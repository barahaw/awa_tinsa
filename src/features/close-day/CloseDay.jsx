// ميزة إغلاق اليوم — العدّ، المتوقع، الفرق، وإذا في فرق «في حركة منسية؟»
// features ما تستورد مباشرة adapters — تاخدهم من الـContext

import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { ar } from '@/lib/i18n/ar.js'

export default function CloseDay() {
  const { shopId } = useShop()
  const [show, setShow] = useState(false)

  if (!show) {
    return (
      <button
        onClick={() => setShow(true)}
        className="w-full rounded-xl py-3 bg-red-600 text-white font-bold"
      >
        {ar.closeDay}
      </button>
    )
  }

  return (
    <div className="bg-[var(--color-surface-light)] rounded-2xl p-4">
      <h3 className="text-xl font-bold mb-4">{ar.today} - {ar.close}</h3>

      <div className="grid grid-cols-3 gap-4 mb-4 text-center">
        <div>
          <p className="text-sm text-white/60">{ar.counted}</p>
          <p className="text-xl font-bold">500</p>
        </div>
        <div>
          <p className="text-sm text-white/60">{ar.expected}</p>
          <p className="text-xl font-bold">480</p>
        </div>
        <div>
          <p className="text-sm text-white/60">{ar.difference}</p>
          <p className="text-xl font-bold text-green-400">+20</p>
        </div>
      </div>

      {false && ( // TODO: فحص حركات منسية
        <div className="bg-yellow-900/30 border border-yellow-500 rounded-xl p-3 mb-4">
          <p className="text-yellow-200">{ar.forgottenTx}</p>
        </div>
      )}

      <button
        onClick={() => setShow(false)}
        className="w-full rounded-xl py-2 bg-white/10 text-white"
      >
        {ar.more}
      </button>
    </div>
  )
}