// مصروف — الصندوق - amount، لا شخص
// engine نقي

export default {
  type: 'expense',
  needsPerson: false,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !tx.person_id,
  effects: (tx) => ({ box: -tx.amount, person: 0 }),
  describe: (tx) => ({ label: 'مصروف', direction: 'out', amount: tx.amount })
}
