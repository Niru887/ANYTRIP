/* ============ UI Screens — PREMIUM v2 ============ */

App.ui = App.ui || {};   // shared namespace (map.js may load first)

/* helpers */
function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstChild;
}
const CAT_EMOJI = { heritage: '🏰', temple: '🛕', viewpoint: '🌄', museum: '🖼️', market: '🛍️',
                    science: '🔭', culture: '🎭', beach: '🏖️', nature: '🌿' };
const CAT_LABEL = { heritage: 'Heritage', temple: 'Temples', viewpoint: 'Views', museum: 'Museums', market: 'Markets',
                    science: 'Science', culture: 'Culture', beach: 'Beaches', nature: 'Nature' };
/* multi-root template → DocumentFragment (appends ALL children) */
function hAll(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content;
}
/* escape user-entered text before it touches innerHTML (XSS guard) */
function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function stars(r) { return '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r)); }
/* animate chart bars after render */
function animateBars() {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.cr-fill[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
    document.querySelectorAll('.budget-bar[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
    document.querySelectorAll('.tally-yes[data-w], .tally-no[data-w]').forEach(el => { el.style.width = el.dataset.w + '%'; });
  }));
}

/* ================= HOME ================= */
App.ui.renderHome = (view) => {
  const totalPlaces = allPlaces().length;
  view.appendChild(hAll(`
    <div class="hero anim">
      <h1>One trip. One plan.<br><span>Any disruption.</span></h1>
      <p>The group trip planner that survives reality — vote places in, schedule with time · distance · vehicle, re-flow the day when delays hit, and split every rupee. 14 features live · 3 coming in v2 · fully offline.</p>
      <div class="hero-actions">
        <button class="btn primary" onclick="location.hash='#setup'">＋ Start a New Trip</button>
        <button class="btn" onclick="App.ui.loadDemo()">⚡ Load Demo Trip — see the magic</button>
      </div>
    </div>
    <div class="home-stats anim">
      <div class="hstat"><b>${App.state.trips.length}</b><span>your trips</span></div>
      <div class="hstat"><b>${totalPlaces}</b><span>curated places</span></div>
      <div class="hstat"><b>∞</b><span>crew slots</span></div>
      <div class="hstat"><b>14</b><span>features live · 3 in v2</span></div>
    </div>`));
  const trips = App.state.trips;
  if (trips.length) {
    view.appendChild(h('<h3 style="margin:4px 0 14px;font-size:17px">📁 Your trips</h3>'));
    for (const t of trips) {
      view.appendChild(h(`
        <div class="trip-card anim" onclick="App.ui.openTrip('${t.id}')">
          <span class="trip-emoji">🏰</span>
          <div style="flex:1">
            <div style="font-weight:800;font-size:15.5px">${esc(t.name)}</div>
            <div style="color:var(--muted);font-size:12.5px;margin-top:2px">${esc(REGION_BY_ID[t.city]?.name || 'Jaipur')} · ${t.days} day(s) ·
              ${t.items.filter(i => i.status !== 'dropped').length} places ·
              ${t.disruptions.length} disruption${t.disruptions.length === 1 ? '' : 's'} survived ·
              budget ${App.fmtRs(t.budget)}</div>
          </div>
          <span class="chip ${t.clock != null ? 'gold' : 'blue'}">${t.clock != null ? '⏰ day active' : 'idle'}</span>
          <button class="btn small danger" onclick="event.stopPropagation();App.ui.deleteTrip('${t.id}')">Delete</button>
        </div>`));
    }
  } else {
    view.appendChild(h(`<div class="empty"><div class="big">🗺️</div>No trips yet — create one, or load the demo and watch a 2-hour delay re-flow the whole day</div>`));
  }
  view.appendChild(h(`
    <div class="card anim" style="margin-top:24px">
      <h3>✨ Everything inside</h3>
      <div class="feature-grid">
        <span class="chip green">🗳 group voting</span><span class="chip green">🔄 re-plan engine</span>
        <span class="chip gold">🛺 vehicle advisor</span><span class="chip violet">🗺 city map</span>
        <span class="chip pink">💬 group chat</span><span class="chip green">💸 expense split</span>
        <span class="chip gold">🛡 safety notes</span><span class="chip blue">📍 nearby shops</span>
        <span class="chip violet">⏱ time & distance</span><span class="chip pink">📸 place galleries</span>
        <span class="chip gray">14 live · 3 on v2</span>
      </div>
    </div>`));
};

App.ui.openTrip = (id) => {
  App.state.activeTripId = id;
  App.ui._cat = 'all';                    // region-scoped filters reset
  App.state.ui.mapSel = null;
  App.state.ui.mapPin = null;
  commit();
  location.hash = '#timeline';
};
App.ui.deleteTrip = (id) => {
  App.state.trips = App.state.trips.filter(t => t.id !== id);
  if (App.state.activeTripId === id) App.state.activeTripId = null;
  if (App.api && App.api.remove) App.api.remove(id);   // propagate the delete to the server
  commit();
};
App.ui.loadDemo = () => {
  const trip = App.createTrip({
    name: 'Jaipur Weekend (demo)', startDate: '2026-12-12', days: 1, budget: 5000,
    members: [
      { name: 'Priya', color: '#f778ba', role: 'organizer' },
      { name: 'Arjun', color: '#4c8dff' },
      { name: 'Meera', color: '#3fb950' },
      { name: 'Dev',    color: '#d29922' },
    ],
  });
  App.state.activeTripId = trip.id;   // set BEFORE bus messages so system posts land
  App.state.activeMemberId = trip.members[0].id;
  const [priya, arjun, meera] = trip.members;
  App.itinerary.addPlace(trip, 'amber-fort',   { priority: 'must', addedVia: 'vote' });
  App.itinerary.addPlace(trip, 'hawa-mahal',   { priority: 'must' });
  App.itinerary.addPlace(trip, 'city-palace',  { priority: 'nice' });
  App.itinerary.addPlace(trip, 'johari-bazaar',{ priority: 'nice' });
  trip.messages.push(
    { id: App.uid('msg_'), memberId: arjun.id, type: 'user', at: Date.now() - 9e6, text: 'Everyone packed? Flight lands 7:30am 😎' },
    { id: App.uid('msg_'), memberId: meera.id, type: 'user', at: Date.now() - 8e6, text: 'Ready! Can we squeeze in Chokhi Dhani in the evening?' },
    { id: App.uid('msg_'), memberId: priya.id, type: 'user', at: Date.now() - 7e6, text: 'Let\'s vote on it — poll is open ⬆️' },
  );
  App.voting.create('chokhi-dhani');
  trip.votes[0].choices = { [priya.id]: 'yes', [arjun.id]: 'yes' };
  App.expenses.add({ paidBy: arjun.id, amount: 1200, category: 'food', note: 'dinner + chai (pre-trip)', among: trip.memberIds });
  App.state.ui.unread = 0;
  commit();
  location.hash = '#timeline';
  App.toast('Demo loaded — go to Timeline, start the day, then break it ⚡');
};

/* ================= SETUP ================= */
App.ui.renderSetup = (view) => {
  view.appendChild(hAll(`
    <div class="page-head">
      <h1 class="page-title">New Trip</h1>
      <p class="page-sub">Three quick steps — frame the trip, build YOUR crew, set the guardrail (F1)</p>
    </div>
    <div class="card anim">
      <div class="row" style="margin-bottom:18px">
        <span class="chip blue">① Region &amp; details</span><span class="chip blue">② Crew</span><span class="chip gray">③ Budget</span>
      </div>
      <div class="grid2">
        <label class="fld"><span>Region (all India coming next)</span>
          <select id="su-region" onchange="App.ui._region = this.value">
            ${REGIONS.map(r => `<option value="${r.id}" ${(App.ui._region || REGIONS[0].id) === r.id ? 'selected' : ''}>${r.name} — ${r.places.length} places</option>`).join('')}
          </select></label>
        <label class="fld"><span>Trip name</span><input id="su-name" placeholder="e.g. Chennai Gang Weekend" /></label>
      </div>
      <div class="grid2">
        <label class="fld"><span>Start date</span><input id="su-date" type="date" /></label>
        <label class="fld"><span>Days</span>
          <select id="su-days"><option value="1">1 day (multi-day arrives in v2)</option></select></label>
      </div>
      <label class="fld"><span>Your crew — every friend by name (tap the dot to change color)</span><div id="su-crew"></div></label>
      <label class="fld"><span>Budget (₹ · whole group · engine guards it, R6)</span><input id="su-budget" type="number" value="5000" /></label>
      <button class="btn primary" onclick="App.ui.createTrip()">Create Trip → Explore Places</button>
    </div>`));
  renderCrew();
};

