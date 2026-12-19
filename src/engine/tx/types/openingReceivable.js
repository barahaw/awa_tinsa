// رصيد سابق إلَك عنده (دين قديم من الدفتر) — لا يلمس الصندوق، الشخص + amount
// engine نقي

export default {
  type: 'opening_receivable',
  needsPerson: true,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !!tx.person_id,
  effects: (tx) => ({ box: 0, person: tx.amount }),
  describe: (tx) => ({ label: 'رصيد سابق — إلَك عنده', direction: 'in', amount: tx.amount })
}
