// بطاقة عامة — سطح بحدود ناعمة

export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`rounded-2xl bg-[var(--color-surface-light)] p-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
