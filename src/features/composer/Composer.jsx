// ميزة إدخال الحركات — Composer
// واجهة واحدة: نوع الحركة، الشخص مع بحث، المبلغ، العملة، المدفوع

import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { useMode } from '@/app/providers/ModeProvider.jsx'
import { getTxType, getAllTxTypes } from '@/engine/tx/registry.js'
import { generateNameKey } from '@/engine/nlu/normalize.js'
import { ar } from '@/lib/i18n/ar.js'

export default function Composer({ onSaved, onClose: _onClose }) {
  const { shopId } = useShop()
  const { storage } = useAdapters()
  const { config } = useMode()

  const [form, setForm] = useState({
    type: '',
    person: '',
    amount: '',
    paid_amount: '',
    currency: 'ILS'
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // أنواع الحركات المتاحة لهذا النوع من المحل
  const availableTypes = getAllTxTypes().filter(t => config.txTypes?.includes(t.type))

  async function handleSave() {
    const { type, person, amount, paid_amount, currency } = form
    if (!type || !amount) {
      setError('المبلغ والنوع مطلوبان')
      return
    }

    try {
      setSaving(true)
      const tx = {
        id: crypto.randomUUID(),
        shop_id: shopId,
        type,
        person_id: person ? generateNameKey(person) : null,
        amount: Math.abs(parseFloat(amount)),
        paid_amount: paid_amount ? parseFloat(paid_amount) : 0,
        currency,
        created_at: new Date().toISOString()
      }
      await storage.addTransaction(tx)
      onSaved?.()
    } catch (e) {
      setError(e.message || 'خطأ في الحفظ')
    } finally {
      setSaving(false)
    }
  }

  const needPaid = ['credit_sale', 'credit_purchase'].includes(form.type)

  return (
    <div className="fixed inset-0 bg-black/60 flex items-end z-50">
      <div className="bg-[var(--color-surface-light)] rounded-t-3xl p-4 w-full max-h-[80vh] overflow-y-auto">
        <h3 className="text-xl font-bold mb-4">{ar.compose}</h3>

        <select
          value={form.type}
          onChange={e => setForm(f => ({...f, type: e.target.value}))}
          className="w-full mb-3 rounded-xl p-3 bg-white/10 text-white text-right"
        >
          <option value="">اختر نوع الحركة</option>
          {availableTypes.map(t => (
            <option key={t.type} value={t.type}>{getTxType(t.type)?.label || t.type}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder={ar.person}
          value={form.person}
          onChange={e => setForm(f => ({...f, person: e.target.value}))}
          className="w-full mb-3 rounded-xl p-3 bg-white/10 text-white text-right"
          dir="rtl"
        />

        <input
          type="number"
          step="0.01"
          placeholder={ar.amount}
          value={form.amount}
          onChange={e => setForm(f => ({...f, amount: e.target.value}))}
          className="w-full mb-3 rounded-xl p-3 bg-white/10 text-white text-right text-2xl"
          dir="ltr"
        />

        {needPaid && (
          <input
            type="number"
            step="0.01"
            placeholder={ar.paid}
            value={form.paid_amount}
            onChange={e => setForm(f => ({...f, paid_amount: e.target.value}))}
            className="w-full mb-3 rounded-xl p-3 bg-white/10 text-white text-right"
            dir="ltr"
          />
        )}

        {error && <p className="text-red-400 mb-2 text-sm">{error}</p>}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full rounded-xl py-3 text-lg font-bold bg-[var(--color-primary)] disabled:opacity-50"
        >
          {saving ? ar.saving : ar.save}
        </button>
      </div>
    </div>
  )
}