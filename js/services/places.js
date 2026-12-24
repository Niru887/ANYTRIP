/* ============ Services — Places (F11 cards, F12 nearby, F13 safety) ============ */

App.places = {
  all() { return App.regionOf(App.trip()).places; },

  // F12: nearby essentials for a place, sorted by walk time
  nearby(placeId) {
    const p = App.placeById(placeId);
    return (p.nearby || []).slice().sort((a, b) => a.walkMin - b.walkMin);
  },

  // distance & travel time from the trip's first planned place (context for cards)
  travelFromFirst(trip, placeId) {
    const items = App.itinerary.liveItems(trip, trip.dayActive);
    if (!items.length) return null;
    const a = App.placeById(items[0].placeId);
    const b = App.placeById(placeId);
    return App.transport.recommend(a, b);
  },

  // quick filter by category for the explorer (region-scoped)
  byCategory(region, cat) {
    return cat === 'all' ? region.places : region.places.filter(p => p.category === cat);
  },
};
