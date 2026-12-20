import { formatMoney } from '@/lib/money.js'
export default function Money({ amount, currency = 'ILS', className = '', tone = '' }) {
  const toneClass = tone === 'positive' ? 'text-[var(--color-success)]' : tone === 'negative' ? 'text-[var(--color-danger)]' : ''
  return <span className={`${toneClass} ${className}`}>{formatMoney(amount, currency)}</span>
}
