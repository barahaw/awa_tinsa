// ميزة الشاشة الرئيسية — الأرصدة والبطاقة الواحدة
// features ما تستورد مباشرة adapters — تاخدهم من الـContext

import { useAuth } from '@/app/providers/AuthProvider.jsx'
import { useShop } from '@/app/providers/ShopProvider.jsx'
import { useMode } from '@/app/providers/ModeProvider.jsx'
import { ar } from '@/lib/i18n/ar.js'

export default function Home() {
  const { user } = useAuth()
  const { shop, mode } = useShop()
  const { config } = useMode()

  if (!user) {
    return <SignInPrompt />
  }

  if (!shop) {
    return <OnboardingPrompt />
  }

  return (
    <main className="min-h-screen bg-[var(--color-primary-dark)] text-white p-4">
      <header className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">{ar.appName}</h1>
        <span className="text-sm text-white/70">{config?.tagline ?? (mode === 'grocery' ? ar.modeGrocery : ar.modeFeeds)}</span>
      </header>
      <BalanceCard />
      <div className="mt-6">
        <LocalTxList />
      </div>
    </main>
  )
}

function BalanceCard() {
  return (
    <div className="bg-[var(--color-surface-light)] rounded-2xl p-4">
      <h4 className="text-sm text-white/60 mb-2">{ar.cash}</h4>
      <p className="text-3xl font-bold">500 شيكل</p>
    </div>
  )
}

function SignInPrompt() {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">{ar.signInTitle}</h2>
    </div>
  )
}

function OnboardingPrompt() {
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">{ar.onboardingTitle}</h2>
    </div>
  )
}

function LocalTxList() {
  return <p className="text-white/70">قائمة الحركات الصغيرة</p>
}