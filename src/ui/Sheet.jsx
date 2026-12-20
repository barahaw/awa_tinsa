export default function Sheet({ open, title, onClose, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={onClose}>
      <div className="w-full max-h-[85vh] overflow-y-auto rounded-t-3xl bg-[var(--color-surface-light)] p-4 pb-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-xl font-bold">{title}</h3>
          <button type="button" onClick={onClose} className="min-h-[48px] px-3 text-white/70">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}
