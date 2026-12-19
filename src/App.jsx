// App.jsx - الجذر - التركيب النهائي مع جميع الموفّرات
// يحتوي على: AuthProvider → ShopProvider → ModeProvider → Routes

import { useState } from 'react'
import { AuthProvider, useAuth } from './app/providers/AuthProvider.jsx'
import { ShopProvider, useShop } from './app/providers/ShopProvider.jsx'
import { ModeProvider } from './app/providers/ModeProvider.jsx'
import { AdaptersProvider } from './app/providers/AdaptersProvider.jsx'
import { Home } from './features/index.js'
import { Onboarding } from './features/onboarding/Onboarding.jsx'
import { ar } from './lib/i18n/ar.js'

function AppShell() {
  const { user } = useAuth()
  const { shop, mode } = useShop()

  if (!user) {
    return <SignInScreen />
  }

  if (!shop) {
    return <Onboarding />
  }

  return (
    <ModeProvider mode={mode}>
      <Home />
    </ModeProvider>
  )
}

function SignInScreen() {
  const [email, setEmail] = useState('')
  const [step, setStep] = useState('email')
  const { sendCode, verifyCode } = useAuth()

  if (step === 'email') {
    return (
      <div className="min-h-screen p-4 bg-[var(--color-primary-dark)] text-white flex flex-col items-center justify-center">
        <h1 className="text-2xl font-bold mb-4">{ar.appName}</h1>
        <p className="mb-6 text-white/70">{ar.signInTitle}</p>
        <input
          type="email"
          placeholder={ar.emailLabel}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl px-4 py-3 mb-4 w-full max-w-xs bg-[var(--color-surface-light)] text-white"
        />
        <button
          onClick={() => sendCode(email).then(() => setStep('code'))}
          className="bg-[var(--color-primary)] text-white rounded-xl px-6 py-3"
        >
          {ar.sendCode}
        </button>
      </div>
    )
  }

  // step === 'code'
  return <CodeScreen email={email} onDone={() => {}} />
}

function CodeScreen({ email, onDone }) {
  const [code, setCode] = useState('')
  const { verifyCode } = useAuth()

  return (
    <div className="min-h-screen p-4 bg-[var(--color-primary-dark)] text-white flex flex-col items-center justify-center">
      <h2 className="text-xl font-bold mb-4">{ar.codeLabel}</h2>
      <input
        type="text"
        placeholder="123456"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        className="rounded-xl px-4 py-3 mb-4 w-full max-w-xs bg-[var(--color-surface-light)] text-white text-center text-2xl"
        maxLength={6}
        inputMode="numeric"
      />
      <button
        onClick={() => verifyCode(email, code).then(() => onDone()).catch(() => {})}
        className="bg-[var(--color-primary)] text-white rounded-xl px-6 py-3"
      >
        {ar.verify}
      </button>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <AdaptersProvider>
          <AppShell />
        </AdaptersProvider>
      </ShopProvider>
    </AuthProvider>
  )
}