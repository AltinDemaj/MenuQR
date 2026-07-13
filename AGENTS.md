# AGENTS.md

## Cursor Cloud specific instructions

MenuQR is a single **Next.js 15 (App Router)** application — there is no separate backend, worker, or second product. It uses an embedded **SQLite** database (`better-sqlite3`) and stores uploads on the local filesystem, so no external database/cache service is needed.

### Running / building / checking

Standard scripts live in `package.json`:

- Dev server: `npm run dev` (serves UI + API routes on http://localhost:3000).
- Lint: `npm run lint`.
- Production build: `npm run build` then `npm start` (not needed for normal dev work).
- Typecheck: `npx tsc --noEmit`.

There is **no automated test suite** in this repo (no test runner or `test` script).

### Non-obvious caveats

- **`.env` with `AUTH_SECRET` is mandatory.** The app throws at startup if `AUTH_SECRET` is unset. `.env` is gitignored, so it is not in the repo; the startup update script creates one with a random secret if missing. If you rotate `AUTH_SECRET`, existing `menuqr_session` cookies become invalid (log in again).
- **The SQLite DB and uploads auto-create at runtime.** `data/menu-qr.db` (WAL mode) and `public/uploads/` are created on first DB/upload access; both are gitignored. To reset state, stop the dev server and delete `data/` (and `public/uploads/`).
- **Native modules**: `better-sqlite3` and `sharp` are prebuilt native deps; a normal `npm install` handles them. If they misbehave after a Node upgrade, `rm -rf node_modules && npm install`.
- **Mobile/QR testing** (`npm run dev:lan`, `npm run dev:tunnel`) is optional; the tunnel downloads `cloudflared` on first use and needs outbound network access. Core functionality is fully testable on localhost without it.
- **`businessType` enum** accepted by the API is `restaurant | coffee_bar | bar | cafe | other` (see `src/lib/validations.ts`) — note the underscore in `coffee_bar`.
