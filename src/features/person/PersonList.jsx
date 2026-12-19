// ميزة قائمة الأشخاص — فهرس مع بحث اسم
// features ما تستورد مباشرة adapters — تاخدهم من الـContext

import { useState } from 'react'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useAdapters } from '@/app/providers/AdaptersProvider.jsx'
import { ar } from '@/lib/i18n/ar.js'

export default function PersonList({ onSelect }) {
  const { shopId: _shopId } = useShop()
  const { storage: _storage } = useAdapters()
  const [persons] = useState([])
  const [search, setSearch] = useState('')
  const [loading] = useState(false)

  void loading; void persons;
  // تحميل الأشخاص
  // TODO: استدعاء storage.listPersons(shopId) عندما يكون جاهزاً
  // للآن: أشخاص تجريبية
  const samplePersons = [
    { id: '١', name: 'حمدان', name_key: 'حمدان' },
    { id: '٢', name: 'فاطمة', name_key: 'فاطمه' },
    { id: '٣', name: 'علي', name_key: 'علي' }
  ]

  return (
    <div className="p-4">
      <h3 className="text-xl font-bold mb-4">{ar.debtBook}</h3>

      <input
        type="text"
        placeholder={ar.personSearch}
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="w-full mb-3 rounded-xl p-3 bg-white/10 text-white text-right placeholder:text-white/60"
        dir="rtl"
      />

      <ul className="space-y-2 max-h-60 overflow-y-auto">
        {samplePersons
          .filter(p => p.name.includes(search) || p.name_key.includes(search))
          .map(p => (
            <li
              key={p.id}
              onClick={() => onSelect?.(p)}
              className="p-3 rounded-xl bg-white/5 hover:bg-white/10 cursor-pointer"
            >
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-white/60">{ar.balance}: 500 - 200</p>
            </li>
          ))
        }
        {samplePersons.filter(p => p.name.includes(search) || p.name_key.includes(search)).length === 0 && (
          <p className="text-white/40 text-center py-4">{ar.noResults}</p>
        )}
      </ul>
    </div>
  )
}