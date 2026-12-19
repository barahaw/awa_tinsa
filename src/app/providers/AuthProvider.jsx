// مزوّد الجلسة — OTP بإيميل وكود 6 أرقام (بدون كلمة سر)
// الجلسة بتتجدد تلقائياً لما يرجع النت — ما منطلب دخول جديد لانقطاع

import { createContext, useContext, useEffect, useState } from 'react'
import { getSupabase } from '@/adapters/supabase/client.js'
import { ar } from '@/lib/i18n/ar.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sb = getSupabase()
    sb.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data: sub } = sb.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const value = {
    session,
    user: session?.user ?? null,
    ready,
    async sendCode(email) {
      const { error } = await getSupabase().auth.signInWithOtp({ email })
      if (error) throw error
    },
    async verifyCode(email, token) {
      const { data, error } = await getSupabase().auth.verifyOtp({
        email, token, type: 'email'
      })
      if (error) throw new Error(ar.invalidCode)
      return data.session
    },
    async signOut() {
      await getSupabase().auth.signOut()
    }
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth لازم يكون تحت AuthProvider')
  return ctx
}
