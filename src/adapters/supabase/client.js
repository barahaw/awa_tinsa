// عميل Supabase — يؤسس الاتصال فقط (التنفيذ في storage.js بنفس المجلد)

import { createClient } from '@supabase/supabase-js'
import { getEnv } from '@/lib/env.js'

let client = null

export function getSupabase() {
  if (!client) {
    const { url, anonKey } = getEnv()
    client = createClient(url, anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true
        // بدون flowType: OTP بالكود 6 أرقام
      }
    })
  }
  return client
}
