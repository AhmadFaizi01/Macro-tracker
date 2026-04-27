# MacroTrack

> **MANDATORY CONTEXT RULE — READ FIRST**
> When context usage reaches ~95%, STOP the current task immediately.
> Before the session ends, update this CLAUDE.md with:
> - What was just completed
> - What is in progress (exact file, what still needs to change)
> - What is next (the immediate next step)
> Then tell the user: "Context is almost full — I've updated CLAUDE.md. Start a new session and I'll pick up exactly where we left off."
> Do NOT let context expire without doing this. It is mandatory.

---

Next.js 15 nutrition tracker. All data stored locally via IndexedDB (Dexie).

## Stack
- Next.js 15 App Router, TypeScript strict
- Tailwind CSS v4 — avoid arbitrary values like `md:pl-[220px]`, use CSS classes in `globals.css` instead
- Zustand + persist for settings, TanStack Query v5 for data, Dexie for IndexedDB
- Recharts for charts
- Fonts: `Outfit` (sans, `--font-sans`) + `Cormorant Garamond` (serif, `--font-serif`) via `next/font`

## Dev
```bash
npm run dev   # http://localhost:3000
```

## Key files
- `src/app/globals.css` — all themes + utility classes (`.card`, `.desktop-grid`, `.meals-grid`, `.stats-grid`, `.num`, `.lbl`, `.card-sweep`, `.liquid-glass`, `.liquid-glass-sm`)
- `src/store/settings.ts` — theme state (`obsidian` | `champagne` | `glass` | `midnight`) + `onboardingDone`
- `src/store/add-food.ts` — global FAB sheet state + active date sync (`useAddFoodStore`)
- `src/hooks/use-db.ts` — all data hooks
- `src/hooks/use-swipe.ts` — touch swipe detection hook
- `src/lib/db/adapters/localFile.ts` — Dexie adapter + seed data
- `src/components/add-food-sheet.tsx` — global add food bottom sheet (Custom Food + Quick Add tabs)
- `src/components/layout/swipe-layout.tsx` — page-level swipe navigation wrapper
- `src/components/layout/glass-filter.tsx` — global SVG `#lg-turbulence` filter (renders only when theme="glass")
- `src/components/layout/onboarding-gate.tsx` — shows onboarding wizard on first launch
- `src/components/onboarding.tsx` — 8-step onboarding wizard (name → basics → body → activity → goal → TDEE review → theme → ready)

## Layout
- Mobile: bottom nav (`bottom-nav.tsx`) — Home · Progress · FAB · Foods · Goals
- Desktop (≥768px): fixed 220px left sidebar (`top-nav.tsx`), content offset via `.mobile-layout` padding-left
- Two-column page grids: `.desktop-grid` / `.meals-grid` / `.stats-grid` — in `globals.css`
- Page swipe order: `/` → `/analytics` → `/library` → `/goals`

## Navigation & date
- FAB opens `GlobalAddFoodSheet` from anywhere; logs to the currently active date
- Active date is synced to `useAddFoodStore.setActiveDate` from dashboard + log page
- Dashboard ring card: swipe left = past, swipe right = future (±1 year cap)
- Log page has a week-strip date picker (tap day, arrow through weeks)
- `mealFromTime()` in `add-food.ts` auto-selects meal based on time of day

## Add food sheet
- Default tab: **Custom Food** (first-time users) or **Quick Add** (returning users)
- Quick Add shows foods previously logged for the current meal type
- Custom Food: name + amount + unit dropdown + macro inputs → creates food + logs entry
- Meal buttons use `all:"unset"` to avoid browser default styles fighting centering

## Themes
`data-theme` on `<html>`. CSS vars: `--accent`, `--accent-dim`, `--bg-card`, `--text-primary`, etc.
Four themes: `obsidian` (OLED gold), `champagne` (daytime), `glass` (liquid glass), `midnight` (blue-tinted dark).
- `.num` class → Cormorant Garamond serif (used for all large numbers)
- `.lbl` class → 8px uppercase letter-spaced label
- `.card::before` → top shine line (overridden to animated water sheen in glass theme)
- `.card-sweep` → goldSweep animation (disabled in glass theme)

### Glass theme specifics
- `<GlassFilter />` in layout renders a fixed `width:0; height:0` SVG with `#lg-turbulence` (feTurbulence + feDisplacementMap, animated)
- `backdrop-filter: url(#lg-turbulence) blur(3px) saturate(220%)` on every `.card` — low blur = transparent liquid, not frosted fog
- `[data-theme="glass"] body` has vivid colour blobs (blue/purple/teal/orange) that glass refracts
- `.liquid-glass` / `.liquid-glass-sm` — standalone glass classes for elements that aren't `.card` (e.g. home page ring, macro pills, water card)
- All `.card`, `.card-sm`, `.sheet`, `.input`, `.progress-track`, `.btn-primary` get glass overrides automatically via CSS selectors

## Style rules
- No comments unless the why is non-obvious
- Inline styles for one-off layout, CSS classes for reusable patterns
- No mock data — everything reads from IndexedDB
- Bottom nav always `#161A1F` background with white icons (theme-independent)
- Use `all:"unset"` on buttons when browser defaults fight layout centering
