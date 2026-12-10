import { useState } from 'react'

export default function ManageCategoriesSheet({
  categories,
  counts,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('')
  const [editing, setEditing] = useState(null)
  const [editName, setEditName] = useState('')
  const [editEmoji, setEditEmoji] = useState('')
  const [confirmId, setConfirmId] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function submitCreate(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || busy) return
    setBusy(true)
    setError(null)
    try {
      await onCreate({ name: trimmed, emoji: emoji.trim() || '📦' })
      setName('')
      setEmoji('')
    } catch (err) {
      setError(err?.message ?? 'Could not add category.')
    } finally {
      setBusy(false)
    }
  }

  function startEdit(c) {
    if (c.id === 'Other') return
    setEditing(c)
    setEditName(c.id)
    setEditEmoji(c.emoji)
    setConfirmId(null)
    setError(null)
  }

  async function submitEdit(e) {
    e.preventDefault()
    if (!editing || busy) return
    setBusy(true)
    setError(null)
    try {
      await onUpdate(editing, { name: editName, emoji: editEmoji })
      setEditing(null)
    } catch (err) {
      setError(err?.message ?? 'Could not update category.')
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
      if (editing?.id === category.id) setEditing(null)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button aria-label="Close" onClick={onClose} className="fade-in absolute inset-0 bg-black/70" />
      <div className="sheet-in relative max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-stone-900 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-stone-700" />

        <h2 className="text-lg font-bold text-stone-100">Categories</h2>
        <p className="mb-4 text-sm text-stone-400">
          Tap a category to edit its name or emoji. Deleted categories move their items to{' '}
          <span className="font-medium text-stone-300">Other</span>.
        </p>

        <form onSubmit={submitCreate} className="mb-5 rounded-2xl bg-stone-800/60 p-3">
          <div className="flex gap-2">
            <input
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="📦"
              maxLength={8}
              className="h-11 w-14 shrink-0 rounded-xl border border-stone-700 bg-stone-900 text-center text-xl placeholder:text-stone-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                setError(null)
              }}
              placeholder="New category name"
              className="min-w-0 flex-1 rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-sm font-semibold text-stone-100 placeholder:font-normal placeholder:text-stone-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
            >
              Add
            </button>
          </div>
          <p className="mt-2 text-xs text-stone-500">
            Tap the emoji box and pick any emoji from your keyboard.
          </p>
        </form>

        {error && (
          <p className="mb-3 rounded-lg bg-red-500/10 px-4 py-2.5 text-center text-sm text-red-300">
            {error}
          </p>
        )}

        <div className="space-y-1.5">
          {categories.map((c) =>
            editing?.id === c.id ? (
              <form
                key={c.id}
                onSubmit={submitEdit}
                className="rounded-xl border border-emerald-500/40 bg-stone-900 p-3"
              >
                <div className="flex gap-2">
                  <input
                    value={editEmoji}
                    onChange={(e) => setEditEmoji(e.target.value)}
                    maxLength={8}
                    className="h-11 w-14 shrink-0 rounded-xl border border-stone-700 bg-stone-800 text-center text-xl focus:border-emerald-500 focus:outline-none"
                  />
                  <input
                    value={editName}
                    onChange={(e) => {
                      setEditName(e.target.value)
                      setError(null)
                    }}
                    className="min-w-0 flex-1 rounded-xl border border-stone-700 bg-stone-800 px-3.5 py-2.5 text-sm font-semibold text-stone-100 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="flex-1 rounded-lg bg-stone-800 py-2 text-sm font-semibold text-stone-300 transition hover:bg-stone-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy || !editName.trim()}
                    className="flex-1 rounded-lg bg-emerald-600 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <div
                key={c.id}
                onClick={() => startEdit(c)}
                className={`flex items-center gap-3 rounded-xl border border-stone-800 bg-stone-900 p-3 transition ${
                  c.id === 'Other' ? '' : 'cursor-pointer hover:border-stone-700'
                }`}
              >
                <span className="text-xl">{c.emoji}</span>
                <span className="flex-1 truncate font-medium text-stone-200">{c.id}</span>
                {counts[c.id] > 0 && (
                  <span className="text-xs text-stone-500">
                    {counts[c.id]} item{counts[c.id] === 1 ? '' : 's'}
                  </span>
                )}
                {c.id === 'Other' ? (
                  <span className="px-2 text-xs text-stone-500">default</span>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(c)
                    }}
                    disabled={busy}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                      confirmId === c.id
                        ? 'bg-red-600 text-white'
                        : 'bg-red-500/10 text-red-300 hover:bg-red-500/20'
                    }`}
                  >
                    {confirmId === c.id ? 'Sure?' : 'Remove'}
                  </button>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  )
}
