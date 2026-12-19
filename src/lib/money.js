// تنسيق أرقام وعملات — أرقام غربية 0-9، خط كبير وواضح

const CURRENCY_LABEL = { ILS: 'شيكل', JOD: 'دينار', USD: 'دولار' }

/**
 * تنسيق مبلغ مع عملة: 500 → «500 شيكل»
 */
export function formatMoney(amount, currency = 'ILS') {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return ''
  const n = Number(amount)
  const abs = Math.abs(n)
  const str = abs % 1 === 0 ? String(abs) : abs.toFixed(2)
  return `${n < 0 ? '-' : ''}${str} ${CURRENCY_LABEL[currency] ?? currency}`
}

/**
 * تنسيق رقم فقط (بدون عملة)
 */
export function formatNum(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '0'
  const n = Number(amount)
  return n % 1 === 0 ? String(n) : n.toFixed(2)
}

export function currencyLabel(currency) {
  return CURRENCY_LABEL[currency] ?? currency
}
