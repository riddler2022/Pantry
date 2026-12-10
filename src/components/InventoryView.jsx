import { STATUS_ORDER } from '../lib/constants'
import StatusPill from './StatusPill'

function EmptyState() {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-stone-300 px-6 py-16 text-center">
      <span className="mb-3 text-4xl">🧺</span>
      <p className="font-semibold text-stone-700">Your pantry is empty</p>
      <p className="mt-1 max-w-[28ch] text-sm text-stone-400">
        Tap <span className="font-medium text-stone-600">Add item</span> below to stock your first
        essential.
      </p>
    </div>
  )
}

export default function InventoryView({ items, categories, onCycle, onEdit }) {
  if (items.length === 0) return <EmptyState />

  const known = new Set(categories.map((c) => c.id))
  const groups = categories
    .map((c) => ({
      ...c,
      items: items
        .filter((i) => (known.has(i.category) ? i.category === c.id : c.id === 'Other'))
        .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]),
    }))
    .filter((g) => g.items.length > 0)

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section key={group.id}>
          <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-stone-500">
            <span>{group.emoji}</span>
            {group.id}
            <span className="font-normal text-stone-400">· {group.items.length}</span>
          </h2>
          <div className="space-y-2">
            {group.items.map((item) => (
              <div
                key={item.id}
                onClick={() => onEdit(item)}
                className="flex cursor-pointer items-center gap-3 rounded-2xl border border-stone-200/80 bg-white p-3.5 shadow-sm transition active:scale-[0.99]"
              >
                <span className="text-2xl">{group.emoji}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-stone-800">{item.name}</p>
                  <p className="text-xs text-stone-400">
                    {item.quantity} {item.unit ?? 'pc'}
                  </p>
                </div>
                <StatusPill status={item.status} onCycle={() => onCycle(item)} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
