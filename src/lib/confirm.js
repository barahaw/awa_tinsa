export function buildConfirmLine({ typeLabel, amount, currencyLabel, personName, paid, remaining, needsPaid, needsPerson }) {
  const parts = [typeLabel, `${amount} ${currencyLabel}`]
  if (needsPerson && personName) parts.push(personName)
  if (needsPaid) parts.push(`${paid ?? 0} / ${remaining ?? 0}`)
  return parts.join(' — ')
}
