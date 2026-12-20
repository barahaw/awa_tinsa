// Shop context: current shop + membership state.
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getSupabase } from '@/adapters/supabase/client.js'
import { useAuth } from './AuthProvider.jsx'

const ShopContext = createContext(null)

export function ShopProvider({ children }) {
  const { user } = useAuth()
  const [shop, setShop] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadShop = useCallback(async () => {
    if (!user) {
      setShop(null)
      setError('')
      setLoading(false)
      return
    }
    setLoading(true)
    setError('')
    try {
      const { data, error: qErr } = await getSupabase()
        .from('shop_members')
        .select('shop:shops(*)')
        .eq('user_id', user.id)
        .limit(1)
      if (qErr) throw qErr
      setShop(data?.[0]?.shop ?? null)
    } catch (e) {
      setError(String(e?.message ?? e))
      setShop(null)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => { void loadShop() }, [loadShop])

  const createShop = async (name, mode) => {
    const { data, error: rpcErr } = await getSupabase().rpc('create_shop', { p_name: name, p_mode: mode })
    if (rpcErr) throw rpcErr
    const { data: members, error: refErr } = await getSupabase()
      .from('shop_members')
      .select('shop:shops(*)')
      .eq('user_id', user.id)
      .limit(1)
    if (refErr) throw refErr
    setShop(members?.[0]?.shop ?? null)
    return data
  }

  const value = { shop, shopId: shop?.id ?? null, mode: shop?.mode ?? null, loading, error, reloadShop: loadShop, createShop }
  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop must be used within ShopProvider')
  return ctx
}
