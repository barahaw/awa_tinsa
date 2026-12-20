// مزوّد الـadapters — النقطة الوحيدة اللي بتستورد adapters
// الميزات بتاخد الـadapters من هنا عبر useAdapters

import { createContext, useContext, useMemo } from 'react'
import * as storage from '@/adapters/supabase/storage.js'
import { understand as understandStub } from '@/adapters/understand/stub.js'
import * as speech from '@/adapters/speech/webSpeech.js'
import * as queue from '@/adapters/local/queue.js'
import * as localStore from '@/adapters/local/store.js'

const AdaptersContext = createContext(null)

export function AdaptersProvider({ children }) {
  const adapters = useMemo(() => ({
    storage,
    understand: understandStub,
    speech,
    queue,
    localStore
  }), [])

  return (
    <AdaptersContext.Provider value={adapters}>
      {children}
    </AdaptersContext.Provider>
  )
}

export function useAdapters() {
  const ctx = useContext(AdaptersContext)
  if (!ctx) throw new Error('useAdapters لازم يكون تحت AdaptersProvider')
  return ctx
}
