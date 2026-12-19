// manifest نوع «بقالة»: ثيم، أيقونات، قاموس، تخطيط الرئيسية
// modes تستورد من engine فقط

const grocery = {
  id: 'grocery',
  name: 'بقالة',
  theme: {
    primary: 'var(--color-primary)',
    primaryDark: 'var(--color-primary-dark)',
    accent: 'var(--color-accent-grocery)',
    buttonColor: 'var(--color-success)'
  },
  icon: '🛒',
  tagline: 'البقالة والمواد الغذائية',
  txTypes: ['cash_sale', 'credit_sale', 'cash_purchase', 'credit_purchase', 'expense'],
  homeLayout: {
    quickActions: ['cash_sale', 'credit_sale', 'expense', 'more'],
    showLedgerStrip: false,
    showDebtBookFirst: true, // دفتر الديون أول إشي
    showShoppingList: true // «شو بدي أجيب»
  },
  dictionary: ['كيس', 'علبة', 'كرطونة', 'زيت', 'سكر', 'دقيق']
}

export default grocery
