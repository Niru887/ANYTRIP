/* ============ F10 — Transport Mode Advisor ============
   Rule-based: distance thresholds + weather override.
   Every recommendation is explainable.                  */

App.transport = {
  MODES: {
    walk:  { id: 'walk',  label: 'Walk',           emoji: '🚶', speed: 4.5, costPerKm: 0,  minCost: 0,   waitMin: 0 },
    auto:  { id: 'auto',  label: 'Auto-rickshaw',  emoji: '🛺', speed: 18,  costPerKm: 12, minCost: 30,  waitMin: 3 },
    cab:   { id: 'cab',   label: 'Cab',            emoji: '🚕', speed: 22,  costPerKm: 18, minCost: 80,  waitMin: 5 },
    bus:   { id: 'bus',   label: 'Intercity Bus',  emoji: '🚌', speed: 45,  costPerKm: 1.6, minCost: 100, waitMin: 20 },
    train: { id: 'train', label: 'Train',          emoji: '🚆', speed: 70,  costPerKm: 0.8, minCost: 120, waitMin: 40 },
    metro: { id: 'metro', label: 'Metro',          emoji: '🚇', speed: 28,  costPerKm: 0,  minCost: 30,  waitMin: 8 },
  },

  // "Which vehicle for this trip?" — from, to are places; opts: {rain}
  // Scales from street corners (meters) to the whole state (hundreds of km).
  recommend(from, to, opts) {
    opts = opts || {};
    const dist = App.route.distanceKm(from, to);
    const rain = !!opts.rain;

    // ---- rule chain (explainable, distance-tiered) ----
    let modeId, reason;
    if (dist < 1.5) {
      modeId = 'walk';
      reason = dist.toFixed(1) + ' km — comfortable walking distance';
      if (rain) {
        modeId = 'cab';
        reason = 'Rain: covered cab beats a wet ' + dist.toFixed(1) + ' km walk';
      }
    } else if (dist < 4) {
      modeId = rain ? 'cab' : 'auto';
      reason = dist.toFixed(1) + ' km — auto-rickshaw is fastest and cheapest';
      if (rain) reason = 'Rain: covered cab preferred over open auto';
    } else if (dist < 15) {
      modeId = 'cab';
      reason = dist.toFixed(1) + ' km — cab territory; auto is slow beyond 4 km';
    } else if (dist < 150) {
      modeId = 'bus';
      const busCost = Math.ceil(Math.max(this.MODES.bus.minCost, dist * this.MODES.bus.costPerKm) / 5) * 5;
      reason = dist.toFixed(0) + ' km — intercity bus (₹' + busCost + '), a cab would cost ₹' + Math.round(dist * 18);
    } else {
      modeId = (from.metro && to.metro) ? 'metro' : 'train';
      const estHours = (dist / this.MODES[modeId].speed).toFixed(1);   // dist/speed is already hours
      reason = dist.toFixed(0) + ' km — state-scale hop: ' + this.MODES[modeId].label.toLowerCase() +
               ' (' + estHours + 'h) beats every road option';
    }

    const mode = this.MODES[modeId];
    const timeMin = Math.round(dist / mode.speed * 60) + mode.waitMin;
    const cost = Math.ceil(Math.max(mode.minCost, dist * mode.costPerKm) / 5) * 5; // round to ₹5

    return { mode: mode.id, modeLabel: mode.label, emoji: mode.emoji,
             distKm: +dist.toFixed(1), timeMin, cost, reason };
  },
};