const CREW_COLORS = ['#4c8dff', '#f778ba', '#3fb950', '#d29922', '#a855f7', '#f87171', '#38bdf8', '#34d399'];

function renderCrew() {
  const box = document.getElementById('su-crew');
  if (!box) return;
  if (!App.ui._crew) {
    App.ui._crew = [
      { name: '', color: CREW_COLORS[0] },
      { name: '', color: CREW_COLORS[1] },
    ];
  }
  box.innerHTML = '';
  App.ui._crew.forEach((m, i) => {
    box.appendChild(h(`
      <div class="row" style="margin-bottom:8px">
        <span class="crew-dot" style="background:${m.color}" onclick="App.ui.cycleColor(${i})" title="tap to change color">${(m.name || '').trim()[0] || '?'}</span>
        <input placeholder="Friend ${i + 1}'s name" value="${esc(m.name)}" oninput="App.ui._crew[${i}].name = this.value" style="flex:1;min-width:180px" />
        <button class="btn small danger" ${App.ui._crew.length <= 1 ? 'disabled' : ''} onclick="App.ui.removeCrew(${i})">✕</button>
      </div>`));
  });
  box.appendChild(h(`<button class="btn small ghost" onclick="App.ui.addCrew()">＋ Add friend</button>`));
}
App.ui.addCrew = () => {
  App.ui._crew.push({ name: '', color: CREW_COLORS[App.ui._crew.length % CREW_COLORS.length] });
  renderCrew();   // only the crew list — the rest of the form keeps its values
};
App.ui.removeCrew = (i) => {
  if (App.ui._crew.length <= 1) return;
  App.ui._crew.splice(i, 1);
  renderCrew();
};
App.ui.cycleColor = (i) => {
  const idx = CREW_COLORS.indexOf(App.ui._crew[i].color);
  App.ui._crew[i].color = CREW_COLORS[(idx + 1) % CREW_COLORS.length];
  renderCrew();
};
App.ui.createTrip = () => {
  // validation: named crew members, positive budget
  const crew = App.ui._crew.map(m => ({ ...m, name: (m.name || '').trim() })).filter(m => m.name);
  if (!crew.length) return App.toast('Add at least one friend with a name', 'red');
  if (crew.length !== App.ui._crew.length) App.toast('Skipping unnamed crew slots…');
  const budget = +document.getElementById('su-budget').value;
  if (!budget || budget <= 0) return App.toast('Budget must be a positive amount', 'red');
  const trip = App.createTrip({
    name: document.getElementById('su-name').value || 'Untitled',
    city: document.getElementById('su-region').value || CITY.id,
    startDate: document.getElementById('su-date').value,
    days: +document.getElementById('su-days').value,
    budget,
    members: crew,
  });
  App.state.activeTripId = trip.id;
  App.state.activeMemberId = trip.members[0].id;
  App.ui._cat = 'all';
  App.state.ui.mapSel = null;
  App.state.ui.mapPin = null;
  App.bus.post('🎉', 'Trip created: ' + trip.name + ' · budget ' + App.fmtRs(trip.budget) +
    ' · crew: ' + trip.members.map(m => m.name).join(', '));
  commit();
  location.hash = '#explorer';
  App.toast('Trip created for ' + trip.members.length + ' — add places next');
};

/* ================= EXPLORER (F11–F13) ================= */
App.ui.renderExplorer = (view) => {
  const trip = App.trip();
  view.appendChild(h(`
    <div class="page-head">
      <h1 class="page-title">Place Explorer</h1>
      <p class="page-sub">Galleries, reviews, safety, needs & nearby essentials (F11–F13) — propose places for a group vote or add them straight to the plan</p>
      <div class="tag-filter" id="ex-filters"></div>
      <div class="ex-tools">
        <span class="chip gray">Sort</span>
        <select id="ex-sort" onchange="App.ui.setSort(this.value)">
          <option value="rating" ${App.ui._sort === 'rating' ? 'selected' : ''}>★ Rating</option>
          <option value="duration" ${App.ui._sort === 'duration' ? 'selected' : ''}>⏱ Duration</option>
          <option value="cost" ${App.ui._sort === 'cost' ? 'selected' : ''}>🎟 Cost</option>
        </select>
      </div>
    </div>`));
  const region = App.regionOf(trip);
  const cats = [['all', 'All']].concat(
    [...new Set(region.places.map(p => p.category))].map(c =>
      [c, CAT_EMOJI[c] ? CAT_EMOJI[c] + ' ' + CAT_LABEL[c] : c])
  );
  const fbox = document.getElementById('ex-filters');
  App.ui._cat = App.ui._cat || 'all';
  for (const [id, label] of cats) {
    const c = h(`<span class="chip ${id === App.ui._cat ? 'blue' : 'gray'}">${label}</span>`);
    c.onclick = () => { App.ui._cat = id; App.render(); };
    fbox.appendChild(c);
  }
  const grid = h('<div class="place-grid"></div>');
  let places = App.places.byCategory(region, App.ui._cat).slice();
  const s = App.ui._sort || 'rating';
  places.sort((a, b) => s === 'rating' ? b.rating - a.rating : s === 'duration' ? a.durationMin - b.durationMin : a.cost - b.cost);
  for (const p of places) {
    const inPlan = trip && trip.items.some(i => i.placeId === p.id && i.status !== 'dropped');
    const card = h(`
      <div class="place-card anim">
        <div class="place-hero ${p.wiki ? 'ph-loading' : ''}" id="gal-${p.id}" style="background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})">
          <span class="hero-emoji">${p.emoji}</span>
          <span class="cat-float">${p.category}</span>
          <span class="rating-float">★ ${p.rating}</span>
          <span class="photo-count" id="pc-${p.id}"></span>
          <button class="gal-nav gal-prev" style="display:none" onclick="App.ui.galNav('${p.id}',-1)">‹</button>
          <button class="gal-nav gal-next" style="display:none" onclick="App.ui.galNav('${p.id}',1)">›</button>
          <div class="gal-dots" id="dots-${p.id}"></div>
        </div>
        <div class="place-body">
          <div class="place-name">${p.name}</div>
          <div class="place-meta">
            <span>⏱ <b>${App.fmtDur(p.durationMin)}</b></span>
            <span>🎟 <b>${p.cost ? App.fmtRs(p.cost) + (p.refundable ? ' · refundable' : '') : 'Free'}</b></span>
            <span>🕘 <b>${App.fmtTime(p.hours.open)}–${App.fmtTime(p.hours.close)}</b></span>
            ${p.outdoor ? '<span class="chip gold" style="padding:2px 9px">☀ outdoor</span>' : '<span class="chip blue" style="padding:2px 9px">🌧 indoor</span>'}
          </div>
          <div class="place-actions">
            ${inPlan
              ? `<button class="btn small danger" onclick="App.ui.removeByPlace('${p.id}')">− Remove from plan</button>`
              : `<button class="btn small primary" onclick="App.ui.addPlace('${p.id}')">＋ Add to plan</button>`}
            <button class="btn small" onclick="App.ui.propose('${p.id}')">🗳 Propose</button>
            <span class="chip gray" style="cursor:pointer" onclick="App.ui.toggleDetail('${p.id}')">ℹ️ Details</span>
          </div>
          <div class="place-detail ${App.state.ui.expId === p.id ? '' : 'hidden'}" id="det-${p.id}"></div>
        </div>
      </div>`);
    if (App.state.ui.expId === p.id) fillDetail(card.querySelector(`#det-${p.id}`), p, trip);
    App.ui._gal = App.ui._gal || {};
    grid.appendChild(card);
  }
  view.appendChild(grid);
  /* real cover photos — async per card; the gradient + emoji stays until they land */
  for (const p of places) {
    App.photos.for(p.id).then(urls => mountHeroPhotos(p.id, urls));
  }
};

