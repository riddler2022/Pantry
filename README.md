# Pantry 🧺

Track your grocery essentials, week after week. Add what your household always keeps on hand, update statuses in a quick weekly sweep, and always know what to buy on the next grocery run.

## Roadmap

1. **Phase 1 — Foundation** ✅ Scaffold, data model (Household + Item), join-with-code flow
2. **Phase 2 — Core CRUD & status flow** — fast add, one-tap status changes
3. **Phase 3 — Weekly update mode** — sweep inventory, generate "What to Buy" list
4. **Phase 4 — UI/UX polish** — categories, search, filters, animations
5. **Phase 5 — Hardening & deploy** — realtime sync, hosting

## Stack

- React + Vite
- Tailwind CSS v4
- Supabase (optional — app falls back to local storage without it)

## Run locally

```bash
npm install
npm run dev
```

## Connect Supabase (for household sync)

1. Create a free project at [supabase.com](https://supabase.com)
2. Run `supabase/schema.sql` in the project's SQL editor
3. Copy `.env.example` to `.env` and fill in your project URL and anon key
4. Restart the dev server — the app switches from local mode to cloud sync automatically

Without Supabase, the app runs in **local mode**: household creation and joining work on a single device.
