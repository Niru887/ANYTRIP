/* ═══════════════════════════════════════════════════════════
   ADAPTIVE ITINERARY — API SERVER
   Express + SQLite (node:sqlite). The SAME engine files that run
   in the browser (route/transport/itinerary/conflict/replan) run
   here via the bridge in engines.js — the server is the
   authoritative re-planner; the DB is the durable store.

   Run:  cd server && npm install && npm start
   App:  http://localhost:3000                                  ═ */

const express = require('express');
const cors = require('cors');
const path = require('path');
const { App, CITY, REGIONS, REGION_BY_ID, regionOfTrip, allPlaces, MEMBERS, drainBus, clearBus } = require('./engines.js');
const { hydrateTrip, saveTrip, deleteTrip, listTrips, ping } = require('./db.js');

const app = express();
/* dev CORS allowlist: same-origin requests (no Origin header), localhost
   variants, and file:// pages (Origin: "null") — the 'null' entry is for
   LOCAL file:// testing only: remove it before any public deployment */
const CORS_ALLOW = [/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/, 'null'];
app.use(cors({
  origin: (origin, cb) =>
    cb(null, !origin || CORS_ALLOW.some(a => (typeof a === 'string' ? a === origin : a.test(origin)))),
}));
app.use(express.json({ limit: '2mb' }));

/* ─────────── helpers ─────────── */
const VALID_DISRUPTIONS = ['delay', 'closure', 'weather'];

/* trip-scoped member lookup — custom crews live on the trip */
function memberOf(trip, id) {
  return (trip.members || []).find(m => m.id === id) || null;
}

function memberGuard(trip, memberId) {
  if (!memberOf(trip, memberId)) {
    const err = new Error(memberId ? memberId + ' is not a member of this trip' : 'memberId required');
    err.status = 403;
    throw err;
  }
  return true;
}

function validateDisruption(trip, type, payload = {}) {
  if (!VALID_DISRUPTIONS.includes(type)) throw new Error('type must be delay | closure | weather');
  if (type === 'delay') {
    if (!payload.itemId || !trip.items.some(i => i.id === payload.itemId))
      throw new Error('delay needs a valid itemId from this trip');
    if (!Number.isFinite(Number(payload.delta)) || Number(payload.delta) <= 0)
      throw new Error('delay needs { itemId, delta > 0 }');
  }
  if (type === 'closure' && !App.placeById(payload.placeId)) throw new Error('closure needs a valid placeId');
  if (type === 'weather' &&
      (!Number.isFinite(Number(payload.from)) || !Number.isFinite(Number(payload.to)) ||
       !(Number(payload.to) > Number(payload.from))))
    throw new Error('weather needs { from, to } minutes, to > from');
}

const COLOR_RE = /^#[0-9a-f]{3,8}$/i;

/* full-state validation — the trust boundary for synced client state
   (same rules the UI enforces; the client is never trusted) */
