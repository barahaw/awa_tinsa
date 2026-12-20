// PWA SW registration (vite-plugin-pwa)
import { registerSW } from 'virtual:pwa-register'

export function setupSW({ onNeedRefresh, onOfflineReady } = {}) {
  const update = registerSW({
    immediate: true,
    onNeedRefresh() { onNeedRefresh?.(update) },
    onOfflineReady() { onOfflineReady?.() },
  })
  return update
}
