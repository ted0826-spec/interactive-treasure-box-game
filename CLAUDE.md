# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install          # Install dependencies
npm run dev:all      # Start both frontend (port 3000) and backend (port 3001) concurrently
npm run dev          # Frontend only (Vite dev server, auto-opens browser)
npm run dev:server   # Backend only (Express + SQLite, tsx watch)
npm run build        # Production build → ./build directory
```

No test framework is configured.

## Architecture

Full-stack app: React SPA (Vite + SWC + TypeScript) frontend + Express/SQLite backend.

### Frontend (`src/`)

**Entry point:** `src/main.tsx` → wraps `<App>` in `<AuthProvider>` → `src/App.tsx`

**`src/App.tsx`** — game logic:
- 3 boxes, one randomly assigned `hasTreasure: true` on mount via `initializeGame()`
- `openBox(id)`: marks box open, plays audio, adjusts score (+$100 treasure / -$50 skeleton), ends game when treasure found or all boxes opened
- On game end, auto-saves score to backend if user is authenticated (via `scoresApi.save`)
- Animations use the `motion` library (`motion/react`)

**`src/context/AuthContext.tsx`** — `AuthProvider` + `useAuth()` hook. Persists `auth_token` and `auth_user` to `localStorage`. Exposes `login`, `register`, `logout`, `user`, `token`, `isAuthenticated`.

**`src/lib/api.ts`** — thin fetch wrapper (`apiFetch`). Exports `authApi` (register/login) and `scoresApi` (save/getMyScores). All calls go to `/api` which Vite proxies to `http://localhost:3001`.

**`src/components/AuthDialog.tsx`** — login/register dialog (shadcn Dialog + Tabs + react-hook-form).

**`src/components/ScoreHistoryDialog.tsx`** — shows per-user game history and stats (total games, best score, win rate).

**`src/components/ui/`** — 48 pre-built [shadcn/ui](https://ui.shadcn.com/) components (Radix UI + Tailwind). Prefer these for any new UI elements. The `cn()` helper (clsx + tailwind-merge) lives in `src/components/ui/utils.ts`.

**Styling:** Tailwind CSS; CSS variables/theme defined in `src/styles/globals.css`. Path alias `@` resolves to `src/`.

### Backend (`server/`)

Express server on port 3001 with SQLite via `better-sqlite3`.

- **`server/index.ts`** — app entry, mounts `/api/auth` and `/api/scores` routers
- **`server/db.ts`** — SQLite setup (`server/database.sqlite`)
- **`server/routes/auth.ts`** — `POST /api/auth/register`, `POST /api/auth/login` (bcrypt passwords, JWT tokens)
- **`server/routes/scores.ts`** — `POST /api/scores` (save game result), `GET /api/scores/me` (history + stats)
- **`server/middleware/auth.ts`** — JWT verification middleware
- Env var `JWT_SECRET` (via dotenv); `PORT` defaults to 3001
