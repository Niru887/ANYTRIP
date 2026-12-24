/* ═══════════════════════════════════════════════════════════
   PHOTO SERVICE — real cover photos per place (up to 4),
   pulled from Wikipedia/Wikimedia Commons at runtime.

   · No API key, CORS-open REST endpoint
   · URLs cached in localStorage (one fetch per place, ever)
   · Graceful: offline / unknown page → the gradient + emoji
     fallback stays (offline-first design preserved)

   Images are free-license (CC BY-SA / public domain) — the card
   shows the "📷 Wikimedia Commons" attribution, which the license
   requires. No photos are bundled in the repo.                    ═ */

App.photos = {
  CACHE_KEY: 'adaptive-photos-v2',
  MAX: 4,
  // files we never want as cover shots
  SKIP_RE: /map|logo|icon|flag|coat of arms|emblem|seal|banner|svg|schema|locator|plan\b|diagram|chart|signature|stamp|coin|bust of|portrait of a man|portrait of a woman/i,

  cache: (() => {
    try { return JSON.parse(localStorage.getItem('adaptive-photos-v2')) || {}; }
    catch (e) { return {}; }
  })(),

  _save() {
    try { localStorage.setItem('adaptive-photos-v2', JSON.stringify(this.cache)); }
    catch (e) { /* storage full — cache is best-effort */ }
  },

  /* returns [url, ...] up to 4 — [] when unavailable (caller keeps the gradient).
     ALWAYS resolves as a Promise, even on cache hits.
     Self-healing: if the guessed page title 404s, we search Wikipedia
     by the place's display name and retry with the real title.       */
  async for(placeId) {
    const p = App.placeById(placeId);
    if (!p || !p.wiki) return [];
    if (this.cache[placeId]) return Promise.resolve(this.cache[placeId]);

    let data = await this._mediaList(p.wiki);
    if (!data) {
      const alt = (await this._search(p.name)) || (await this._search(this._cleanName(p.name)));
      if (alt) data = await this._mediaList(alt);
    }
    if (!data || !data.items) {
      this.cache[placeId] = [];   // cache the miss — no refetch/404 spam on every render
      this._save();
      return [];
    }

    const urls = (data.items || [])
      .filter(it => it && it.type === 'image')
      .filter(it => /\.(jpe?g|png)$/i.test(it.title || ''))
      .filter(it => !this.SKIP_RE.test(it.title || ''))
      .map(it => {
        const src = it.srcset && it.srcset[0] && it.srcset[0].src;
        if (!src) return null;
        // use the URL EXACTLY as Wikipedia serves it — the thumb service
        // only renders the size it was asked for (rewriting px 404s)
        return 'https:' + src;
      })
      .filter(Boolean)
      .slice(0, this.MAX);

    this.cache[placeId] = urls;
    this._save();
    return urls;
  },

  _mediaList(title) {
    return fetch('https://en.wikipedia.org/api/rest_v1/page/media-list/' + encodeURIComponent(title),
      { headers: { Accept: 'application/json' } })
      .then(r => (r.ok ? r.json() : null))
      .catch(() => null);
  },
  _search(name) {
    return fetch('https://en.wikipedia.org/w/api.php?action=opensearch&search=' +
      encodeURIComponent(name) + '&limit=1&format=json&origin=*')
      .then(r => r.json())
      .then(j => (j && j[1] && j[1][0]) || null)
      .catch(() => null);
  },
  _cleanName(name) {
    return String(name).replace(/\s*[(&].*$/, '').trim();   // "Adiyogi & Isha Yoga Center" → "Adiyogi"
  },
};
