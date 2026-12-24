/* ============ F4 — Conflict Detector ============
   Given a disruption, show the full cascade: which items
   break, and exactly why. No silent failures.            */

App.conflict = {
  // Feasibility of one item at a proposed start time (R2)
  checkFeasible(trip, item, newStart, weather) {
    const place = App.placeById(item.placeId);
    const reasons = [];
    if (newStart < place.hours.open)
      reasons.push('opens ' + App.fmtTime(place.hours.open) + ' (start ' + App.fmtTime(newStart) + ' too early)');
    if (newStart + place.durationMin > place.hours.close)
      reasons.push('closes ' + App.fmtTime(place.hours.close) + ' — ' + App.fmtDur(place.durationMin) + ' visit won’t fit');
    if (newStart + place.durationMin > App.itinerary.DAY_END)
      reasons.push('day ends 21:00 — visit overflows into night');
    if (weather && place.outdoor) {
      const overlap = newStart < weather.to && (newStart + place.durationMin) > weather.from;
      if (overlap) reasons.push('outdoor visit inside rain window ' + App.fmtTime(weather.from) + '–' + App.fmtTime(weather.to));
    }
    return { ok: reasons.length === 0, reasons };
  },

  /* Full cascade analysis for a disruption.
     Returns verdicts for every live, not-yet-completed item.  */
  analyze(trip, disruption) {
    const day = disruption.day ?? trip.dayActive;
    const weather = disruption.type === 'weather' ? { from: disruption.payload.from, to: disruption.payload.to } : null;
    const now = trip.clock ?? App.itinerary.DAY_START;

    return App.itinerary.liveItems(trip, day)
      .filter(it => it.startTime + App.placeById(it.placeId).durationMin > now) // future items only (R1)
      .map(it => {
        const shift = disruption.type === 'delay' && this.isDownstream(trip, disruption, it) ? disruption.payload.delta : 0;
        const verdict = this.checkFeasible(trip, it, it.startTime + shift, weather);
        return { item: it, shift, verdict };
      });
  },

  // is this item at/after the delayed item in the day sequence?
  isDownstream(trip, disruption, item) {
    if (disruption.type !== 'delay') return false;
    const target = trip.items.find(i => i.id === disruption.payload.itemId);
    if (!target) return false;
    return item.startTime >= target.startTime;
  },
};
