import { useEffect, useState } from 'react'
import { getSession, setSession, getItems, addItem, updateItem, deleteItem } from './lib/db'
import { getCategories, addCustomCategory, deleteCategory } from './lib/categories'
import { isCloud } from './lib/supabase'
import { STATUS_CYCLE, DEFAULT_CATEGORIES } from './lib/constants'
import HouseholdGate from './components/HouseholdGate'
import InventoryView from './components/InventoryView'
import ItemSheet from './components/ItemSheet'
import ManageCategoriesSheet from './components/ManageCategoriesSheet'
import WeeklyUpdateView from './components/WeeklyUpdateView'

function summary(items) {
  if (!items) return ''
  const toBuy = items.filter((i) => i.status === 'to_buy' || i.status === 'out').length
  const low = items.filter((i) => i.status === 'low').length
  const parts = [`${items.length} item${items.length === 1 ? '' : 's'}`]
  if (toBuy > 0) parts.push(`${toBuy} to buy`)
  if (low > 0) parts.push(`${low} low`)
  return parts.join(' · ')
}

export default function App() {
  const [household, setHousehold] = useState(undefined)
  const [items, setItems] = useState(null)
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [sheet, setSheet] = useState(null)
  const [weekly, setWeekly] = useState(false)

  useEffect(() => {
    setHousehold(getSession())
  }, [])

  useEffect(() => {
    if (!household) return
    getItems(household.id).then(setItems).catch(() => setItems([]))
    getCategories(household.id).then(setCategories).catch(() => {})
  }, [household])

  async function handleUpdateItem(itemId, patch) {
    const updated = await updateItem(itemId, patch)
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  }

  async function handleSave(draft) {
    if (sheet?.mode === 'edit') {
      await handleUpdateItem(sheet.item.id, draft)
    } else {
      const created = await addItem(household.id, draft)
      setItems((prev) => [...prev, created])
    }
    setSheet(null)
  }

  async function handleDelete(id) {
    await deleteItem(id)
    setItems((prev) => prev.filter((i) => i.id !== id))
    setSheet(null)
  }

  async function handleCycleStatus(item) {
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length]
    const updated = await updateItem(item.id, { status: next })
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  }

  async function handleCreateCategory({ name, emoji }) {
    await addCustomCategory(household.id, { name, emoji })
    setCategories(await getCategories(household.id))
  }

  async function handleDeleteCategory(category) {
    await deleteCategory(household.id, category)
    setCategories(await getCategories(household.id))
    setItems((prev) => prev.map((i) => (i.category === category.id ? { ...i, category: 'Other' } : i)))
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(household.code)
    } catch {
      /* clipboard unavailable */
    }
  }

  if (household === undefined) {
    return <div className="min-h-dvh" />
  }

  if (!household) {
    return <HouseholdGate />
  }

  const counts =
    items?.reduce((acc, i) => ({ ...acc, [i.category]: (acc[i.category] ?? 0) + 1 }), {}) ?? {}

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md px-5 pb-32 pt-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Pantry</h1>
          <p className="mt-0.5 text-sm text-stone-500">{summary(items)}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={copyCode}
            title="Copy household code"
            className="rounded-lg bg-stone-200/70 px-2.5 py-1.5 font-mono text-sm font-bold tracking-widest text-stone-600 transition hover:bg-stone-300/70"
          >
            {household.code}
          </button>
          <button
            onClick={() => {
              setSession(null)
              window.location.reload()
            }}
            className="rounded-lg px-3 py-1.5 text-sm text-stone-400 transition hover:bg-stone-200 hover:text-stone-600"
          >
            Leave
          </button>
        </div>
      </header>

      {items === null ? (
        <div className="space-y-2">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-[68px] animate-pulse rounded-2xl bg-stone-200/60" />
          ))}
        </div>
      ) : (
        <>
          <button
            onClick={() => setWeekly(true)}
            className="mb-6 flex w-full items-center gap-3 rounded-2xl bg-emerald-600 p-4 text-left text-white shadow-lg shadow-emerald-600/20 transition active:scale-[0.99]"
          >
            <span className="text-2xl">🗓️</span>
            <div className="flex-1">
              <p className="font-bold">Weekly update</p>
              <p className="text-sm text-emerald-100">Sweep your stock and build your shopping list</p>
            </div>
            <span className="text-lg opacity-80">→</span>
          </button>
          <InventoryView
            items={items}
            categories={categories}
            onCycle={handleCycleStatus}
            onEdit={(item) => setSheet({ mode: 'edit', item })}
          />
          {items.length > 0 && (
            <button
              onClick={() => setSheet({ mode: 'categories' })}
              className="mx-auto mt-8 block text-sm font-medium text-stone-400 underline-offset-4 transition hover:text-stone-600 hover:underline"
            >
              Manage categories
            </button>
          )}
        </>
      )}

      <div className="fixed bottom-0 left-1/2 w-full max-w-md -translate-x-1/2 bg-gradient-to-t from-[#f7f7f5] via-[#f7f7f5]/95 to-transparent px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-8">
        <button
          onClick={() => setSheet({ mode: 'add' })}
          className="w-full rounded-2xl bg-emerald-600 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98]"
        >
          ＋ Add item
        </button>
      </div>

      {!isCloud && (
        <p className="mt-6 text-center text-xs text-stone-400">
          Local mode — connect Supabase to sync across devices.
        </p>
      )}

      {weekly && (
        <WeeklyUpdateView
          items={items}
          categories={categories}
          onUpdate={handleUpdateItem}
          onExit={() => setWeekly(false)}
        />
      )}

      {sheet?.mode === 'categories' ? (
        <ManageCategoriesSheet
          categories={categories}
          counts={counts}
          onClose={() => setSheet(null)}
          onCreate={handleCreateCategory}
          onDelete={handleDeleteCategory}
        />
      ) : (
        sheet && (
          <ItemSheet
            mode={sheet.mode}
            item={sheet.item}
            categories={categories}
            onClose={() => setSheet(null)}
            onSave={handleSave}
            onDelete={handleDelete}
          />
        )
      )}
    </div>
  )
}
