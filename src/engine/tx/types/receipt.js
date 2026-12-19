// قبض من زبون — الصندوق + amount، الشخص - amount
// engine نقي

export default {
  type: 'receipt',
  needsPerson: true,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !!tx.person_id,
  effects: (tx) => ({ box: tx.amount, person: -tx.amount }),
  describe: (tx) => ({ label: 'قبض من', direction: 'in', amount: tx.amount })
}
