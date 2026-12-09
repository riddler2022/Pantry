import { useEffect, useState } from 'react'
import { getSession, setSession, getItems } from './lib/db'
import { isCloud } from './lib/supabase'
import HouseholdGate from './components/HouseholdGate'

function Home({ household }) {
  const [items, setItems] = useState(null)

  useEffect(() => {
    getItems(household.id).then(setItems).catch(() => setItems([]))
  }, [household.id])

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(household.code)
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md px-6 py-10">
      <header className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">Pantry</h1>
          <p className="mt-1 text-sm text-stone-500">
            {items === null ? 'Loading…' : items.length === 0 ? 'No items yet' : `${items.length} item${items.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <button
          onClick={() => {
            setSession(null)
            window.location.reload()
          }}
          className="rounded-lg px-3 py-1.5 text-sm text-stone-400 transition hover:bg-stone-200 hover:text-stone-600"
        >
          Leave
        </button>
      </header>

      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold tracking-wide text-stone-400 uppercase">Household code</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-2xl font-bold tracking-[0.3em] text-stone-900">{household.code}</span>
          <button
            onClick={copyCode}
            className="rounded-lg bg-stone-100 px-3 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-stone-200"
          >
            Copy
          </button>
        </div>
        <p className="mt-2 text-xs text-stone-400">Share this code so others can join this inventory.</p>
      </div>

      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-stone-300 px-6 py-14 text-center">
        <span className="mb-3 text-4xl">🛒</span>
        <p className="font-semibold text-stone-700">Your inventory lives here</p>
        <p className="mt-1 max-w-[26ch] text-sm text-stone-400">
          Adding items and updating statuses arrives in the next phase.
        </p>
      </div>

      {!isCloud && (
        <p className="mt-6 text-center text-xs text-stone-400">
          Local mode — connect Supabase to sync across devices.
        </p>
      )}
    </div>
  )
}

export default function App() {
  const [household, setHousehold] = useState(undefined)

  useEffect(() => {
    setHousehold(getSession())
  }, [])

  if (household === undefined) {
    return <div className="min-h-dvh" />
  }

  return household ? <Home household={household} /> : <HouseholdGate />
}
