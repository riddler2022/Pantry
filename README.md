# Pantry 🧺

Track your grocery essentials, week after week. Add what your household always keeps on hand, update statuses in a quick weekly sweep, and always know what to buy on the next grocery run.

## Roadmap

1. **Phase 1 — Foundation** ✅ Scaffold, data model (Household + Item), join-with-code flow
2. **Phase 2 — Core CRUD & status flow** ✅ Fast add, one-tap status changes, custom categories
3. **Phase 3 — Weekly update mode** ✅ Sweep inventory, generate "What to Buy" list
4. **Phase 4 — UI/UX polish** ✅ Search, multi-select filters, sorting
5. **Phase 5 — Hardening & deploy** ✅ Export/import backup, error toasts, deploy config

## Deploy

Static build — deploy anywhere that serves `dist/`:

- **Vercel**: import the repo, framework preset "Vite" (auto-detected). Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables if using Supabase.
- **Netlify**: `netlify.toml` is included — connect the repo and deploy. Same environment variables under Site settings → Environment variables.
- Any other static host: `npm run build` and serve the `dist/` folder.

Without Supabase env vars the deployed app runs in per-device local mode.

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
