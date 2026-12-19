// ميزة الترحيب — شاشة اسم المحل ونوع الشغل (أول دخول)

export default function Onboarding() {
  return (
    <div className="min-h-screen p-4 bg-[var(--color-primary-dark)] text-white">
      <h2 className="text-2xl font-bold mb-4">تحتاج إنشاء محل؟</h2>
    </div>
  )
}

export { Onboarding } // named export للـApp.jsx