function validateState(s) {
  if (!s.name || typeof s.name !== 'string') return 'state.name required';
  if (s.city && !REGION_BY_ID[s.city]) return 'Unknown region: ' + s.city;
  const b = Number(s.budget);
  if (!Number.isFinite(b) || b <= 0) return 'state.budget must be a positive number';
  if (!Array.isArray(s.memberIds) || !s.memberIds.length) return 'state.memberIds must be a non-empty array';
  if (new Set(s.memberIds).size !== s.memberIds.length) return 'Duplicate memberIds are not allowed';
  if (!Array.isArray(s.members) || !s.members.length) return 'state.members must be a non-empty array (custom crew)';
  const seenIds = new Set();
  for (const m of s.members) {
    if (!m.id || !String(m.name || '').trim()) return 'Every crew member needs an id and a name';
    if (seenIds.has(m.id)) return 'Duplicate crew member id: ' + m.id;
    if (m.color && !COLOR_RE.test(m.color)) return 'Invalid member color (expected #rrggbb): ' + m.color;
    seenIds.add(m.id);
  }
  const roster = new Set(s.members.map(m => m.id));
  const stray = s.memberIds.filter(id => !roster.has(id));
  if (stray.length) return 'memberIds reference members missing from state.members: ' + stray.join(', ');
  if (!Array.isArray(s.items)) return 'state.items must be an array';
  const maxMin = 1440 * Math.max(1, Number(s.days) || 1);   // multi-day-ready time bound
  const seenItems = new Set();
  for (const it of s.items) {
    if (!it.id || typeof it.id !== 'string') return 'Every itinerary item needs an id';
    if (seenItems.has(it.id)) return 'Duplicate item id: ' + it.id;
    seenItems.add(it.id);
    if (!App.placeById(it.placeId)) return 'Unknown place in items: ' + it.placeId;
    if (it.startTime != null && (!Number.isFinite(it.startTime) || it.startTime < 0 || it.startTime > maxMin))
      return 'Invalid item startTime (minutes 0–' + maxMin + ')';
  }
  if (Array.isArray(s.votes)) {
    for (const v of s.votes) if (!App.placeById(v.placeId)) return 'Unknown place in votes: ' + v.placeId;
  }
  if (Array.isArray(s.expenses)) {
    const seenExp = new Set();
    for (const e of s.expenses) {
      if (!e.id || seenExp.has(e.id)) return 'Expense ids must be unique';
      seenExp.add(e.id);
      if (!roster.has(e.paidBy)) return 'Expense paidBy must be a trip member';
      if (!Number.isFinite(Number(e.amount)) || Number(e.amount) <= 0)
        return 'Expense amounts must be positive (found ' + e.amount + ')';
      if (!Array.isArray(e.among) || !e.among.length || !e.among.every(id => roster.has(id)))
        return 'Expense among must list trip members';
    }
  }
  return null;
}

/* load → mutate → capture bus messages → persist → respond */
function tripRoute(handler) {
  return (req, res) => {
    const trip = hydrateTrip(req.params.id);
    if (!trip) return res.status(404).json({ error: 'Trip not found' });
    try {
      const result = handler(trip, req, res);
      drainBus(trip);          // engine-emitted system messages → trip.messages
      saveTrip(trip);
      if (!res.headersSent) res.json(result ?? { trip });
    } catch (e) {
      clearBus();              // stale posts must not leak into another trip
      res.status(e.status || 400).json({ error: e.message });
    }
  };
}

/* ─────────── health & city ─────────── */
app.get('/api/health', (req, res) => res.json({ ok: true, engine: 'rule-based v1.1', ...ping() }));

app.get('/api/city', (req, res) =>
  res.json({
    regions: REGIONS.map(r => ({ id: r.id, name: r.name, places: r.places.length, currency: r.currency })),
    places: allPlaces(),   // full pool for API consumers
    members: MEMBERS,
  }));

app.get('/api/places/:placeId', (req, res) => {
  const place = App.placeById(req.params.placeId);
  if (!place) return res.status(404).json({ error: 'Place not found' });
  res.json(place);
});

/* ─────────── trips ─────────── */
app.get('/api/trips', (req, res) => res.json({ trips: listTrips() }));

