/* ============ F5 — Re-plan Engine ⭐ ============
   Rule-based re-flow of the remaining day after a disruption.
   Rules R1–R8 (see docs/03-blueprint.md).

   v1.1 audit fixes:
   · budget guard uses `let` (was `const` — crashed when over budget)
   · propose() works on CLONES — live trip state is never mutated,
     temp fields can never leak into localStorage
   · weather shifts cascade downstream (no overlapping schedules)
   · closure compacts the day (gap filled, opening hours respected)
   · rejecting a move re-checks feasibility WITH the weather window
   · proposal cost accounts for rain transport upgrades               */

App.replan = {

  /* Build a proposal = full diff of the remaining day.
     Every live future item gets exactly one change:
     { action: kept | moved | dropped | at_risk, reason }            */
  propose(trip, disruption) {
    const day = trip.dayActive;
    const DAY_START = App.itinerary.DAY_START;
    const now = trip.clock ?? DAY_START;
    const weather = disruption.type === 'weather' ? disruption.payload : null;
    const changes = [];

    const placeOf = (it) => App.placeById(it.placeId);
    const travelMin = (a, b) => (a && b)
      ? App.transport.recommend(placeOf(a), placeOf(b), { rain: !!weather }).timeMin : 0;

    /* ---- Phase 0: clone live future items (never mutate trip state) ---- */
    const work = App.itinerary.liveItems(trip, day)
      .filter(it => it.startTime + placeOf(it).durationMin > now)   // R1: past is frozen
      .map(it => ({ ...it }));
    work.forEach(w => { w._frozen = w.startTime < now; });        // strictly STARTED → immovable (R1);
                                                                   // an item beginning exactly "now" can still be delayed

    /* ---- Phase 1: direct disruption effect ---- */
    if (disruption.type === 'delay') {
      const delta = disruption.payload.delta;
      const target = work.find(w => w.id === disruption.payload.itemId);
      work.forEach(w => {
        const hit = target && w.startTime >= target.startTime;     // target + downstream
        w._newStart = (hit && !w._frozen) ? w.startTime + delta : w.startTime;
      });
    } else if (disruption.type === 'closure') {
      work.forEach(w => {
        w._newStart = (w.placeId === disruption.payload.placeId) ? null : w.startTime; // null → drop
      });
    } else if (disruption.type === 'weather') {
      const win = disruption.payload;
      work.forEach(w => {
        const p = placeOf(w);
        const overlaps = p.outdoor && w.startTime < win.to && (w.startTime + p.durationMin) > win.from;
        w._weather = overlaps && !w._frozen;
        w._newStart = w._weather ? Math.max(w.startTime, win.to) : w.startTime;
      });
    }

    /* ---- Phase 1.5: resequence — no overlaps, gaps filled, R1 respected ---- */
    const kept = work.filter(w => w._newStart != null);
    if (disruption.type === 'closure') {
      // compact the day: slide remaining items EARLIER into the gap (R3),
      // never before opening hours, day start, or the clock
      let cursor = null, prev = null;
      for (const w of kept) {
        const p = placeOf(w);
        if (w._frozen) {
          w._newStart = w.startTime;
        } else {
          const t = prev ? travelMin(prev, w) : 0;
          w._newStart = Math.max(
            cursor != null ? cursor + t : DAY_START,
            p.hours.open, DAY_START, now
          );
        }
        cursor = w._newStart + p.durationMin;
        prev = w;
      }
    } else {
      // delay / weather: push LATER only — cascade shifts so items never overlap
      let cursor = null, prev = null;
      for (const w of kept) {
        const p = placeOf(w);
        if (w._frozen) {
          w._newStart = w.startTime;
        } else if (cursor != null) {
          const minStart = cursor + (prev ? travelMin(prev, w) : 0);
          if (w._newStart < minStart) w._newStart = minStart;
        }
        cursor = w._newStart + p.durationMin;
        prev = w;
      }
    }

    /* ---- Phase 2: feasibility + drop rules (R2, R4) ---- */
    for (const w of work) {
      const p = placeOf(w);
      if (w._newStart == null) {
        changes.push(this._chg(w, 'dropped', null,
          p.name + ' is closed today — visit dropped'));
        continue;
      }
      const v = App.conflict.checkFeasible(trip, w, w._newStart, weather);
      if (v.ok) {
        if (w._newStart !== w.startTime) {
          changes.push(this._chg(w, 'moved', w._newStart,
            w._weather
              ? 'rain ' + App.fmtTime(weather.from) + '–' + App.fmtTime(weather.to) +
                ' — outdoor visit shifted after the window, downstream items re-flowed (R3)'
              : (disruption.type === 'closure'
                  ? 'day compacted after closure (R3) — moved to ' + App.fmtTime(w._newStart)
                  : 'delayed ' + App.fmtDur(disruption.payload.delta) + ' — visit shifted to keep the sequence (R3)')));
        } else {
          changes.push(this._chg(w, 'kept', w.startTime, 'unaffected'));
        }
      } else {
        // infeasible → R4: nice items drop, must-see tries a later slot
        if (w.priority === 'must') {
          const retry = App.conflict.checkFeasible(trip, w, w._newStart + 60, weather);
          if (retry.ok) {
            changes.push(this._chg(w, 'moved', w._newStart + 60,
              'must-see (R4) — shifted +1h to ' + App.fmtTime(w._newStart + 60) + ' to stay feasible'));
          } else {
            changes.push(this._chg(w, 'at_risk', w._newStart,
              'must-see (R4) but infeasible: ' + v.reasons[0] + ' — review manually (R8)'));
          }
        } else {
          changes.push(this._chg(w, 'dropped', null,
            'optional (R4) — infeasible: ' + v.reasons[0]));
        }
      }
    }

    /* ---- Phase 2.5: overlap pass — must-see +60h retries can collide downstream ---- */
    {
      const ordered = changes.slice().sort((a, b) => (a.to ?? 1e9) - (b.to ?? 1e9));
      let prev = null;
      for (const c of ordered) {
        if (c.action === 'dropped') continue;
        if (prev) {
          const prevPlace = App.placeById(prev.placeId);
          const cPlace = App.placeById(c.placeId);
          const prevEnd = (prev.to ?? prev.from) + prevPlace.durationMin;
          const travel = (cPlace && prevPlace) ? App.transport.recommend(prevPlace, cPlace).timeMin : 0;
          const minStart = prevEnd + travel;
          if ((c.to ?? 0) < minStart && (c.action === 'moved' || c.action === 'at_risk')) {
            c.to = minStart;
            c.reason += ' · re-flowed to avoid overlap';
          }
        }
        prev = c;
      }
    }

    /* ---- Phase 3: budget guard (R6) ---- */
    let cost = this._proposalCost(trip, changes, day, weather);   // `let` — was `const` (crash)
    let overBudget = cost > trip.budget;
    while (overBudget) {
      const cand = changes.filter(c =>
        c.action !== 'dropped' && c.cost > 0 && c.refundable && c.item.priority === 'nice');
      if (!cand.length) break;
      cand.sort((a, b) => b.cost - a.cost); // biggest saving first
      const drop = cand[0];
      drop.action = 'dropped';
      drop.to = null;
      drop.reason = 'budget guard (R6) — plan ₹' + Math.round(cost) + ' > budget ₹' + trip.budget +
                    ': dropping refundable ' + drop.name + ' saves ₹' + drop.cost;
      cost = this._proposalCost(trip, changes, day, weather);   // recompute — legs change when items drop
      overBudget = cost > trip.budget;
    }

    const summary = {
      kept:     changes.filter(c => c.action === 'kept').length,
      moved:    changes.filter(c => c.action === 'moved').length,
      dropped:  changes.filter(c => c.action === 'dropped').length,
      atRisk:   changes.filter(c => c.action === 'at_risk').length,
      cost,
    };
    return { id: App.uid('prop_'), disruption, day, changes, summary };
  },

  _chg(it, action, to, reason) {
    const place = App.placeById(it.placeId);
    return {
      item: it, itemId: it.id, placeId: it.placeId, name: place.name, emoji: place.emoji,
      action, from: it.startTime, to, reason,
      cost: place.cost, refundable: place.refundable, priority: it.priority,
    };
  },

  _proposalCost(trip, changes, day, weather) {
    const act = changes.filter(c => c.action !== 'dropped')
      .reduce((s, c) => s + c.cost, 0);
    const keptPlaces = changes.filter(c => c.action !== 'dropped').map(c => App.placeById(c.placeId));
    const legs = App.itinerary.legsFor(keptPlaces, { rain: !!weather });  // rain upgrades priced in
    const tra = legs.reduce((s, l) => s + l.cost, 0);
    // R6 honesty: money ALREADY SPENT today (completed visits + their legs) counts
    const done = App.itinerary.liveItems(trip, day).filter(i => i.status === 'completed');
    const doneAct = done.reduce((s, i) => s + (App.placeById(i.placeId)?.cost || 0), 0);
    const doneTra = App.itinerary.legsFor(done).reduce((s, l) => s + l.cost, 0);
    return act + tra + doneAct + doneTra;
  },

  /* Apply with user decisions (R8: accept / reject / tweak).
     decisions: { [changeId]: { decision: 'accept'|'reject', tweakTo? } } */
  apply(trip, proposal, decisions) {
    const weather = proposal.disruption.type === 'weather' ? proposal.disruption.payload : null;
    for (const c of proposal.changes) {
      const d = decisions[c.itemId] || { decision: 'accept' };
      const item = trip.items.find(i => i.id === c.itemId);
      if (!item) continue;
      if (d.decision === 'reject') {
        // user insists on the original arrangement → flag risky, never silently rewrite
        if (c.action !== 'kept' && c.action !== 'moved') {
          item.status = 'at_risk';
        } else if (c.action === 'moved') {
          // re-check the ORIGINAL time against the disruption context (incl. weather)
          const v = App.conflict.checkFeasible(trip, item, item.startTime, weather);
          item.status = v.ok ? 'planned' : 'at_risk';
        }
      } else { // accept (with optional tweak)
        if (c.action === 'dropped') {
          item.status = 'dropped';
          const place = App.placeById(item.placeId);
          if (place.cost > 0 && place.refundable) {
            App.bus.post('💰', 'Expense alert: ' + place.name + ' ticket (' + App.fmtRs(place.cost) +
              ') dropped from plan — refundable, claim the refund');
          }
        } else if (c.action === 'moved') {
          item.startTime = d.tweakTo ?? c.to;
          item.status = 'planned';
        } else if (c.action === 'at_risk') {
          item.startTime = d.tweakTo ?? c.to;
          item.status = 'at_risk';
        }
        // kept → nothing
      }
    }
    trip.disruptions.push(proposal.disruption);
    // chat summary reflects the user's ACTUAL decisions, not the raw proposal
    let moved = 0, dropped = 0, atRisk = 0;
    for (const c of proposal.changes) {
      const d = decisions[c.itemId] || { decision: 'accept' };
      if (d.decision === 'reject') continue;   // user kept the original arrangement
      if (c.action === 'moved') moved++;
      else if (c.action === 'dropped') dropped++;
      else if (c.action === 'at_risk') atRisk++;
    }
    App.bus.post('🔄', 'Plan updated after ' + proposal.disruption.type + ' — ' +
      moved + ' moved, ' + dropped + ' dropped' +
      (atRisk ? ', ' + atRisk + ' at risk' : '') + ' · est. spend ' + App.fmtRs(proposal.summary.cost));
  },
};
