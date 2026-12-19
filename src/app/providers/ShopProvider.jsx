// مزوّد المحل — shopId كسياق (مش ثابت) لتوسعة موظفين ومحلات متعددة لاحقاً
// create_shop تنادى مرة وحدة بعد أول دخول

import { createContext, useContext, useEffect, useState } from 'react'
import { getSupabase } from '@/adapters/supabase/client.js'
import { useAuth } from './AuthProvider.jsx'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const { user } = useAuth()
  const [shop, setShop] = useState(null)
  const [loading, setLoading] = useState(!!user)

  useEffect(() => {
    if (!user) {
      setShop(null)
      setLoading(false)
      return
    }
    let active = true
    setLoading(true)
    getSupabase()
      .from('shop_members')
      .select('shop:shops(*)')
      .eq('user_id', user.id)
      .limit(1)
      .then(({ data }) => {
        if (!active) return
        setShop(data?.[0]?.shop ?? null)
        setLoading(false)
      })
    return () => { active = false }
  }, [user])

  const value = {
    shop,
    shopId: shop?.id ?? null,
    mode: shop?.mode ?? null,
    loading,
    async createShop(name, mode) {
      const { data, error } = await getSupabase().rpc('create_shop', {
        p_name: name,
        p_mode: mode
      })
      if (error) throw error
      // re-fetch
      const { data: members } = await getSupabase()
        .from('shop_members')
        .select('shop:shops(*)')
        .eq('user_id', user.id)
        .limit(1)
      setShop(members?.[0]?.shop ?? null)
      return data
    }
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop لازم يكون تحت ShopProvider')
  return ctx
}
