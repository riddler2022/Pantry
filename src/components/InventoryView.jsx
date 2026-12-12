import { useState } from 'react'
import { STATUSES, STATUS_ORDER, SORT_OPTIONS, CATEGORY_COLORS } from '../lib/constants'
import StatusPill from './StatusPill'

function colorFor(categories, categoryId) {
  const idx = categories.findIndex((c) => c.id === categoryId)
  return CATEGORY_COLORS[(idx === -1 ? categories.length : idx) % CATEGORY_COLORS.length]
}

function ItemRow({ item, emoji, color, onCycle, onEdit }) {
  return (
    <div
      onClick={() => onEdit(item)}
      className="flex cursor-pointer items-center gap-3 rounded-2xl border border-stone-800 bg-stone-900 p-3.5 shadow-sm transition hover:border-stone-700 active:scale-[0.99]"
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl ${color}`}>
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-stone-200">{item.name}</p>
        <p className="text-xs text-stone-500">
          {item.quantity} {item.unit ?? 'pc'}
        </p>
      </div>
      <StatusPill status={item.status} onCycle={() => onCycle(item)} />
    </div>
  )
}

function EmptyState() {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-stone-700 px-6 py-16 text-center">
      <span className="mb-3 text-4xl">🧺</span>
      <p className="font-semibold text-stone-200">Your pantry is empty</p>
      <p className="mt-1 max-w-[28ch] text-sm text-stone-500">
        Tap <span className="font-medium text-stone-300">Add item</span> below to stock your first
        essential.
      </p>
    </div>
  )
}

function NoMatches({ query, onClear }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-2xl border border-dashed border-stone-700 px-6 py-14 text-center">
      <span className="mb-3 text-4xl">🔍</span>
      <p className="font-semibold text-stone-200">No matches</p>
      <p className="mt-1 text-sm text-stone-500">Nothing found for “{query}”.</p>
      <button
        onClick={onClear}
        className="mt-4 rounded-lg bg-stone-800 px-4 py-2 text-sm font-medium text-stone-300 transition hover:bg-stone-700"
      >
        Clear search
      </button>
    </div>
  )
}

export default function InventoryView({ items, categories, onCycle, onEdit }) {
  const [view, setView] = useState('categories')
  const [openCategory, setOpenCategory] = useState(null)
  const [query, setQuery] = useState('')
  const [statusFilters, setStatusFilters] = useState([])
  const [sort, setSort] = useState('category')

  if (items.length === 0) return <EmptyState />

  const q = query.trim().toLowerCase()
  const filtered = items.filter(
    (i) =>
      (statusFilters.length === 0 || statusFilters.includes(i.status)) &&
      (q === '' || i.name.toLowerCase().includes(q))
  )

  const statusCounts = items.reduce(
    (acc, i) => ({ ...acc, [i.status]: (acc[i.status] ?? 0) + 1 }),
    {}
  )

  const known = new Set(categories.map((c) => c.id))
  const categoryOf = (i) => (known.has(i.category) ? i.category : 'Other')

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'urgency') {
      return STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.name.localeCompare(b.name)
    }
    if (sort === 'name') return a.name.localeCompare(b.name)
    if (sort === 'recent') {
      return Date.parse(b.created_at ?? 0) - Date.parse(a.created_at ?? 0)
    }
    return 0
  })

  const grouped =
    sort === 'category'
      ? categories
          .map((c) => ({
            ...c,
            items: sorted.filter((i) => categoryOf(i) === c.id),
          }))
          .filter((g) => g.items.length > 0)
      : null

  const tiles = categories
    .map((c) => {
      const catItems = filtered.filter((i) => categoryOf(i) === c.id)
      return {
        ...c,
        count: catItems.length,
        toBuy: catItems.filter((i) => i.status === 'to_buy' || i.status === 'out').length,
      }
    })
    .filter((t) => t.count > 0)

  const detailItems = openCategory
    ? [...filtered.filter((i) => categoryOf(i) === openCategory)].sort(
        (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.name.localeCompare(b.name)
      )
    : []

  const chips = [
    { id: 'all', label: 'All', emoji: '', count: items.length },
    ...STATUSES.map((s) => ({
      id: s.id,
      label: s.label,
      emoji: s.emoji,
      count: statusCounts[s.id] ?? 0,
    })),
  ]

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-5 bg-[#0c0a09]/95 px-5 pb-3 pt-2 backdrop-blur">
        <div className="relative">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-stone-500">
            🔍
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items…"
            className="w-full rounded-xl border border-stone-800 bg-stone-900 py-2.5 pl-9 pr-9 text-sm font-medium text-stone-100 placeholder:font-normal placeholder:text-stone-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-stone-800 text-xs text-stone-400 transition hover:bg-stone-700"
            >
              ✕
            </button>
          )}
        </div>
        <div className="mb-2 mt-2 grid grid-cols-2 gap-1 rounded-xl bg-stone-800/70 p-1">
          <button
            onClick={() => {
              setView('categories')
              setOpenCategory(null)
            }}
            className={`rounded-lg py-1.5 text-sm font-semibold transition ${
              view === 'categories' ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-400'
            }`}
          >
            Categories
          </button>
          <button
            onClick={() => {
              setView('items')
              setOpenCategory(null)
            }}
            className={`rounded-lg py-1.5 text-sm font-semibold transition ${
              view === 'items' ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-400'
            }`}
          >
            Items
          </button>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {chips.map((c) => (
            <button
              key={c.id}
              onClick={() =>
                setStatusFilters((prev) =>
                  c.id === 'all'
                    ? []
                    : prev.includes(c.id)
                      ? prev.filter((s) => s !== c.id)
                      : [...prev, c.id]
                )
              }
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                (c.id === 'all' ? statusFilters.length === 0 : statusFilters.includes(c.id))
                  ? 'bg-stone-100 text-stone-900'
                  : 'bg-stone-800 text-stone-400 hover:bg-stone-700'
              }`}
            >
              {c.emoji && `${c.emoji} `}
              {c.label}
              {c.count > 0 && c.id !== 'all' && ` · ${c.count}`}
            </button>
          ))}
          {view === 'items' && !openCategory && (
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="ml-auto shrink-0 rounded-full border border-stone-800 bg-stone-900 px-2.5 py-1.5 text-xs font-semibold text-stone-300 focus:outline-none"
            >
              {SORT_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  Sort: {s.label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <NoMatches
          query={query}
          onClear={() => {
            setQuery('')
            setStatusFilters([])
          }}
        />
      ) : view === 'categories' && openCategory ? (
        <div>
          <button
            onClick={() => setOpenCategory(null)}
            className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-400 transition hover:text-stone-200"
          >
            <span className="text-lg">←</span> All categories
          </button>
          <div className="mb-4 flex items-center gap-2.5">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl ${colorFor(categories, openCategory)}`}
            >
              {categories.find((c) => c.id === openCategory)?.emoji ?? '📦'}
            </span>
            <h2 className="text-lg font-bold text-stone-100">{openCategory}</h2>
            <span className="text-sm text-stone-500">· {detailItems.length}</span>
          </div>
          <div className="space-y-2">
            {detailItems.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                emoji={categories.find((c) => c.id === openCategory)?.emoji ?? '📦'}
                color={colorFor(categories, openCategory)}
                onCycle={onCycle}
                onEdit={onEdit}
              />
            ))}
          </div>
        </div>
      ) : view === 'categories' ? (
        <div className="grid grid-cols-2 gap-2">
          {tiles.map((t) => (
            <button
              key={t.id}
              onClick={() => setOpenCategory(t.id)}
              className="flex flex-col items-center gap-2 rounded-2xl border border-stone-800 bg-stone-900 p-4 shadow-sm transition hover:border-stone-700 active:scale-[0.98]"
            >
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl ${colorFor(categories, t.id)}`}
              >
                {t.emoji}
              </span>
              <p className="w-full truncate text-center text-sm font-semibold text-stone-200">
                {t.id}
              </p>
              <p className="text-xs text-stone-500">
                {t.count} item{t.count === 1 ? '' : 's'}
              </p>
              {t.toBuy > 0 && (
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-300">
                  {t.toBuy} to buy
                </span>
              )}
            </button>
          ))}
        </div>
      ) : grouped ? (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.id}>
              <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-stone-400">
                <span>{group.emoji}</span>
                {group.id}
                <span className="font-normal text-stone-500">· {group.items.length}</span>
              </h2>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    emoji={group.emoji}
                    color={colorFor(categories, group.id)}
                    onCycle={onCycle}
                    onEdit={onEdit}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((item) => {
            const cat = categories.find((c) => c.id === item.category) ?? { emoji: '📦', id: 'Other' }
            return (
              <ItemRow
                key={item.id}
                item={item}
                emoji={cat.emoji}
                color={colorFor(categories, cat.id)}
                onCycle={onCycle}
                onEdit={onEdit}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
