/* ============ City Database: Jaipur (curated demo data) ============
   F11 photos (gradient placeholders), F11 reviews,
   F13 safety + needs, F12 nearby essentials.                    */

const MEMBERS = [
  { id: 'm1', name: 'Priya', color: '#f778ba', role: 'organizer' },
  { id: 'm2', name: 'Arjun', color: '#4c8dff', role: '' },
  { id: 'm3', name: 'Meera', color: '#3fb950', role: '' },
  { id: 'm4', name: 'Dev',    color: '#d29922', role: '' },
];

const CITY = {
  id: 'jaipur',  name: 'Jaipur',
  tagline: 'The Pink City — forts, bazaars & stepwells',
  currency: '₹',
  places: [
    {
      id: 'amber-fort', wiki: 'Amber Fort', name: 'Amber Fort', category: 'heritage', emoji: '🏰',
      grad: ['#b45309', '#f59e0b'], lat: 26.9855, lng: 75.8513,
      durationMin: 150, cost: 100, refundable: true, rating: 4.7,
      hours: { open: 480, close: 1050 },  // 08:00 – 17:30
      outdoor: true, metro: false,
      reviews: [
        { by: 'Rohit S.', stars: 5, text: 'Reach by 8:30am — queue is 10× shorter and the morning light on the ramparts is unreal.' },
        { by: 'Elena K.', stars: 5, text: 'The Sheesh Mahal (mirror palace) alone is worth the trip. Take the audio guide.' },
        { by: 'Manav T.', stars: 4, text: 'Steep climbs inside. Skip the elephant ride — the walk up is part of the experience.' },
      ],
      safety: [
        'Steep drops on ramparts — hold the rail, especially with kids',
        'Refuse unofficial "guide" offers at the gate; official audio guides are inside',
        'Monkeys near the Kesar Kyari garden — do not carry visible food',
      ],
      needs: [ 'Water — 2 bottles per person', 'Sunscreen + cap', 'Covered footwear (cobbled paths)', 'Stamina for ~2.5h of walking' ],
      nearby: [
        { type: 'shop',  name: 'Rajasthani Souvenir Bazaar', walkMin: 5 },
        { type: 'food',  name: 'Fort View Café (veg thali)', walkMin: 8 },
        { type: 'atm',   name: 'SBI ATM, Amber Road', walkMin: 10 },
        { type: 'water', name: 'Bottled water stalls at gate', walkMin: 1 },
      ],
    },
    {
      id: 'hawa-mahal', wiki: 'Hawa Mahal', name: 'Hawa Mahal', category: 'heritage', emoji: '🌸',
      grad: ['#be185d', '#f472b6'], lat: 26.9239, lng: 75.8267,
      durationMin: 45, cost: 50, refundable: true, rating: 4.6,
      hours: { open: 540, close: 990 },  // 09:00 – 16:30
      outdoor: false, metro: false,
      reviews: [
        { by: 'Aisha R.', stars: 5, text: '953 windows and every one photographs differently. Best from the café across the street.' },
        { by: 'Karan V.', stars: 4, text: 'Compact visit — 45 minutes is plenty. Go early before the Badi Choupad crowd.' },
      ],
      safety: [
        'Very narrow staircases inside — single file only',
        'Pickpocket hotspot in the surrounding bazaar — front pockets only',
      ],
      needs: [ 'Camera — the façade shot is from across the road', 'Small notes for entry (₹50)' ],
      nearby: [
        { type: 'food',  name: 'Wind View Café (rooftop)', walkMin: 2 },
        { type: 'shop',  name: 'Johari Bazaar jewellers', walkMin: 6 },
        { type: 'atm',   name: 'HDFC ATM, Badi Choupad', walkMin: 4 },
      ],
    },
    {
      id: 'city-palace', wiki: 'City Palace, Jaipur', name: 'City Palace', category: 'heritage', emoji: '👑',
      grad: ['#7c2d12', '#ea580c'], lat: 26.9258, lng: 75.8236,
      durationMin: 90, cost: 200, refundable: true, rating: 4.5,
      hours: { open: 570, close: 1020 },  // 09:30 – 17:00
      outdoor: false, metro: false,
      reviews: [
        { by: 'Divya M.', stars: 5, text: 'The armory and the Peacock Gate are the highlights. Royal-family museum is a hidden gem.' },
        { by: 'Tom H.', stars: 4, text: 'Well maintained. Combine with Jantar Mantar — it is literally next door.' },
      ],
      safety: [
        'Some halls prohibit photography — watch the signs',
        'Bag deposit required at entrance (free lockers)',
      ],
      needs: [ 'ID proof for locker deposit', 'Modest dress — it is a royal residence' ],
      nearby: [
        { type: 'food',  name: 'Café Palladio (upscale)', walkMin: 7 },
        { type: 'shop',  name: 'Palace handicraft shops', walkMin: 3 },
        { type: 'atm',   name: 'ICICI ATM, Tripolia Bazaar', walkMin: 6 },
      ],
    },
    {
      id: 'jantar-mantar', wiki: 'Jantar Mantar, Jaipur', name: 'Jantar Mantar', category: 'science', emoji: '🔭',
      grad: ['#065f46', '#10b981'], lat: 26.9247, lng: 75.8254,
      durationMin: 60, cost: 200, refundable: true, rating: 4.4,
      hours: { open: 540, close: 990 },  // 09:00 – 16:30
      outdoor: true, metro: false,
      reviews: [
        { by: 'Neha P.', stars: 5, text: 'A 300-year-old sundial that still tells time to 2-second accuracy. Take the guided walk.' },
        { by: 'Jonas B.', stars: 4, text: 'Fascinating geometry, but fully outdoors — avoid the noon heat.' },
      ],
      safety: [
        'Fully exposed site — high sun exposure, no shade',
        'Stone instruments are climbable in spots but slippery when damp',
      ],
      needs: [ 'Water', 'Hat — zero shade', 'Guide or audio tour (else it is just big shapes)' ],
      nearby: [
        { type: 'food',  name: 'Anokhi Café (organic)', walkMin: 5 },
        { type: 'shop',  name: 'Anokhi block-print store', walkMin: 5 },
        { type: 'atm',   name: 'SBI ATM, MI Road', walkMin: 8 },
      ],
    },
    {
      id: 'nahargarh-fort', wiki: 'Nahargarh Fort', name: 'Nahargarh Fort', category: 'viewpoint', emoji: '🌄',
      grad: ['#312e81', '#818cf8'], lat: 26.9374, lng: 75.8153,
      durationMin: 90, cost: 100, refundable: true, rating: 4.6,
      hours: { open: 600, close: 1050 },  // 10:00 – 17:30
      outdoor: true, metro: false,
      reviews: [
        { by: 'Sana K.', stars: 5, text: 'The best sunset view over all of Jaipur. Padao café at the edge is the spot.' },
        { by: 'Vikram J.', stars: 4, text: 'Drive up is winding — take a cab, not an auto. Wall walk is gorgeous.' },
      ],
      safety: [
        'Winding ghat road — autos are risky, prefer cab',
        'Evening wind at the wall edge is strong — mind loose items',
        'Leopards sighted rarely after dusk — exit before closing',
      ],
      needs: [ 'Light jacket for evening', 'Cab booked for return', 'Camera + zoom lens' ],
      nearby: [
        { type: 'food',  name: 'Once Upon a Time at Nahargarh', walkMin: 4 },
        { type: 'water', name: 'Padao café counter', walkMin: 5 },
      ],
    },
    {
      id: 'jal-mahal', wiki: 'Jal Mahal', name: 'Jal Mahal (Water Palace)', category: 'viewpoint', emoji: '🏛️',
      grad: ['#0c4a6e', '#38bdf8'], lat: 26.9530, lng: 75.8462,
      durationMin: 30, cost: 0, refundable: false, rating: 4.4,
      hours: { open: 360, close: 1110 },  // sunrise – sunset
      outdoor: true, metro: false,
      reviews: [
        { by: 'Alok D.', stars: 4, text: 'You view it from the shore — entry is closed. 30 minutes of pure photo time.' },
        { by: 'Maria F.', stars: 5, text: 'Sunrise reflection on the lake is the shot. Street chai opposite the promenade!' },
      ],
      safety: [
        'Do not step past the promenade rail — lakebed is sludge',
        'Persistent vendors and selfie-stick sellers — polite firm no',
      ],
      needs: [ 'Camera', 'Chai money (₹10–20)', 'Sunrise/sunset timing for the best light' ],
      nearby: [
        { type: 'food',  name: 'Lake-side chai stalls', walkMin: 2 },
        { type: 'shop',  name: 'Camel-ride vendors (verify price first)', walkMin: 3 },
      ],
    },
    {
      id: 'albert-hall', wiki: 'Albert Hall Museum', name: 'Albert Hall Museum', category: 'museum', emoji: '🖼️',
      grad: ['#581c87', '#a855f7'], lat: 26.9125, lng: 75.8195,
      durationMin: 75, cost: 50, refundable: true, rating: 4.4,
      hours: { open: 540, close: 1020 },  // 09:00 – 17:00
      outdoor: false, metro: false,
      reviews: [
        { by: 'Ishita R.', stars: 5, text: 'The Egyptian mummy gets the crowd, but the carpet gallery is the real treasure.' },
        { by: 'Ben C.', stars: 4, text: 'Great rain-day option — fully indoor. Evening light on the façade is a bonus.' },
      ],
      safety: [
        'Fully air-conditioned — good heat/rain escape',
        'Keep ticket till exit — checked at the inner gallery',
      ],
      needs: [ 'Ticket (₹50)', '1–1.5h of museum pace' ],
      nearby: [
        { type: 'food',  name: 'Masala Chowk (street food court)', walkMin: 6 },
        { type: 'shop',  name: 'Ram Niwas garden nurseries', walkMin: 5 },
        { type: 'atm',   name: 'Axis ATM, Museum Road', walkMin: 4 },
      ],
    },
    {
      id: 'birla-mandir', wiki: 'Birla Mandir, Jaipur', name: 'Birla Mandir', category: 'temple', emoji: '🛕',
      grad: ['#9f1239', '#fb7185'], lat: 26.8946, lng: 75.8158,
      durationMin: 40, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 360, close: 1200 },  // 06:00 – 20:00
      outdoor: false, metro: false,
      reviews: [
        { by: 'Pooja N.', stars: 5, text: 'White marble at dusk with the floodlights coming on — serene and free.' },
        { by: 'Rahul M.', stars: 4, text: 'Quick peaceful stop. Combine with Albert Hall — 5 minutes apart.' },
      ],
      safety: [
        'Leather items and cameras not allowed inside — leave in vehicle',
        'Evening aarti crowd is dense — keep valuables minimal',
      ],
      needs: [ 'Removed footwear (stands provided)', 'Silent phone mode' ],
      nearby: [
        { type: 'food',  name: 'Gopal Asote stall (famous kachori)', walkMin: 9 },
        { type: 'shop',  name: 'Motisons (sweets) ', walkMin: 10 },
      ],
    },
    {
      id: 'johari-bazaar', wiki: 'Johari Bazaar', name: 'Johari Bazaar', category: 'market', emoji: '💎',
      grad: ['#92400e', '#fbbf24'], lat: 26.9204, lng: 75.8266,
      durationMin: 90, cost: 0, refundable: false, rating: 4.3,
      hours: { open: 630, close: 1200 },  // 10:30 – 20:00
      outdoor: true, metro: false,
      reviews: [
        { by: 'Fatima Z.', stars: 5, text: 'Jewellery lane of India. Fixed-price government stores if you hate haggling.' },
        { by: 'Sneha G.', stars: 4, text: 'Chaotic and wonderful. Negotiate to ~60% of quoted price and walk away once.' },
      ],
      safety: [
        'Dense crowd — pickpocket risk, keep bags in front',
        'Gemstone scams reported — buy only from certified stores',
        'Auto drivers get commission from specific shops — insist on your destination',
      ],
      needs: [ 'Cash in small notes', 'Bargaining energy', 'Comfortable shoes — pedestrian-only lanes' ],
      nearby: [
        { type: 'food',  name: 'Rawat kachori (legendary)', walkMin: 3 },
        { type: 'atm',   name: 'Bank cluster at Badi Choupad', walkMin: 5 },
        { type: 'shop',  name: 'Gem palace (since 1852)', walkMin: 6 },
      ],
    },
    {
      id: 'bapu-bazaar', wiki: 'Bapu Bazaar, Jaipur', name: 'Bapu Bazaar', category: 'market', emoji: '🛍️',
      grad: ['#166534', '#4ade80'], lat: 26.9161, lng: 75.8071,
      durationMin: 60, cost: 0, refundable: false, rating: 4.2,
      hours: { open: 630, close: 1230 },  // 10:30 – 20:30
      outdoor: true, metro: false,
      reviews: [
        { by: 'Ankit S.', stars: 4, text: 'Mojari shoes, jaipuri quilts, dupattas — better prices than Johari for textiles.' },
        { by: 'Lily W.', stars: 4, text: 'Less overwhelming than Johari. The quilt shops will ship home for you.' },
      ],
      safety: [
        'Watch for cycle-rickshaws in the walking lanes',
        'Quality varies shop to shop — check stitching on quilts',
      ],
      needs: [ 'Cash', 'Shopping list + firm budget', 'Shipping address if buying quilts' ],
      nearby: [
        { type: 'food',  name: 'Sodhani sweets', walkMin: 4 },
        { type: 'atm',   name: 'PNB ATM, Bapu Nagar', walkMin: 6 },
      ],
    },
    {
      id: 'chokhi-dhani', wiki: 'Chokhi Dhani', name: 'Chokhi Dhani', category: 'culture', emoji: '🎪',
      grad: ['#7f1d1d', '#f87171'], lat: 26.7622, lng: 75.7921,
      durationMin: 180, cost: 800, refundable: true, rating: 4.3,
      hours: { open: 1020, close: 1320 },  // 17:00 – 22:00
      outdoor: true, metro: false,
      reviews: [
        { by: 'Deepak Y.', stars: 5, text: 'Full Rajasthani village night — folk dances, puppet show, unlimited thali. Worth ₹800.' },
        { by: 'Ola N.', stars: 4, text: 'Touristy but genuinely fun. Go at 5:30pm to catch every show before the 8pm dinner.' },
      ],
      safety: [
        'Rides and activities are unsupervised in spots — go with the group',
        'Book return cab in advance — remote location, evening transport is scarce',
      ],
      needs: [ 'Entry ticket ₹800 (dinner included)', 'Evening wear', '3 hours of program' ],
      nearby: [
        { type: 'atm',   name: 'On-site ATM near entry', walkMin: 3 },
        { type: 'shop',  name: 'Village craft stalls inside', walkMin: 2 },
        { type: 'food',  name: 'Rajasthani thali (in ticket)', walkMin: 0 },
      ],
    },
    {
      id: 'patrika-gate', wiki: 'Patrika Gate', name: 'Patrika Gate', category: 'viewpoint', emoji: '🌺',
      grad: ['#831843', '#f472b6'], lat: 26.8478, lng: 75.7873,
      durationMin: 30, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 360, close: 1260 },  // 06:00 – 21:00
      outdoor: true, metro: false,
      reviews: [
        { by: 'Kritika A.', stars: 5, text: 'The most photogenic gate in India and it is FREE. Go before 8am for empty frames.' },
        { by: 'Sam T.', stars: 4, text: '30 minutes, all photos. It is inside Jawahar Circle garden — combine with a morning walk.' },
      ],
      safety: [
        'Traffic on the circle road while crossing for the full-shot — use the signals',
        'Weekend mornings get photo-queue busy',
      ],
      needs: [ 'Camera', 'Best light before 9am' ],
      nearby: [
        { type: 'food',  name: 'Tapri Central (iconic chai café)', walkMin: 7 },
        { type: 'shop',  name: 'Gopalji kachori wala', walkMin: 6 },
      ],
    },
  ],
};

/* ── Node/CommonJS export for the server bridge (harmless in the browser) ── */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CITY, MEMBERS };
}
