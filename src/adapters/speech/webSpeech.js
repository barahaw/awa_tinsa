// Web Speech API adapter. Implements ports/speech.listen contract.
// Exposes: isSupported(), listen({lang,fallbackLang}), stop().

let active = null

function getCtor() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

export function isSupported() {
  if (typeof window === 'undefined') return { supported: false, reason: 'unsupported' }
  if (window.isSecureContext === false) return { supported: false, reason: 'insecure' }
  const Ctor = getCtor()
  if (!Ctor) return { supported: false, reason: 'unsupported' }
  return { supported: true, reason: null }
}

function mapError(errName) {
  switch (errName) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'permission'
    case 'no-speech':
      return 'no-speech'
    case 'audio-capture':
      return 'no-mic'
    case 'network':
      return 'network'
    case 'aborted':
      return 'aborted'
    case 'language-not-supported':
      return 'language-not-supported'
    default:
      return 'unknown'
  }
}

export function stop() {
  const rec = active?.rec
  if (active) active.stopped = true
  if (rec) {
    try { rec.stop() } catch { /* ignore */ }
  }
  active = null
}

export async function* listen({ lang = 'ar-PS', fallbackLang = 'ar-JO' } = {}) {
  const support = isSupported()
  if (!support.supported) {
    const err = new Error(support.reason)
    err.code = support.reason
    throw err
  }
  if (active) {
    const err = new Error('already-listening')
    err.code = 'already-listening'
    throw err
  }

  const Ctor = getCtor()
  const rec = new Ctor()
  active = { rec, stopped: false }
  rec.lang = lang
  rec.continuous = false
  rec.interimResults = true
  rec.maxAlternatives = 5

  const queue = []
  let waiter = null
  let done = false
  let fatal = null
  let triedFallback = false

  const push = (item) => {
    if (waiter) { const w = waiter; waiter = null; w(item) }
    else queue.push(item)
  }
  const finish = (err = null) => {
    if (done) return
    done = true
    fatal = err
    if (waiter) { const w = waiter; waiter = null; w(null) }
  }

  rec.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i]
      const alternatives = []
      for (let j = 0; j < res.length; j++) {
        const t = String(res[j].transcript || '').trim()
        if (t) alternatives.push(t)
      }
      push({ alternatives, isFinal: !!res.isFinal, transcript: alternatives[0] || '' })
    }
  }
  rec.onerror = (event) => {
    const code = mapError(event?.error)
    if (code === 'aborted') { finish(null); return }
    if (code === 'language-not-supported' && !triedFallback && fallbackLang && rec.lang !== fallbackLang) {
      triedFallback = true
      try {
        rec.lang = fallbackLang
        rec.start()
        return
      } catch {
        const err = new Error('language-not-supported')
        err.code = 'language-not-supported'
        finish(err)
        return
      }
    }
    const err = new Error(code)
    err.code = code
    finish(err)
  }
  rec.onend = () => { finish(null) }

  try {
    rec.start()
  } catch {
    active = null
    const err = new Error('unknown')
    err.code = 'unknown'
    throw err
  }

  try {
    while (true) {
      if (queue.length > 0) {
        const next = queue.shift()
        if (next) yield next
        if (done && queue.length === 0) break
        continue
      }
      if (done) break
      const next = await new Promise((resolve) => { waiter = resolve })
      if (next === null) break
      yield next
    }
    if (fatal) throw fatal
  } finally {
    if (active?.rec === rec) active = null
    try { rec.onresult = null; rec.onerror = null; rec.onend = null } catch { /* ignore */ }
  }
}
