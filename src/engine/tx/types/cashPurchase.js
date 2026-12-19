// شراء نقدي — الصندوق - amount، لا شخص
// engine نقي

export default {
  type: 'cash_purchase',
  needsPerson: false,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !tx.person_id,
  effects: (tx) => ({ box: -tx.amount, person: 0 }),
  describe: (tx) => ({ label: 'شراء نقدي', direction: 'out', amount: tx.amount })
}
