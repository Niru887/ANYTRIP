/* ═══════════════════════════════════════════════════════════
   DB LAYER — SQLite via Node's built-in `node:sqlite` (v22.5+).
   Schema mirrors the ER diagram in docs/03-blueprint.md.
   Places stay in the static city dataset (jaipur.js); everything
   trip-scoped lives here relationally.                              ═ */

const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');
const { App } = require('./engines.js');

const DATA_DIR = path.join(__dirname, 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_FILE = process.env.DB_FILE || path.join(DATA_DIR, 'app.db');

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA journal_mode = WAL;');

/* ── legacy migration: old global members table → trip-scoped (v1) ── */
{
  const cols = db.prepare('PRAGMA table_info(members)').all();
  if (cols.length && !cols.some(c => c.name === 'trip_id')) {
    // old shape without trip_id — crews get re-synced from clients on next commit
    db.exec('DROP TABLE members');
  }
}

/* ─────────── schema (idempotent) ─────────── */
db.exec(`
CREATE TABLE IF NOT EXISTS members (
  trip_id TEXT NOT NULL,
  id      TEXT NOT NULL,
  name    TEXT NOT NULL,
  color   TEXT,
  role    TEXT,
  PRIMARY KEY (trip_id, id)   -- trip-scoped: crews can never overwrite each other
);

CREATE TABLE IF NOT EXISTS trips (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  city         TEXT NOT NULL DEFAULT 'jaipur',
  start_date   TEXT,
  days         INTEGER NOT NULL DEFAULT 1,
  budget       REAL NOT NULL,
  clock        INTEGER,
  day_active   INTEGER NOT NULL DEFAULT 0,
  created_at   INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS trip_members (
  trip_id   TEXT NOT NULL,
  member_id TEXT NOT NULL,
  PRIMARY KEY (trip_id, member_id)
);

CREATE TABLE IF NOT EXISTS itinerary_items (
  id         TEXT PRIMARY KEY,
  trip_id    TEXT NOT NULL,
  place_id   TEXT NOT NULL,
  day        INTEGER NOT NULL DEFAULT 0,
  start_time INTEGER,
  status     TEXT NOT NULL DEFAULT 'planned',
  priority   TEXT NOT NULL DEFAULT 'nice',
  added_via  TEXT DEFAULT 'manual'
);

CREATE TABLE IF NOT EXISTS disruptions (
  id          TEXT PRIMARY KEY,
  trip_id     TEXT NOT NULL,
  type        TEXT NOT NULL,
  payload     TEXT NOT NULL,
  day         INTEGER NOT NULL DEFAULT 0,
  reported_by TEXT,
  at          INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id        TEXT PRIMARY KEY,
  trip_id   TEXT NOT NULL,
  member_id TEXT,
  type      TEXT NOT NULL DEFAULT 'user',
  icon      TEXT,
  text      TEXT NOT NULL,
  at        INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS votes (
  id         TEXT PRIMARY KEY,
  trip_id    TEXT NOT NULL,
  place_id   TEXT NOT NULL,
  created_by TEXT,
  status     TEXT NOT NULL DEFAULT 'open',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vote_choices (
  vote_id   TEXT NOT NULL,
  member_id TEXT NOT NULL,
  choice    TEXT NOT NULL,
  PRIMARY KEY (vote_id, member_id)
);

CREATE TABLE IF NOT EXISTS expenses (
  id         TEXT PRIMARY KEY,
  trip_id    TEXT NOT NULL,
  paid_by    TEXT NOT NULL,
  amount     REAL NOT NULL,
  category   TEXT,
  note       TEXT,
  split_type TEXT NOT NULL DEFAULT 'equal',
  among      TEXT NOT NULL,
  shares     TEXT NOT NULL,
  at         INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_items_trip  ON itinerary_items(trip_id);
CREATE INDEX IF NOT EXISTS idx_msgs_trip   ON messages(trip_id);
CREATE INDEX IF NOT EXISTS idx_votes_trip  ON votes(trip_id);
CREATE INDEX IF NOT EXISTS idx_exps_trip   ON expenses(trip_id);
CREATE INDEX IF NOT EXISTS idx_disr_trip   ON disruptions(trip_id);
`);

/* ─────────── hydrate: DB rows → frontend-shaped trip object ─────────── */
function hydrateTrip(tripId) {
  const row = db.prepare('SELECT * FROM trips WHERE id = ?').get(tripId);
  if (!row) return null;

  const trip = {
    id: row.id,
    name: row.name,
    city: row.city,
    startDate: row.start_date,
    days: row.days,
    budget: row.budget,
    clock: row.clock ?? null,
    dayActive: row.day_active,
    createdAt: row.created_at,
    memberIds: db.prepare('SELECT member_id FROM trip_members WHERE trip_id = ?').all(tripId).map(r => r.member_id),
    members: db.prepare('SELECT id, name, color, role FROM members WHERE trip_id = ?').all(tripId),
    items: db.prepare('SELECT * FROM itinerary_items WHERE trip_id = ? ORDER BY start_time IS NULL, start_time').all(tripId)
      .map(r => ({ id: r.id, placeId: r.place_id, day: r.day, startTime: r.start_time ?? null,
                   status: r.status, priority: r.priority, addedVia: r.added_via })),
    disruptions: db.prepare('SELECT * FROM disruptions WHERE trip_id = ? ORDER BY at').all(tripId)
      .map(r => ({ id: r.id, type: r.type, payload: JSON.parse(r.payload), day: r.day,
                   reportedBy: r.reported_by, at: r.at })),
    messages: db.prepare('SELECT * FROM messages WHERE trip_id = ? ORDER BY at').all(tripId)
      .map(r => ({ id: r.id, memberId: r.member_id, type: r.type, icon: r.icon, text: r.text, at: r.at })),
    votes: (() => {
      const voteRows = db.prepare('SELECT * FROM votes WHERE trip_id = ? ORDER BY created_at').all(tripId);
      const choiceRows = db.prepare(
        'SELECT vote_id, member_id, choice FROM vote_choices WHERE vote_id IN (SELECT id FROM votes WHERE trip_id = ?)'
      ).all(tripId);   // one query for all votes — no N+1
      const byVote = {};
      choiceRows.forEach(c => { (byVote[c.vote_id] = byVote[c.vote_id] || {})[c.member_id] = c.choice; });
      return voteRows.map(r => ({
        id: r.id, placeId: r.place_id, createdBy: r.created_by, status: r.status, createdAt: r.created_at,
        choices: byVote[r.id] || {},
      }));
    })(),
    expenses: db.prepare('SELECT * FROM expenses WHERE trip_id = ? ORDER BY at').all(tripId)
      .map(r => ({ id: r.id, paidBy: r.paid_by, amount: r.amount, category: r.category, note: r.note,
                   splitType: r.split_type, among: JSON.parse(r.among), shares: JSON.parse(r.shares), at: r.at })),
  };
  return trip;
}

/* ─────────── persist: full trip object → DB (snapshot write) ───────────
   Children are replaced wholesale — idempotent and always consistent
   with the engine-computed state the caller holds in memory.
   Wrapped in a transaction: a failed insert (bad row) rolls back the
   deletes too, so a malformed sync can never wipe existing data.     */
function saveTrip(trip) {
  if (!trip || !trip.id) throw new Error('saveTrip: trip.id required');

  db.exec('BEGIN');
  try {
    const upsertTrip = db.prepare(`
      INSERT INTO trips (id, name, city, start_date, days, budget, clock, day_active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name, city = excluded.city, start_date = excluded.start_date,
        days = excluded.days, budget = excluded.budget, clock = excluded.clock,
        day_active = excluded.day_active, created_at = excluded.created_at
    `);
    upsertTrip.run(trip.id, String(trip.name ?? 'Untitled'), trip.city ?? 'jaipur',
      trip.startDate ?? null, trip.days ?? 1, Number(trip.budget ?? 0),
      trip.clock ?? null, trip.dayActive ?? 0, trip.createdAt ?? Date.now());

    const dels = [
      'DELETE FROM trip_members WHERE trip_id = ?',
      'DELETE FROM members WHERE trip_id = ?',      // replaced crews must not linger
      'DELETE FROM itinerary_items WHERE trip_id = ?',
      'DELETE FROM disruptions WHERE trip_id = ?',
      'DELETE FROM messages WHERE trip_id = ?',
      'DELETE FROM vote_choices WHERE vote_id IN (SELECT id FROM votes WHERE trip_id = ?)',
      'DELETE FROM votes WHERE trip_id = ?',
      'DELETE FROM expenses WHERE trip_id = ?',
    ].map(sql => db.prepare(sql));
    dels.forEach(s => s.run(trip.id));

    // custom crew members (trip-scoped) — inserted AFTER the deletes
    const insMemberFull = db.prepare('INSERT INTO members (trip_id, id, name, color, role) VALUES (?, ?, ?, ?, ?)');
    const COLOR_RE = /^#[0-9a-f]{3,8}$/i;
    (trip.members || []).forEach(m => insMemberFull.run(trip.id, m.id, String(m.name ?? 'Member'),
      (m.color && COLOR_RE.test(m.color)) ? m.color : '#4c8dff', m.role || ''));

    const insMember = db.prepare('INSERT INTO trip_members (trip_id, member_id) VALUES (?, ?)');
    (trip.memberIds || []).forEach(m => insMember.run(trip.id, m));

    const insItem = db.prepare('INSERT INTO itinerary_items (id, trip_id, place_id, day, start_time, status, priority, added_via) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    (trip.items || []).forEach(it => insItem.run(it.id, trip.id, it.placeId, it.day ?? 0,
      it.startTime ?? null, it.status ?? 'planned', it.priority ?? 'nice', it.addedVia ?? 'manual'));

    const insDisr = db.prepare('INSERT INTO disruptions (id, trip_id, type, payload, day, reported_by, at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    (trip.disruptions || []).forEach(d => insDisr.run(d.id, trip.id, d.type, JSON.stringify(d.payload),
      d.day ?? 0, d.reportedBy ?? null, d.at ?? Date.now()));

    const insMsg = db.prepare('INSERT INTO messages (id, trip_id, member_id, type, icon, text, at) VALUES (?, ?, ?, ?, ?, ?, ?)');
    (trip.messages || []).forEach(m => insMsg.run(m.id, trip.id, m.memberId ?? null, m.type ?? 'user',
      m.icon ?? null, String(m.text ?? ''), m.at ?? Date.now()));

    const insVote = db.prepare('INSERT INTO votes (id, trip_id, place_id, created_by, status, created_at) VALUES (?, ?, ?, ?, ?, ?)');
    const insChoice = db.prepare('INSERT INTO vote_choices (vote_id, member_id, choice) VALUES (?, ?, ?)');
    (trip.votes || []).forEach(v => {
      insVote.run(v.id, trip.id, v.placeId, v.createdBy ?? null, v.status ?? 'open', v.createdAt ?? Date.now());
      Object.entries(v.choices || {}).forEach(([mid, choice]) => insChoice.run(v.id, mid, choice));
    });

    const insExp = db.prepare('INSERT INTO expenses (id, trip_id, paid_by, amount, category, note, split_type, among, shares, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    (trip.expenses || []).forEach(e => insExp.run(e.id, trip.id, e.paidBy, Number(e.amount ?? 0),
      e.category ?? 'other', e.note ?? '', e.splitType ?? 'equal',
      JSON.stringify(e.among || []), JSON.stringify(e.shares || {}), e.at ?? Date.now()));

    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

