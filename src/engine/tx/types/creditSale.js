// بيع بالدين — الصندوق + paid_amount، الشخص + (amount - paid_amount)
// engine نقي

export default {
  type: 'credit_sale',
  needsPerson: true,
  needsPaid: true,
  validate: (tx) => tx.amount > 0 && tx.paid_amount >= 0 && tx.paid_amount <= tx.amount && !!tx.person_id,
  effects: (tx) => ({ box: tx.paid_amount, person: tx.amount - tx.paid_amount }),
  describe: (tx) => ({ label: 'بيع دين', direction: 'in', amount: tx.amount, paid: tx.paid_amount, remaining: tx.amount - tx.paid_amount })
}
