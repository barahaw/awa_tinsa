// بطاقة التأكيد — تظهر بعد كل حركة جديدة
// جملة وحدة بالعربي: «بيع دين لحمدان: 500 شيكل، دفع 100، الباقي 400 دين»

import { formatMoney } from '@/lib/money.js'
import { ar } from '@/lib/i18n/ar.js'

export default function ConfirmationCard({ tx, onSave, onReverse, onEdit }) {
  if (!tx?.type) return null

  const isNegativeBalance = tx.person && tx.balance && tx.balance < 0

  return (
    <div className="fixed bottom-20 inset-x-4 z-40 max-w-md mx-auto bg-[var(--color-surface-light)] rounded-2xl p-4 shadow-2xl">
      <h3 className="text-lg font-bold mb-3">{ar.saved}: {tx.person || ar.noTxPerson}</h3>

      <p className="text-2xl font-bold mb-3 text-center">
        {tx.amount > 0 ? '+' : ''}{formatMoney(tx.amount, tx.currency)} {tx.type.includes('_sale') && tx.paid_amount > 0 && (
          <span className="text-sm text-white/70 block mt-1">
            دفع: {formatMoney(tx.paid_amount, tx.currency)} — الباقي: {formatMoney(tx.amount - tx.paid_amount, tx.currency)}
          </span>
        )}
      </p>

      {isNegativeBalance && (
        <div className="bg-red-900/30 border border-red-500 rounded-xl p-2 mb-3">
          <p className="text-sm text-red-300">
            {ar.unusualAmount.replace('{name}', tx.person)}
          </p>
        </div>
      )}

      <div className="flex gap-2">
        <button
          onClick={onReverse}
          className="flex-1 py-2 rounded bg-yellow-500 text-white font-medium"
        >
          {ar.reverse}
        </button>
        <button
          onClick={onEdit}
          className="flex-1 py-2 rounded bg-white/10 text-white font-medium"
        >
          {ar.edit}
        </button>
        <button
          onClick={onSave}
          className="flex-1 py-2 rounded bg-green-600 text-white font-bold"
        >
          {ar.save}
        </button>
      </div>
    </div>
  )
}