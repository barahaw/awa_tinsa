export default function Toast({ message, tone = 'info', onClose }) {
  if (!message) return null
  const toneClass = tone === 'error' ? 'bg-[var(--color-danger)]' : tone === 'success' ? 'bg-[var(--color-success)]' : 'bg-[var(--color-primary-light)]'
  return (
    <div className="fixed top-4 inset-x-4 z-[60] flex justify-center pointer-events-none">
      <div className={`pointer-events-auto rounded-xl px-4 py-3 text-white shadow-lg ${toneClass}`} role="status">
        <div className="flex items-center gap-3">
          <span>{message}</span>
          {onClose && <button type="button" onClick={onClose} className="min-h-[48px] px-2">✕</button>}
        </div>
      </div>
    </div>
  )
}
