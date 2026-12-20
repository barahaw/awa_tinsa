export default function Card({ children, className = '' }) {
  return <div className={`bg-[var(--color-surface-light)] rounded-2xl p-4 ${className}`}>{children}</div>
}
