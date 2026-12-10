import { useState } from 'react'
import { EMOJI_CHOICES } from '../lib/constants'

export default function ManageCategoriesSheet({ categories, counts, onClose, onCreate, onDelete }) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('📦')
  const [confirmId, setConfirmId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submit(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || busy) return
    setBusy(true)
    setError(null)
    try {
      await onCreate({ name: trimmed, emoji })
      setName('')
      setEmoji('📦')
    } catch (err) {
      setError(err?.message ?? 'Could not add category.')
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete(category) {
    if (category.id === 'Other') return
    if (confirmId !== category.id) {
      setConfirmId(category.id)
      return
    }
    setBusy(true)
    try {
      await onDelete(category)
      setConfirmId(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Close" onClick={onClose} className="fade-in absolute inset-0 bg-black/70" />
      <div className="sheet-in relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-stone-900 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-800" />

        <h2 className="text-lg font-bold text-stone-100">Categories</h2>
        <p className="mb-4 text-sm text-stone-400">
          Items in a deleted category move to <span className="font-medium text-stone-400">Other</span>.
        </p>

        <form onSubmit={submit} className="mb-5 rounded-2xl bg-stone-800/60 p-3">
          <div className="mb-2 flex gap-2">
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError(null)
              }}
              placeholder="New category name"
              className="min-w-0 flex-1 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-sm font-semibold placeholder:font-normal placeholder:text-stone-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {EMOJI_CHOICES.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`h-9 w-9 rounded-lg text-lg transition ${
                  emoji === e ? 'bg-emerald-100 ring-2 ring-emerald-500' : 'hover:bg-stone-800'
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <p className="mb-3 rounded-lg bg-red-500/10 px-4 py-2.5 text-center text-sm text-red-300">{error}</p>
        )}

        <div className="space-y-1.5">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-3 rounded-xl border border-stone-800 bg-stone-900 p-3"
            >
              <span className="text-xl">{c.emoji}</span>
              <span className="flex-1 truncate font-medium text-stone-200">{c.id}</span>
              {counts[c.id] > 0 && (
                <span className="text-xs text-stone-400">{counts[c.id]} item{counts[c.id] === 1 ? '' : 's'}</span>
              )}
              {c.id === 'Other' ? (
                <span className="px-2 text-xs text-stone-400">default</span>
              ) : (
                <button
                  onClick={() => handleDelete(c)}
                  disabled={busy}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    confirmId === c.id
                      ? 'bg-red-600 text-white'
                      : 'bg-red-500/10 text-red-300 hover:bg-red-100'
                  }`}
                >
                  {confirmId === c.id ? 'Sure?' : 'Remove'}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
