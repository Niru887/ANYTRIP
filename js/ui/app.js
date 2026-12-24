/* ============ App Shell v2 — router, tabs, member switcher ============ */

App.VIEWS = {
  home:       { label: 'Home',      fn: App.ui.renderHome,       needsTrip: false },
  setup:      { label: 'New Trip',  fn: App.ui.renderSetup,      needsTrip: false },
  explorer:   { label: 'Explore',   fn: App.ui.renderExplorer,   needsTrip: true },
  voting:     { label: 'Voting',    fn: App.ui.renderVoting,     needsTrip: true },
  plan:       { label: 'Itinerary', fn: App.ui.renderPlan,       needsTrip: true },
  timeline:   { label: 'Timeline',  fn: App.ui.renderTimeline,   needsTrip: true },
  map:        { label: 'Map',       fn: App.ui.renderMap,        needsTrip: true },
  disruption: { label: 'Disrupt',   fn: App.ui.renderDisruption, needsTrip: true },
  review:     { label: 'Re-plan',   fn: App.ui.renderReview,     needsTrip: true },
  chat:       { label: 'Chat',      fn: App.ui.renderChat,       needsTrip: true },
  expenses:   { label: 'Expenses',  fn: App.ui.renderExpenses,   needsTrip: true },
  summary:    { label: 'Summary',   fn: App.ui.renderSummary,    needsTrip: true },
};

App.currentView = () => (location.hash || '#home').slice(1).split('?')[0];

App.render = () => {
  const trip = App.trip();
  const viewId = App.currentView();
  const cfg = App.VIEWS[viewId] || App.VIEWS.home;

  // guard: trip views need an active trip
  if (cfg.needsTrip && !trip) { location.hash = '#home'; return; }

  /* ---- topbar chips ---- */
  const tc = document.getElementById('trip-chip');
  const cc = document.getElementById('clock-chip');
  if (trip) {
    tc.classList.remove('hidden');
    tc.textContent = '🏰 ' + trip.name;
    if (trip.clock != null) {
      cc.classList.remove('hidden');
      cc.textContent = '⏰ ' + App.fmtTime(trip.clock);
    } else cc.classList.add('hidden');
    document.title = trip.name + ' · ' + App.regionOf(trip).name + ' — Adaptive Itinerary';
  } else {
    tc.classList.add('hidden'); cc.classList.add('hidden');
    document.title = 'Adaptive Itinerary — group trips that survive reality';
  }

  /* ---- member switcher ---- */
  const ms = document.getElementById('member-switcher');
  const me = App.activeMember();
  // roster: the active trip's custom crew, or the default roster pre-trip
  const roster = (trip && trip.members && trip.members.length) ? trip.members : MEMBERS;
  // guard: the active member must belong to the active trip
  if (trip && roster === trip.members && !trip.memberIds.includes(App.state.activeMemberId)) {
    App.state.activeMemberId = trip.memberIds[0] || App.state.activeMemberId;
  }
  ms.innerHTML = `
    <div class="ms-btn" onclick="App.ui.toggleMembers(event)">
      <span class="avatar" style="background:${me.color}">${esc(me.name[0] || '?')}</span>${esc(me.name)} ▾
    </div>
    ${App.ui._msOpen ? `
    <div class="ms-menu">
      ${roster.map(m => {
        const off = trip && !trip.memberIds.includes(m.id);
        return `
        <div class="ms-opt ${m.id === App.state.activeMemberId ? 'active' : ''} ${off ? 'off' : ''}"
             ${off ? 'title="Not a member of this trip"' : ''}
             ${off ? '' : `onclick="App.ui.switchMember('${m.id}')"`}>
          <span class="avatar" style="background:${m.color}">${esc(m.name[0] || '?')}</span>
          <div>${esc(m.name)}<div class="ms-role">${esc(m.role || 'member')}</div></div>
        </div>`;
      }).join('')}
      <div class="ms-hint">🎭 switching simulates a different crew member — vote, chat & pay as them</div>
    </div>` : ''}`;

  /* ---- tabs ---- */
  const tabs = document.getElementById('tabs');
  if (trip) {
    tabs.classList.remove('hidden');
    const order = ['explorer', 'voting', 'plan', 'timeline', 'map', 'chat', 'expenses', 'summary'];
    if (App.state.ui.proposal) order.splice(5, 0, 'review');
    tabs.innerHTML = order.map(id => {
      const v = App.VIEWS[id];
      const badge = id === 'chat' && App.state.ui.unread ? `<span class="badge-n">${App.state.ui.unread}</span>` : '';
      return `<button class="tab ${viewId === id ? 'active' : ''}" onclick="location.hash='#${id}'">${v.label}${badge}</button>`;
    }).join('');
  } else {
    tabs.classList.add('hidden');
  }

  /* ---- main view (with enter animation) ---- */
  const view = document.getElementById('view');
  view.innerHTML = '';
  view.style.animation = 'none';
  void view.offsetWidth; // restart animation
  view.style.animation = 'fadeUp .35s cubic-bezier(.22,.8,.32,1) both';
  cfg.fn(view);
};

/* ---- member switcher handlers ---- */
App.ui._msOpen = false;
App.ui.toggleMembers = (e) => { e.stopPropagation(); App.ui._msOpen = !App.ui._msOpen; App.render(); };
App.ui.switchMember = (id) => {
  App.state.activeMemberId = id;
  App.ui._msOpen = false;
  commit();
  App.toast('Now acting as ' + App.activeMember().name, 'green');
};
document.addEventListener('click', () => { if (App.ui._msOpen) { App.ui._msOpen = false; App.render(); } });

/* ---- routing ---- */
window.addEventListener('hashchange', () => {
  App.ui._msOpen = false;
  App.render();
  window.scrollTo(0, 0);
});

/* ---- boot ---- */
if (!location.hash) location.hash = '#home';
App.render();
