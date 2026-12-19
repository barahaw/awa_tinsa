// تنبيه سريع (toast)

export default function Toast({ message, kind = 'info', onDone }) {
  if (!message) return null
  const kinds = {
    info: 'bg-[var(--color-surface-light)]',
    success: 'bg-[var(--color-success)]',
    error: 'bg-[var(--color-danger)]'
  }
  return (
    <div
      className={`fixed bottom-24 start-4 end-4 z-50 rounded-xl px-4 py-3 text-center text-white ${kinds[kind]}`}
      role="status"
      onAnimationEnd={onDone}
    >
      {message}
    </div>
  )
}
