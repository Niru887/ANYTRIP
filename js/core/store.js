/* ============ Core Store — state, persistence, notification bus ============ */

const App = window.App = {};

const LS_KEY = 'adaptive-itinerary-v2';

App.state = loadState() || {
  trips: [],
  activeTripId: null,
  activeMemberId: 'm1',
  ui: { view: 'home', unread: 0, proposal: null },
};

function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(LS_KEY));
    if (s) return s;
    // migrate from v1
    const old = JSON.parse(localStorage.getItem('adaptive-itinerary-v1'));
    if (old) { localStorage.setItem(LS_KEY, JSON.stringify(old)); return old; }
  } catch (e) { /* fresh start */ }
  return null;
}
function saveState() {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(App.state));
  } catch (e) {
    // storage quota exceeded or blocked — app keeps running in memory
    if (window.console) console.warn('saveState skipped:', e.message);
  }
}
function commit() {
  saveState();
  if (App.api && App.api.sync) App.api.sync();   // durable copy on the server, when reachable
  if (App.render) App.render();
}

/* ---------- helpers ---------- */
App.uid = (p) => p + Math.random().toString(36).slice(2, 9);
App.fmtTime = (min) => {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  const am = h < 12 ? 'AM' : 'PM', hh = h % 12 === 0 ? 12 : h % 12;
  return hh + ':' + String(mm).padStart(2, '0') + ' ' + am;
};
App.fmtDur = (min) => (min >= 60 ? Math.floor(min / 60) + 'h' + (min % 60 ? ' ' + (min % 60) + 'm' : '') : min + 'm');
App.fmtRs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
App.memberById = (id) => {
  // custom crew first (trip-scoped), then the default roster
  const t = App.trip ? App.trip() : null;
  const own = t && t.members ? t.members.find(m => m.id === id) : null;
  return own || MEMBERS.find(m => m.id === id);
};
App.placeById = (id) => allPlaces().find(p => p.id === id);   // global pool — works across regions
App.regionOf = (trip) => regionOfTrip(trip);                  // region lookup for a trip
App.trip = () => App.state.trips.find(t => t.id === App.state.activeTripId) || null;
App.activeMember = () => App.memberById(App.state.activeMemberId) || MEMBERS[0];

/* ---------- notification bus (system messages → chat) ---------- */
App.bus = {
  post(icon, text) {
    const trip = App.trip();
    if (!trip) return;
    trip.messages.push({
      id: App.uid('msg_'), memberId: null, type: 'system', icon: icon || '🔔', text, at: Date.now(),
    });
    App.state.ui.unread += 1;
  },
};

/* ---------- trip factory ---------- */
App.createTrip = (opts) => {
  // custom crew: members travel WITH the trip (names + colors are yours)
  const members = (opts.members || []).map(m => ({
    id: m.id || App.uid('mem_'),
    name: String(m.name || '').trim() || 'Member',
    color: (/^#[0-9a-f]{3,8}$/i.test(m.color || '')) ? m.color : '#4c8dff',   // color format guard
    role: m.role || '',
  }));
  const trip = {
    id: App.uid('trip_'),
    name: opts.name || 'Untitled Trip',
    city: opts.city || CITY.id,
    startDate: opts.startDate,
    days: opts.days || 1,
    budget: opts.budget || 5000,
    members,
    memberIds: members.map(m => m.id),
    items: [],        // ItineraryItem[]
    votes: [],        // Vote[]
    messages: [],     // Message[]
    expenses: [],     // Expense[]
    disruptions: [],  // Disruption[]
    clock: null,      // minutes from midnight once day starts
    dayActive: 0,
    createdAt: Date.now(),
  };
  App.state.trips.push(trip);
  return trip;
};

/* ---------- toasts ---------- */
App.toast = (text, kind) => {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (kind ? ' ' + kind : '');
  el.textContent = text;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3400);
};
