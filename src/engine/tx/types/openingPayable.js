// رصيد سابق عليّ له (دين قديم أنت مدين به) — لا يلمس الصندوق، الشخص - amount
// engine نقي

export default {
  type: 'opening_payable',
  needsPerson: true,
  needsPaid: false,
  validate: (tx) => tx.amount > 0 && !!tx.person_id,
  effects: (tx) => ({ box: 0, person: -tx.amount }),
  describe: (tx) => ({ label: 'رصيد سابق — عليّ له', direction: 'out', amount: tx.amount })
}
