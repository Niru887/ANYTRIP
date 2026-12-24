/* ═══════════════════════════════════════════════════════════
   ENGINE BRIDGE — loads the browser engine files in Node.
   The engine files attach to a global `App` object; the server
   provides the helpers they expect (normally created by the
   browser's store.js), plus a message-capturing notification bus.
   Zero code duplication: the SAME files run in both worlds.     ═ */

const { CITY, MEMBERS } = require('../js/data/jaipur.js');
const { TAMILNADU } = require('../js/data/tamilnadu.js');

// globals must exist BEFORE regions.js loads (it reads CITY/TAMILNADU
// as bare identifiers — same files, browser shares them via script scope)
global.App = global.App || {};
global.CITY = CITY;
global.TAMILNADU = TAMILNADU;
global.MEMBERS = MEMBERS;

const { REGIONS, REGION_BY_ID, regionOfTrip, allPlaces } = require('../js/data/regions.js');
global.REGIONS = REGIONS;

/* ---- helpers the engines expect (mirror of js/core/store.js) ---- */
App.uid = (p) => p + Math.random().toString(36).slice(2, 9);
App.fmtTime = (min) => {
  const m = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(m / 60), mm = m % 60;
  const am = h < 12 ? 'AM' : 'PM', hh = h % 12 === 0 ? 12 : h % 12;
  return hh + ':' + String(mm).padStart(2, '0') + ' ' + am;
};
App.fmtDur = (min) => (min >= 60 ? Math.floor(min / 60) + 'h' + (min % 60 ? ' ' + (min % 60) + 'm' : '') : min + 'm');
App.fmtRs = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
App.placeById = (id) => allPlaces().find(p => p.id === id) || null;   // global pool — all regions
App.regionOf = regionOfTrip;
App.memberById = (id) => MEMBERS.find(m => m.id === id) || null;
App.trip = () => null;   // state lives in SQLite, not memory
App.toast = () => {};    // no DOM on the server

/* ---- notification bus: system messages are captured, not posted ----
   Route handlers drain this queue into the messages table after
   every engine call that can emit (replan.apply, votes, expenses). */
const busQueue = [];
App.bus = { post: (icon, text) => busQueue.push({ icon: icon || '🔔', text }) };
function drainBus(trip) {
  const drained = [];
  while (busQueue.length) {
    const m = busQueue.shift();
    const msg = { id: App.uid('msg_'), memberId: null, type: 'system', icon: m.icon, text: m.text, at: Date.now() };
    trip.messages.push(msg);
    drained.push(msg);
  }
  return drained;
}
/* discard queued messages (used when a request fails — stale posts must
   never leak into the next unrelated trip) */
function clearBus() { busQueue.length = 0; }

/* ---- load the SHARED engine files (identical files the browser runs) ---- */
const ENGINE_FILES = [
  '../js/engines/route.js',
  '../js/engines/transport.js',
  '../js/engines/itinerary.js',
  '../js/engines/conflict.js',
  '../js/engines/replan.js',
  '../js/services/expenses.js',   // balances + settlements (pure, trip passed in)
];
for (const f of ENGINE_FILES) require(f);

module.exports = { App, CITY, TAMILNADU, REGIONS, REGION_BY_ID, regionOfTrip, allPlaces, MEMBERS, drainBus, clearBus };
