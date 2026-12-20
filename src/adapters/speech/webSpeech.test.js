import { describe, it, expect, vi, beforeEach } from 'vitest'

function makeRecognition({ results = [], error = null, langSupported = true } = {}) {
  return class FakeRec {
    constructor() {
      this.lang = ''
      this.continuous = false
      this.interimResults = false
      this.maxAlternatives = 1
      this.onresult = null
      this.onerror = null
      this.onend = null
      this.started = false
      this.stopped = false
      FakeRec._instances.push(this)
    }
    start() {
      if (this.started) throw new Error('started')
      this.started = true
      FakeRec._starts++
      queueMicrotask(() => {
        if (error) {
          this.onerror?.({ error })
          this.onend?.()
          return
        }
        if (!langSupported && this.lang !== 'ar-JO') {
          this.onerror?.({ error: 'language-not-supported' })
          return
        }
        for (const r of results) {
          this.onresult?.(r)
        }
        this.onend?.()
      })
    }
    stop() { this.stopped = true; this.onend?.() }
  }
}

async function loadModule() {
  vi.resetModules()
  return await import('@/adapters/speech/webSpeech.js')
}

describe('webSpeech adapter', () => {
  beforeEach(() => {
    globalThis.window = { isSecureContext: true, SpeechRecognition: undefined, webkitSpeechRecognition: undefined }
  })

  it('isSupported returns insecure when not secure context', async () => {
    globalThis.window = { isSecureContext: false, SpeechRecognition: class {} }
    const m = await loadModule()
    expect(m.isSupported()).toEqual({ supported: false, reason: 'insecure' })
  })

  it('isSupported returns unsupported when API missing', async () => {
    const m = await loadModule()
    expect(m.isSupported()).toEqual({ supported: false, reason: 'unsupported' })
  })

  it('maps permission error code', async () => {
    const Fake = makeRecognition({ error: 'not-allowed' })
    Fake._instances = []; Fake._starts = 0
    globalThis.window.SpeechRecognition = Fake
    const m = await loadModule()
    await expect(async () => { for await (const _ of m.listen()) { void _ } }).rejects.toMatchObject({ code: 'permission' })
  })

  it('falls back language once on language-not-supported', async () => {
    let starts = 0
    class Fake2 {
      constructor() { this.lang=''; this.continuous=false; this.interimResults=false; this.maxAlternatives=1; this.onresult=null; this.onerror=null; this.onend=null; this.started=false }
      start() {
        if (this.started) throw new Error('started')
        this.started = true
        starts++
        queueMicrotask(() => {
          if (this.lang === 'ar-PS') {
            this.started = false
            this.onerror?.({ error: 'language-not-supported' })
            return
          }
          this.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'مرحبا' }, length: 1 }] })
          this.onend?.()
        })
      }
      stop() { this.onend?.() }
    }
    globalThis.window.SpeechRecognition = Fake2
    const m = await loadModule()
    const out = []
    for await (const ev of m.listen({ lang: 'ar-PS', fallbackLang: 'ar-JO' })) out.push(ev)
    expect(starts).toBe(2)
    expect(out[0].alternatives[0]).toBe('مرحبا')
    expect(out[0].isFinal).toBe(true)
  })

  it('prevents double listening', async () => {
    class Fake {
      constructor() { this.onresult=null; this.onerror=null; this.onend=null; this.lang=''; this.continuous=false; this.interimResults=false; this.maxAlternatives=1 }
      start() { /* never ends */ }
      stop() { this.onend?.() }
    }
    globalThis.window.SpeechRecognition = Fake
    const m = await loadModule()
    const it = m.listen()
    const p = it.next() // starts and hangs waiting
    await Promise.resolve()
    await expect(async () => { for await (const _ of m.listen()) { void _ } }).rejects.toMatchObject({ code: 'already-listening' })
    m.stop()
    await p
  })
})