function deleteTrip(tripId) {
  db.exec('BEGIN');
  try {
    ['trip_members', 'itinerary_items', 'disruptions', 'messages', 'expenses', 'members'].forEach(t =>
      db.prepare(`DELETE FROM ${t} WHERE trip_id = ?`).run(tripId));
    db.prepare('DELETE FROM vote_choices WHERE vote_id IN (SELECT id FROM votes WHERE trip_id = ?)').run(tripId);
    db.prepare('DELETE FROM votes WHERE trip_id = ?').run(tripId);
    db.prepare('DELETE FROM trips WHERE id = ?').run(tripId);
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

function listTrips() {
  return db.prepare(`
    SELECT t.id, t.name, t.city, t.days, t.budget, t.clock, t.created_at,
      (SELECT COUNT(*) FROM itinerary_items i WHERE i.trip_id = t.id AND i.status != 'dropped') AS places,
      (SELECT COUNT(*) FROM disruptions d WHERE d.trip_id = t.id) AS disruptions,
      (SELECT COUNT(*) FROM trip_members m WHERE m.trip_id = t.id) AS members
    FROM trips t ORDER BY t.created_at DESC
  `).all();
}

/* sanity self-test used at boot */
function ping() {
  const r = db.prepare('SELECT COUNT(*) AS n FROM trips').get();
  return { ok: true, trips: r.n, file: DB_FILE };
}

module.exports = { db, hydrateTrip, saveTrip, deleteTrip, listTrips, ping, App };
