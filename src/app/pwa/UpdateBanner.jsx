import { ar } from '@/lib/i18n/ar.js'

export default function UpdateBanner({ onUpdate }) {
  if (!onUpdate) return null
  return (
    <div className="fixed bottom-4 inset-x-4 z-[60] rounded-xl bg-[var(--color-primary-light)] p-3 text-white shadow-lg flex items-center justify-between gap-3">
      <span>{ar.newVersion}</span>
      <button type="button" onClick={onUpdate} className="min-h-[48px] rounded-lg bg-white text-[var(--color-primary)] px-4 font-bold">
        {ar.update}
      </button>
    </div>
  )
}
