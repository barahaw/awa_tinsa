// pipeline الفهم — يمر على البدائل ويعيد نتيجة واحدة
// engine نقي. حالياً stub: ينتج fail دائماً حتى يوصل engine.js الحقيقي.

import { normalizeAr } from './normalize.js'

/**
 * فهم جملة مع سياق
 * @param {string} sentence الجملة (أو أفضل بديل)
 * @param {Object} ctx { mode, shopId }
 * @returns {{status: 'ok'|'ask'|'fail', tx?: Object, question?: string}}
 */
export function understand(sentence, _ctx = {}) {
  const text = normalizeAr(sentence ?? '')
  if (!text) {
    return { status: 'fail' }
  }
  // stub — محرك الفهم الحقيقي بيتوصّل هنا لاحقاً بدون لمس الشاشات
  return { status: 'fail' }
}
