import { useEffect, useRef, useState } from 'react'
import { getSession, setSession, getItems, addItem, updateItem, deleteItem } from './lib/db'
import { getCategories, addCustomCategory, updateCategory, deleteCategory } from './lib/categories'
import { downloadBackup, importBackup } from './lib/backup'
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

function lastSweptLabel(ts) {
  if (!ts) return 'Sweep your stock and build your shopping list'
  const days = Math.floor((Date.now() - ts) / 86400000)
  if (days <= 0) return 'Last swept today'
  if (days === 1) return 'Last swept yesterday'
  return `Last swept ${days} days ago`
}

export default function App() {
  const [household, setHousehold] = useState(undefined)
  const [items, setItems] = useState(null)
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [sheet, setSheet] = useState(null)
  const [weekly, setWeekly] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)
  const importInputRef = useRef(null)

  useEffect(() => {
    setHousehold(getSession())
  }, [])

  useEffect(() => {
    if (!household) return
    getItems(household.id).then(setItems).catch(() => setItems([]))
    getCategories(household.id).then(setCategories).catch(() => {})
  }, [household])

  function showToast(message, kind = 'ok') {
    clearTimeout(toastTimer.current)
    setToast({ message, kind })
    toastTimer.current = setTimeout(() => setToast(null), 3000)
  }

  function showError(err) {
    showToast(err?.message ?? 'Something went wrong', 'error')
  }

  async function handleUpdateItem(itemId, patch) {
    try {
      const updated = await updateItem(itemId, patch)
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
    } catch (err) {
      showError(err)
    }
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
    try {
      await deleteItem(id)
      setItems((prev) => prev.filter((i) => i.id !== id))
      setSheet(null)
    } catch (err) {
      showError(err)
    }
  }

  async function handleCycleStatus(item) {
    const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length]
    await handleUpdateItem(item.id, { status: next })
  }

  async function handleCreateCategory({ name, emoji }) {
    await addCustomCategory(household.id, { name, emoji })
    setCategories(await getCategories(household.id))
  }

  async function handleUpdateCategory(original, patch) {
    await updateCategory(household.id, original, patch)
    setCategories(await getCategories(household.id))
    setItems(await getItems(household.id))
  }

  async function handleDeleteCategory(category) {
    await deleteCategory(household.id, category)
    setCategories(await getCategories(household.id))
    setItems((prev) => prev.map((i) => (i.category === category.id ? { ...i, category: 'Other' } : i)))
  }

  function closeWeekly() {
    localStorage.setItem(`pantry:lastWeekly:${household.id}`, String(Date.now()))
    setWeekly(false)
  }

  function handleExport() {
    if (!items) return
    downloadBackup(household, items, categories)
    showToast('Backup downloaded')
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!window.confirm(`Import ${file.name}? Its items will be added to this household.`)) return
    try {
      const count = await importBackup(file, household)
      setItems(await getItems(household.id))
      setCategories(await getCategories(household.id))
      showToast(`Imported ${count} item${count === 1 ? '' : 's'}`)
    } catch (err) {
      showError(err)
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(household.code)
      showToast('Household code copied')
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
  const lastWeeklyAt = Number(localStorage.getItem(`pantry:lastWeekly:${household.id}`)) || null

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md px-5 pb-32 pt-8">
      {toast && (
        <div
          className={`fixed left-1/2 top-4 z-[60] -translate-x-1/2 rounded-full px-4 py-2 text-sm font-medium text-white shadow-lg ${
            toast.kind === 'error' ? 'bg-red-600' : 'bg-stone-700'
          }`}
        >
          {toast.message}
        </div>
      )}

      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-100">Pantry</h1>
          <p className="mt-0.5 text-sm text-stone-400">{summary(items)}</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={copyCode}
            title="Copy household code"
            className="rounded-lg bg-stone-800 px-2.5 py-1.5 font-mono text-sm font-bold tracking-widest text-stone-300 transition hover:bg-stone-700/70"
          >
            {household.code}
          </button>
          <button
            onClick={() => {
              setSession(null)
              window.location.reload()
            }}
            className="rounded-lg px-3 py-1.5 text-sm text-stone-400 transition hover:bg-stone-800 hover:text-stone-300"
          >
            Leave
          </button>
        </div>
      </header>

      {items === null ? (
        <div className="space-y-2">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-[68px] animate-pulse rounded-2xl bg-stone-800/60" />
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
              <p className="text-sm text-emerald-100">{lastSweptLabel(lastWeeklyAt)}</p>
            </div>
            <span className="text-lg opacity-80">→</span>
          </button>
          <InventoryView
            items={items}
            categories={categories}
            onCycle={handleCycleStatus}
            onEdit={(item) => setSheet({ mode: 'edit', item })}
          />
          <div className="mt-10 flex items-center justify-center gap-3 text-xs text-stone-400">
            <button onClick={handleExport} className="transition hover:text-stone-300 hover:underline">
              Export data
            </button>
            <span>·</span>
            <button
              onClick={() => importInputRef.current?.click()}
              className="transition hover:text-stone-300 hover:underline"
            >
              Import data
            </button>
            <span>·</span>
            <button
              onClick={() => setSheet({ mode: 'categories' })}
              className="transition hover:text-stone-300 hover:underline"
            >
              Manage categories
            </button>
          </div>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </>
      )}

      <div className="pointer-events-none fixed bottom-0 left-1/2 w-full max-w-md -translate-x-1/2 bg-gradient-to-t from-[#0c0a09] via-[#0c0a09]/95 to-transparent px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-8">
        <button
          onClick={() => setSheet({ mode: 'add' })}
          className="pointer-events-auto w-full rounded-2xl bg-emerald-600 py-4 text-base font-semibold text-white shadow-lg shadow-emerald-600/25 transition hover:bg-emerald-700 active:scale-[0.98]"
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
          onExit={closeWeekly}
        />
      )}

      {sheet?.mode === 'categories' ? (
        <ManageCategoriesSheet
          categories={categories}
          counts={counts}
          onClose={() => setSheet(null)}
          onCreate={handleCreateCategory}
          onUpdate={handleUpdateCategory}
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
