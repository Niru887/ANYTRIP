/* ============ F14 — Route Engine ============
   Distance between places (haversine × road factor)
   and per-mode travel times. Fully explainable math. */

App.route = {
  ROAD_FACTOR: 1.35,   // roads aren't straight lines

  // Haversine distance in km between two {lat,lng}
  haversineKm(a, b) {
    const R = 6371; // earth radius km
    const dLat = (b.lat - a.lat) * Math.PI / 180;
    const dLng = (b.lng - a.lng) * Math.PI / 180;
    const s = Math.sin(dLat / 2) ** 2 +
              Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) *
              Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  },

  // Road distance in km between two places
  distanceKm(placeA, placeB) {
    return this.haversineKm(placeA, placeB) * this.ROAD_FACTOR;
  },

  // Distance from city base (first item / hotel) — utility
  legMatrix(places) {
    // pre-compute pairwise distances for a list of place ids
    const m = {};
    for (const a of places) {
      m[a.id] = {};
      for (const b of places) m[a.id][b.id] = this.distanceKm(a, b);
    }
    return m;
  },
};
