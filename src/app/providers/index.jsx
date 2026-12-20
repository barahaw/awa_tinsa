// App providers wrapper (Auth + Shop + Adapters)
import { AuthProvider } from './AuthProvider.jsx'
import { ShopProvider } from './ShopProvider.jsx'
import { AdaptersProvider } from './AdaptersProvider.jsx'

export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <ShopProvider>
        <AdaptersProvider>{children}</AdaptersProvider>
      </ShopProvider>
    </AuthProvider>
  )
}

export { AuthProvider, useAuth } from './AuthProvider.jsx'
export { ShopProvider, useShop } from './ShopProvider.jsx'
export { AdaptersProvider, useAdapters } from './AdaptersProvider.jsx'
export { ModeProvider, useMode } from './ModeProvider.jsx'
