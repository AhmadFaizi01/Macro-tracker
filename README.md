# MacroTrack

A beautiful, fully interactive macro-tracking web app built with Next.js 15, TypeScript, Tailwind CSS v4, and a clean adapter-based data layer so the storage backend can be swapped without touching the UI.

## Getting started

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Tech stack

| Layer | Library |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict) |
| Styles | Tailwind CSS v4 + CSS custom properties |
| Components | Radix UI primitives (shadcn-style) |
| Client state | Zustand |
| Data fetching | TanStack Query v5 |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Dates | date-fns |
| Storage | Dexie (IndexedDB) |
| PWA | next-pwa |

## Architecture

All data access goes through a single adapter interface at `src/lib/db/`. The UI never touches storage directly — it only calls methods on the `db` singleton.

```
src/lib/db/
  index.ts          → db singleton (picks the active adapter)
  schema.ts         → Zod schemas for every entity
  types.ts          → TypeScript types inferred from schemas
  adapters/
    types.ts        → DbAdapter interface (the contract)
    localFile.ts    → Dexie (IndexedDB) implementation with JSON export/import
    supabase.ts     → Empty stub — fill in and swap to go cloud
```

To switch to Supabase later: implement `supabase.ts` against the same `DbAdapter` interface, then change one line in `src/lib/db/index.ts`. Nothing else changes.

## Screens

| Route | Screen |
|---|---|
| `/` | Dashboard — metrics, water tracker, macro split |
| `/log` | Food log — date nav, meal groups, add/edit entries |
| `/library` | Food & recipe library — CRUD, search, favorites |
| `/analytics` | Charts — calories over time, macro split, heatmap, pattern flags |
| `/goals` | TDEE calculator + macro split picker |
| `/weight` | Weight log + trend chart + measurements |
| `/more` | Exercise, sleep, mood, supplements |
| `/settings` | Units, theme, macro toggles, data export/import |

## Design system

- Flat design — no gradients, no drop shadows except focus rings
- Two font weights: 400 and 500
- Sentence case throughout, never Title Case
- Heading scale: h1 22 px / h2 18 px / h3 16 px (all weight 500)
- Border radius: 8 px (small), 12 px (cards)
- 0.5 px hairline borders
- Color palette: purple, teal, coral, amber, blue — each with 50/100/400/600/800 stops
- Full light + dark mode via CSS custom properties

## Data export / import

All data lives in IndexedDB via Dexie. Use the Settings screen to:
- **Export JSON** — downloads `macrotrack-backup-<date>.json`
- **Import JSON** — file picker replaces all data from a backup
- **Export CSV** — flat CSV of all log entries
- **Reset all** — wipes everything (with confirmation dialog)
