/* ═══════════════════════════════════════════════════════════
   Region Database: TAMIL NADU — 48 curated tourist places
   Real GPS coordinates (approximate, ~100m accuracy).
   Categories: temple · heritage · beach · nature · museum ·
               market · viewpoint · culture
   Cluster = the city/area the place belongs to.                ═ */

const TAMILNADU = {
  id: 'tamilnadu',
  name: 'Tamil Nadu',
  tagline: 'Land of temples, hill stations & two seas',
  currency: '₹',
  places: [
    /* ───────────── CHENNAI ───────────── */
    {
      id: 'tn-marina-beach', wiki: 'Marina Beach', name: 'Marina Beach', category: 'beach', emoji: '🏖️',
      grad: ['#0c4a6e', '#38bdf8'], lat: 13.0500, lng: 80.2824,
      durationMin: 60, cost: 0, refundable: false, rating: 4.3,
      hours: { open: 300, close: 1230 },  // sunrise walks best 5:30–7:30
      outdoor: true, metro: false, cluster: 'Chennai',
      reviews: [
        { by: 'Kavya R.', stars: 4, text: 'Go at 5:45am — sunrise over the Bay of Bengal, pony rides and fishermen hauling nets. Empty and magical.' },
        { by: 'Daniel M.', stars: 4, text: 'The second-longest urban beach in the world. Evening gets very crowded — morning is the way.' },
      ],
      safety: ['Swimming is banned — the current is genuinely dangerous', 'Evening pickpockets in crowds; keep phones in front pockets' ],
      needs: ['Early start for the sunrise', 'Loose change for pongal stalls'],
      nearby: [
        { type: 'food', name: 'Marina sundal & mango stalls', walkMin: 2 },
        { type: 'atm', name: 'SBI ATM, Kamarajar Salai', walkMin: 6 },
      ],
    },
    {
      id: 'tn-kapaleeshwarar', wiki: 'Kapaleeshwarar Temple', name: 'Kapaleeshwarar Temple', category: 'temple', emoji: '🛕',
      grad: ['#9f1239', '#fb7185'], lat: 13.0335, lng: 80.2697,
      durationMin: 60, cost: 0, refundable: false, rating: 4.6,
      hours: { open: 360, close: 1230 },
      outdoor: false, metro: false, cluster: 'Chennai',
      reviews: [
        { by: 'Revathi S.', stars: 5, text: '7th-century Pallava architecture in the middle of Mylapore. The gopuram at dawn is stunning.' },
        { by: 'Anita P.', stars: 4, text: 'Alive with ritual — go around 6:30am for the morning pooja without crowds.' },
      ],
      safety: ['Dress code: shoulders and knees covered — free dhotis/shawls at the counter', 'Leave leather items and cameras in your bag at the entrance'],
      needs: ['Modest dress', 'Small notes for the prasadam counter'],
      nearby: [
        { type: 'food', name: 'Mylapore idli shops (Rayar\'s)', walkMin: 5 },
        { type: 'shop', name: 'Temple street flower & pooja stalls', walkMin: 3 },
      ],
    },
    {
      id: 'tn-fort-st-george', wiki: 'Fort St. George, Chennai', name: 'Fort St. George & Museum', category: 'heritage', emoji: '🏯',
      grad: ['#7c2d12', '#ea580c'], lat: 13.0796, lng: 80.2868,
      durationMin: 90, cost: 25, refundable: true, rating: 4.3,
      hours: { open: 570, close: 1020 },  // 9:30–17, closed Fri
      outdoor: false, metro: false, cluster: 'Chennai',
      reviews: [
        { by: 'Vikram D.', stars: 4, text: 'The first English fortress in India (1644). The museum\'s letters from Clive and Cornwallis are chilling.' },
        { by: 'Sarah K.', stars: 4, text: 'Compact and well-kept. Combine with St. Mary\'s Church inside — oldest Anglican church in India.' },
      ],
      safety: ['Active military zone — photography restrictions in parts', 'Closed on Fridays'],
      needs: ['ID proof', '2 hours for fort + church + museum'],
      nearby: [
        { type: 'food', name: 'Fort canteen & sea-side kiosks', walkMin: 8 },
        { type: 'atm', name: 'Bank branches on Rajaji Salai', walkMin: 6 },
      ],
    },
    {
      id: 'tn-san-thome', wiki: 'San Thome Basilica', name: 'San Thome Basilica', category: 'heritage', emoji: '⛪',
      grad: ['#3730a3', '#818cf8'], lat: 13.0004, lng: 80.2731,
      durationMin: 45, cost: 0, refundable: false, rating: 4.4,
      hours: { open: 360, close: 1200 },
      outdoor: false, metro: false, cluster: 'Chennai',
      reviews: [
        { by: 'Maria F.', stars: 5, text: 'Built over the tomb of St. Thomas the Apostle — one of only three in the world. The museum below is worth 15 minutes.' },
        { by: 'Prasad N.', stars: 4, text: 'Serene neo-Gothic rebuild from 1896. Walk from Kapaleeshwarar to see both faiths of Mylapore.' },
      ],
      safety: ['Quiet zone — maintain silence inside', 'Street parking is tight — autos drop at the gate'],
      needs: ['Modest dress'],
      nearby: [
        { type: 'food', name: 'San Thome café row', walkMin: 4 },
        { type: 'shop', name: 'Religious souvenir shop at gate', walkMin: 1 },
      ],
    },
    {
      id: 'tn-egmore-museum', wiki: 'Government Museum, Chennai', name: 'Government Museum (Egmore)', category: 'museum', emoji: '🖼️',
      grad: ['#581c87', '#a855f7'], lat: 13.0729, lng: 80.2610,
      durationMin: 90, cost: 30, refundable: true, rating: 4.2,
      hours: { open: 570, close: 1020 },  // 9:30–17, closed Fri
      outdoor: false, metro: false, cluster: 'Chennai',
      reviews: [
        { by: 'Karthik V.', stars: 4, text: 'The bronze gallery is world-class — Chola bronzes that belong in the Louvre. Give it a full 2 hours.' },
        { by: 'Lena W.', stars: 4, text: 'A beautiful 1851 Indo-Saracenic building. Some halls are dim; the theatre and anthropology wings are the best.' },
      ],
      safety: ['Closed Fridays — plan around it', 'Some galleries have no AC — carry water'],
      needs: ['Ticket ₹30 (Indians)', 'Water'],
      nearby: [
        { type: 'food', name: 'Egmore station Saravana Bhavan', walkMin: 7 },
        { type: 'atm', name: 'Pantheon Road ATM cluster', walkMin: 5 },
      ],
    },
    {
      id: 'tn-guindy-park', wiki: 'Guindy National Park', name: 'Guindy National Park & Snake Park', category: 'nature', emoji: '🦌',
      grad: ['#166534', '#4ade80'], lat: 13.0067, lng: 80.2406,
      durationMin: 90, cost: 35, refundable: true, rating: 4.1,
      hours: { open: 540, close: 990 },
      outdoor: true, metro: false, cluster: 'Chennai',
      reviews: [
        { by: 'Deepa M.', stars: 4, text: 'A real forest inside the city — spotted deer, blackbucks and 130+ bird species. The snake park next door seals the deal for kids.' },
        { by: 'Rohit J.', stars: 3, text: 'Go early; the park closes by 16:30 and afternoon heat kills the wildlife sightings.' },
      ],
      safety: ['Stay on marked paths — it is a real forest with snakes', 'Do not feed the deer'],
      needs: ['Morning visit for sightings', 'Water + cap', 'Binoculars if you have them'],
      nearby: [
        { type: 'food', name: 'IIT Madras campus canteens (guest)', walkMin: 15 },
        { type: 'atm', name: 'Sardar Patel Road ATMs', walkMin: 8 },
      ],
    },
    {
      id: 'tn-dakshinachitra', wiki: 'DakshinaChitra', name: 'DakshinaChitra Living Museum', category: 'culture', emoji: '🏠',
      grad: ['#92400e', '#fbbf24'], lat: 12.8210, lng: 80.2440,
      durationMin: 120, cost: 150, refundable: true, rating: 4.5,
      hours: { open: 600, close: 1080 },  // 10–18, closed Tue
      outdoor: true, metro: false, cluster: 'Chennai ECR',
      reviews: [
        { by: 'Sujatha K.', stars: 5, text: 'Heritage homes from four South Indian states rebuilt brick-by-brick — potters, weavers and glass-blowers working live.' },
        { by: 'Tom H.', stars: 5, text: 'The best craft museum in South India. The Chettinad house courtyard alone is worth the ticket.' },
      ],
      safety: ['Closed on Tuesdays', 'ECR traffic — take a cab, not an auto, from the city'],
      needs: ['Ticket ₹150', '2 hours + craft-shop budget'],
      nearby: [
        { type: 'food', name: 'On-site Chettinad restaurant', walkMin: 3 },
        { type: 'shop', name: 'Craft shop (direct artisan support)', walkMin: 1 },
      ],
    },
    /* ───────────── MAHABALIPURAM ───────────── */
    {
      id: 'tn-shore-temple', wiki: 'Shore Temple', name: 'Shore Temple (UNESCO)', category: 'heritage', emoji: '⛩️',
      grad: ['#0e7490', '#22d3ee'], lat: 12.6195, lng: 80.1945,
      durationMin: 75, cost: 40, refundable: true, rating: 4.7,
      hours: { open: 360, close: 1080 },
      outdoor: true, metro: false, cluster: 'Mahabalipuram',
      reviews: [
        { by: 'Arun K.', stars: 5, text: 'A 8th-century granite temple standing in the surf line for 1,200 years. Sunrise from the north gate is the postcard shot.' },
        { by: 'Emma L.', stars: 5, text: 'The ₹40 ticket covers the whole monument complex — Pancha Rathas included. Best at 6:30am before tour buses.' },
      ],
      safety: ['Do not wade near the temple base — slippery rocks', 'ASI ticket covers all Mahabalipuram monuments — keep it'],
      needs: ['ASI ticket ₹40', 'Sun hat — zero shade', 'Morning light for photos'],
      nearby: [
        { type: 'food', name: 'Sea-view cafés on Shore Temple Rd', walkMin: 3 },
        { type: 'shop', name: 'Stone-carver workshops', walkMin: 4 },
      ],
    },
    {
      id: 'tn-pancha-rathas', wiki: 'Pancha Rathas', name: 'Pancha Rathas', category: 'heritage', emoji: '🗿',
      grad: ['#78350f', '#d97706'], lat: 12.6177, lng: 80.1928,
      durationMin: 60, cost: 0, refundable: false, rating: 4.6,
      hours: { open: 360, close: 1080 },
      outdoor: true, metro: false, cluster: 'Mahabalipuram',
      reviews: [
        { by: 'Naveen B.', stars: 5, text: 'Five monolithic chariots carved top-down from single rocks — the Dharmaraja Ratha is an engineering poem.' },
        { by: 'Julia S.', stars: 4, text: '10 minutes\' walk from Shore Temple. Same ASI ticket zone — no extra charge.' },
      ],
      safety: ['Carved elephants are fragile — no climbing', 'Afternoon rock heat is brutal; carry water'],
      needs: ['ASI ticket (shared with Shore Temple)', 'Water'],
      nearby: [
        { type: 'food', name: 'Moonrakers seafood (famous)', walkMin: 6 },
        { type: 'shop', name: 'Granite souvenirs — bargain to 60%', walkMin: 3 },
      ],
    },
    {
      id: 'tn-butterball', wiki: 'Krishna\'s Butterball', name: "Krishna's Butterball & Lighthouse", category: 'viewpoint', emoji: '🪨',
      grad: ['#713f12', '#eab308'], lat: 12.6193, lng: 80.1937,
      durationMin: 45, cost: 10, refundable: false, rating: 4.4,
      hours: { open: 600, close: 1050 },
      outdoor: true, metro: false, cluster: 'Mahabalipuram',
      reviews: [
        { by: 'Priya D.', stars: 4, text: 'A 250-ton boulder balanced on a slope for 1,200 years, defying physics and every attempt to move it. Climb the old lighthouse next to it for the town view.' },
        { by: 'Mark T.', stars: 4, text: 'Butterball at 8am = empty. The lighthouse stairs (₹10) give you the best aerial of the monument cluster.' },
      ],
      safety: ['Do not stand directly downhill of the boulder (it is stable, but…) 😄', 'Lighthouse steps are steep — rail on the left'],
      needs: ['₹10 lighthouse fee', 'Camera — the viewpoints are great'],
      nearby: [
        { type: 'water', name: 'Coconut water carts', walkMin: 2 },
        { type: 'food', name: 'Café row near the dig site', walkMin: 5 },
      ],
    },
    {
      id: 'tn-crocodile-bank', wiki: 'Madras Crocodile Bank Trust', name: 'Madras Crocodile Bank', category: 'nature', emoji: '🐊',
      grad: ['#14532d', '#22c55e'], lat: 12.6050, lng: 80.1830,
      durationMin: 90, cost: 100, refundable: true, rating: 4.4,
      hours: { open: 540, close: 1080 },  // 9–18, closed Mon
      outdoor: true, metro: false, cluster: 'Chennai ECR',
      reviews: [
        { by: 'Sneha R.', stars: 5, text: '2,500+ crocodiles and gharials run by legendary herpetologist Rom Whitaker\'s trust. The snake venom demo at 10:30am is unmissable.' },
        { by: 'Ben C.', stars: 4, text: 'Feedings are scheduled — ask at the gate. Go before noon or the big crocs stay in their ponds.' },
      ],
      safety: ['Do NOT dangle hands/phones over enclosures', 'Closed Mondays'],
      needs: ['Ticket ₹100', 'Morning slot', 'Water'],
      nearby: [
        { type: 'food', name: 'ECR roadside joints', walkMin: 5 },
        { type: 'atm', name: 'ECR fuel-station ATMs', walkMin: 10 },
      ],
    },
    /* ───────────── KANCHIPURAM ───────────── */
    {
      id: 'tn-kamakshi-amman', wiki: 'Kamakshi Amman Temple, Kanchipuram', name: 'Kamakshi Amman Temple', category: 'temple', emoji: '🛕',
      grad: ['#831843', '#f472b6'], lat: 12.8389, lng: 79.7000,
      durationMin: 60, cost: 0, refundable: false, rating: 4.6,
      hours: { open: 330, close: 1230 },
      outdoor: false, metro: false, cluster: 'Kanchipuram',
      reviews: [
        { by: 'Lakshmi V.', stars: 5, text: 'One of the 51 Shakti Peethas. The gold vimana and the noon procession are deeply moving — even for the non-religious.' },
        { by: 'Arjun M.', stars: 4, text: 'Kanchi is a temple city — do Kamakshi + Ekambareswarar in one morning, then hit the silk weavers.' },
      ],
      safety: ['Dress code enforced — free wraps at the counter', 'Beware of "special darshan" touts — the free queue moves fine'],
      needs: ['Modest dress', 'Morning visit (temples close 12:30-16:00)'],
      nearby: [
        { type: 'food', name: 'Temple town mess (kanji + kuzhipaniyaram)', walkMin: 4 },
        { type: 'shop', name: 'Kanchi silk showrooms', walkMin: 8 },
      ],
    },
    {
      id: 'tn-ekambareswarar', wiki: 'Ekambareswarar Temple', name: 'Ekambareswarar Temple', category: 'temple', emoji: '🛕',
      grad: ['#166534', '#34d399'], lat: 12.8470, lng: 79.7160,
      durationMin: 75, cost: 0, refundable: false, rating: 4.7,
      hours: { open: 330, close: 1230 },
      outdoor: false, metro: false, cluster: 'Kanchipuram',
      reviews: [
        { by: 'Ganesh I.', stars: 5, text: 'The 3,500-year-old mango tree inside is said to yield four different-tasting fruits — one per Veda. The 188-ft gopuram is the tallest in Kanchi.' },
        { by: 'Nila S.', stars: 5, text: 'The thousand-pillared corridor on the north side is usually empty and incredibly peaceful.' },
      ],
      safety: ['Midday closure 12:30–16:00 — plan around it', 'Stone floors get very hot by noon — footwear stands are outside'],
      needs: ['Modest dress', 'Early morning for the tree ritual'],
      nearby: [
        { type: 'food', name: 'Sri Krishna Bhavan near north gopuram', walkMin: 5 },
        { type: 'shop', name: 'Handloom silk cooperatives', walkMin: 10 },
      ],
    },
    {
      id: 'tn-kanchi-silk', wiki: 'Kanchipuram silk', name: 'Kanchipuram Silk Weavers', category: 'market', emoji: '🧵',
      grad: ['#7e22ce', '#c084fc'], lat: 12.8380, lng: 79.7030,
      durationMin: 90, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 570, close: 1200 },
      outdoor: false, metro: false, cluster: 'Kanchipuram',
      reviews: [
        { by: 'Divya T.', stars: 5, text: 'Watch a pit loom weave a ₹40,000 pattu saree over 20 days — then buy direct from the cooperative at 30% less than city showrooms.' },
        { by: 'Rachel P.', stars: 4, text: 'Ask for the Silk Mark logo to guarantee pure zari. The weavers\' colony near the bus stand lets you see the looms.' },
      ],
      safety: ['Only buy from Silk Mark / cooperative-certified shops — fake zari is rampant', 'Set a budget before entering — the saris are hypnotic'],
      needs: ['Budget discipline 😄', 'Cash + card', '3 hours if you are serious'],
      nearby: [
        { type: 'food', name: 'Kanchi street tiffin', walkMin: 3 },
        { type: 'atm', name: 'Bank street ATM row', walkMin: 4 },
      ],
    },
    /* ───────────── VELLORE ───────────── */
    {
      id: 'tn-vellore-fort', wiki: 'Vellore Fort', name: 'Vellore Fort & Jalakandeswarar', category: 'heritage', emoji: '🏯',
      grad: ['#57534e', '#a8a29e'], lat: 12.9189, lng: 79.1330,
      durationMin: 90, cost: 0, refundable: false, rating: 4.4,
      hours: { open: 540, close: 1110 },
      outdoor: true, metro: false, cluster: 'Vellore',
      reviews: [
        { by: 'Mohan R.', stars: 4, text: 'A 16th-century granite fort with a LIVE crocodile-filled moat — and a gorgeous Vijayanagara temple inside. All free.' },
        { by: 'Kavya S.', stars: 4, text: 'The Jalakandeswarar temple\'s Kalyana Mandapam carvings are miniature masterpieces. Do not miss the moat walk.' },
      ],
      safety: ['Do not lean over the moat railing (crocs, seriously)', 'Afternoon sun on the ramparts is fierce — carry water'],
      needs: ['Water', 'Sun protection'],
      nearby: [
        { type: 'food', name: 'Fort-side bakeries', walkMin: 5 },
        { type: 'atm', name: 'Officers\' Town ATM row', walkMin: 6 },
      ],
    },
    /* ───────────── TRICHY ───────────── */
    {
      id: 'tn-rockfort', wiki: 'Tiruchirappalli Rockfort', name: 'Rockfort (Ucchi Pillayar)', category: 'temple', emoji: '⛰️',
      grad: ['#7c2d12', '#f97316'], lat: 10.8298, lng: 78.7013,
      durationMin: 90, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 360, close: 1230 },
      outdoor: true, metro: false, cluster: 'Trichy',
      reviews: [
        { by: 'Ravi C.', stars: 5, text: '417 steps carved into a 3.8-billion-year-old rock — one of the oldest stones on Earth. The city view from the top is the reward.' },
        { by: 'Ann J.', stars: 4, text: 'Go at 6:30am: cool stone, empty stairs, and the whole city waking up below you. Evenings are crowded.' },
      ],
      safety: ['Steps are worn smooth — proper footwear, use the rails', 'Monkeys on the upper levels — no visible food'],
      needs: ['Stair stamina (417 steps)', 'Water', 'Morning slot'],
      nearby: [
        { type: 'food', name: 'Rockfort street — famous Saratha mess', walkMin: 4 },
        { type: 'shop', name: 'Chinna Kadai bazaar', walkMin: 6 },
      ],
    },
    {
      id: 'tn-srirangam', wiki: 'Ranganathaswamy Temple, Srirangam', name: 'Srirangam Ranganathaswamy', category: 'temple', emoji: '🛕',
      grad: ['#b45309', '#fbbf24'], lat: 10.8624, lng: 78.6900,
      durationMin: 120, cost: 0, refundable: false, rating: 4.8,
      hours: { open: 300, close: 1230 },
      outdoor: false, metro: false, cluster: 'Trichy',
      reviews: [
        { by: 'Balaji N.', stars: 5, text: 'The largest functioning temple complex in the WORLD — 156 acres, 21 gopurams, 49 sub-shrines. The 236-ft Rajagopuram is visible from everywhere.' },
        { by: 'Claire D.', stars: 5, text: 'Give it a full 2-3 hours. The 1,000-pillared hall and the Chandra pushkarini tank at dawn are unforgettable.' },
      ],
      safety: ['Non-Hindus can walk the outer courtyards but not the inner sanctum — respect the signs', 'Free queue moves well; ignore ₹100 "guide" touts'],
      needs: ['Modest dress', 'Early morning start', '3 hours to do it justice'],
      nearby: [
        { type: 'food', name: 'Srirangam temple prasadam stall', walkMin: 2 },
        { type: 'shop', name: 'Butter-street (Vellai pillaiyar koil st)', walkMin: 3 },
      ],
    },
    {
      id: 'tn-jambukeswarar', wiki: 'Jambukeswarar Temple, Thiruvanaikaval', name: 'Jambukeswarar (Thiruvanaikaval)', category: 'temple', emoji: '🛕',
      grad: ['#065f46', '#10b981'], lat: 10.8529, lng: 78.7100,
      durationMin: 60, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 330, close: 1230 },
      outdoor: false, metro: false, cluster: 'Trichy',
      reviews: [
        { by: 'Uma K.', stars: 5, text: 'The water element temple of the Pancha Bhoota five — the sanctum eternally seeps water from beneath Shiva\'s lingam.' },
        { by: 'Dev P.', stars: 4, text: '3 km from Srirangam — pair them in one morning. The Appu lingam tank is photogenic.' },
      ],
      safety: ['Sanctum floor is wet — watch your step', 'Dress code applies'],
      needs: ['Combine with Srirangam in one trip'],
      nearby: [
        { type: 'food', name: 'Jambukeswarar agraharam mess', walkMin: 3 },
      ],
    },
    /* ───────────── THANJAVUR ───────────── */
    {
      id: 'tn-brihadeeswarar', wiki: 'Brihadisvara Temple, Thanjavur', name: 'Brihadeeswarar Temple (UNESCO)', category: 'heritage', emoji: '🏰',
      grad: ['#b91c1c', '#f87171'], lat: 10.7878, lng: 79.1378,
      durationMin: 120, cost: 0, refundable: false, rating: 4.9,
      hours: { open: 360, close: 1230 },
      outdoor: true, metro: false, cluster: 'Thanjavur',
      reviews: [
        { by: 'Rajesh M.', stars: 5, text: 'The Big Temple — 1,010 years old, 216-ft vimana, 80-tonne capstone, and the Chola frescoes in the corridor. Rajaraja I\'s ego in granite, and it earned every gram.' },
        { by: 'Hannah B.', stars: 5, text: 'Sunrise here is a pilgrimage for photographers. The Nandi mandapam shadow-play between 6-8am is unique.' },
      ],
      safety: ['Granite gets oven-hot by 11am — morning only', 'Frescoes corridor: no flash photography'],
      needs: ['Morning visit (6-10am ideal)', 'Water + hat', '2-3 unhurried hours'],
      nearby: [
        { type: 'food', name: 'Mangala Vilas Thanjavur meals', walkMin: 8 },
        { type: 'shop', name: 'Thanjavur art plate & dolls (GI-tagged)', walkMin: 5 },
      ],
    },
    {
      id: 'tn-thanjavur-palace', wiki: 'Thanjavur Maratha Palace', name: 'Thanjavur Royal Palace & Saraswati Mahal', category: 'museum', emoji: '📜',
      grad: ['#5b21b6', '#a78bfa'], lat: 10.7849, lng: 79.1318,
      durationMin: 90, cost: 50, refundable: true, rating: 4.2,
      hours: { open: 540, close: 1080 },
      outdoor: false, metro: false, cluster: 'Thanjavur',
      reviews: [
        { by: 'Vidya S.', stars: 4, text: 'The Saraswati Mahal library holds 30,000+ palm-leaf manuscripts — some 800 years old. The Maratha Durbar Hall is gorgeous.' },
        { by: 'Frank E.', stars: 4, text: '₹50 covers the palace + library + bell tower. The art gallery\'s Chola bronzes deserve their own hour.' },
      ],
      safety: ['Manuscript hall is climate-controlled — move gently', 'Bell tower stairs are narrow'],
      needs: ['Ticket ₹50', '1.5-2 hours'],
      nearby: [
        { type: 'food', name: 'Palace road tiffin stalls', walkMin: 4 },
        { type: 'atm', name: 'North Main St ATMs', walkMin: 7 },
      ],
    },
    {
      id: 'tn-gangaikonda', wiki: 'Gangaikonda Cholapuram', name: 'Gangaikonda Cholapuram (UNESCO)', category: 'heritage', emoji: '⛩️',
      grad: ['#a16207', '#facc15'], lat: 11.2030, lng: 79.3230,
      durationMin: 75, cost: 40, refundable: true, rating: 4.6,
      hours: { open: 390, close: 1110 },
      outdoor: true, metro: false, cluster: 'Thanjavur',
      reviews: [
        { by: 'Selvam R.', stars: 5, text: 'Rajendra Chola\'s answer to his father\'s Big Temple — smaller, but the sculptures are finer. The dancing Nataraja panel is the finest Chola carving I\'ve seen.' },
        { by: 'Irene W.', stars: 4, text: 'One hour from Thanjavur by road — pair with Darasuram on the "mini Great Living Chola circuit".' },
      ],
      safety: ['Remote location — keep your auto/cab waiting or book return', 'No food stalls at the site — carry water'],
      needs: ['ASI ticket ₹40', 'Arranged transport (no autos at site)', 'Water'],
      nearby: [
        { type: 'food', name: 'Chola-period village tea shops (5km)', walkMin: 60 },
      ],
    },
    /* ───────────── CHIDAMBARAM / DARASURAM / PICHAVARAM ───────────── */
    {
      id: 'tn-nataraja', wiki: 'Nataraja Temple, Chidambaram', name: 'Nataraja Temple, Chidambaram', category: 'temple', emoji: '🕺',
      grad: ['#7e22ce', '#d8b4fe'], lat: 11.3996, lng: 79.6924,
      durationMin: 90, cost: 0, refundable: false, rating: 4.7,
      hours: { open: 300, close: 1230 },
      outdoor: false, metro: false, cluster: 'Chidambaram',
      reviews: [
        { by: 'Muthu K.', stars: 5, text: 'Shiva as the Lord of Dance — the sanctum has no idol, only a space (chidambara rahasyam). The 108 karanas of Bharatanatyam carved on the gates are a dance syllabus in stone.' },
        { by: 'Alicia G.', stars: 5, text: 'The ten-day festivals (June & Dec) transform the complex. Even on a normal day the morning ritual feels ancient.' },
      ],
      safety: ['Non-Hindus allowed up to the second prakara', 'Guide touts at the gate — the temple is self-explanatory with the ASI board'],
      needs: ['Modest dress', 'Morning aarti (5-6am) if you can'],
      nearby: [
        { type: 'food', name: 'Chidambaram Saravana mess', walkMin: 4 },
        { type: 'shop', name: 'Temple street pooja stalls', walkMin: 2 },
      ],
    },
    {
      id: 'tn-airavatesvara', wiki: 'Airavatesvara Temple', name: 'Airavatesvara Temple, Darasuram (UNESCO)', category: 'heritage', emoji: '🎠',
      grad: ['#6d28d9', '#c4b5fd'], lat: 10.9480, lng: 79.3520,
      durationMin: 60, cost: 40, refundable: true, rating: 4.7,
      hours: { open: 390, close: 1110 },
      outdoor: true, metro: false, cluster: 'Kumbakonam',
      reviews: [
        { by: 'Chitra V.', stars: 5, text: 'The singularity of this temple: carved stone steps that SOUND musical notes when struck — and the epic miniature friezes along the base. Quietest UNESCO site you\'ll ever see.' },
        { by: 'Jonas K.', stars: 5, text: '4 km from Kumbakonam, zero crowds. The chariot-mandapam with rearing horse wheels is exquisite.' },
      ],
      safety: ['Do not tap the musical steps yourself — guards are strict', 'Quiet residential area — calm voices'],
      needs: ['ASI ticket ₹40', 'Combine with Gangaikonda Cholapuram'],
      nearby: [
        { type: 'food', name: 'Darasuram filter coffee stop', walkMin: 3 },
      ],
    },
    {
      id: 'tn-pichavaram', wiki: 'Pichavaram', name: 'Pichavaram Mangrove Boats', category: 'nature', emoji: '🛶',
      grad: ['#134e4a', '#2dd4bf'], lat: 11.4290, lng: 79.7670,
      durationMin: 120, cost: 250, refundable: true, rating: 4.5,
      hours: { open: 480, close: 1050 },
      outdoor: true, metro: false, cluster: 'Chidambaram',
      reviews: [
        { by: 'Nithya S.', stars: 5, text: 'The world\'s second-largest mangrove forest — rowing through 100+ canal channels under a green tunnel. Take the full 2-hour circuit, not the 1-hour.' },
        { by: 'Rahul T.', stars: 4, text: '16 km from Chidambaram. Boat ₹250-400 per head depending on route. Go before 10am — it gets steamy.' },
      ],
      safety: ['Life jackets are provided — wear them, currents are real', 'Book the morning slot; afternoon tides limit routes'],
      needs: ['Boat fee ₹250+', 'Mosquito repellent', 'Morning slot'],
      nearby: [
        { type: 'food', name: 'Cuddalore-road fish stalls', walkMin: 10 },
        { type: 'water', name: 'Chilled water at boat counter', walkMin: 1 },
      ],
    },
    /* ───────────── VELANKANNI ───────────── */
    {
      id: 'tn-velankanni', wiki: 'Basilica of Our Lady of Good Health', name: 'Velankanni Basilica', category: 'heritage', emoji: '⛪',
      grad: ['#b91c1c', '#fca5a5'], lat: 10.6820, lng: 79.8500,
      durationMin: 75, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 300, close: 1290 },
      outdoor: false, metro: false, cluster: 'Velankanni',
      reviews: [
        { by: 'Grace M.', stars: 5, text: 'Our Lady of Good Health — 500 years of miracles, ship-shaped architecture and a museum of votive offerings left by sailors.' },
        { by: 'Selvi R.', stars: 4, text: 'Go for the 6am mass in Tamil. September festival is mobbed — off-season it\'s serene and the beach is two minutes away.' },
      ],
      safety: ['Festival season (Sept) = extreme crowds — book stays months ahead', 'Beach currents are strong nearby'],
      needs: ['Modest dress', 'Morning mass timing if religious'],
      nearby: [
        { type: 'food', name: 'Basilica annadhanam (free meals)', walkMin: 2 },
        { type: 'atm', name: 'Velankanni town ATMs', walkMin: 5 },
      ],
    },
    /* ───────────── MADURAI ───────────── */
    {
      id: 'tn-meenakshi', wiki: 'Meenakshi Amman Temple', name: 'Meenakshi Amman Temple', category: 'temple', emoji: '🛕',
      grad: ['#be123c', '#fb7185'], lat: 9.9195, lng: 78.1193,
      durationMin: 150, cost: 0, refundable: false, rating: 4.9,
      hours: { open: 300, close: 1230 },
      outdoor: false, metro: false, cluster: 'Madurai',
      reviews: [
        { by: 'Anand R.', stars: 5, text: 'The greatest living temple in India — 14 gopurams painted in riotous Technicolor, a thousand-pillar hall, and the evening closing ceremony (9pm) where Shiva is carried to Meenakshi\'s chamber with drums. Plan the whole day around it.' },
        { by: 'Sophie L.', stars: 5, text: 'Do the ₹50 museum in the thousand-pillar hall, and get lost in the streets around it — the old city is the temple\'s courtyard.' },
      ],
      safety: ['Certified guides at the counter are worth ₹200 — the iconography is deep', 'Cell phones allowed; cameras not — use the locker', 'Street touts around the north gate — walk past'],
      needs: ['Modest dress', 'Locker for cameras', 'Morning OR evening ceremony (pick one, or both!)'],
      nearby: [
        { type: 'food', name: 'Murugan idli shop (legendary)', walkMin: 6 },
        { type: 'shop', name: 'Poompuhar handicrafts emporium', walkMin: 8 },
      ],
    },
    {
      id: 'tn-thirumalai-mahal', wiki: 'Thirumalai Nayakkar Palace', name: 'Thirumalai Nayakkar Mahal', category: 'heritage', emoji: '🏛️',
      grad: ['#9a3412', '#fdba74'], lat: 9.9177, lng: 78.1173,
      durationMin: 60, cost: 50, refundable: true, rating: 4.2,
      hours: { open: 540, close: 1200 },
      outdoor: true, metro: false, cluster: 'Madurai',
      reviews: [
        { by: 'Bharath K.', stars: 4, text: 'A 1636 Indo-Saracenic palace — 15 domes once covered this courtyard. The evening 5:45 sound-and-light show tells the Nayak story in the shell of its former glory.' },
        { by: 'Nadia F.', stars: 4, text: 'Two km from Meenakshi — perfect 5pm slot: palace, then walk to the temple for the night ceremony.' },
      ],
      safety: ['Afternoon heat in the open courtyard — evening visit is kinder', 'Sound-and-light show seats are stone'],
      needs: ['Ticket ₹50', 'Evening slot to pair with Meenakshi'],
      nearby: [
        { type: 'food', name: 'Palace road jigarathanda stalls', walkMin: 3 },
        { type: 'atm', name: 'Madurai main ATMs', walkMin: 5 },
      ],
    },
    {
      id: 'tn-gandhi-museum', wiki: 'Gandhi Memorial Museum, Madurai', name: 'Gandhi Memorial Museum', category: 'museum', emoji: '🕊️',
      grad: ['#065f46', '#6ee7b7'], lat: 9.9250, lng: 78.1200,
      durationMin: 75, cost: 0, refundable: false, rating: 4.4,
      hours: { open: 600, close: 1080 },  // closed Fri
      outdoor: false, metro: false, cluster: 'Madurai',
      reviews: [
        { by: 'Prakash M.', stars: 4, text: 'The palace where Gandhi was staying in 1942 when arrested — his blood-stained dhoti from the assassination is displayed. Deeply quiet museum.' },
        { by: 'Elena V.', stars: 4, text: 'The "India Fights for Freedom" visual history panels are excellent context before visiting the south\'s freedom landmarks.' },
      ],
      safety: ['Closed Fridays', 'Photography restricted in the relic hall'],
      needs: ['Free entry', '1 hour'],
      nearby: [
        { type: 'food', name: 'Tamukkam road eateries', walkMin: 6 },
      ],
    },
    /* ───────────── RAMESWARAM ───────────── */
    {
      id: 'tn-ramanathaswamy', wiki: 'Ramanathaswamy Temple', name: 'Ramanathaswamy Temple', category: 'temple', emoji: '🛕',
      grad: ['#0e7490', '#67e8f9'], lat: 9.2883, lng: 79.3121,
      durationMin: 120, cost: 0, refundable: false, rating: 4.8,
      hours: { open: 300, close: 1230 },
      outdoor: false, metro: false, cluster: 'Rameswaram',
      reviews: [
        { by: 'Dinesh S.', stars: 5, text: 'One of the 12 Jyotirlingas with the LONGEST temple corridor in India — 1,200 carved pillars, 3,000 feet. The 22 theertham (holy well) ritual is a complete body-and-soul experience.' },
        { by: 'Maya J.', stars: 5, text: 'Take a guide for the theertham sequence — the order matters. The corridor at 6am with sun streaming through the pillars is otherworldly.' },
      ],
      safety: ['22 wells = you WILL get drenched; clothes-locker first', 'Priest tips are expected (₹10-20 per well, budget ₹500 total)'],
      needs: ['Change of clothes', 'Towel', 'Tip budget', 'Early morning start'],
      nearby: [
        { type: 'food', name: 'Temple street mess (veg, no onion-garlic zone)', walkMin: 2 },
        { type: 'shop', name: 'Rudraksha & shell stalls', walkMin: 3 },
      ],
    },
    {
      id: 'tn-dhanushkodi', wiki: 'Dhanushkodi', name: 'Dhanushkodi Ghost Town', category: 'viewpoint', emoji: '🌊',
      grad: ['#334155', '#94a3b8'], lat: 9.1523, lng: 79.4380,
      durationMin: 180, cost: 0, refundable: false, rating: 4.7,
      hours: { open: 360, close: 1080 },
      outdoor: true, metro: false, cluster: 'Rameswaram',
      reviews: [
        { by: 'Vetri S.', stars: 5, text: 'A town swallowed by the 1964 cyclone — church ruins, rail tracks running into the sea, and the point where the Bay of Bengal and Indian Ocean visibly MEET in two colors. 20 km of empty sand road at the edge of India.' },
        { by: 'Hannah K.', stars: 5, text: 'Book a 4x4 tempo from Rameswaram (₹1,500 for the vehicle). Go at sunrise — the sea-meet point at Land\'s End, where Rama\'s bridge to Lanka began.' },
      ],
      safety: ['Foreigners need a permit check at the naval post — carry ID', 'Do NOT swim at the sea-meet point — the confluence current is lethal', 'Only authorized 4x4 vehicles beyond the 14th km'],
      needs: ['4x4 tempo booking (~₹1,500 shared)', 'ID proof', 'Half-day slot', 'Sun protection'],
      nearby: [
        { type: 'food', name: 'Rameswaram town (eat before you go)', walkMin: 0 },
        { type: 'water', name: 'Carry all water — nothing at the tip', walkMin: 0 },
      ],
    },
    {
      id: 'tn-pamban-bridge', wiki: 'Pamban Bridge', name: 'Pamban Bridge View', category: 'viewpoint', emoji: '🌉',
      grad: ['#1e3a8a', '#60a5fa'], lat: 9.2790, lng: 79.2270,
      durationMin: 45, cost: 0, refundable: false, rating: 4.6,
      hours: { open: 360, close: 1140 },
      outdoor: true, metro: false, cluster: 'Rameswaram',
      reviews: [
        { by: 'Kavin R.', stars: 5, text: 'India\'s first sea bridge (1914) — a 2.3 km cantilever that lifts for ships. Watch a train crawl across the blue while fishing boats pass under it. The new parallel bridge gives you the perfect vantage.' },
        { by: 'Lucas M.', stars: 4, text: 'Time it with the train schedule (Rameswaram–Madurai ~5pm is golden hour). Local kids at the viewpoint know the timings by heart.' },
      ],
      safety: ['Do NOT walk on the old rail bridge — strictly prohibited', 'Fishermen\'s rail-side steps are slippery'],
      needs: ['Camera', 'Train timing intel from locals'],
      nearby: [
        { type: 'food', name: 'Pamban fish-village kiosks', walkMin: 5 },
        { type: 'water', name: 'Coconut carts', walkMin: 3 },
      ],
    },
    /* ───────────── KANYAKUMARI ───────────── */
    {
      id: 'tn-vivekananda-rock', wiki: 'Vivekananda Rock Memorial', name: 'Vivekananda Rock Memorial', category: 'heritage', emoji: '🏝️',
      grad: ['#c2410c', '#fb923c'], lat: 8.0784, lng: 77.5549,
      durationMin: 150, cost: 170, refundable: true, rating: 4.7,
      hours: { open: 480, close: 1020 },
      outdoor: true, metro: false, cluster: 'Kanyakumari',
      reviews: [
        { by: 'Aishwarya P.', stars: 5, text: 'The ferry to the rock where Vivekananda meditated in 1892, at India\'s southernmost tip — with the 133-ft Thiruvalluvar statue beside it. Sunrise here is a national event.' },
        { by: 'Sam R.', stars: 4, text: '₹170 combo ticket (ferry + memorial). Queues build by 9am — take the 8am ferry. Sunset from the mainland ghats is equally famous.' },
      ],
      safety: ['Ferry queues get 1hr+ by mid-morning — go at opening', 'Rocks near the memorial are wave-splash zones'],
      needs: ['Combo ticket ₹170', 'Sunrise/sunset timing', 'Ferry-patience buffer'],
      nearby: [
        { type: 'food', name: 'Kanyakumari seafront cafés', walkMin: 5 },
        { type: 'shop', name: 'Seashell craft stalls', walkMin: 4 },
      ],
    },
    {
      id: 'tn-kanyakumari-sunset', wiki: 'Kanyakumari', name: 'Triveni Sangam Sunset Point', category: 'viewpoint', emoji: '🌅',
      grad: ['#7c2d12', '#fdba74'], lat: 8.0780, lng: 77.5410,
      durationMin: 60, cost: 0, refundable: false, rating: 4.6,
      hours: { open: 300, close: 1110 },
      outdoor: true, metro: false, cluster: 'Kanyakumari',
      reviews: [
        { by: 'Bala M.', stars: 5, text: 'Where three seas merge — and on full-moon evenings you can see the sunset and the moonrise on OPPOSITE horizons at the same time. The Bhakti songs from the ghats complete it.' },
        { by: 'Ritu S.', stars: 4, text: 'Chitra Purnima (April-May) is the legendary double-view day, but any clear evening delivers.' },
      ],
      safety: ['Do not cross the sangam railings — the confluence is rough even on calm days', 'Ghat steps at dusk: watch your footing'],
      needs: ['Sunset timing (locals know it to the minute)', 'A seat on the ghat 30 min early'],
      nearby: [
        { type: 'food', name: 'Ghat-side chai + roasted corn', walkMin: 2 },
        { type: 'atm', name: 'Town centre ATMs', walkMin: 8 },
      ],
    },
    /* ───────────── COIMBATORE ───────────── */
    {
      id: 'tn-adiyogi', wiki: 'Isha Yoga Center', name: 'Adiyogi & Isha Yoga Center', category: 'culture', emoji: '🕉️',
      grad: ['#831843', '#f9a8d4'], lat: 11.0295, lng: 76.9165,
      durationMin: 120, cost: 0, refundable: false, rating: 4.6,
      hours: { open: 360, close: 1200 },
      outdoor: true, metro: false, cluster: 'Coimbatore',
      reviews: [
        { by: 'Yogi N.', stars: 5, text: 'The 112-ft Adiyogi face — Guinness-record bust of Shiva — at the foothills of Velliangiri. The Dhyanalinga dome inside needs 15 silent minutes of your life. Zero entry fee, zero pressure.' },
        { by: 'Nadia B.', stars: 4, text: '30 km from Coimbatore — book the free shuttle timing. The 6:15am Guru Pooja is the deepest experience; evenings are busier and louder.' },
      ],
      safety: ['Silence zones — phones on silent, no photos inside Dhyanalinga', 'Food court is pure-veg (Isha kitchen)'],
      needs: ['Free entry — online shuttle booking', '2-3 hours', 'White/decent clothing for meditation halls'],
      nearby: [
        { type: 'food', name: 'Isha Yoga Center anna dhanam', walkMin: 5 },
        { type: 'shop', name: 'Isha Life store', walkMin: 4 },
      ],
    },
    {
      id: 'tn-marudamalai', wiki: 'Marudamalai', name: 'Marudamalai Temple', category: 'temple', emoji: '🛕',
      grad: ['#78350f', '#fbbf24'], lat: 11.0360, lng: 76.8910,
      durationMin: 75, cost: 0, refundable: false, rating: 4.4,
      hours: { open: 330, close: 1230 },
      outdoor: true, metro: false, cluster: 'Coimbatore',
      reviews: [
        { by: 'Mahesh V.', stars: 4, text: 'A hilltop Murugan temple with a Gandapa-era mandapam — climb 200 steps or take the ₹10 winch. The breeze at the top carries the Western Ghats with it.' },
        { by: 'Divya R.', stars: 4, text: 'Morning is cool and misty. The Paambatti Siddhar cave shrine (side path) is the quiet spot most miss.' },
      ],
      safety: ['Steps or ₹10 winch — knees decide 😄', 'Monkeys on the hill — no visible snacks'],
      needs: ['Modest dress', 'Morning slot'],
      nearby: [
        { type: 'food', name: 'Hill-foot puliyodarai stalls', walkMin: 3 },
      ],
    },
    /* ───────────── OOTY ───────────── */
    {
      id: 'tn-ooty-botanical', wiki: 'Government Botanical Gardens, Udagamandalam', name: 'Ooty Botanical Gardens', category: 'nature', emoji: '🌺',
      grad: ['#166534', '#4ade80'], lat: 11.4137, lng: 76.6962,
      durationMin: 90, cost: 35, refundable: true, rating: 4.5,
      hours: { open: 450, close: 1050 },
      outdoor: true, metro: false, cluster: 'Ooty',
      reviews: [
        { by: 'Vasantha M.', stars: 5, text: '22 hectares on a slope — the 20-million-year-old fossil tree, the Italian-style terraces, and May\'s flower show. Morning mist rolling through the lawns is Ooty\'s soul.' },
        { by: 'Jerald K.', stars: 4, text: 'Go right at 7:30am opening — by 10:30 the tour crowds arrive. The lower lawns are the photo spot.' },
      ],
      safety: ['Slopes get slippery in mist — proper shoes', 'Weekends in season = wall-to-wall people'],
      needs: ['Ticket ₹35', 'Morning visit', 'Light jacket (15°C mornings!)'],
      nearby: [
        { type: 'food', name: 'Botanical Rd varkey & tea shops', walkMin: 5 },
        { type: 'shop', name: 'Homemade chocolate row', walkMin: 8 },
      ],
    },
    {
      id: 'tn-nilgiri-railway', wiki: 'Nilgiri Mountain Railway', name: 'Nilgiri Mountain Railway', category: 'culture', emoji: '🚂',
      grad: ['#7f1d1d', '#f87171'], lat: 11.4118, lng: 76.6947,
      durationMin: 180, cost: 300, refundable: false, rating: 4.7,
      hours: { open: 450, close: 690 },  // 7:30–11:30 — fits the 3h ride experience
      outdoor: false, metro: false, cluster: 'Ooty',
      reviews: [
        { by: 'Prabhu S.', stars: 5, text: 'The UNESCO toy train — 1908 steam-and-rack locomotive chugging through tea estates, tunnels and cloud line. Ooty→Coonoor (1hr) is the perfect stretch. Book IRCTC weeks ahead or try current booking at 6am.' },
        { by: 'Emma R.', stars: 4, text: 'Sit on the RIGHT side from Ooty for the valley drops. The 1943-era carriage windows open fully — this is the whole point.' },
      ],
      safety: ['Do not lean out at bridges — the rack section is steep', 'Tickets sell out: IRCTC 60 days ahead or station current-booking'],
      needs: ['IRCTC ticket (₹205-300)', 'Right-side window seat', 'Morning departure (7:10am-ish)'],
      nearby: [
        { type: 'food', name: 'Ooty station chai + bun', walkMin: 1 },
        { type: 'shop', name: 'Station Rd woollens', walkMin: 4 },
      ],
    },
    {
      id: 'tn-doddabetta', wiki: 'Doddabetta', name: 'Doddabetta Peak', category: 'viewpoint', emoji: '🌄',
      grad: ['#1e3a8a', '#93c5fd'], lat: 11.4106, lng: 76.7640,
      durationMin: 90, cost: 10, refundable: false, rating: 4.4,
      hours: { open: 480, close: 1020 },
      outdoor: true, metro: false, cluster: 'Ooty',
      reviews: [
        { by: 'Sundar R.', stars: 4, text: 'The highest point in the Nilgiris (8,652 ft) — the telescope tower gives you the four-state panorama. Go before 9am or clouds erase everything.' },
        { by: 'Lily T.', stars: 4, text: '8 km from Ooty — bikes and cabs both work. The tea-museum on the way down is a decent chai stop.' },
      ],
      safety: ['Weather flips fast — summit can vanish in 10 minutes', 'Road has blind curves if self-driving'],
      needs: ['Telescope tower ₹10', 'Morning clarity', 'Jacket'],
      nearby: [
        { type: 'food', name: 'Doddabetta tea factory & café', walkMin: 30 },
        { type: 'water', name: 'Summit stall (pricey)', walkMin: 2 },
      ],
    },
    {
      id: 'tn-ooty-lake', wiki: 'Ooty Lake', name: 'Ooty Lake & Boat House', category: 'nature', emoji: '🚣',
      grad: ['#155e75', '#7dd3fc'], lat: 11.4096, lng: 76.6857,
      durationMin: 90, cost: 15, refundable: true, rating: 4.0,
      hours: { open: 540, close: 1110 },
      outdoor: true, metro: false, cluster: 'Ooty',
      reviews: [
        { by: 'Nila P.', stars: 4, text: 'A 1824 artificial lake built for boats of Madras\'s collector — rowboats, pedal boats and a shikara corner. Touristy, but the 2 km peri-walk in the cypress groves is underrated.' },
        { by: 'Arun V.', stars: 3, text: 'Go 8-10am for glassy water and no queues. The horse rides around the lake edge are the kids\' favorite.' },
      ],
      safety: ['Life jackets in boats — non-negotiable (lake is deeper than it looks)', 'Weekend crowds post 11am'],
      needs: ['Entry ₹15 + boat fees', 'Morning slot'],
      nearby: [
        { type: 'food', name: 'Lake-side corn & maggi stalls', walkMin: 2 },
        { type: 'shop', name: 'Eucalyptus oil & shawl stalls', walkMin: 3 },
      ],
    },
    /* ───────────── KODAIKANAL ───────────── */
    {
      id: 'tn-kodai-lake', wiki: 'Kodaikanal Lake', name: 'Kodai Lake & Boat Club', category: 'nature', emoji: '🚣',
      grad: ['#075985', '#38bdf8'], lat: 10.2375, lng: 77.4884,
      durationMin: 120, cost: 10, refundable: true, rating: 4.4,
      hours: { open: 480, close: 1050 },
      outdoor: true, metro: false, cluster: 'Kodaikanal',
      reviews: [
        { by: 'Ramya S.', stars: 4, text: 'A star-shaped 1863 lake ringed by a 5 km cycle-and-walk path — the prettiest promenade in any Indian hill station. Cycles (₹30/hr) beat boats for the full experience.' },
        { by: 'Chris D.', stars: 4, text: '7:30am: mist on the water, empty path, and the Boat Club\'s old wooden benches. By noon it is a carnival.' },
      ],
      safety: ['Boating zones marked — the far banks are weed-tangled', 'Cycle path has 2 blind curves — keep left, ring bell'],
      needs: ['Entry ₹10 + boat/cycle fees', 'Morning slot', 'Jacket'],
      nearby: [
        { type: 'food', name: 'Lake-road hot chocolates', walkMin: 3 },
        { type: 'shop', name: 'Eucalyptus balm & homemade choc', walkMin: 4 },
      ],
    },
    {
      id: 'tn-coakers-walk', wiki: 'Coaker\'s Walk', name: 'Coaker\'s Walk', category: 'viewpoint', emoji: '🌁',
      grad: ['#312e81', '#a5b4fc'], lat: 10.2333, lng: 77.4867,
      durationMin: 45, cost: 10, refundable: false, rating: 4.4,
      hours: { open: 480, close: 1110 },
      outdoor: true, metro: false, cluster: 'Kodaikanal',
      reviews: [
        { by: 'Vijay K.', stars: 4, text: 'A kilometer of cliff-edge pathway — when the mist parts you are 5,000 feet above the Vaigai valley. The "mist-kiss" (clouds passing THROUGH you) is the signature moment.' },
        { by: 'Anna S.', stars: 4, text: 'Go 8-9am: mist-drama plus valley view. The solar observatory path branches off near the start.' },
      ],
      safety: ['Strong railings, but hold children — it is a real cliff', 'Wind gusts can snatch loose caps/phones'],
      needs: ['Entry ₹10', 'Morning mist-timing', 'Grippy shoes (path is polished)'],
      nearby: [
        { type: 'food', name: 'Cliff-top corn & tea carts', walkMin: 2 },
      ],
    },
    {
      id: 'tn-pillar-rocks', wiki: 'Pillar Rocks, Kodaikanal', name: 'Pillar Rocks', category: 'viewpoint', emoji: '🏔️',
      grad: ['#334155', '#cbd5e1'], lat: 10.2230, lng: 77.4770,
      durationMin: 60, cost: 30, refundable: true, rating: 4.3,
      hours: { open: 480, close: 1050 },
      outdoor: true, metro: false, cluster: 'Kodaikanal',
      reviews: [
        { by: 'Mohan D.', stars: 4, text: 'Three 400-ft granite pillars standing like a natural gateway — the "Guna caves" (famous from Tamil cinema) are on the same forest road. The echo point here is genuinely loud.' },
        { by: 'Priya N.', stars: 4, text: '7 km from town — bike or auto. The small "mini Pine Forest" en route is the quiet picnic spot most miss.' },
      ],
      safety: ['Guna caves are fenced — do not cross barriers (depth is real)', 'Vandalized viewpoints have loose edge stones'],
      needs: ['Forest dept fee ₹30', 'Auto/bike for the 7 km circuit'],
      nearby: [
        { type: 'food', name: 'Mothaparapu forest tea stall', walkMin: 10 },
      ],
    },
    {
      id: 'tn-bryant-park', wiki: 'Bryant Park (Kodaikanal)', name: 'Bryant Park', category: 'nature', emoji: '🌷',
      grad: ['#831843', '#fda4af'], lat: 10.2384, lng: 77.4892,
      durationMin: 60, cost: 30, refundable: true, rating: 4.2,
      hours: { open: 480, close: 1050 },
      outdoor: true, metro: false, cluster: 'Kodaikanal',
      reviews: [
        { by: 'Sara M.', stars: 4, text: 'A 20-acre botanical jewel beside the lake — 740 rose varieties and a glasshouse from 1921. May flower show transforms it into a carpet.' },
        { by: 'Kiran V.', stars: 4, text: 'Perfect 30-minute stroll between lake boating and Coaker\'s Walk — the three make a clean morning loop.' },
      ],
      safety: ['Glasshouse floor is wet from mist', 'May weekends = flower-show stampede'],
      needs: ['Entry ₹30', 'Combine with lake loop'],
      nearby: [
        { type: 'food', name: 'Lake-side eateries', walkMin: 4 },
      ],
    },
    /* ───────────── THE QUIET SOUTH ───────────── */
    {
      id: 'tn-yercaud', wiki: 'Yercaud', name: 'Yercaud Loop & Emerald Lake', category: 'nature', emoji: '💎',
      grad: ['#134e4a', '#5eead4'], lat: 11.7748, lng: 78.2094,
      durationMin: 240, cost: 0, refundable: false, rating: 4.4,
      hours: { open: 360, close: 1110 },
      outdoor: true, metro: false, cluster: 'Yercaud',
      reviews: [
        { by: 'Devi R.', stars: 4, text: 'The "poor man\'s Ooty" — which is the point: same coffee estates and lake, 30% of the crowd. Drive the 32-km Loop Road through orange groves and the Ladies Seat viewpoint at sunrise.' },
        { by: 'Rakesh S.', stars: 4, text: '21 hairpins from Salem. The Anna Park coffee museum and the boathouse lake make an easy half-day.' },
      ],
      safety: ['Loop road is narrow — daylight driving only', 'Hill monkeys at viewpoints'],
      needs: ['Half-day + vehicle', 'Morning drive for the mist'],
      nearby: [
        { type: 'food', name: 'Yercaud town — Grandma\'s Café', walkMin: 5 },
        { type: 'shop', name: 'Coffee & orange stalls', walkMin: 6 },
      ],
    },
    {
      id: 'tn-valparai', wiki: 'Valparai', name: 'Valparai Tea Estates', category: 'nature', emoji: '🍃',
      grad: ['#14532d', '#86efac'], lat: 10.3270, lng: 76.9570,
      durationMin: 240, cost: 0, refundable: false, rating: 4.5,
      hours: { open: 360, close: 1110 },
      outdoor: true, metro: false, cluster: 'Valparai',
      reviews: [
        { by: 'Nisha T.', stars: 5, text: '40 hairpin bends through the Anamalai tiger reserve — tea carpets to the horizon, lion-tailed macaques on the road, and the Sholayar dam viewpoint. India\'s most underrated drive.' },
        { by: 'Vimal R.', stars: 4, text: 'Stop at the Grass Hills (permit needed at the forest office) and the Nallamudi Poonjolai viewpoint — the tea estate sea shot.' },
      ],
      safety: ['Wild elephant corridors — obey the forest dept barriers, never honk near herds', 'Drive in daylight; the bends have no railings in parts'],
      needs: ['Full-day slot + car/bike', 'Fuel up at Pollachi', 'Binoculars for wildlife'],
      nearby: [
        { type: 'food', name: 'Valparai bazaar tea stalls', walkMin: 10 },
        { type: 'shop', name: 'Estate-direct tea (₹150/kg)', walkMin: 8 },
      ],
    },
    {
      id: 'tn-courtallam', wiki: 'Courtallam', name: 'Courtallam Falls', category: 'nature', emoji: '💦',
      grad: ['#0e7490', '#67e8f9'], lat: 8.9430, lng: 77.2800,
      durationMin: 150, cost: 0, refundable: false, rating: 4.3,
      hours: { open: 360, close: 1110 },
      outdoor: true, metro: false, cluster: 'Courtallam',
      reviews: [
        { by: 'Arun K.', stars: 4, text: 'The "Spa of South India" — nine waterfalls whose water is famed for herbal medicinal properties. Main Falls has separate bathing ghats; Five Falls is the family favorite. June-September is the full-flow season.' },
        { by: 'Divya M.', stars: 4, text: 'Off-season (Nov-Feb) the flow thins but you get the place to yourself. Old Courtallam (5km) has the prettiest setting.' },
      ],
      safety: ['Monsoon currents close the main falls — respect the flag system', 'Slippery ghats — bathe only in marked zones'],
      needs: ['Change of clothes', 'Monsoon timing (Jun-Sep peak)', 'Waterproof phone pouch'],
      nearby: [
        { type: 'food', name: 'Falls-street puttu & karuvattu stalls', walkMin: 3 },
        { type: 'shop', name: 'Herbal oil stalls', walkMin: 4 },
      ],
    },
    {
      id: 'tn-hogenakkal', wiki: 'Hogenakkal Falls', name: 'Hogenakkal Falls & Coracles', category: 'nature', emoji: '🛶',
      grad: ['#7c2d12', '#fdba74'], lat: 12.1170, lng: 77.7740,
      durationMin: 240, cost: 1500, refundable: true, rating: 4.4,
      hours: { open: 480, close: 1080 },
      outdoor: true, metro: false, cluster: 'Hogenakkal',
      reviews: [
        { by: 'Guna S.', stars: 5, text: 'The "Niagara of India" — the Cauvery explodes into a smoking gorge of channels. Ride a coracle (round bamboo boat) THROUGH the falls — ₹1,500 per boat (6 people), 45 minutes of pure adrenaline with a fisherman-guide.' },
        { by: 'Elaine F.', stars: 4, text: 'The fried river fish on the banks (survai) is famous. Post-monsoon (Aug-Oct) is safe coracle season; summer shows the gorge\'s rock architecture.' },
      ],
      safety: ['Coracles are unregulated — wear the provided life vests and pick calm-water operators', 'Do not swim — the gorge has whirlpools', 'Monsoon coracle rides are banned'],
      needs: ['Coracle ₹1,500/boat (split it!)', 'Change of clothes', 'River-fish lunch budget'],
      nearby: [
        { type: 'food', name: 'Bank-side fish fry stalls', walkMin: 2 },
        { type: 'shop', name: 'Gorge-side masala stalls', walkMin: 3 },
      ],
    },
    {
      id: 'tn-mudumalai', wiki: 'Mudumalai National Park', name: 'Mudumalai Safari', category: 'nature', emoji: '🐘',
      grad: ['#78350f', '#d97706'], lat: 11.5840, lng: 76.5460,
      durationMin: 180, cost: 300, refundable: true, rating: 4.3,
      hours: { open: 390, close: 600 },  // morning safaris best
      outdoor: true, metro: false, cluster: 'Nilgiris',
      reviews: [
        { by: 'Ramesh T.', stars: 4, text: 'A real tiger reserve bordering Bandipur — the forest-dept bus safari (₹300) has honest odds of elephants, gaurs and the occasional big cat. Theppakadu elephant camp feeding (8am) is guaranteed joy.' },
        { by: 'Maya C.', stars: 4, text: 'Book the first slot at 6:30am — wildlife odds drop 70% by 9am. Stay at Masinagudi for the dawn corridor drives.' },
      ],
      safety: ['Book official forest-dept safaris only — private "jeep safaris" are illegal here', 'Do not feed or hoot at elephants — drivers will stop the vehicle'],
      needs: ['Safari ₹300 (govt bus)', '6:30am first slot', 'Binoculars', 'Neutral clothing'],
      nearby: [
        { type: 'food', name: 'Theppakadu camp canteen', walkMin: 3 },
        { type: 'atm', name: 'Masinagudi town (carry cash!)', walkMin: 15 },
      ],
    },
  ],
};

/* ── Node/CommonJS export for the server bridge (harmless in the browser) ── */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { TAMILNADU };
}
