// دفع للمورّد — الصندوق - amount، الشخص + amount
// engine نقي

export default {
  type: 'supplier_payment',
  needsPerson: true,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !!tx.person_id,
  effects: (tx) => ({ box: -tx.amount, person: tx.amount }),
  describe: (tx) => ({ label: 'دفع للمورّد', direction: 'out', amount: tx.amount })
}
