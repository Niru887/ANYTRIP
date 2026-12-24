/* ═══════════════════════════════════════════════════════════
   API SYNC LAYER (frontend side) — v2
   The app stays offline-first: engines + localStorage keep it
   fully functional with no server. When the backend IS reachable:
   · boot with an empty local cache → trips are PULLED from the server
   · every commit() PUSHES the active trip (server = durable copy)
   · deleting a trip propagates to the server                     ═ */

App.api = {
  base: (location.protocol === 'http:' || location.protocol === 'https:')
    ? ''   // same origin — the server also serves this app statically
    : 'http://localhost:3000',   // opened from disk → default dev server
  enabled: false,
  lastSync: null,

  async check() {
    try {
      const r = await fetch(this.base + '/api/health', { signal: AbortSignal.timeout ? AbortSignal.timeout(2500) : undefined });
      const j = await r.json();
      this.enabled = !!j.ok;
      if (this.enabled) {
        App.toast('Backend online — syncing to server 🗄️', 'green');
        await this.pullIfEmpty();
        this.sync();
        if (App.render) App.render();
      }
    } catch (e) { this.enabled = false; }   // offline → localStorage mode, silent
    return this.enabled;
  },

  /* new browser / incognito with an empty cache → hydrate from the server */
  async pullIfEmpty() {
    if (App.state.trips.length) return;
    try {
      const list = await (await fetch(this.base + '/api/trips')).json();
      const trips = [];
      for (const t of (list.trips || [])) {
        const full = await (await fetch(this.base + '/api/trips/' + t.id)).json();
        if (full.trip) trips.push(full.trip);
      }
      if (trips.length) {
        App.state.trips = trips;
        saveState();
        App.toast('Restored ' + trips.length + ' trip' + (trips.length > 1 ? 's' : '') + ' from the server ☁️', 'green');
      }
    } catch (e) { /* offline — cache mode continues */ }
  },

  /* fire-and-forget full-trip push (called from commit).
     Serialized + coalesced: rapid commits never race — the latest
     state always wins, and PUTs are strictly ordered.              */
  _pending: null,
  _inFlight: false,
  sync() {
    if (!this.enabled) return;
    const trip = App.trip();
    if (!trip) return;
    this._pending = JSON.parse(JSON.stringify(trip));   // latest state snapshot
    if (this._inFlight) return;
    this._flush();
  },
  async _flush() {
    this._inFlight = true;
    try {
      while (this._pending) {
        const state = this._pending;
        this._pending = null;
        const r = await fetch(this.base + '/api/trips/' + state.id + '/state', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state }),
        });
        if (r.ok) this.lastSync = new Date().toLocaleTimeString();
        else console.warn('[sync] failed:', r.status, await r.text().catch(() => ''));   // never silent
      }
    } catch (e) { /* offline — cache mode continues */ }
    this._inFlight = false;
  },

  /* deleting a trip locally also deletes it from the server */
  async remove(tripId) {
    if (!this.enabled) return;
    try { await fetch(this.base + '/api/trips/' + tripId, { method: 'DELETE' }); }
    catch (e) { /* offline — delete stays local; server copy re-syncs on next visit */ }
  },
};

/* probe once at boot */
if (typeof fetch !== 'undefined') App.api.check();
