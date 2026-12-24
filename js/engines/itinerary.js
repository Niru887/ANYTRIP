/* ============ F2 — Itinerary Engine ============
   Sequential day scheduling with travel legs between items.
   The past is immutable (R1) — completed items never move. */

App.itinerary = {
  DAY_START: 540,   // 09:00
  DAY_END: 1260,    // 21:00

  // items of a day that are still "live" (not dropped), chronological
  // (null startTime = newly added → sorts last, preserving add-order)
  liveItems(trip, day) {
    return trip.items
      .filter(it => it.day === day && it.status !== 'dropped')
      .sort((a, b) => (a.startTime ?? 1e9) - (b.startTime ?? 1e9));
  },

  // travel legs between consecutive live items (uses Transport Advisor — F10)
  legsFor(items, opts) {
    const legs = [];
    const pid = (x) => x.placeId || x.id; // accepts itinerary items or places
    for (let i = 0; i < items.length - 1; i++) {
      const a = App.placeById(pid(items[i]));
      const b = App.placeById(pid(items[i + 1]));
      legs.push(App.transport.recommend(a, b, opts));
    }
    return legs;
  },

  /* Auto-schedule day: 09:00 start (or trip clock if day already active),
     each item = arrive → dwell(duration) → travel to next.
     R1 — the past is immutable: completed and already-started items keep
     their times; the cursor jumps past them instead of rewriting them.
     Opening hours are respected (items never start before place.hours.open). */
  autoSchedule(trip, day) {
    const items = this.liveItems(trip, day);
    let t = this.DAY_START;
    if (trip.clock != null && day === trip.dayActive) t = Math.max(t, trip.clock);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const place = App.placeById(it.placeId);
      if (!place) continue;
      const frozen = it.status === 'completed' ||
        (trip.clock != null && day === trip.dayActive && it.startTime != null && it.startTime < trip.clock);
      if (frozen) {
        t = Math.max(t, it.startTime + place.durationMin);
        continue;
      }
      it.startTime = Math.max(t, place.hours.open);
      t = it.startTime + place.durationMin;
      if (i < items.length - 1) {
        const next = App.placeById(items[i + 1].placeId);
        if (next) t += App.transport.recommend(place, next).timeMin;
      }
    }
    return items;
  },

  // total plan cost = activity costs + travel legs (dropped items excluded)
  planCost(trip, day) {
    const items = this.liveItems(trip, day);
    const legs = this.legsFor(items);
    const act = items.reduce((s, it) => s + App.placeById(it.placeId).cost, 0);
    const tra = legs.reduce((s, l) => s + l.cost, 0);
    return { activities: act, transport: tra, total: act + tra };
  },

  // add a place to the plan (manual or from a won vote)
  addPlace(trip, placeId, opts) {
    opts = opts || {};
    if (trip.items.some(it => it.placeId === placeId && it.status !== 'dropped')) {
      return { ok: false, reason: 'already in plan' };
    }
    const item = {
      id: App.uid('it_'), placeId, day: opts.day ?? 0,
      startTime: null, status: 'planned',
      priority: opts.priority || 'nice',
      addedVia: opts.addedVia || 'manual',
    };
    trip.items.push(item);
    this.autoSchedule(trip, item.day);
    return { ok: true, item };
  },

  removeItem(trip, itemId) {
    const item = trip.items.find(it => it.id === itemId);
    if (!item) return { ok: false, reason: 'Item not found' };
    if (item.status === 'completed') {
      return { ok: false, reason: 'Already completed — the past is immutable (R1). Clear the day summary instead.' };
    }
    const day = item.day ?? 0;   // schedule the item's own day, not hardcoded day 0
    trip.items = trip.items.filter(it => it.id !== itemId);
    this.autoSchedule(trip, day);
    return { ok: true };
  },

  // advance the virtual trip clock; auto-complete items the clock has passed (R1)
  advanceClock(trip, minutes) {
    if (trip.clock == null) trip.clock = this.DAY_START;
    trip.clock += minutes;
    for (const it of this.liveItems(trip, trip.dayActive)) {
      const place = App.placeById(it.placeId);
      if (it.startTime + place.durationMin <= trip.clock && it.status === 'planned') {
        it.status = 'completed';
      }
    }
  },
};
