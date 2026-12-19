// ميزة تفاصيل حساب شخص — كل حركاته من ledger_effects مع الرصيد الجاري
// features ما تستورد مباشرة adapters — تاخدهم من الـContext

import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { formatMoney } from '@/lib/money.js'
import { ar } from '@/lib/i18n/ar.js'

export default function PersonDetail({ person, onBack }) {
  const { shopId: _shopId } = useShop()
  const { storage: _storage } = useAdapters()
  const [ledger] = useState([])
  const [loading] = useState(false)

  // تحميل ledger للشخص
  // TODO: استدعاء storage.getPersonLedger(shopId, person.id) عندما يكون جاهزاً
  // للآن: بيانات تجريبية
  void loading; void ledger;
  const sampleLedger = [
    { type: 'credit_sale', amount: 500, paid_amount: 100, person: 'حمدان', currency: 'ILS', direction: 'in', created_at: '2024-01-15' }
  ]

  return (
    <div className="p-4">
      <button onClick={onBack} className="mb-4 text-white/70">
        ← {ar.more}
      </button>

      <h3 className="text-xl font-bold mb-4">{person.name}</h3>

      <div className="bg-green-900/30 border border-green-500 rounded-xl p-3 mb-4">
        <p className="text-2xl font-bold text-green-400">
          رصيد: {formatMoney(400, 'ILS')}
        </p>
        <p className="text-sm text-white/70">عليك للناس</p>
      </div>

      <h4 className="text-sm text-white/60 mb-2">{ar.ledger}</h4>

      <ul className="space-y-2 max-h-60 overflow-y-auto">
        {sampleLedger.map((tx, i) => (
          <li key={i} className="p-3 rounded-xl bg-white/5">
            <p className="font-medium">
              {tx.type === 'credit_sale' ? ar.creditSaleLabel : tx.type}
            </p>
            <p className="text-sm text-white/60">
              {new Date(tx.created_at).toLocaleDateString('ar-SA')} — {formatMoney(tx.amount, tx.currency)}
              {tx.paid_amount > 0 && '، دفع: ' + formatMoney(tx.paid_amount, tx.currency)}
            </p>
          </li>
        ))}
      </ul>

      <button
        onClick={() => navigator.share?.({ text: `${person.name}: ${formatMoney(400, 'ILS')}` })}
        className="w-full mt-4 rounded-xl py-3 bg-blue-600 text-white font-medium"
      >
        {ar.share}
      </button>
    </div>
  )
}