// manifest نوع «أغنام» — معطّل في v1 («قريباً»)
// modes تستورد من engine فقط

const sheep = {
  id: 'sheep',
  name: 'أغنام',
  disabled: true, // معطّل: يظهر بالقائمة كـ«قريباً» ولا ينشئ محل به
  theme: {
    primary: '#4a148c',
    primaryDark: '#1a001f',
    accent: '#ef6c00',
    buttonColor: 'var(--color-warning)'
  },
  icon: '🐑',
  tagline: 'الماشية والأغنام — قريباً',
  txTypes: ['cash_sale', 'credit_sale', 'cash_purchase', 'credit_purchase', 'expense'],
  homeLayout: {
    quickActions: ['cash_sale', 'credit_sale', 'expense', 'more'],
    showLedgerStrip: true
  },
  dictionary: ['رأس', 'قطيع', 'حولة', 'نحر']
}

export default sheep