app.post('/api/trips', (req, res) => {
  const { name, startDate, days, budget, members, city } = req.body || {};
  if (!name || !String(name).trim()) return res.status(400).json({ error: 'Trip name required' });
  const region = REGION_BY_ID[city] || CITY;   // region picker — defaults to Jaipur
  if (city && !REGION_BY_ID[city]) return res.status(400).json({ error: 'Unknown region: ' + city });

  // custom crew: [{ name, color?, role? }] → full member objects
  let crew = Array.isArray(members)
    ? members.map(m => ({
        id: App.uid('mem_'),
        name: String(m?.name || '').trim(),
        color: m?.color || '#4c8dff',
        role: m?.role || '',
      }))
    : [];
  // backward compatibility: memberIds referencing the default roster
  if (!crew.length && Array.isArray(req.body?.memberIds)) {
    const ids = [...new Set(req.body.memberIds.map(String))];
    const unknown = ids.filter(id => !MEMBERS.some(m => m.id === id));
    if (unknown.length) return res.status(400).json({ error: 'Unknown members: ' + unknown.join(', ') });
    crew = ids.map(id => MEMBERS.find(m => m.id === id));
  }
  crew = crew.filter(m => m.name);
  if (!crew.length) return res.status(400).json({ error: 'At least one named crew member required' });

  const b = Number(budget);
  if (!b || b <= 0) return res.status(400).json({ error: 'Budget must be a positive number' });

  const trip = {
    id: App.uid('trip_'), name: String(name).trim(), city: region.id,
    startDate: startDate || null, days: Math.max(1, Number(days) || 1), budget: b,
    clock: null, dayActive: 0, createdAt: Date.now(),
    members: crew, memberIds: crew.map(m => m.id),
    items: [], votes: [], messages: [], expenses: [], disruptions: [],
  };
  App.bus.post('🎉', 'Trip created: ' + trip.name + ' · budget ' + App.fmtRs(trip.budget) +
    ' · crew: ' + crew.map(m => m.name).join(', '));
  drainBus(trip);
  saveTrip(trip);
  res.status(201).json({ trip });
});

