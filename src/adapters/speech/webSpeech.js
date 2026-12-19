// Web Speech API — تنفيذ عقد ports/speech
// lang='ar-PS'، maxAlternatives=5. إذا المتصفح ما يدعم: isSupported=false والزر يخفى.

/**
 * هل المتصفح يدعم التعرف على الصوت؟
 */
export function isSupported() {
  return typeof window !== 'undefined' &&
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)
}

/**
 * استماع — AsyncIterable من مصفوفات بدائل
 * @yields {string[]}
 */
export async function* listen() {
  if (!isSupported()) return
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  const rec = new SR()
  rec.lang = 'ar-PS'
  rec.interimResults = false
  rec.maxAlternatives = 5

  /** @type {(alts: string[]) => void} */
  let resolveNext = null
  /** @type {() => void} */
  let resolveDone = null
  let done = false

  rec.onresult = (event) => {
    const alts = []
    for (let i = 0; i < event.results[0].length; i++) {
      alts.push(event.results[0][i].transcript)
    }
    resolveNext?.(alts)
    resolveNext = null
  }
  rec.onerror = () => { done = true; resolveDone?.() }
  rec.onend = () => { done = true; resolveDone?.() }

  rec.start()

  while (!done) {
    const alts = await new Promise((resolve) => {
      resolveNext = resolve
      resolveDone = () => resolve(null)
    })
    if (alts === null) return
    yield alts
  }
}
