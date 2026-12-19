// بيع نقدي — الصندوق + amount، لا شخص
// engine نقي

export default {
  type: 'cash_sale',
  needsPerson: false,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !tx.person_id,
  // الصندوق: +amount، الشخص: لا شيء
  effects: (tx) => ({ box: tx.amount, person: 0 }),
  describe: (tx) => ({ label: 'بيع نقدي', direction: 'in', amount: tx.amount })
}