/* ── real-photo gallery mounting (explorer heroes) ── */
App.ui._galUrls = App.ui._galUrls || {};
App.ui._galIdx = App.ui._galIdx || {};
function mountHeroPhotos(placeId, urls) {
  const hero = document.getElementById('gal-' + placeId);
  if (hero) hero.classList.remove('ph-loading');   // fetch resolved (photo OR final fallback)
  if (!urls || !urls.length) return;    // offline / unknown page → gradient stays
  App.ui._galUrls[placeId] = urls;
  App.ui._galIdx[placeId] = 0;
  if (!hero) return;
  if (hero.querySelector('.hero-img')) return;   // already mounted — stale async double-mount guard
  const img = document.createElement('img');
  img.className = 'hero-img';
  img.loading = 'lazy';
  img.alt = '';
  img.onerror = () => img.remove();                       // broken image → gradient stays
  img.onload = () => {
    const emoji = hero.querySelector('.hero-emoji');
    if (emoji) emoji.style.display = 'none';
  };
  img.src = urls[0];
  hero.prepend(img);
  const credit = document.createElement('span');
  credit.className = 'photo-credit';
  credit.textContent = '📷 Wikimedia Commons';
  hero.appendChild(credit);
  const dots = hero.querySelector('.gal-dots');
  if (dots) dots.innerHTML = urls.map((_, i) => `<span class="gal-dot ${i === 0 ? 'on' : ''}"></span>`).join('');
  hero.querySelectorAll('.gal-nav').forEach(b => { b.style.display = 'flex'; });
  const pc = document.getElementById('pc-' + placeId);
  if (pc) { pc.textContent = '📷 ' + urls.length; pc.style.display = 'inline-block'; }
}
function fillDetail(box, p, trip) {
  const near = App.places.nearby(p.id);
  box.innerHTML = `
    <div class="detail-sec"><h4>💬 Reviews</h4>
      ${p.reviews.map(r => `<div class="review"><div class="rv-top"><span class="rv-by">${r.by}</span><span class="stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</span></div>${r.text}</div>`).join('')}
    </div>
    <div class="detail-sec"><h4>🛡️ Safety precautions (F13)</h4><ul>${p.safety.map(s => `<li>${s}</li>`).join('')}</ul></div>
    <div class="detail-sec"><h4>🎒 What to bring</h4><ul>${p.needs.map(s => `<li>${s}</li>`).join('')}</ul></div>
    <div class="detail-sec"><h4>📍 Nearby essentials (F12)</h4>
      ${near.map(n => `<div class="nearby-item"><span>${{ shop: '🛍', food: '🍽', atm: '🏧', water: '💧' }[n.type] || '📍'} ${n.name} <span class="chip gray">${n.type}</span></span><span class="chip blue">🚶 ${n.walkMin} min</span></div>`).join('')}
    </div>`;
}
App.ui.galNav = (placeId, dir) => {
  const urls = App.ui._galUrls[placeId] || [];
  if (urls.length < 2) return;
  App.ui._galIdx[placeId] = ((App.ui._galIdx[placeId] || 0) + dir + urls.length) % urls.length;
  const i = App.ui._galIdx[placeId];
  const hero = document.getElementById('gal-' + placeId);
  const img = hero && hero.querySelector('.hero-img');
  if (img) img.src = urls[i];
  if (hero) hero.querySelectorAll('.gal-dot').forEach((d, di) => d.classList.toggle('on', di === i));
};
App.ui.setSort = (s) => { App.ui._sort = s; App.render(); };
App.ui.toggleDetail = (id) => {
  App.state.ui.expId = App.state.ui.expId === id ? null : id;
  commit();
};
App.ui.addPlace = (placeId) => {
  const trip = App.trip();
  const r = App.itinerary.addPlace(trip, placeId, { priority: 'nice' });
  if (!r.ok) return App.toast('Already in plan', 'red');
  App.bus.post('📍', App.activeMember().name + ' added ' + App.placeById(placeId).name + ' to the itinerary');
  commit();
  App.toast('Added to itinerary ✓ — see the Map for your new route', 'green');
};
App.ui.propose = (placeId) => {
  if (!App.voting.create(placeId)) return;   // guarded: non-member / duplicate vote
  commit();
  App.toast('Proposed — group vote opened 🗳');
  location.hash = '#voting';
};

/* ================= VOTING (F16) ================= */
App.ui.renderVoting = (view) => {
  const trip = App.trip();
  view.appendChild(h(`
    <div class="page-head">
      <h1 class="page-title">Voting Room</h1>
      <p class="page-sub">Kill "group consensus hell" — switch members in the top-right and vote differently as each (F16). Winners flow into the itinerary.</p>
    </div>`));
  const votes = trip.votes.slice().reverse();
  if (!votes.length) {
    view.appendChild(h(`<div class="empty"><div class="big">🗳️</div>No votes yet — propose places from the Explorer, Map or Chat</div>`));
    return;
  }
  for (const v of votes) {
    const place = App.placeById(v.placeId);
    const t = App.voting.tally(v);
    const total = t.yes + t.no || 1;
    const myVote = v.choices[App.state.activeMemberId];
    const inPlan = trip.items.some(i => i.placeId === v.placeId && i.status !== 'dropped');
    const waiting = trip.memberIds.filter(id => !v.choices[id]).map(id => App.memberById(id).name);
    view.appendChild(h(`
      <div class="vote-card">
        <div class="vote-head">
          <span class="vote-emoji">${place.emoji}</span>
          <div style="flex:1"><div style="font-weight:800;font-size:15.5px">${place.name}</div>
            <div style="color:var(--muted);font-size:12.5px">proposed by ${esc(App.memberById(v.createdBy)?.name || 'a member')} · ${App.fmtDur(place.durationMin)} · ${place.cost ? App.fmtRs(place.cost) : 'free'}</div></div>
          ${v.status === 'open' ? '<span class="chip gold">● open</span>' : v.status === 'won' ? '<span class="chip green">✓ won</span>' : '<span class="chip red">✗ lost</span>'}
        </div>
        ${v.status === 'open' ? `
        <div class="vote-tally" style="display:flex;gap:10px;align-items:center">
          <div class="tally-bar" style="flex:1"><div class="tally-yes" data-w="${t.yes / total * 100}"></div><div class="tally-no" data-w="${t.no / total * 100}"></div></div>
          <span class="chip green">👍 ${t.yes}</span><span class="chip red">👎 ${t.no}</span>
        </div>
        ${waiting.length ? `<div style="color:var(--muted);font-size:12px;margin-top:8px">⏳ waiting for: ${waiting.join(', ')}</div>` : '<div style="color:var(--muted);font-size:12px;margin-top:8px">✓ everyone voted — closing…</div>'}
        <div class="vote-actions">
          <button class="btn small ${myVote === 'yes' ? 'primary' : 'ghost'}" onclick="App.ui.cast('${v.id}','yes')">👍 Vote yes</button>
          <button class="btn small ${myVote === 'no' ? 'danger' : 'ghost'}" onclick="App.ui.cast('${v.id}','no')">👎 Vote no</button>
          <button class="btn small ghost" onclick="App.ui.closeVote('${v.id}')">Close vote now</button>
        </div>
        <div class="voted-chips">${Object.entries(v.choices).map(([m, c]) =>
          `<span class="chip ${c === 'yes' ? 'green' : 'red'}">${App.memberById(m)?.name} ${c === 'yes' ? '👍' : '👎'}</span>`).join('')}</div>`
        : `
        <div class="result-banner ${v.status}">${place.name} ${v.status === 'won' ? 'WINS — add it to the itinerary' : 'loses — dropped from consideration'} (${t.yes}👍 / ${t.no}👎)</div>
        ${v.status === 'won' && !inPlan ? `<div class="vote-actions"><button class="btn small primary" onclick="App.ui.addWon('${v.placeId}')">＋ Add ${place.name} to itinerary</button></div>` : ''}
        ${inPlan ? '<div class="vote-actions"><span class="chip blue">✓ already in itinerary</span></div>' : ''}`}
      </div>`));
  }
  animateBars();
};
App.ui.cast = (voteId, choice) => {
  App.voting.cast(voteId, choice);
  commit();
  App.toast(App.activeMember().name + ' voted ' + (choice === 'yes' ? '👍' : '👎'));
};
App.ui.closeVote = (voteId) => { App.voting.close(voteId); commit(); };
App.ui.addWon = (placeId) => {
  const trip = App.trip();
  App.itinerary.addPlace(trip, placeId, { priority: 'nice', addedVia: 'vote' });
  App.bus.post('✅', App.placeById(placeId).name + ' (vote winner) added to the itinerary');
  commit();
  App.toast('Vote winner added to plan ✓', 'green');
};

/* ================= PLAN / BUILDER (F2) ================= */
App.ui.renderPlan = (view) => {
  const trip = App.trip();
  view.appendChild(hAll(`
    <div class="page-head">
      <h1 class="page-title">Itinerary Builder</h1>
      <p class="page-sub">Time-boxed day plan — auto-scheduled with travel time & the best vehicle for every leg (F2 · F14 · F10)</p>
    </div>
    <div class="card anim">
      <div class="row">
        <select id="pl-add" style="flex:1;min-width:230px">
          ${App.regionOf(trip).places.filter(p => !trip.items.some(i => i.placeId === p.id && i.status !== 'dropped'))
            .map(p => `<option value="${p.id}">${p.emoji} ${p.name} — ${App.fmtDur(p.durationMin)} · ${p.cost ? App.fmtRs(p.cost) : 'free'}</option>`).join('')}
        </select>
        <button class="btn primary" onclick="App.ui.planAdd()">＋ Add place</button>
        <button class="btn ghost" onclick="location.hash='#map'">🗺 See route on map</button>
        ${trip.items.length ? `<button class="btn small danger" onclick="App.ui.clearPlan()">🗑 Clear itinerary</button>` : ''}
      </div>
    </div>`));
  const items = App.itinerary.liveItems(trip, 0);
  if (!items.length) { view.appendChild(h(`<div class="empty"><div class="big">📅</div>Empty plan — add places above or win a vote</div>`)); return; }
  const legs = App.itinerary.legsFor(items);
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const p = App.placeById(it.placeId);
    view.appendChild(h(`
      <div class="plan-item anim ${it.status === 'at_risk' ? 'at_risk' : ''}">
        <div class="plan-time">${it.startTime != null ? App.fmtTime(it.startTime) : '—'}</div>
        <div class="plan-main">
          <div class="plan-name">${p.emoji} ${p.name}<span class="status-chip ${it.status}">${it.status.replace('_', ' ')}</span></div>
          <div class="plan-sub">${App.fmtDur(p.durationMin)} · ${p.cost ? App.fmtRs(p.cost) + (p.refundable ? ' (refundable)' : '') : 'free'} · opens ${App.fmtTime(p.hours.open)}</div>
        </div>
        <div class="plan-controls">
          <span class="chip ${it.priority === 'must' ? 'pink' : 'gray'}" style="cursor:pointer" title="must-see items drop last (R4)" onclick="App.ui.togglePrio('${it.id}')">${it.priority === 'must' ? '★ must-see' : 'nice-to-have'}</span>
          <div class="row">
            <button class="btn small ghost" ${i === 0 ? 'disabled' : ''} onclick="App.ui.moveItem('${it.id}',-1)">↑</button>
            <button class="btn small ghost" ${i === items.length - 1 ? 'disabled' : ''} onclick="App.ui.moveItem('${it.id}',1)">↓</button>
            <button class="btn small danger" ${it.status === 'completed' ? 'disabled title="completed — past is immutable (R1)"' : ''} onclick="App.ui.removeItem('${it.id}')">✕ Remove</button>
          </div>
        </div>
      </div>`));
    if (i < items.length - 1 && it.status !== 'dropped' && items[i + 1].status !== 'dropped') {
      const leg = legs[i];
      view.appendChild(h(`
        <div class="leg-card"><span class="leg-emoji">${leg.emoji}</span>
          <b>${leg.modeLabel}</b> · ${leg.distKm} km · ${leg.timeMin} min · ${App.fmtRs(leg.cost)}
          <span class="chip gray" title="${leg.reason}">why?</span></div>`));
    }
  }
  const cost = App.itinerary.planCost(trip, 0);
  const pct = Math.min(100, cost.total / trip.budget * 100);
  const lastEnd = items.length ? Math.max(...items.map(i => (i.startTime ?? 0) + App.placeById(i.placeId).durationMin)) : 0;
  view.appendChild(h(`
    <div class="card anim" style="margin-top:16px">
      <h3>💰 Budget guard (F1 · R6)</h3>
      <div class="budget-bar-wrap"><div class="budget-bar" data-w="${pct}"></div></div>
      <div class="budget-label">Activities ${App.fmtRs(cost.activities)} + transport ${App.fmtRs(cost.transport)} =
        <b>${App.fmtRs(cost.total)}</b> of ${App.fmtRs(trip.budget)} (${Math.round(pct)}%)${pct >= 100 ? ' ⚠ over budget — the engine will drop refundables' : ''}</div>
      ${lastEnd > App.itinerary.DAY_END ? `<div style="margin-top:10px"><span class="chip red">⚠ plan runs past 21:00 (ends ${App.fmtTime(lastEnd)}) — the re-plan engine flags infeasible items, or remove distant stops</span></div>` : ''}
    </div>`));
  animateBars();
};
App.ui.planAdd = () => {
  const sel = document.getElementById('pl-add');
  if (!sel.value) return App.toast('All places already in plan', 'red');
  App.ui.addPlace(sel.value);
};
App.ui.togglePrio = (id) => {
  const it = App.trip().items.find(i => i.id === id);
  it.priority = it.priority === 'must' ? 'nice' : 'must';
  commit();
};
App.ui.moveItem = (id, dir) => {
  const trip = App.trip();
  const items = App.itinerary.liveItems(trip, 0);
  const idx = items.findIndex(i => i.id === id);
  const j = idx + dir;
  if (j < 0 || j >= items.length) return;
  const a = items[idx].startTime, b = items[j].startTime;
  items[idx].startTime = b; items[j].startTime = a;
  App.itinerary.autoSchedule(trip, 0);
  commit();
};
App.ui.removeItem = (id) => {
  const r = App.itinerary.removeItem(App.trip(), id);
  if (r && r.ok === false) return App.toast(r.reason, 'red');
  App.bus.post('🗑️', App.activeMember().name + ' removed a place from the itinerary');
  commit();
  App.toast('Removed from plan ✓');
};
App.ui.removeByPlace = (placeId) => {
  const trip = App.trip();
  const item = trip.items.find(i => i.placeId === placeId && i.status !== 'dropped');
  if (!item) return App.toast('Not in the plan', 'red');
  App.ui.removeItem(item.id);
};
App.ui.clearPlan = () => {
  const trip = App.trip();
  const removable = trip.items.filter(i => i.status !== 'completed');
  if (!removable.length) return App.toast('Nothing left to clear', 'red');
  if (!confirm('Remove all ' + removable.length + ' planned place(s)?\nCompleted history stays (R1).')) return;
  trip.items = trip.items.filter(i => i.status === 'completed');
  App.itinerary.autoSchedule(trip, 0);
  App.bus.post('🗑️', App.activeMember().name + ' cleared the itinerary — starting fresh');
  commit();
  App.toast('Itinerary cleared — completed history preserved ✓', 'green');
};

/* ================= TIMELINE ================= */
App.ui.renderTimeline = (view) => {
  const trip = App.trip();
  const risk = trip.items.filter(i => i.status === 'at_risk').length;
  view.appendChild(h(`
    <div class="page-head">
      <h1 class="page-title">Day Timeline</h1>
      <p class="page-sub">The living plan — completed items are frozen (R1), the future always re-flows</p>
      <div class="pulse-row">
        ${trip.clock != null ? `
          <span class="chip gold">⏰ ${App.fmtTime(trip.clock)}</span>
          <span class="chip blue">📍 next: ${nextUp(trip)}</span>
          ${risk ? `<span class="chip gold">⚠ ${risk} at risk</span>` : '<span class="chip green">✓ no risks</span>'}` : '<span class="chip gray">day not started</span>'}
      </div>
    </div>`));
  if (trip.clock == null) {
    view.appendChild(h(`
      <div class="card anim" style="text-align:center;padding:34px">
        <div style="font-size:40px;margin-bottom:8px">▶️</div>
        <h3>Start the trip day</h3>
        <p style="color:var(--muted);font-size:13.5px;margin:8px 0 16px">Virtual clock starts at 09:00 — advance it to live the day, then break it</p>
        <button class="btn primary" onclick="App.ui.startDay()">▶ Start Day · 09:00</button>
      </div>`));
  } else {
    view.appendChild(h(`
      <div class="clock-controls anim">
        <span style="font-weight:800;color:var(--brown-2)">⏰ ${App.fmtTime(trip.clock)}</span>
        <button class="btn small" onclick="App.ui.advance(30)">+30 min</button>
        <button class="btn small" onclick="App.ui.advance(60)">+1h</button>
        <button class="btn small" onclick="App.ui.advance(120)">+2h</button>
        <span class="spacer"></span>
        <button class="btn danger" onclick="location.hash='#disruption'">⚠ Report Disruption</button>
      </div>`));
  }
  const items = App.itinerary.liveItems(trip, 0);
  const legs = App.itinerary.legsFor(items);
  const now = trip.clock;
  if (!items.length) { view.appendChild(h(`<div class="empty"><div class="big">📭</div>Nothing planned</div>`)); return; }
  let nowPlaced = false;
  items.forEach((it, i) => {
    const p = App.placeById(it.placeId);
    const end = it.startTime + p.durationMin;
    const done = it.status === 'completed';
    const inProg = !done && now != null && it.startTime <= now && now < end;
    /* "now" divider between items */
    if (now != null && !nowPlaced && now < it.startTime) {
      view.appendChild(h(`<div class="now-divider"><span>── NOW ${App.fmtTime(now)} ──</span></div>`));
      nowPlaced = true;
    }
    view.appendChild(h(`
      <div class="plan-item anim ${it.status === 'dropped' ? 'dropped' : ''} ${it.status === 'at_risk' ? 'at_risk' : ''} ${inProg ? 'in-progress-glow' : ''}" style="${done ? 'opacity:.6' : ''}">
        <div class="plan-time">${App.fmtTime(it.startTime)}</div>
        <div class="plan-main">
          <div class="plan-name">${p.emoji} ${p.name}
            <span class="status-chip ${it.status}">${done ? '✓ done' : inProg ? '⚡ happening now' : it.status.replace('_', ' ')}</span>
            ${it.priority === 'must' ? '<span class="chip pink" style="padding:2px 9px">★ must</span>' : ''}</div>
          <div class="plan-sub">${App.fmtTime(it.startTime)} – ${App.fmtTime(end)} · ${App.fmtDur(p.durationMin)} · ${p.cost ? App.fmtRs(p.cost) : 'free'}</div>
        </div>
        ${done ? '' : `<button class="btn small danger" style="margin-left:6px" title="cancel this plan item" onclick="App.ui.removeItem('${it.id}')">✕</button>`}
      </div>`));
    if (i < items.length - 1 && it.status !== 'dropped' && items[i + 1].status !== 'dropped') {
      const leg = legs[i];
      view.appendChild(h(`
        <div class="leg-card"><span class="leg-emoji">${leg.emoji}</span>
          <b>${leg.modeLabel}</b> · ${leg.distKm} km · ${leg.timeMin} min · ${App.fmtRs(leg.cost)}</div>`));
    }
  });
  if (now != null && !nowPlaced) {
    view.appendChild(h(`<div class="now-divider"><span>── NOW ${App.fmtTime(now)} · day complete ──</span></div>`));
  }
};
function nextUp(trip) {
  const items = App.itinerary.liveItems(trip, 0).filter(i => i.status !== 'completed');
  if (!items.length) return '—';
  const it = items.find(i => trip.clock < i.startTime + App.placeById(i.placeId).durationMin) || items[0];
  return App.placeById(it.placeId).name + ' ' + App.fmtTime(it.startTime);
}
App.ui.startDay = () => { App.trip().clock = App.itinerary.DAY_START; commit(); };
App.ui.advance = (min) => {
  App.itinerary.advanceClock(App.trip(), min);
  const trip = App.trip();
  if (trip.clock >= App.itinerary.DAY_END) App.toast('Day ends — 21:00 reached 🌙');
  commit();
};

/* ================= DISRUPTION (F3) ================= */
App.ui.renderDisruption = (view) => {
  const trip = App.trip();
  const items = App.itinerary.liveItems(trip, 0).filter(it => it.status !== 'completed');
  if (trip.clock == null) {
    view.appendChild(h(`<div class="empty"><div class="big">⏰</div>Start the day first — then break it 😄</div>`));
    view.appendChild(h(`<div style="text-align:center;margin-top:14px"><button class="btn" onclick="location.hash='#timeline'">← Timeline</button></div>`));
    return;
  }
  view.appendChild(hAll(`
    <div class="page-head">
      <h1 class="page-title">Report Disruption</h1>
      <p class="page-sub">Reality just changed — pick what happened (F3). The engine re-flows the remaining day (F5) and the group reviews every change (F7).</p>
    </div>
    ${items.length ? `
    <div class="disruption-type-grid">
      <div class="disruption-opt ${App.ui._dis === 'delay' ? 'selected' : ''}" onclick="App.ui.setDis('delay')">
        <div class="do-emoji">✈️</div><div class="do-title">Delay</div>
        <div class="do-desc">Stuck somewhere — an activity starts late</div></div>
      <div class="disruption-opt ${App.ui._dis === 'closure' ? 'selected' : ''}" onclick="App.ui.setDis('closure')">
        <div class="do-emoji">🚧</div><div class="do-title">Closure</div>
        <div class="do-desc">A place is closed today</div></div>
      <div class="disruption-opt ${App.ui._dis === 'weather' ? 'selected' : ''}" onclick="App.ui.setDis('weather')">
        <div class="do-emoji">🌧️</div><div class="do-title">Weather</div>
        <div class="do-desc">Rain blocks a time window</div></div>
    </div>
    <div class="card" id="dis-form"></div>` : `
    <div class="empty"><div class="big">📭</div>No remaining activities to disrupt — the day is done (or fully completed)</div>
    <div style="text-align:center;margin-top:14px"><button class="btn" onclick="location.hash='#timeline'">← Timeline</button></div>`}`));
  const box = document.getElementById('dis-form');
  if (!box) return;   // empty-state rendered — nothing left to disrupt
  const t = App.ui._dis || 'delay';
  if (t === 'delay') {
    box.innerHTML = `
      <label class="fld"><span>Which activity is delayed?</span>
        <select id="di-item">${items.map(i => `<option value="${i.id}">${App.placeById(i.placeId).emoji} ${App.placeById(i.placeId).name} (${App.fmtTime(i.startTime)})</option>`).join('')}</select></label>
      <label class="fld"><span>Delayed by</span>
        <select id="di-delta"><option value="30">30 min</option><option value="60">1 hour</option>
        <option value="90">1.5 hours</option><option value="120" selected>2 hours</option></select></label>
      <button class="btn danger" onclick="App.ui.fireDisruption()">⚡ Trigger delay & re-plan</button>`;
  } else if (t === 'closure') {
    box.innerHTML = `
      <label class="fld"><span>Which place is closed today?</span>
        <select id="di-place">${items.map(i => `<option value="${i.placeId}">${App.placeById(i.placeId).emoji} ${App.placeById(i.placeId).name}</option>`).join('')}</select></label>
      <button class="btn danger" onclick="App.ui.fireDisruption()">⚡ Trigger closure & re-plan</button>`;
  } else {
    box.innerHTML = `
      <div class="grid2">
        <label class="fld"><span>Rain from</span><input id="di-from" type="time" value="15:00" /></label>
        <label class="fld"><span>Rain until</span><input id="di-to" type="time" value="18:00" /></label>
      </div>
      <button class="btn danger" onclick="App.ui.fireDisruption()">⚡ Trigger weather & re-plan</button>`;
  }
};
App.ui.setDis = (t) => { App.ui._dis = t; commit(); };
App.ui.fireDisruption = () => {
  const trip = App.trip();
  const t = App.ui._dis || 'delay';
  const payload = {};
  if (t === 'delay') { payload.itemId = document.getElementById('di-item').value; payload.delta = +document.getElementById('di-delta').value; }
  if (t === 'closure') payload.placeId = document.getElementById('di-place').value;
  if (t === 'weather') {
    const toMin = (s) => { const [a, b] = String(s || '').split(':').map(Number); return Number.isFinite(a) && Number.isFinite(b) ? a * 60 + b : NaN; };
    const from = toMin(document.getElementById('di-from').value);
    const to = toMin(document.getElementById('di-to').value);
    if (!Number.isFinite(from) || !Number.isFinite(to) || to <= from)
      return App.toast('Set both rain times — the end must be after the start', 'red');
    payload.from = from;
    payload.to = to;
  }
  const disruption = { id: App.uid('dis_'), type: t, payload, day: 0,
                       reportedBy: App.state.activeMemberId, at: Date.now() };
  const proposal = App.replan.propose(trip, disruption);
  proposal.decisions = {};
  App.state.ui.proposal = proposal;
  commit();
  location.hash = '#review';
};

/* ================= REVIEW (F5 + F7) ================= */
App.ui.renderReview = (view) => {
  const prop = App.state.ui.proposal;
  if (!prop) {
    view.appendChild(h(`<div class="empty"><div class="big">🤷</div>No pending re-plan — trigger a disruption from the Timeline</div>`));
    view.appendChild(h(`<div style="text-align:center;margin-top:14px"><button class="btn" onclick="location.hash='#timeline'">← Timeline</button></div>`));
    return;
  }
  const s = prop.summary;
  const trip = App.trip();
  /* impact strip: day 9:00–21:00 segmented by action */
  const span = App.itinerary.DAY_END - App.itinerary.DAY_START;
  const segs = prop.changes.map(c => {
    const p = App.placeById(c.placeId);
    // flex-grow proportional to duration — can never overflow 100%
    const cls = c.action === 'kept' ? 'k' : c.action === 'moved' ? 'm' : c.action === 'dropped' ? 'd' : 'a';
    return `<div class="seg ${cls}" style="flex:${Math.max(p.durationMin, 10)}" title="${c.name}: ${c.action}"></div>`;
  }).join('');
  view.appendChild(h(`
    <div class="page-head">
      <h1 class="page-title">Re-plan Review</h1>
      <p class="page-sub">The engine re-flowed your day — every change explained (R7) and reversible (R8). Nothing applies until the group decides.</p>
      <div class="card anim">
        <div class="row">
          <span class="chip green">✓ ${s.kept} kept</span>
          <span class="chip blue">→ ${s.moved} moved</span>
          <span class="chip red">✕ ${s.dropped} dropped</span>
          ${s.atRisk ? `<span class="chip gold">⚠ ${s.atRisk} at risk</span>` : ''}
          <span class="chip gray">💰 est. ${App.fmtRs(s.cost)} / ${App.fmtRs(trip.budget)}</span>
        </div>
        <div style="margin-top:16px">
          <div class="impact-strip">${segs}</div>
          <div class="impact-scale"><span>09:00</span><span>12:00</span><span>15:00</span><span>18:00</span><span>21:00</span></div>
        </div>
      </div>
    </div>`));
  for (const c of prop.changes) {
    const d = prop.decisions[c.itemId] || { decision: 'accept' };
    view.appendChild(h(`
      <div class="change-card ${c.action} ${d.decision === 'reject' ? 'rejected' : ''}">
        <div class="change-head">
          <span style="font-size:21px">${c.emoji}</span>
          <b style="font-size:15px">${c.name}</b>
          ${c.action === 'moved' ? '<span class="chip blue">→ MOVED</span>' : ''}
          ${c.action === 'dropped' ? '<span class="chip red">✕ DROPPED</span>' : ''}
          ${c.action === 'kept' ? '<span class="chip green">✓ KEPT</span>' : ''}
          ${c.action === 'at_risk' ? '<span class="chip gold">⚠ AT RISK</span>' : ''}
          ${c.priority === 'must' ? '<span class="chip pink">★ must</span>' : ''}
        </div>
        <div class="change-time">
          ${c.action === 'dropped' ? `<s style="color:var(--muted)">${App.fmtTime(c.from)}</s> <span class="chip red" style="padding:2px 9px">removed</span>`
            : `${App.fmtTime(c.from)} ${c.to !== c.from ? '<span class="time-arrow">→ ' + App.fmtTime(c.to) + '</span>' : '<span class="chip green" style="padding:2px 9px">unchanged</span>'}`}
        </div>
        <div class="change-reason">💡 ${c.reason}</div>
        <div class="change-controls">
          <button class="btn small ${d.decision === 'accept' ? 'primary' : 'ghost'}" onclick="App.ui.decide('${c.itemId}','accept')">✓ Accept</button>
          <button class="btn small ${d.decision === 'reject' ? 'danger' : 'ghost'}" onclick="App.ui.decide('${c.itemId}','reject')">✗ Reject</button>
          ${c.action !== 'kept' && c.action !== 'dropped' ? `
            <input type="time" style="width:130px" value="${twVal((prop.decisions[c.itemId] && prop.decisions[c.itemId].tweakTo) != null ? prop.decisions[c.itemId].tweakTo : c.to)}"
              onchange="App.ui.decide('${c.itemId}','accept',this.value)" title="tweak the proposed time">` : ''}
        </div>
      </div>`));
  }
  view.appendChild(h(`
    <div class="row anim" style="margin-top:20px">
      <button class="btn primary" onclick="App.ui.applyPlan()">✅ Apply New Plan & notify group</button>
      <button class="btn ghost" onclick="App.ui.discardPlan()">Discard</button>
      <button class="btn ghost" onclick="location.hash='#map'">🗺 Preview route on map</button>
    </div>`));
};
function twVal(min) {
  if (min == null) return '09:00';
  const m = ((min % 1440) + 1440) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
App.ui.decide = (itemId, decision, tweak) => {
  const prop = App.state.ui.proposal;
  const clean = (tweak != null && tweak !== '' && Number.isFinite((() => { const [a, b] = String(tweak).split(':').map(Number); return a * 60 + b; })()))
    ? (() => { const [a, b] = String(tweak).split(':').map(Number); return a * 60 + b; })()
    : undefined;
  prop.decisions[itemId] = { decision, tweakTo: clean };
  commit();
};
function toMin(s) { const [a, b] = s.split(':').map(Number); return a * 60 + b; }
App.ui.applyPlan = () => {
  const trip = App.trip();
  const prop = App.state.ui.proposal;
  App.replan.apply(trip, prop, prop.decisions);
  App.state.ui.proposal = null;
  commit();
  App.toast('New plan applied — group notified 🔄', 'green');
  location.hash = '#timeline';
};
App.ui.discardPlan = () => {
  App.state.ui.proposal = null;
  commit();
  App.toast('Re-plan discarded — original plan intact');
  location.hash = '#timeline';
};

/* ================= CHAT (F15) ================= */
App.ui.renderChat = (view) => {
  App.chat.markRead();
  view.appendChild(hAll(`
    <div class="page-head">
      <h1 class="page-title">Group Chat</h1>
      <p class="page-sub">The trip's nervous system — votes, plan changes and expenses land here automatically</p>
    </div>
    <div class="chat-wrap anim">
      <div id="chat-propose-slot"></div>
      <div class="chat-scroll" id="chat-scroll"></div>
      <div class="chat-input-bar">
        <input id="chat-in" placeholder="Message as ${esc(App.activeMember().name)}…" onkeydown="if(event.key==='Enter')App.ui.sendChat()" />
        <button class="btn primary" onclick="App.ui.sendChat()">Send</button>
        <button class="btn" onclick="App.ui.chatProposeToggle()" title="propose a place vote">🗳 Propose</button>
      </div>
    </div>`));
  const scroll = document.getElementById('chat-scroll');
  const msgs = App.chat.messages();
  /* group consecutive messages by same member */
  let lastMember = null;
  for (const m of msgs) {
    if (m.type === 'system') {
      scroll.appendChild(h(`<div class="sys-msg"><span>${m.icon || '🔔'} ${esc(m.text)}</span></div>`));
      lastMember = null;
    } else {
      const mem = App.memberById(m.memberId);
      const mine = m.memberId === App.state.activeMemberId;
      const grouped = m.memberId === lastMember;
      scroll.appendChild(h(`
        <div class="msg ${mine ? 'msg-right' : ''}" style="${grouped ? 'margin-top:-2px' : 'margin-top:10px'}">
          <span class="avatar" style="background:${mem.color};${grouped ? 'visibility:hidden' : ''}">${mem.name[0]}</span>
          <div><div class="bubble">${esc(m.text)}</div>
          ${grouped ? '' : `<div class="msg-meta">${esc(mem.name)} · ${new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>`}</div>
        </div>`));
      lastMember = m.memberId;
    }
  }
  scroll.scrollTop = scroll.scrollHeight;
};
App.ui.sendChat = () => {
  const el = document.getElementById('chat-in');
  if (!el.value.trim()) return;
  App.chat.post(el.value.trim());
  el.value = '';
  commit();
};
App.ui.chatProposeToggle = () => {
  const slot = document.getElementById('chat-propose-slot');
  if (slot.innerHTML) { slot.innerHTML = ''; return; }
  const trip = App.trip();
  const avail = App.regionOf(trip).places.filter(p => !trip.votes.some(v => v.placeId === p.id && v.status === 'open'));
  if (!avail.length) { App.toast('Every place already has an open vote', 'red'); return; }
  slot.innerHTML = `
    <div class="chat-propose-bar">
      <span class="chip violet">🗳 new vote</span>
      <select id="cp-place" style="flex:1;min-width:200px">
        ${avail.map(p => `<option value="${p.id}">${p.emoji} ${p.name} — ★${p.rating}</option>`).join('')}
      </select>
      <button class="btn primary small" onclick="App.ui.chatProposeGo()">Open vote</button>
    </div>`;
};
App.ui.chatProposeGo = () => {
  const sel = document.getElementById('cp-place');
  if (!sel || !App.voting.create(sel.value)) return;   // guarded
  commit();
  App.toast('Vote opened 🗳 — switch members and vote');
};

/* ================= EXPENSES (F17) ================= */
App.ui.renderExpenses = (view) => {
  const trip = App.trip();
  view.appendChild(hAll(`
    <div class="page-head">
      <h1 class="page-title">Expense Splitter</h1>
      <p class="page-sub">Log as any member — balances, category analytics & minimum settlements computed live (F17)</p>
    </div>
    <div class="card anim">
      <div class="grid3">
        <label class="fld"><span>Paid by</span><select id="ex-payer">
          ${trip.memberIds.map(id => { const m = App.memberById(id); return `<option value="${id}" ${id === App.state.activeMemberId ? 'selected' : ''}>${m.name}</option>`; }).join('')}
        </select></label>
        <label class="fld"><span>Amount (₹)</span><input id="ex-amt" type="number" value="500" /></label>
        <label class="fld"><span>Category</span><select id="ex-cat">
          ${App.expenses.CATEGORIES.map(c => `<option>${c}</option>`).join('')}</select></label>
      </div>
      <label class="fld"><span>Note</span><input id="ex-note" placeholder="e.g. Amber Fort tickets" /></label>
      <label class="fld"><span>Split among (tap to toggle)</span><div class="row" id="ex-among"></div></label>
      <button class="btn primary" onclick="App.ui.addExpense()">＋ Log expense</button>
    </div>`));
  const among = document.getElementById('ex-among');
  const sel = new Set(trip.memberIds);
  App.ui._expSel = sel;
  for (const id of trip.memberIds) {
    const m = App.memberById(id);
    const chip = h(`<span class="split-chip on" data-id="${id}"><span class="avatar" style="background:${m.color}">${m.name[0]}</span>${m.name}</span>`);
    chip.onclick = () => { sel.has(id) ? sel.delete(id) : sel.add(id); chip.classList.toggle('on'); };
    among.appendChild(chip);
  }
  /* ---- category analytics ---- */
  const catColors = { tickets: '#4a7c59', food: '#a9825c', transport: '#c9a36e', shopping: '#c76b8f', stay: '#8fae8a', other: '#9aa598' };
  const catTotals = {};
  for (const e of trip.expenses) catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
  const total = App.expenses.total(trip);
  if (total > 0) {
    view.appendChild(h(`
      <div class="card anim">
        <h3>📊 Spending by category</h3>
        ${Object.entries(catTotals).map(([c, v]) => `
          <div class="chart-row">
            <div class="cr-top"><span style="font-weight:700">${c}</span><span class="chip gray">${App.fmtRs(v)} · ${Math.round(v / total * 100)}%</span></div>
            <div class="cr-bar"><div class="cr-fill" data-w="${v / total * 100}" style="background:${catColors[c] || '#8a94ad'}"></div></div>
          </div>`).join('')}
        <div class="budget-label" style="margin-top:6px">Total spent <b>${App.fmtRs(total)}</b> vs planned budget ${App.fmtRs(trip.budget)}</div>
      </div>`));
  }
  /* ---- balances ---- */
  const b = App.expenses.balances(trip);
  view.appendChild(hAll(`
    <h3 style="margin:6px 0 13px;font-size:17px">⚖ Balances</h3>
    <div class="grid3 anim">${trip.memberIds.map(id => { const m = App.memberById(id); return `
      <div class="balance-card">
        <span class="avatar" style="background:${m.color};margin:0 auto">${esc(m.name[0] || '?')}</span>
        <div style="font-weight:800;margin-top:7px">${esc(m.name)}</div>
        <div class="balance-net ${b[id].net >= 0 ? 'pos' : 'neg'}">${b[id].net >= 0 ? '+' : '−'}${App.fmtRs(Math.abs(b[id].net))}</div>
        <div style="color:var(--muted);font-size:12px">paid ${App.fmtRs(b[id].paid)} · owes ${App.fmtRs(b[id].owes)}</div>
      </div>`; }).join('')}</div>`));
  /* ---- settlements ---- */
  const st = App.expenses.settlements(trip);
  view.appendChild(h(`
    <div class="card anim" style="margin-top:18px"><h3>🤝 Settle up — minimum transfers</h3>
      ${st.length ? st.map(s => `
        <div class="settle-row">
          <span class="avatar" style="background:${App.memberById(s.from).color}">${esc(App.memberById(s.from).name[0] || '?')}</span>
          <b>${esc(App.memberById(s.from).name)}</b> <span style="color:var(--muted)">pays</span>
          <span class="avatar" style="background:${App.memberById(s.to).color}">${esc(App.memberById(s.to).name[0] || '?')}</span>
          <b>${esc(App.memberById(s.to).name)}</b>
          <span class="chip gold" style="margin-left:auto">${App.fmtRs(s.amount)}</span></div>`).join('')
        : '<div class="empty" style="padding:22px">All settled 🎉</div>'}
    </div>`));
  /* ---- expense log ---- */
  view.appendChild(h(`<h3 style="margin:18px 0 13px;font-size:17px">🧾 Log — ${trip.expenses.length} entries · ${App.fmtRs(total)}</h3>`));
  if (!trip.expenses.length) { view.appendChild(h(`<div class="empty" style="padding:26px">No expenses logged yet</div>`)); return; }
  for (const e of trip.expenses.slice().reverse()) {
    const m = App.memberById(e.paidBy);
    view.appendChild(h(`
      <div class="expense-row">
        <span class="avatar" style="background:${m.color}">${esc(m.name[0] || '?')}</span>
        <div style="flex:1"><b>${esc(m.name)}</b> paid <b>${App.fmtRs(e.amount)}</b>
          <span class="chip blue">${e.category}</span>
          ${e.note ? `<div style="color:var(--muted);font-size:12.5px;margin-top:2px">${esc(e.note)}</div>` : ''}
          <div style="color:var(--muted);font-size:12px">${e.among.map(id => esc(App.memberById(id)?.name || '?')).join(', ')} · ${e.splitType}</div></div>
        <button class="btn small danger" onclick="App.ui.delExpense('${e.id}')">✕</button>
      </div>`));
  }
  animateBars();
};
App.ui.addExpense = () => {
  const amt = +document.getElementById('ex-amt').value;
  if (!amt || amt <= 0) return App.toast('Amount must be a positive number', 'red');
  if (!App.ui._expSel.size) return App.toast('Split needs at least one member', 'red');
  App.expenses.add({
    paidBy: document.getElementById('ex-payer').value,
    amount: amt,
    category: document.getElementById('ex-cat').value,
    note: document.getElementById('ex-note').value,
    among: [...App.ui._expSel],
    splitType: 'equal',
  });
  commit();
  App.toast('Expense logged & split ✓', 'green');
};
App.ui.delExpense = (id) => { App.expenses.remove(id); commit(); };

/* ================= SUMMARY ================= */
App.ui.renderSummary = (view) => {
  const trip = App.trip();
  const cost = App.itinerary.planCost(trip, 0);
  const legs = App.itinerary.legsFor(App.itinerary.liveItems(trip, 0));
  const dist = legs.reduce((s, l) => s + l.distKm, 0);
  const spent = App.expenses.total(trip);
  const done = trip.items.filter(i => i.status === 'completed').length;
  view.appendChild(hAll(`
    <div class="page-head">
      <h1 class="page-title">Trip Summary</h1>
      <p class="page-sub">${esc(trip.name)} · ${App.regionOf(trip).name} · ${trip.days} day(s) — the full story of the trip</p>
    </div>
    <div class="stat-grid">
      <div class="stat"><div class="st-num">${trip.items.filter(i => i.status !== 'dropped').length}</div><div class="st-label">places planned</div></div>
      <div class="stat"><div class="st-num">${done}</div><div class="st-label">completed</div></div>
      <div class="stat"><div class="st-num">${dist.toFixed(1)} km</div><div class="st-label">total travel</div></div>
      <div class="stat"><div class="st-num">${trip.disruptions.length}</div><div class="st-label">disruptions survived ⚡</div></div>
      <div class="stat"><div class="st-num">${App.fmtRs(cost.total)}</div><div class="st-label">planned cost</div></div>
      <div class="stat"><div class="st-num">${App.fmtRs(spent)}</div><div class="st-label">actually spent</div></div>
    </div>
    <div class="card anim">
      <h3>👥 Crew (${trip.memberIds.length})</h3>
      <div class="row">${trip.memberIds.map(id => { const m = App.memberById(id); return `
        <span class="chip gray" style="padding:8px 14px"><span class="avatar" style="background:${m.color};width:22px;height:22px;font-size:11px">${esc(m.name[0] || '?')}</span>${esc(m.name)}${m.role ? ' · ' + esc(m.role) : ''}</span>`; }).join('')}</div>
    </div>
    ${trip.disruptions.length ? `
    <div class="card anim"><h3>⚡ Disruption history</h3>
      ${trip.disruptions.map((d, i) => `
        <div class="hist-row">
          <span class="chip ${d.type === 'delay' ? 'gold' : d.type === 'closure' ? 'red' : 'blue'}">${d.type}</span>
          <div style="flex:1;font-size:13px">${disDesc(d)}</div>
          <span class="chip gray">${esc(App.memberById(d.reportedBy)?.name || 'a member')}</span>
        </div>`).join('')}
    </div>` : ''}
    <div class="row anim" style="margin-top:18px">
      <button class="btn primary" onclick="App.ui.exportReport()">📄 Export trip report (.txt)</button>
      <button class="btn ghost" onclick="location.hash='#map'">🗺 View route map</button>
    </div>
    <div class="footer-note">Adaptive Itinerary v2 · rule-based engine · offline · ${App.regionOf(trip).name} dataset</div>`));
};
function disDesc(d) {
  if (d.type === 'delay') { const p = App.trip().items.find(i => i.id === d.payload.itemId); const name = p ? App.placeById(p.placeId)?.name : null; return (name || 'an activity') + ' delayed by ' + App.fmtDur(d.payload.delta); }
  if (d.type === 'closure') return (App.placeById(d.payload.placeId)?.name || 'a place') + ' closed today';
  return 'rain window ' + App.fmtTime(d.payload.from) + '–' + App.fmtTime(d.payload.to);
}
App.ui.exportReport = () => {
  const trip = App.trip();
  const items = App.itinerary.liveItems(trip, 0);
  const legs = App.itinerary.legsFor(items);
  const b = App.expenses.balances(trip);
  const lines = [
    '════════════════════════════════',
    ' ADAPTIVE ITINERARY — TRIP REPORT',
    '════════════════════════════════',
    'Trip: ' + trip.name + ' (' + App.regionOf(trip).name + ')',
    'Budget: ' + App.fmtRs(trip.budget),
    'Disruptions survived: ' + trip.disruptions.length,
    '',
    '── ITINERARY ──',
    ...items.map((it, i) => {
      const p = App.placeById(it.placeId);
      let s = (i + 1) + '. ' + App.fmtTime(it.startTime) + ' ' + p.name + ' (' + it.status + ')';
      if (i < legs.length) { const l = legs[i]; s += '\n    → ' + l.modeLabel + ' ' + l.distKm + 'km ' + l.timeMin + 'min ' + App.fmtRs(l.cost); }
      return s;
    }),
    '',
    '── BALANCES ──',
    ...trip.memberIds.map(id => App.memberById(id).name + ': ' + (b[id].net >= 0 ? '+' : '−') + App.fmtRs(Math.abs(b[id].net))),
    '',
    '── SETTLEMENTS ──',
    ...App.expenses.settlements(trip).map(s => App.memberById(s.from).name + ' pays ' + App.memberById(s.to).name + ' ' + App.fmtRs(s.amount)),
    '',
    'Generated offline by Adaptive Itinerary v2',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = trip.name.replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() + '-report.txt';
  a.click();
  // revoke asynchronously — synchronous revoke can abort the download in some browsers
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  App.toast('Trip report downloaded 📄', 'green');
};
