import { useState } from 'react'
import { createHousehold, findHouseholdByCode, setSession } from '../lib/db'

export default function HouseholdGate() {
  const [mode, setMode] = useState('create')
  const [code, setCode] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  async function handleCreate() {
    setBusy(true)
    setError(null)
    try {
      const household = await createHousehold()
      setSession(household)
      window.location.reload()
    } catch {
      setError('Could not create a household. Please try again.')
      setBusy(false)
    }
  }

  async function handleJoin(e) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const household = await findHouseholdByCode(code)
      if (!household) {
        setError('No household found with that code.')
        setBusy(false)
        return
      }
      setSession(household)
      window.location.reload()
    } catch {
      setError('Could not connect. Please try again.')
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-3xl shadow-lg shadow-emerald-600/20">
            🧺
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-stone-100">Pantry</h1>
          <p className="mt-2 text-sm text-stone-400">
            Track your grocery essentials, week after week.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-stone-800 p-1">
          <button
            onClick={() => { setMode('create'); setError(null) }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'create' ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-400'
            }`}
          >
            Start fresh
          </button>
          <button
            onClick={() => { setMode('join'); setError(null) }}
            className={`rounded-lg py-2 text-sm font-semibold transition ${
              mode === 'join' ? 'bg-stone-900 text-white shadow-sm' : 'text-stone-400'
            }`}
          >
            Join household
          </button>
        </div>

        {mode === 'create' ? (
          <div>
            <p className="mb-4 text-sm leading-relaxed text-stone-400">
              Create a household and share its code with the people you live with — everyone sees the
              same inventory.
            </p>
            <button
              onClick={handleCreate}
              disabled={busy}
              className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
            >
              {busy ? 'Creating…' : 'Create household'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin}>
            <p className="mb-4 text-sm leading-relaxed text-stone-400">
              Enter the 6-character code shared by your household.
            </p>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="ABC123"
              maxLength={6}
              autoFocus
              className="mb-4 w-full rounded-xl border border-stone-700 bg-stone-900 py-3 text-center text-2xl font-bold tracking-[0.4em] uppercase placeholder:text-stone-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
            <button
              type="submit"
              disabled={busy || code.trim().length !== 6}
              className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
            >
              {busy ? 'Connecting…' : 'Join'}
            </button>
          </form>
        )}

        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-center text-sm text-red-300">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
