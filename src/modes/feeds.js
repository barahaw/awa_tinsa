// manifest نوع «أعلاف»: ثيم، أيقونات، قاموس، تخطيط الرئيسية
// modes تستورد من engine فقط

const feeds = {
  id: 'feeds',
  name: 'أعلاف',
  theme: {
    primary: '#4a148c',
    primaryDark: '#1a001f',
    accent: '#f9a825', // أصفر
    buttonColor: 'var(--color-warning)'
  },
  icon: '🌾',
  tagline: 'الأعلاف والماشية',
  txTypes: ['cash_sale', 'credit_sale', 'cash_purchase', 'credit_purchase', 'expense'],
  homeLayout: {
    quickActions: ['cash_sale', 'credit_purchase', 'expense', 'more'],
    showLedgerStrip: true // شريط «كشف الحركات»
  },
  dictionary: ['شوال', 'شعير', 'قش', 'تبن', 'دريس', 'شعير مزروع']
}

export default feeds
