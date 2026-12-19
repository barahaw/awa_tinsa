// توجيه بسيط بدون مكتبة — حالة في الذاكرة تكفي v1 (تطبيق شاشة وحدة)

export function createRouter() {
  let route = 'home'
  const listeners = new Set()

  return {
    get() { return route },
    go(next) {
      route = next
      listeners.forEach((l) => l(route))
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    }
  }
}
