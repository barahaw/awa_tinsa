export default function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'w-full rounded-xl px-4 py-3 font-bold text-base min-h-[48px] disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
  const styles = {
    primary: 'bg-[var(--color-primary)] text-white',
    success: 'bg-[var(--color-success)] text-white',
    danger: 'bg-[var(--color-danger)] text-white',
    ghost: 'bg-white/10 text-white',
  }
  return (
    <button className={`${base} ${styles[variant] || styles.primary} ${className}`} {...props}>
      {children}
    </button>
  )
}
