import { useState } from 'react'
import { STATUSES } from '../lib/constants'

function StatusQuick({ item, onSet }) {
  return (
    <div className="flex shrink-0 gap-1">
      {STATUSES.map((s) => (
        <button
          key={s.id}
          onClick={() => onSet(s.id)}
          title={s.label}
          className={`h-7 w-7 rounded-lg text-xs transition ${
            item.status === s.id
              ? `${s.pill} ring-2 ring-white/10`
              : 'bg-stone-800 opacity-45 hover:opacity-100'
          }`}
        >
          {s.emoji}
        </button>
      ))}
    </div>
  )
}

function SweepRow({ item, emoji, reviewed, onTouch }) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl border bg-stone-900 p-3 shadow-sm transition ${
        reviewed ? 'border-emerald-500/40' : 'border-stone-800'
      }`}
    >
      <span className="text-xl">{emoji}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-stone-200">
          {reviewed && <span className="mr-1 text-emerald-500">✓</span>}
          {item.name}
        </p>
        <p className="text-xs text-stone-400">
          {item.quantity} {item.unit ?? 'pc'}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={() => onTouch(item.id, { quantity: Math.max(0, item.quantity - 1) })}
          className="h-8 w-8 rounded-lg bg-stone-800 font-bold text-stone-300 transition hover:bg-stone-800 active:scale-95"
        >
          −
        </button>
        <button
          onClick={() => onTouch(item.id, { quantity: item.quantity + 1 })}
          className="h-8 w-8 rounded-lg bg-stone-800 font-bold text-stone-300 transition hover:bg-stone-800 active:scale-95"
        >
          +
        </button>
      </div>
      <StatusQuick item={item} onSet={(status) => onTouch(item.id, { status })} />
    </div>
  )
}

export default function WeeklyUpdateView({ items, categories, onUpdate, onExit }) {
  const [phase, setPhase] = useState('sweep')
  const [reviewed, setReviewed] = useState(() => new Set())
  const [copied, setCopied] = useState(false)

  const needed = items.filter((i) => ['to_buy', 'out', 'low'].includes(i.status))
  const progress = items.length === 0 ? 1 : reviewed.size / items.length

  function touch(id, patch) {
    setReviewed((prev) => new Set(prev).add(id))
    onUpdate(id, patch)
  }

  function groupFor(list) {
    const known = new Set(categories.map((c) => c.id))
    return categories
      .map((c) => ({
        ...c,
        items: list.filter((i) => (known.has(i.category) ? i.category === c.id : c.id === 'Other')),
      }))
      .filter((g) => g.items.length > 0)
  }

  async function copyList() {
    const sections = groupFor(needed)
      .map(
        (g) =>
          `${g.emoji} ${g.id}\n` +
          g.items
            .map(
              (i) =>
                `  • ${i.name}${i.quantity ? ` ×${i.quantity}` : ''}${i.status === 'low' ? ' (running low)' : ''}`
            )
            .join('\n')
      )
      .join('\n\n')
    try {
      await navigator.clipboard.writeText(`Pantry shopping list\n\n${sections}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* clipboard unavailable */
    }
  }

  if (phase === 'list') {
    const groups = groupFor(needed)
    return (
      <div className="fixed inset-0 z-40 bg-[#0c0a09]">
        <div className="mx-auto flex h-full w-full max-w-md flex-col px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-6">
          <header className="mb-5 flex items-center justify-between">
            <h1 className="text-2xl font-bold tracking-tight text-stone-100">What to buy</h1>
            <button
              onClick={() => setPhase('sweep')}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-stone-400 transition hover:bg-stone-800"
            >
              ← Sweep
            </button>
          </header>

          <div className="flex-1 overflow-y-auto">
            {groups.length === 0 ? (
              <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-stone-700 px-6 py-14 text-center">
                <span className="mb-3 text-4xl">✅</span>
                <p className="font-semibold text-stone-200">Everything is stocked</p>
                <p className="mt-1 text-sm text-stone-400">Nothing to buy this week.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {groups.map((group) => (
                  <section key={group.id}>
                    <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-stone-400">
                      <span>{group.emoji}</span>
                      {group.id}
                      <span className="font-normal text-stone-400">· {group.items.length}</span>
                    </h2>
                    <div className="space-y-2">
                      {group.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-2xl border border-stone-800 bg-stone-900 p-3.5 shadow-sm"
                        >
                          <span className="text-xl">{group.emoji}</span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-stone-200">{item.name}</p>
                            {item.status === 'low' && (
                              <p className="text-xs font-medium text-amber-600">running low</p>
                            )}
                          </div>
                          <span className="shrink-0 text-sm font-semibold text-stone-400">
                            ×{item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>

          {groups.length > 0 && (
            <button
              onClick={copyList}
              className="mt-4 w-full rounded-2xl bg-stone-800 py-3.5 font-semibold text-white shadow-sm transition hover:bg-stone-700 active:scale-[0.98]"
            >
              {copied ? 'Copied ✓' : 'Copy list'}
            </button>
          )}
          <button
            onClick={onExit}
            className="mt-2 w-full rounded-2xl bg-emerald-600 py-3.5 font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
          >
            Done
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-40 bg-[#0c0a09]">
      <div className="mx-auto flex h-full w-full max-w-md flex-col px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-6">
        <header className="mb-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-stone-100">Weekly update</h1>
              <p className="mt-0.5 text-sm text-stone-400">
                {reviewed.size} of {items.length} checked
              </p>
            </div>
            <button
              onClick={onExit}
              className="rounded-lg px-3 py-1.5 text-sm text-stone-400 transition hover:bg-stone-800 hover:text-stone-300"
            >
              Exit
            </button>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto pb-4">
          {groupFor(items).map((group) => (
            <section key={group.id}>
              <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-stone-400">
                <span>{group.emoji}</span>
                {group.id}
                <span className="font-normal text-stone-400">· {group.items.length}</span>
              </h2>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <SweepRow
                    key={item.id}
                    item={item}
                    emoji={group.emoji}
                    reviewed={reviewed.has(item.id)}
                    onTouch={touch}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="fixed bottom-0 left-1/2 w-full max-w-md -translate-x-1/2 bg-gradient-to-t from-[#0c0a09] via-[#0c0a09]/95 to-transparent px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-8">
          {needed.length > 0 ? (
            <button
              onClick={() => setPhase('list')}
              className="w-full rounded-2xl bg-emerald-600 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98]"
            >
              See shopping list ({needed.length})
            </button>
          ) : (
            <button
              onClick={onExit}
              className="w-full rounded-2xl bg-stone-800 py-4 text-base font-semibold text-white shadow-lg transition hover:bg-stone-700 active:scale-[0.98]"
            >
              All stocked — done ✓
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
