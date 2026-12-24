/* ═══════════════════════════════════════════════════════════
   MAP VIEW — satellite (Leaflet + Esri World Imagery) with
   LIVE GPS, plus the offline SVG fallback.
   · Places plotted from real GPS coordinates
   · Itinerary route drawn as an animated dashed polyline
   · "Run GPS" tracks YOUR live position + nearest activity
   Falls back to the SVG map when Leaflet/tiles are unreachable. ═ */

App.ui = App.ui || {};   // shared namespace (map.js loads before screens.js)

App.map = {
  CAT_COLORS: {
    heritage: '#f59e0b', viewpoint: '#818cf8', museum: '#a855f7',
    temple: '#fb7185', market: '#4ade80', science: '#10b981', culture: '#f87171',
    beach: '#38bdf8', nature: '#34d399',
  },

  /* persistent Leaflet state — survives App.render() re-renders */
  _map: null, _mapEl: null, _markers: null, _route: null, _fittedRegion: null,
  _gps: { on: false, watch: null, marker: null, circle: null, pos: null },

  SAT_URL: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  SAT_LABELS_URL: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',

  render(container) {
    const trip = App.trip();
    const region = App.regionOf(trip);
    const regionPlaces = region.places;
    const items = trip ? App.itinerary.liveItems(trip, 0) : [];
    const now = trip?.clock ?? null;
    const inPlan = new Map(items.map((it, idx) => [it.placeId, { it, idx }]));

    if (typeof L === 'undefined') {
      // offline → classic SVG map (no tiles needed)
      return this._renderSvg(container, trip, region, regionPlaces, items, now, inPlan);
    }
    this._renderSatellite(container, trip, region, regionPlaces, items, now, inPlan);
  },

  /* ─────────── SATELLITE (Leaflet + Esri World Imagery) ─────────── */
  _renderSatellite(container, trip, region, regionPlaces, items, now, inPlan) {
    /* toolbar: satellite badge + GPS control + status */
    let card = container.querySelector('.map-card');
    if (!card) {
      card = document.createElement('div');
      card.className = 'card map-card';
      container.appendChild(card);
    }
    const gps = this._gps;
    const nearest = this._nearestInfo(trip, items);
    const target = App.placeById(App.state.ui.mapSel) || App.state.ui.mapPin;
    const roadKm = (a, b) => App.route.haversineKm(a, b) * App.route.ROAD_FACTOR;   // what the engine actually travels
    const targetDist = (gps.on && gps.pos && target) ? roadKm(gps.pos, target) : null;
    card.innerHTML = `
      <div class="map-toolbar">
        <span class="chip blue">🛰 Satellite + GPS</span>
        <button class="btn small ${gps.on ? 'danger' : 'primary'}" onclick="App.map.toggleGps()">
          ${gps.on ? '⏹ Stop GPS' : '📍 Run GPS (live)'}
        </button>
        ${gps.on && gps.pos ? `
          <span class="chip green">📡 you: ${gps.pos.lat.toFixed(4)}, ${gps.pos.lng.toFixed(4)} ±${Math.round(gps.pos.acc)}m</span>
          ${targetDist != null ? `<span class="chip gold">🎯 ${target.name || 'your pin'}: ${targetDist.toFixed(1)} km away</span>` : (nearest ? `<span class="chip gold">${nearest}</span>` : '')}`
        : `<span class="chip gray">📍 GPS off — tap Run GPS, then tap a place to mark it</span>`}
        <span class="chip gray" style="margin-left:auto">${region.name} · ${regionPlaces.length} places</span>
      </div>
      <div id="map-sel"></div>
      <div id="sat-map" style="height:min(62vh,560px)"></div>
      <div class="map-legend">
        ${[...new Set(regionPlaces.map(p => p.category))].map(c =>
          `<span class="lg"><span class="dot" style="background:${this.CAT_COLORS[c] || '#9c7a54'}"></span>${(typeof CAT_EMOJI !== 'undefined' && CAT_EMOJI[c] ? CAT_EMOJI[c] + ' ' : '') + ((typeof CAT_LABEL !== 'undefined' && CAT_LABEL[c]) || c)}</span>`).join('')}
        <span class="lg" style="margin-left:auto"><span class="dot" style="background:#8a6a44"></span>① route order · <b style="color:var(--brown-2)">pulsing = now</b> · <b style="color:#3b82f6">🔵 you</b> · <b style="color:#9c7a54">🎯 = marked</b></span>
      </div>`;

    /* persistent map instance — re-attach on re-render.
       NOTE: the card is not yet in the document (the caller appends
       the wrap after render) — so query the holder WITHIN the card. */
    if (!this._map) {
      this._mapEl = document.createElement('div');
      this._mapEl.style.height = '100%';
      this._map = L.map(this._mapEl, { zoomControl: true });
      L.tileLayer(this.SAT_URL, {
        maxZoom: 19,
        attribution: 'Imagery © <a href="https://www.esri.com/">Esri</a>, Maxar, Earthstar Geographics',
      }).addTo(this._map);
      L.tileLayer(this.SAT_LABELS_URL, { maxZoom: 19 }).addTo(this._map);   // hybrid labels
      this._markers = L.layerGroup().addTo(this._map);
      this._routeLayer = L.layerGroup().addTo(this._map);
    }
    const holder = card.querySelector('#sat-map');
    if (holder && this._mapEl.parentElement !== holder) {
      holder.appendChild(this._mapEl);
    }
    // re-measure once the card is actually in the document
    requestAnimationFrame(() => { if (this._map) this._map.invalidateSize(); });

    /* markers — the marked destination gets a gold ring */
    this._markers.clearLayers();
    for (const p of regionPlaces) {
      const planned = inPlan.get(p.id);
      const col = this.CAT_COLORS[p.category] || '#9c7a54';
      const inProg = planned && now != null && planned.it.status === 'planned' &&
        planned.it.startTime <= now && now < planned.it.startTime + p.durationMin;
      const isTarget = App.state.ui.mapSel === p.id;
      const html = `<div class="lm ${planned ? 'lm-planned' : ''} ${inProg ? 'lm-live' : ''} ${isTarget ? 'lm-target' : ''}" style="--c:${col}">${planned ? (planned.idx + 1) : p.emoji}</div>`;
      const m = L.marker([p.lat, p.lng], {
        icon: L.divIcon({ html, className: 'lm-wrap', iconSize: [30, 30], iconAnchor: [15, 15] }),
        title: p.name,
      });
      m.bindTooltip((isTarget ? '🎯 ' : '') + p.name + (planned ? ' · stop ' + (planned.idx + 1) : '') + ' — tap to mark', { direction: 'top' });
      m.on('click', () => { App.state.ui.mapSel = p.id; App.state.ui.mapPin = null; App.render(); });
      this._markers.addLayer(m);
    }

    /* itinerary route (animated dashed polyline) */
    this._routeLayer.clearLayers();
    const coords = items.map(i => {
      const p = App.placeById(i.placeId);
      return p ? [p.lat, p.lng] : null;
    }).filter(Boolean);
    if (coords.length > 1) {
      L.polyline(coords, { color: '#8a6a44', weight: 4, opacity: .95, dashArray: '9 7', className: 'leaflet-route' })
        .addTo(this._routeLayer);
    }

    /* GPS layer (persistent) */
    if (gps.on && gps.pos) this._drawGps();

    /* 🎯 custom pin (tap empty map) + blue you→target line */
    this._drawPin();
    this._gpsRoute?.remove(); this._gpsRoute = null;
    const tgt = App.placeById(App.state.ui.mapSel) || App.state.ui.mapPin;
    if (gps.on && gps.pos && tgt) {
      this._gpsRoute = L.polyline(
        [[gps.pos.lat, gps.pos.lng], [tgt.lat, tgt.lng]],
        { color: '#3b82f6', weight: 3, dashArray: '2 8', opacity: .85 }
      ).addTo(this._map);
    }
    if (!this._pinHandler) {
      this._pinHandler = true;
      this._map.on('click', (e) => {
        App.state.ui.mapPin = { lat: +e.latlng.lat.toFixed(5), lng: +e.latlng.lng.toFixed(5) };
        App.state.ui.mapSel = null;
        App.render();
      });
    }

    /* fit bounds on first view / region change */
    if (this._fittedRegion !== region.id) {
      this._fittedRegion = region.id;
      const b = L.latLngBounds(regionPlaces.map(p => [p.lat, p.lng]));
      this._map.fitBounds(b, { padding: [30, 30], maxZoom: 11 });
    }

    /* destination card (marked place / pin) — ABOVE the map, impossible to miss */
    this.renderSel(container);
  },

  _drawPin() {
    if (this._pinMarker) { this._pinMarker.remove(); this._pinMarker = null; }
    const pin = App.state.ui.mapPin;
    if (!pin || !this._map) return;
    this._pinMarker = L.marker([pin.lat, pin.lng], {
      icon: L.divIcon({ html: '<div class="pin-dot"><span>🎯</span></div>', className: 'lm-wrap', iconSize: [30, 30], iconAnchor: [15, 15] }),
      zIndexOffset: 900,
    }).bindTooltip('Your pin — tap a place marker to switch', { direction: 'top' }).addTo(this._map);
  },

  /* ─────────── LIVE GPS ─────────── */
  toggleGps() {
    if (this._gps.on) return this.stopGps();
    if (!navigator.geolocation) return App.toast('Geolocation not available in this browser', 'red');
    this._gps.on = true;
    App.toast('GPS starting — allow location access…');
    this._gps.watch = navigator.geolocation.watchPosition(
      (pos) => {
        this._gps.pos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy };
        if (this._map) {
          this._drawGps();
          if (!this._gps.zoomed) {
            this._gps.zoomed = true;
            this._map.setView([this._gps.pos.lat, this._gps.pos.lng], 14);
            App.toast('📡 GPS locked — showing your live position', 'green');
          }
        }
        if (App.currentView() === 'map') App.render();   // refresh chips only while the map is on screen
      },
      (err) => {
        App.toast('GPS error: ' + err.message, 'red');
        this.stopGps();
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    App.render();
  },

  stopGps() {
    if (this._gps.watch != null) navigator.geolocation.clearWatch(this._gps.watch);
    if (this._gps.marker) { this._gps.marker.remove(); this._gps.marker = null; }
    if (this._gps.circle) { this._gps.circle.remove(); this._gps.circle = null; }
    this._gps = { on: false, watch: null, marker: null, circle: null, pos: null, zoomed: false };
    App.toast('GPS stopped');
    App.render();
  },

  _drawGps() {
    const { lat, lng, acc } = this._gps.pos;
    if (this._gps.marker) this._gps.marker.remove();
    if (this._gps.circle) this._gps.circle.remove();
    this._gps.marker = L.marker([lat, lng], {
      icon: L.divIcon({ html: '<div class="gps-dot"></div>', className: 'lm-wrap', iconSize: [18, 18], iconAnchor: [9, 9] }),
      zIndexOffset: 1000,
    }).bindTooltip('You — live', { direction: 'top', className: 'gps-tip' }).addTo(this._map);
    this._gps.circle = L.circle([lat, lng], {
      radius: Math.max(acc, 20), color: '#3b82f6', weight: 1, fillColor: '#3b82f6', fillOpacity: 0.12,
    }).addTo(this._map);
  },

  _nearestInfo(trip, items) {
    if (!this._gps.pos || !items.length) return null;
    let best = null;
    for (const it of items) {
      if (it.status === 'completed' || it.status === 'dropped') continue;
      const p = App.placeById(it.placeId);
      if (!p) continue;
      const d = App.route.haversineKm(
        { lat: this._gps.pos.lat, lng: this._gps.pos.lng }, p);
      if (!best || d < best.d) best = { d, name: p.name };
    }
    return best ? '➡ ' + best.name + ' · ' + (best.d * App.route.ROAD_FACTOR).toFixed(1) + ' km away' : null;
  },

  /* ─────────── OFFLINE SVG FALLBACK (no tiles) ─────────── */
  _renderSvg(container, trip, region, regionPlaces, items, now, inPlan) {
    const bounds = this.bounds(regionPlaces);
    const pos = {};
    for (const p of regionPlaces) pos[p.id] = this._project(p, bounds);

    const routePts = items.map(i => pos[i.placeId]).filter(Boolean);
    const routePath = routePts.length > 1
      ? 'M ' + routePts.map(pt => pt.x + ' ' + pt.y).join(' L ') : '';

    let grid = '';
    for (let x = 60; x < 900; x += 55) grid += `<line x1="${x}" y1="40" x2="${x}" y2="580"/>`;
    for (let y = 60; y < 620; y += 55) grid += `<line x1="40" y1="${y}" x2="860" y2="${y}"/>`;

    let dots = '';
    for (const p of regionPlaces) {
      const pt = pos[p.id];
      const col = this.CAT_COLORS[p.category] || '#4c8dff';
      const planned = inPlan.get(p.id);
      const inProg = planned && now != null && planned.it.status === 'planned' &&
        planned.it.startTime <= now && now < planned.it.startTime + p.durationMin;
      dots += `
        <g class="place-dot" data-place="${p.id}" transform="translate(${pt.x},${pt.y})">
          ${inProg ? `<circle class="pulse-ring" r="13" fill="none" stroke="${col}" stroke-width="2"/>` : ''}
          <circle class="core" r="${planned ? 13 : 9}" fill="${planned ? col : 'rgba(74,124,89,.20)'}"
                  stroke="${planned ? '#fff' : col}" stroke-width="${planned ? 2.5 : 1.5}"/>
          ${planned ? `<text x="0" y="4.5" text-anchor="middle" font-size="11" font-weight="800" fill="#0b0f1a">${planned.idx + 1}</text>` : ''}
          <text x="0" y="-20" text-anchor="middle" font-size="15">${p.emoji}</text>
          <title>${p.name}</title>
        </g>`;
    }

    container.innerHTML = `
      <div class="map-wrap">
        <svg class="map-svg" viewBox="0 0 900 620" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#8a6a44"/>
              <stop offset="100%" stop-color="#4a7c59"/>
            </linearGradient>
          </defs>
          <g class="map-grid">${grid}</g>
          <text class="map-city-label" x="450" y="330">${region.name.toUpperCase()}</text>
          ${routePath ? `<path class="route-line" d="${routePath}"/>` : ''}
          ${dots}
        </svg>
      </div>
      <div class="map-legend">
        ${[...new Set(regionPlaces.map(p => p.category))].map(c =>
          `<span class="lg"><span class="dot" style="background:${this.CAT_COLORS[c] || '#9c7a54'}"></span>${(typeof CAT_EMOJI !== 'undefined' && CAT_EMOJI[c] ? CAT_EMOJI[c] + ' ' : '') + ((typeof CAT_LABEL !== 'undefined' && CAT_LABEL[c]) || c)}</span>`).join('')}
        <span class="lg" style="margin-left:auto"><span class="dot" style="background:#4c8dff"></span>① route order · <b style="color:var(--gold)">pulsing = happening now</b></span>
      </div>
      ${routePath ? '' : `<div class="empty" style="padding:22px"><div class="big">🗺️</div>Add places to the itinerary to draw your route</div>`}
      <div id="map-sel"></div>`;

    container.querySelectorAll('.place-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        App.state.ui.mapSel = dot.dataset.place;
        App.map.renderSel(container);
      });
    });
    if (App.state.ui.mapSel) this.renderSel(container);
  },

  renderSel(container) {
    const box = container.querySelector('#map-sel');
    if (!box) return;
    const p = App.placeById(App.state.ui.mapSel);
    const pin = App.state.ui.mapPin;
    const gps = this._gps;

    /* ── custom 🎯 pin card ── */
    if (!p && pin) {
      let dist = '';
      if (gps.on && gps.pos) {
        const d = App.route.haversineKm(gps.pos, pin) * App.route.ROAD_FACTOR;
        dist = `📡 <b>${d.toFixed(1)} km</b> from your live position (road distance)`;
      } else {
        dist = '📍 start GPS for the live distance';
      }
      box.innerHTML = `
        <div class="card map-sel-card" style="margin-bottom:12px">
          <div class="row">
            <span style="font-size:26px">🎯</span>
            <div style="flex:1">
              <div style="font-weight:800">Your marked point</div>
              <div style="color:var(--muted);font-size:12.5px">📍 ${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)} · ${dist}</div>
            </div>
            <button class="btn small ghost" onclick="App.map.clearSel()">✕ Clear</button>
          </div>
        </div>`;
      return;
    }
    if (!p) { box.innerHTML = ''; return; }

    /* ── marked place destination card ── */
    const trip = App.trip();
    const inPlan = trip && trip.items.some(i => i.placeId === p.id && i.status !== 'dropped');
    let fromYou;
    if (gps.on && gps.pos) {
      const leg = App.transport.recommend({ lat: gps.pos.lat, lng: gps.pos.lng }, p);
      fromYou = `
        <div class="dist-panel">
          📡 From your live position: <b>${leg.distKm} km</b> (road) ·
          ${leg.emoji} <b>${leg.modeLabel}</b> ≈ ${App.fmtDur(leg.timeMin)} · ${App.fmtRs(leg.cost)}
        </div>`;
    } else {
      fromYou = `<div class="dist-panel off">📍 Start GPS to see the live distance &amp; ride from you to ${p.name}</div>`;
    }
    box.innerHTML = `
      <div class="card map-sel-card" style="margin-bottom:12px">
        <div class="row" style="align-items:flex-start">
          <div class="place-hero sel-hero" style="width:96px;height:70px;border-radius:13px;font-size:32px;overflow:hidden;
               background:linear-gradient(135deg,${p.grad[0]},${p.grad[1]})"><span class="hero-emoji">${p.emoji}</span></div>
          <div style="flex:1">
            <div style="font-weight:800;font-size:16.5px">🎯 ${p.name}
              <span class="stars">★ ${p.rating}</span></div>
            <div style="color:var(--muted);font-size:12.5px;margin:3px 0 8px">
              ⏱ ${App.fmtDur(p.durationMin)} · 🎟 ${p.cost ? App.fmtRs(p.cost) : 'Free'} · 🕘 ${App.fmtTime(p.hours.open)}–${App.fmtTime(p.hours.close)} · 📍 ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}</div>
            ${fromYou}
            <div class="row" style="margin-top:10px">
              ${inPlan
                ? `<button class="btn small danger" onclick="App.ui.removeByPlace('${p.id}')">− Remove from plan</button>`
                : `<button class="btn small primary" onclick="App.ui.addPlace('${p.id}')">＋ Add to plan</button>`}
              <button class="btn small" onclick="App.ui.propose('${p.id}')">🗳 Propose</button>
              <button class="btn small ghost" onclick="App.map.clearSel()">✕ Unmark</button>
            </div>
          </div>
        </div>
      </div>`;
    // real cover photo (async, guarded against selection changes)
    const selPlaceId = p.id;
    App.photos.for(p.id).then(urls => {
      if (!urls.length || App.state.ui.mapSel !== selPlaceId) return;
      const hero = box.querySelector('.sel-hero');
      if (!hero) return;
      const img = document.createElement('img');
      img.className = 'hero-img';
      img.src = urls[0];
      img.alt = '';
      img.onerror = () => img.remove();
      img.onload = () => {                       // remove the emoji only — never the img
        const em = hero.querySelector('.hero-emoji');
        if (em) em.remove();
      };
      hero.prepend(img);
    });
  },
  clearSel() { App.state.ui.mapSel = null; App.state.ui.mapPin = null; App.render(); },

  /* shared helpers */
  bounds(places) {
    const lats = places.map(p => p.lat), lngs = places.map(p => p.lng);
    return {
      minLat: Math.min(...lats) - 0.008, maxLat: Math.max(...lats) + 0.008,
      minLng: Math.min(...lngs) - 0.008, maxLng: Math.max(...lngs) + 0.008,
    };
  },
  _project(p, bounds) {
    const pad = 60;
    const x = pad + (p.lng - bounds.minLng) / (bounds.maxLng - bounds.minLng) * (900 - 2 * pad);
    const y = 620 - pad - (p.lat - bounds.minLat) / (bounds.maxLat - bounds.minLat) * (620 - 2 * pad);
    return { x: +x.toFixed(1), y: +y.toFixed(1) };
  },
};

App.ui.renderMap = (view) => {
  view.appendChild(h(`
    <div class="page-head">
      <h1 class="page-title">Satellite Map</h1>
      <p class="page-sub">Real imagery + GPS coordinates — your route drawn on the real world. Hit "Run GPS" to see your live position.</p>
    </div>`));
  const wrap = h('<div></div>');
  App.map.render(wrap);
  view.appendChild(wrap);
};
