import { STATUSES } from '../lib/constants'

export default function StatusPill({ status, onCycle }) {
  const s = STATUSES.find((st) => st.id === status)
  return (
    <button
      onClick={(e) => {
        e.stopPropagation()
        onCycle?.()
      }}
      title={onCycle ? 'Tap to change status' : s.label}
      className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${s.pill} transition active:scale-95`}
    >
      <span>{s.emoji}</span>
      <span className="hidden xs:inline sm:inline">{s.label}</span>
    </button>
  )
}