app.get('/api/trips/:id', (req, res) => {
  const trip = hydrateTrip(req.params.id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  res.json({ trip });
});

/* full-state sync from the offline-first frontend (localStorage = cache,
   this endpoint = durable server copy) — state is fully validated,
   the client is never trusted */
app.put('/api/trips/:id/state', (req, res) => {
  const state = req.body && req.body.state;
  if (!state || typeof state !== 'object' || !Array.isArray(state.items)) {
    return res.status(400).json({ error: 'Body must be { state: <trip object> }' });
  }
  const invalid = validateState(state);
  if (invalid) return res.status(400).json({ error: invalid });
  state.id = req.params.id;                 // route is authoritative
  if (!state.createdAt) state.createdAt = Date.now();
  try {
    saveTrip(state);
    res.json({ ok: true, synced: state.id });
  } catch (e) {
    res.status(400).json({ error: 'Invalid state: ' + e.message });
  }
});

app.delete('/api/trips/:id', (req, res) => {
  const trip = hydrateTrip(req.params.id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  deleteTrip(req.params.id);
  res.json({ ok: true, deleted: req.params.id });
});

/* ─────────── itinerary items (F2) ─────────── */
app.post('/api/trips/:id/items', tripRoute((trip, req) => {
  const { placeId, priority } = req.body || {};
  if (!App.placeById(placeId)) throw new Error('Unknown placeId');
  const r = App.itinerary.addPlace(trip, placeId, { priority: priority === 'must' ? 'must' : 'nice' });
  if (!r.ok) throw new Error(r.reason);
  App.bus.post('📍', (memberOf(trip, req.body?.memberId)?.name || 'A member') +
    ' added ' + App.placeById(placeId).name + ' to the itinerary');
  return { item: r.item, trip };
}));

app.delete('/api/trips/:id/items/:itemId', tripRoute((trip, req) => {
  // R1 enforced server-side too — use the engine's removeItem (guards completed)
  const r = App.itinerary.removeItem(trip, req.params.itemId);
  if (r && r.ok === false) { const e = new Error(r.reason); e.status = 409; throw e; }
  return { trip };
}));

/* ─────────── day clock (start / advance — R1 auto-complete) ─────────── */
app.post('/api/trips/:id/clock', tripRoute((trip, req) => {
  const { action, minutes } = req.body || {};
  if (action === 'start') {
    trip.clock = App.itinerary.DAY_START;
  } else if (action === 'advance') {
    if (!Number(minutes) || minutes <= 0) throw new Error('minutes must be positive');
    if (trip.clock == null) throw new Error('Day not started — call { action: "start" } first');
    App.itinerary.advanceClock(trip, Number(minutes));
  } else {
    throw new Error('action must be "start" or "advance"');
  }
  return { clock: trip.clock, trip };
}));

/* ─────────── disruptions: propose (F3+F4+F5, read-only) ─────────── */
app.post('/api/trips/:id/disruptions/propose', (req, res) => {
  const trip = hydrateTrip(req.params.id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  try {
    const { type, payload = {}, reportedBy } = req.body || {};
    validateDisruption(trip, type, payload);
    if (trip.clock == null) throw new Error('Day not started — POST /clock { action: "start" } first');

    const disruption = {
      id: App.uid('dis_'), type, payload, day: trip.dayActive,
      reportedBy: reportedBy ?? null, at: Date.now(),
    };
    const proposal = App.replan.propose(trip, disruption);
    res.json({ disruption, proposal });   // nothing persisted — apply decides
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* ─────────── disruptions: apply (F5+F7 — persists + notifies) ───────────
   TRUST BOUNDARY: the client sends only the { disruption, decisions } —
   the ENTIRE proposal (changes, costs, summary) is recomputed here from
   DB state, so submitted costs/diffs can never be spoofed.            */
app.post('/api/trips/:id/disruptions/apply', tripRoute((trip, req) => {
  const { disruption, decisions = {} } = req.body || {};
  if (!disruption || typeof disruption !== 'object') throw new Error('Body needs { disruption, decisions? }');
  validateDisruption(trip, disruption.type, disruption.payload || {});
  if (trip.clock == null) throw new Error('Day not started — the disruption window is in the past');
  // default the id for custom API clients (the frontend + /propose always send one)
  disruption.id = disruption.id || App.uid('dis_');

  const proposal = App.replan.propose(trip, disruption);   // server-computed, always
  for (const [itemId, d] of Object.entries(decisions)) {
    if (!proposal.changes.some(c => c.itemId === itemId))
      throw new Error('Decision for unknown item: ' + itemId);
    if (d && d.decision && !['accept', 'reject'].includes(d.decision))
      throw new Error('decision must be "accept" or "reject"');
    if (d && d.tweakTo != null && (!Number.isFinite(d.tweakTo) || d.tweakTo < 0 || d.tweakTo > 1440))
      throw new Error('tweakTo out of range (minutes 0–1440)');
  }
  proposal.decisions = decisions;
  App.replan.apply(trip, proposal, decisions);
  return { trip };
}));

/* ─────────── votes (F16) ─────────── */
app.post('/api/trips/:id/votes', tripRoute((trip, req) => {
  const { placeId, memberId } = req.body || {};
  memberGuard(trip, memberId);
  if (!App.placeById(placeId)) throw new Error('Unknown placeId');
  if (trip.votes.some(v => v.placeId === placeId && v.status === 'open'))
    throw new Error('A vote for this place is already open');
  const vote = {
    id: App.uid('vote_'), placeId, createdBy: memberId,
    choices: {}, status: 'open', createdAt: Date.now(),
  };
  trip.votes.push(vote);
  App.bus.post('🗳️', memberOf(trip, memberId).name + ' proposed ' + App.placeById(placeId).name +
    ' — vote in the Voting Room');
  return { vote, trip };
}));

app.post('/api/trips/:id/votes/:voteId/cast', tripRoute((trip, req) => {
  const { memberId, choice } = req.body || {};
  memberGuard(trip, memberId);
  const vote = trip.votes.find(v => v.id === req.params.voteId);
  if (!vote) { const e = new Error('Vote not found'); e.status = 404; throw e; }
  if (vote.status !== 'open') throw new Error('Vote already closed');
  if (!['yes', 'no'].includes(choice)) throw new Error('choice must be "yes" or "no"');
  vote.choices[memberId] = choice;
  if (trip.memberIds.every(id => vote.choices[id])) closeVote(trip, vote);
  return { vote, trip };
}));

app.post('/api/trips/:id/votes/:voteId/close', tripRoute((trip, req) => {
  const vote = trip.votes.find(v => v.id === req.params.voteId);
  if (!vote) { const e = new Error('Vote not found'); e.status = 404; throw e; }
  if (vote.status === 'open') closeVote(trip, vote);
  return { vote, trip };
}));

function closeVote(trip, vote) {
  let yes = 0, no = 0;
  Object.values(vote.choices).forEach(c => (c === 'yes' ? yes++ : no++));
  vote.status = yes > no ? 'won' : 'lost';
  const place = App.placeById(vote.placeId);
  App.bus.post(vote.status === 'won' ? '✅' : '❌',
    'Vote result — ' + place.name + ': ' + yes + '👍 / ' + no + '👎 — ' +
    (vote.status === 'won' ? 'WINS, add it to the itinerary' : 'loses, dropped from consideration'));
}

/* ─────────── chat (F15) ─────────── */
app.post('/api/trips/:id/messages', tripRoute((trip, req) => {
  const { memberId, text } = req.body || {};
  memberGuard(trip, memberId);
  if (!text || !String(text).trim()) throw new Error('text required');
  const msg = {
    id: App.uid('msg_'), memberId, type: 'user', text: String(text).trim(), at: Date.now(),
  };
  trip.messages.push(msg);
  return { message: msg, trip };
}));

/* ─────────── expenses (F17) ─────────── */
app.post('/api/trips/:id/expenses', tripRoute((trip, req) => {
  const { paidBy, amount, category, note, among } = req.body || {};
  memberGuard(trip, paidBy);
  const amt = Number(amount);
  if (!Number.isFinite(amt) || amt <= 0) throw new Error('amount must be a positive number');
  const splitAmong = [...new Set(                                    // dedupe sharers
    Array.isArray(among) && among.length ? among : trip.memberIds
  )];
  splitAmong.forEach(m => { if (!trip.memberIds.includes(m)) throw new Error('Split member not on trip: ' + m); });

  // paise-accurate equal split: remainder spread one paisa at a time
  const paise = Math.round(amt * 100);
  const each = Math.floor(paise / splitAmong.length);
  const rem = paise - each * splitAmong.length;
  const shares = {};
  splitAmong.forEach((m, i) => { shares[m] = (each + (i < rem ? 1 : 0)) / 100; });

  const exp = {
    id: App.uid('exp_'), paidBy, amount: amt, category: category || 'other',
    note: note || '', splitType: 'equal', among: splitAmong, shares, at: Date.now(),
  };
  trip.expenses.push(exp);
  App.bus.post('💸', memberOf(trip, paidBy).name + ' logged ' + App.fmtRs(amt) +
    ' for ' + exp.category + (note ? ' — ' + note : '') + ' (split equal)');
  return { expense: exp, trip };
}));

app.get('/api/trips/:id/expenses/summary', (req, res) => {
  const trip = hydrateTrip(req.params.id);
  if (!trip) return res.status(404).json({ error: 'Trip not found' });
  const balances = App.expenses.balances(trip);
  const settlements = App.expenses.settlements(trip);
  const total = App.expenses.total(trip);
  res.json({ total, balances, settlements });
});

/* ─────────── static frontend — ONLY frontend assets, never the root ───────────
   Serving the project wholesale would expose server source code
   (server/index.js) and the SQLite database (server/data/app.db).    */
const ROOT = path.join(__dirname, '..');
app.use('/css', express.static(path.join(ROOT, 'css')));
app.use('/js', express.static(path.join(ROOT, 'js')));
app.get('/', (req, res) => res.sendFile(path.join(ROOT, 'index.html')));

/* ─────────── 404 + error handling ─────────── */
app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route: ' + req.method + ' ' + req.path }));
app.use((err, req, res, next) => {
  console.error('[server]', err.message);
  res.status(500).json({ error: 'Internal error: ' + err.message });
});

/* ─────────── boot ─────────── */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('🧭 Adaptive Itinerary API + app → http://localhost:' + PORT);
  console.log('   engine bridge:', 'rule-based v1.1 (shared files with the browser)');
  console.log('   db:', ping().file);
});
