/* ═══════════════════════════════════════════════════════════
   REGION REGISTRY — the "one file = one region" system.
   Adding a region (state/city) = adding one data file + one
   entry here. All India later = more entries, nothing else.    ═ */

const REGIONS = [CITY, TAMILNADU];
const REGION_BY_ID = Object.fromEntries(REGIONS.map(r => [r.id, r]));

/* region a trip belongs to (defaults to Jaipur for legacy trips) */
function regionOfTrip(trip) {
  return REGION_BY_ID[trip?.city] || CITY;
}

/* global place pool — ids are prefixed per region (tn-…), so
   lookups work across regions without collisions */
function allPlaces() {
  return REGIONS.flatMap(r => r.places);
}

/* browser + server shared export */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { REGIONS, REGION_BY_ID, regionOfTrip, allPlaces };
}
