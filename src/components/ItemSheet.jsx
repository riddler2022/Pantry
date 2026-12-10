import { useEffect, useRef, useState } from 'react'
import { STATUSES, UNITS } from '../lib/constants'

export default function ItemSheet({ mode, item, categories, onClose, onSave, onDelete }) {
  const editing = mode === 'edit'
  const [name, setName] = useState(item?.name ?? '')
  const [category, setCategory] = useState(item?.category ?? categories[0]?.id ?? 'Other')
  const [quantity, setQuantity] = useState(item?.quantity ?? 1)
  const [unit, setUnit] = useState(item?.unit ?? '')
  const [status, setStatus] = useState(item?.status ?? 'in_stock')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const nameRef = useRef(null)

  useEffect(() => {
    nameRef.current?.focus()
  }, [])

  async function submit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || busy) return
    setBusy(true)
    setError(null)
    try {
      await onSave({
        name: trimmed,
        category,
        quantity: Math.max(0, quantity),
        unit: unit || null,
        status,
      })
    } catch (err) {
      setError(err?.message ?? 'Could not save. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setBusy(true)
    try {
      await onDelete(item.id)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Close" onClick={onClose} className="fade-in absolute inset-0 bg-black/70" />
      <form
        onSubmit={submit}
        className="sheet-in relative w-full max-w-md rounded-t-3xl bg-stone-900 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-800" />

        <h2 className="mb-4 text-lg font-bold text-stone-100">{editing ? 'Edit item' : 'Add item'}</h2>

        <input
          ref={nameRef}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Item name"
          className="mb-4 w-full rounded-xl border border-stone-700 bg-stone-900 px-4 py-3 text-lg font-semibold placeholder:font-normal placeholder:text-stone-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
        />

        <p className="mb-2 text-xs font-semibold tracking-wide text-stone-400 uppercase">Category</p>
        <div className="mb-4 flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                category === c.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-800'
              }`}
            >
              {c.emoji} {c.id}
            </button>
          ))}
        </div>

        <p className="mb-2 text-xs font-semibold tracking-wide text-stone-400 uppercase">Quantity</p>
        <div className="mb-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(0, q - 1))}
            className="h-11 w-11 shrink-0 rounded-xl bg-stone-800 text-xl font-bold text-stone-300 transition hover:bg-stone-800 active:scale-95"
          >
            −
          </button>
          <input
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))}
            className="h-11 w-16 rounded-xl border border-stone-700 text-center text-lg font-semibold focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="h-11 w-11 shrink-0 rounded-xl bg-stone-800 text-xl font-bold text-stone-300 transition hover:bg-stone-800 active:scale-95"
          >
            +
          </button>
          <div className="flex flex-1 gap-1.5 overflow-x-auto">
            {UNITS.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUnit(unit === u ? '' : u)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                  unit === u
                    ? 'bg-stone-100 text-stone-900'
                    : 'bg-stone-800 text-stone-300 hover:bg-stone-800'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <p className="mb-2 text-xs font-semibold tracking-wide text-stone-400 uppercase">Status</p>
        <div className="mb-5 flex flex-wrap gap-1.5">
          {STATUSES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatus(s.id)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                status === s.id
                  ? 'bg-stone-100 text-stone-900'
                  : 'bg-stone-800 text-stone-300 hover:bg-stone-800'
              }`}
            >
              {s.emoji} {s.label}
            </button>
          ))}
        </div>

        {error && (
          <p className="mb-3 rounded-lg bg-red-500/10 px-4 py-2.5 text-center text-sm text-red-300">{error}</p>
        )}

        <div className="flex gap-2">
          {editing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className={`rounded-xl px-4 py-3.5 font-semibold transition active:scale-[0.98] disabled:opacity-50 ${
                confirmDelete ? 'bg-red-600 text-white' : 'bg-red-500/10 text-red-300 hover:bg-red-100'
              }`}
            >
              {confirmDelete ? 'Tap again' : 'Delete'}
            </button>
          )}
          <button
            type="submit"
            disabled={busy || !name.trim()}
            className="flex-1 rounded-xl bg-emerald-600 py-3.5 font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
          >
            {busy ? 'Saving…' : editing ? 'Save changes' : 'Add to pantry'}
          </button>
        </div>
      </form>
    </div>
  )
}
