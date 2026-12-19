// مزوّد نمط المحل — يُستبدل عند تغيير النوع من القائمة

import { createContext, useContext } from 'react'
import { getMode } from '@/modes/index.js'

const ModeContext = createContext(null)

export function ModeProvider({ mode, children }) {
  const modeConfig = getMode(mode) ?? getMode('grocery')

  return (
    <ModeContext.Provider value={{ mode, config: modeConfig }}>
      {children}
    </ModeContext.Provider>
  )
}

export function useMode() {
  const ctx = useContext(ModeContext)
  if (!ctx) throw new Error('useMode لازم يكون تحت ModeProvider')
  return ctx
}