// عرض مبلغ — أرقام غربية كبيرة وواضحة

import { formatMoney } from '@/lib/money.js'

export default function Money({ amount, currency, className = '' }) {
  return (
    <span className={`tabular-nums font-bold ${className}`} dir="ltr">
      {formatMoney(amount, currency)}
    </span>
  )
}
