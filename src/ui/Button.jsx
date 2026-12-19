// زر عام — ألوان من tokens فقط، بلا منطق

export default function Button({ variant = 'primary', className = '', children, ...props }) {
  const variants = {
    primary: 'bg-[var(--color-primary)] text-white',
    accent: 'bg-[var(--color-warning)] text-[var(--color-primary-dark)]',
    success: 'bg-[var(--color-success)] text-white',
    ghost: 'bg-transparent text-[var(--color-primary)] border border-[var(--color-primary)]'
  }
  return (
    <button
      className={`rounded-xl px-4 py-3 text-lg font-bold disabled:opacity-50 ${variants[variant] ?? variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
