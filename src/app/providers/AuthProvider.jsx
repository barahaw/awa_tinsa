// Auth provider: supports trial (anonymous) mode and email OTP mode.
import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { getSupabase } from '@/adapters/supabase/client.js'
import { ar } from '@/lib/i18n/ar.js'

const TRIAL_MODE = import.meta.env?.VITE_TRIAL_MODE === 'true'
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')

  const startTrial = useCallback(async () => {
    setError('')
    try {
      const { data, error: anonErr } = await getSupabase().auth.signInAnonymously()
      if (anonErr) throw anonErr
      setSession(data?.session ?? null)
      return data?.session ?? null
    } catch (e) {
      const msg = e?.message ? String(e.message) : ar.error
      setError(msg)
      throw e
    }
  }, [])

  useEffect(() => {
    const sb = getSupabase()
    let mounted = true
    const init = async () => {
      try {
        const { data, error: sessErr } = await sb.auth.getSession()
        if (sessErr) throw sessErr
        if (!mounted) return
        if (data.session) {
          setSession(data.session)
          return
        }
        if (TRIAL_MODE) {
          const { data: anonData, error: anonErr } = await sb.auth.signInAnonymously()
          if (anonErr) throw anonErr
          if (!mounted) return
          setSession(anonData?.session ?? null)
        }
      } catch (e) {
        if (mounted) setError(e?.message ? String(e.message) : ar.error)
      } finally {
        if (mounted) setReady(true)
      }
    }
    void init()
    const { data: sub } = sb.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })
    return () => { mounted = false; sub.subscription.unsubscribe() }
  }, [])

  const sendCode = async (email) => {
    const { error: err } = await getSupabase().auth.signInWithOtp({ email })
    if (err) throw err
  }
  const verifyCode = async (email, token) => {
    const { data, error: err } = await getSupabase().auth.verifyOtp({ email, token, type: 'email' })
    if (err) throw new Error(ar.invalidCode)
    setSession(data.session ?? null)
    return data.session
  }
  const saveAccountEmail = async (email) => {
    const { error: err } = await getSupabase().auth.updateUser({ email })
    if (err) throw err
  }
  const verifyEmailChange = async (email, token) => {
    const { data, error: err } = await getSupabase().auth.verifyOtp({ email, token, type: 'email_change' })
    if (err) throw new Error(ar.invalidCode)
    setSession(data.session ?? null)
    return data.session
  }
  const signOut = async () => { await getSupabase().auth.signOut() }

  const value = {
    session,
    user: session?.user ?? null,
    ready,
    error,
    trialMode: TRIAL_MODE,
    isAnonymous: !!session?.user?.is_anonymous,
    startTrial,
    sendCode,
    verifyCode,
    saveAccountEmail,
    verifyEmailChange,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
