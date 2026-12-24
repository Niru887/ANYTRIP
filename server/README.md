# Adaptive Itinerary — API Server

Express + SQLite backend for the group trip planner. **The same engine files that run in the browser** (`js/engines/route.js`, `transport.js`, `itinerary.js`, `conflict.js`, `replan.js`) are loaded in Node via the bridge in `engines.js` — zero code duplication, the server is the authoritative re-planner.

## Run

```bash
cd server
npm install
npm start        # → http://localhost:3000  (serves the frontend too)
npm run dev      # auto-restart on changes (node --watch)
```

Requires **Node 22.5+** (uses the built-in `node:sqlite` — no native dependencies).

## Architecture

```
browser (offline-first)                 server (durable truth)
┌────────────────────────┐   PUT /state   ┌──────────────────────┐
│ engines (same files)   │ ─────────────▶ │ engines (same files) │
│ localStorage (cache)   │                │ SQLite (app.db)      │
└────────────────────────┘                └──────────────────────┘
```

- The frontend stays fully functional offline (localStorage).
- When the server is reachable, every UI `commit()` also syncs the active trip (`js/core/api.js`).
- The REST API exposes the engine pipeline for a future thin client / mobile app.
- System messages (🎉 trip created, 🔄 plan updated, 🗳 votes…) emitted by engine code are captured by the bridge's bus and persisted as chat messages.

## REST API

| Method & path | Body | Description |
|---|---|---|
| `GET /api/health` | — | liveness + DB stats |
| `GET /api/city` | — | curated places, members, currency |
| `GET /api/places/:placeId` | — | one place (full profile) |
| `GET /api/trips` | — | trip list with counts |
| `POST /api/trips` | `{name, startDate?, days?, budget, memberIds}` | create (validates members + budget) |
| `GET /api/trips/:id` | — | full trip state (frontend-shaped) |
| `PUT /api/trips/:id/state` | `{state: <trip>}` | offline-first full-state sync |
| `DELETE /api/trips/:id` | — | delete trip + children |
| `POST /api/trips/:id/items` | `{placeId, priority?, memberId?}` | add place → auto-scheduled |
| `DELETE /api/trips/:id/items/:itemId` | — | remove + re-schedule |
| `POST /api/trips/:id/clock` | `{action: 'start' \| 'advance', minutes?}` | day clock (R1 auto-complete) |
| `POST /api/trips/:id/disruptions/propose` | `{type, payload, reportedBy?}` | **engine re-plan** — returns diff, persists nothing |
| `POST /api/trips/:id/disruptions/apply` | `{disruption, decisions}` | server recomputes the entire proposal, applies your decisions, persists, notifies chat |
| `POST /api/trips/:id/votes` | `{placeId, memberId}` | open vote (member guard) |
| `POST /api/trips/:id/votes/:voteId/cast` | `{memberId, choice}` | vote; auto-closes when all voted |
| `POST /api/trips/:id/votes/:voteId/close` | — | force close (majority rules) |
| `POST /api/trips/:id/messages` | `{memberId, text}` | chat message (member guard) |
| `POST /api/trips/:id/expenses` | `{paidBy, amount, category?, note?, among?}` | equal-split expense + bus notify |
| `GET /api/trips/:id/expenses/summary` | — | balances + minimum settlements |

Validation rules (mirrored from the frontend): ≥1 member, budget > 0, amount > 0, members must belong to the trip, disruption payload shape, day must be started before proposing.

## Database

SQLite file at `server/data/app.db` (WAL mode). Schema = the ER diagram from `docs/03-blueprint.md`:

`trips · trip_members · itinerary_items · disruptions · messages · votes · vote_choices · expenses`

Places stay in the static city dataset (`js/data/jaipur.js`) — one file per city, shared by both worlds. Adding a city = adding one data file (no DB migration).

## Design notes

- **Scoped static serving**: only `/css` and `/js` are served — the project root is never exposed (no source code, no SQLite file downloads).
- **Transactional persistence**: `saveTrip` runs in a BEGIN/COMMIT/ROLLBACK transaction — a malformed payload rolls back the child deletes, so failed writes can never wipe existing data.
- **Trust boundary on apply**: the client submits only `{ disruption, decisions }`; the server recomputes the entire proposal (changes, costs, summary) from DB state, so submitted costs and diffs cannot be spoofed.
- **Full-state validation**: `PUT /state` enforces the same rules as the UI (budget > 0, valid members, valid places, sane times) before anything touches the DB.
- **Bus capture**: `App.bus.post` in engine code → in-memory queue → drained into `messages` after each mutation.
- **Dev CORS allowlist**: same-origin, localhost variants, and `file://` pages only — not wide open.
