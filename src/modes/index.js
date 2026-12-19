// سجل أنواع الشغل (manifest لكل نوع: ثيم، أيقونات، قاموس، تخطيط الرئيسية)
// modes تستورد من engine فقط

import feeds from './feeds.js'
import grocery from './grocery.js'
// sheep معطّل في v1 — قريباً
// import sheep from './sheep.js'

const modes = new Map()

function registerMode(spec) {
  if (!spec?.id) throw new Error('mode بدون id')
  modes.set(spec.id, spec)
}

registerMode(feeds)
registerMode(grocery)
// registerMode(sheep) — معطّل في v1

export function getMode(id) {
  return modes.get(id) ?? null
}

export function getAllModes() {
  return [...modes.values()]
}
