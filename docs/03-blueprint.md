# Adaptive Itinerary — System Blueprint v1.0

> One trip. One plan. Any disruption. — Prototype blueprint for the merged 17-feature product.

---

## 1. Overview

| Property | Value |
|---|---|
| Product | Adaptive Itinerary — group trip planner that survives disruptions |
| Features | 17 (F1–F17), all in v1 prototype |
| Demo data | One curated city, no live APIs, no real payments |
| Multi-user | Simulated via member switcher (one browser) |
| Stack | Single-page web app · vanilla JS · localStorage · JSON city database |

**Architecture principles**

1. **Immutability of the past** — completed/expired items are never modified
2. **No dead ends** — every branch ends in a user action, never "nothing happens"
3. **Explainability** — every engine decision carries a human-readable reason
4. **Graceful degradation** — missing data degrades a feature, never crashes the app
5. **Single source of truth** — engines are pure functions over one trip store

---

## 2. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| UI | Single-page app, vanilla JS (global `<script>` tags, no build step) | Zero build tooling, runs offline, easy to read and learn |
| Styling | Custom CSS design system | Full control, no framework lock-in |
| State | localStorage + in-memory store | Persistence without a backend |
| Data | Curated JSON per city (one file = one city) | Adding a city = adding one file |
| Group sim | Member switcher | Multi-user demo in a single browser |
| Docs | Markdown + Mermaid | Versionable blueprint |

---

## 3. System Architecture — D1

```mermaid
flowchart TB
    subgraph P["PRESENTATION LAYER — Screens"]
        direction LR
        S1["Home / Trips"]
        S2["Trip Setup — F1"]
        S3["Place Explorer — F11 F12 F13"]
        S4["Voting Room — F16"]
        S5["Itinerary Builder — F2"]
        S6["Day Timeline"]
        S7["Disruption Panel — F3"]
        S8["Re-plan Review — F5 F7"]
        S9["Group Chat — F15"]
        S10["Expense Splitter — F17"]
        MS["Member Switcher — simulated users"]
    end
    subgraph L["LOGIC LAYER — Engines & Services"]
        direction LR
        E1["Place Service"]
        E2["Route Engine — F14"]
        E3["Transport Advisor — F10"]
        E4["Itinerary Engine — F2"]
        E5["Conflict Detector — F4"]
        E6["Re-plan Engine — F5"]
        E7["Voting Service — F16"]
        E8["Chat Service — F15"]
        E9["Expense Service — F17"]
        E10["Notification Bus"]
    end
    subgraph D["DATA LAYER — local, no backend"]
        direction LR
        D1[("City Database — places, photos, reviews, safety, nearby")]
        D2[("Trip Store — itinerary, votes, messages, expenses")]
        D3[("Session State — active member, active trip")]
    end
    P --> L
    L --> D
    MS -.-> E10
    E10 -.-> E8
```

---

## 4. Data Model — D2

```mermaid
erDiagram
    TRIP ||--o{ TRIP_MEMBER : has
    MEMBER ||--o{ TRIP_MEMBER : joins
    TRIP ||--o{ ITINERARY_ITEM : contains
    PLACE ||--o{ ITINERARY_ITEM : "referenced by"
    TRIP ||--o{ DISRUPTION : records
    TRIP ||--o{ MESSAGE : hosts
    MEMBER ||--o{ MESSAGE : authors
    TRIP ||--o{ VOTE : opens
    PLACE ||--o{ VOTE : proposed
    VOTE ||--o{ VOTE_CHOICE : collects
    MEMBER ||--o{ VOTE_CHOICE : casts
    TRIP ||--o{ EXPENSE : tracks
    MEMBER ||--o{ EXPENSE : pays

    TRIP {
        string id PK
        string city
        date startDate
        date endDate
        number budget
        string currency
    }
    MEMBER {
        string id PK
        string name
        string avatarColor
    }
    PLACE {
        string id PK
        string name
        string category
        number lat
        number lng
        number durationMin
        number cost
        boolean refundable
        number rating
        json photos
        json reviews
        json safety
        json needs
        json nearby
    }
    ITINERARY_ITEM {
        string id PK
        string tripId FK
        string placeId FK
        date day
        time startTime
        string status
        string priority
    }
    DISRUPTION {
        string id PK
        string tripId FK
        string type
        json payload
        datetime reportedAt
    }
    MESSAGE {
        string id PK
        string tripId FK
        string memberId FK
        string text
        string type
        datetime sentAt
    }
    VOTE {
        string id PK
        string tripId FK
        string placeId FK
        datetime deadline
        string status
    }
    VOTE_CHOICE {
        string voteId FK
        string memberId FK
        string choice
    }
    EXPENSE {
        string id PK
        string tripId FK
        string paidById FK
        number amount
        string splitType
        json splits
        string category
    }
```

**Sample place record (city database):**

```json
{
  "id": "jaipur-amber-fort",
  "name": "Amber Fort",
  "category": "heritage",
  "lat": 26.9855, "lng": 75.8513,
  "durationMin": 150,
  "cost": 550,
  "refundable": true,
  "rating": 4.7,
  "photos": ["amber1.jpg", "amber2.jpg"],
  "reviews": [{"by": "Priya", "stars": 5, "text": "Go early, elephants queue is short"}],
  "safety": ["Stay in marked areas — steep drops", "Beware of unofficial guides"],
  "needs": ["Water", "Sunscreen", "Covered footwear", "2h stamina"],
  "nearby": [
    {"type": "shop", "name": "Rajasthani Souvenir Bazaar", "walkMin": 5},
    {"type": "food", "name": "Fort View Cafe", "walkMin": 8},
    {"type": "atm", "name": "SBI ATM Amber", "walkMin": 10}
  ]
}
```

---

## 5. User Journey — D3

```mermaid
flowchart TD
    A["Create Trip<br/>city, dates, budget, members"] --> B["Explore Places<br/>photos, reviews, safety, nearby shops"]
    B --> C["Propose places to the group"]
    C --> D{"Group votes in chat"}
    D --> E["Winners land in itinerary"]
    E --> F["Auto-schedule<br/>time, distance, vehicle per leg"]
    F --> G["Day of trip"]
    G --> H{"Disruption?"}
    H -->|No| Z["Enjoy and log expenses"]
    H -->|Yes| I["Report disruption<br/>delay / closure / weather"]
    I --> J["Conflict Detector<br/>full cascade view"]
    J --> K["Re-plan Engine<br/>re-flows the remaining day"]
    K --> L["Batched review<br/>accept / reject / tweak"]
    L --> M["Plan updated + posted to group chat"]
    M --> G
    Z --> N["Expense splitter<br/>who owes whom"]
    N --> O["Trip complete and settled"]
```

---

## 6. Core: Re-plan Engine — D4

```mermaid
flowchart TD
    A["Disruption reported"] --> B{"Classify type"}
    B -->|Delay| C["Shift affected window by delta"]
    B -->|Closure or cancellation| D["Mark target item replaceable"]
    B -->|Weather window| E["Block the time window"]
    C --> F["Conflict detection pass"]
    D --> F
    E --> F
    F --> G{"Feasible for each remaining item"}
    G -->|Yes| H["MARK KEPT"]
    G -->|No| J["Try shifting later"]
    J --> K{"Fits before venue close and day end?"}
    K -->|Yes| L["MARK MOVED + reason"]
    K -->|No| M{"Priority level?"}
    M -->|must-see| N["Try swap with nearby item"]
    N --> K
    M -->|optional| O["MARK DROPPED + reason"]
    H --> P["Budget re-check"]
    L --> P
    O --> P
    P --> Q["Re-run Transport Advisor on changed legs"]
    Q --> R["Diff report<br/>kept / moved / dropped + reasons"]
    R --> S["Batched review UI — F7"]
    S --> T{"User decision"}
    T -->|Accept all| U["Apply + post to chat"]
    T -->|Reject item| V["Recompute without that change"]
    T -->|Tweak| W["Manual adjust then validate"]
    V --> R
    W --> R
    U --> X["Flag dropped paid items in Expense Splitter"]
```

### Engine rules (priority order)

| # | Rule | Meaning |
|---|---|---|
| R1 | Immutability | Completed items and items whose start time already passed are never touched |
| R2 | Feasibility | An item is feasible only if: venue open, travel time fits, duration fits before day end, budget respected |
| R3 | Least movement | Prefer shifting times over changing order; prefer changing order over dropping |
| R4 | Priority respect | Must-see items drop last; optional items drop first |
| R5 | Proximity | When reordering, cluster geographically to cut travel time |
| R6 | Budget guard | If the re-plan exceeds budget, drop the lowest-value paid item first and flag the refund loss |
| R7 | Explainability | Every kept/moved/dropped item carries a reason string shown to the user |
| R8 | No dead ends | Every review branch ends in a user action — accept, reject, or tweak |

### Transport advisor thresholds (F10, rule-based)

| Distance | Recommended mode | Effective speed |
|---|---|---|
| < 1.5 km | Walk | 4.5 km/h |
| 1.5 – 4 km | Auto-rickshaw / bike | 18 km/h |
| 4 – 10 km | Cab (metro if line connects) | 22 km/h |
| > 10 km | Metro / train, cab fallback | 28 km/h + 8 min avg wait |

Route distance = haversine × 1.35 road factor. Weather override: rain → prefer covered modes.

---

## 7. Disruption Handling Sequence — D5

```mermaid
sequenceDiagram
    actor M as Member (switcher)
    participant DP as Disruption Panel
    participant CD as Conflict Detector
    participant RP as Re-plan Engine
    participant TA as Transport Advisor
    participant RV as Review UI
    participant CH as Group Chat
    participant EX as Expense Service

    M->>DP: Reports "flight delayed 2h"
    DP->>CD: analyze(trip, disruption)
    CD->>CD: cascade check per item
    CD->>RP: re-flow(remaining day)
    RP->>TA: advise(changed legs)
    TA-->>RP: mode + time + cost per leg
    RP-->>RV: diff report (kept / moved / dropped)
    RV->>M: batched review
    M->>RV: accept / reject / tweak
    RV->>CH: system message "Itinerary updated — 2 moved, 1 dropped"
    RV->>EX: flag refund loss on dropped paid item
    CH-->>M: group notified
```

---

## 8. Itinerary Item Lifecycle — D6

```mermaid
stateDiagram-v2
    direction LR
    [*] --> PROPOSED: suggested in chat
    PROPOSED --> VOTING: member opens vote
    VOTING --> WON: wins the vote
    VOTING --> LOST: loses the vote
    WON --> PLANNED: added to itinerary
    LOST --> [*]
    PLANNED --> IN_PROGRESS: start time reached
    IN_PROGRESS --> COMPLETED: finished — immutable
    PLANNED --> AT_RISK: conflict detected
    AT_RISK --> MOVED: re-planned to new slot
    AT_RISK --> DROPPED: removed from plan
    DROPPED --> PLANNED: re-added manually
    MOVED --> PLANNED: new slot confirmed
    COMPLETED --> [*]
```

**Trip-level states:** `SETUP → VOTING → PLANNED → DAY_ACTIVE → DISRUPTED → RE_PLANNED → COMPLETED → SETTLED`

---

## 9. Screen Map — D7

```mermaid
flowchart LR
    A["Home"] --> B["Trip Setup"]
    B --> C["Place Explorer"]
    C --> D["Voting Room"]
    D --> E["Itinerary Builder"]
    E --> F["Day Timeline"]
    F --> G["Disruption Panel"]
    G --> H["Re-plan Review"]
    H --> F
    F --> I["Group Chat"]
    F --> J["Expense Splitter"]
    J --> K["Trip Summary"]
    subgraph overlay["Always available"]
        M["Member Switcher"]
        N["Notifications"]
    end
```

---

## 10. Feature → Module Traceability

| Feature | Module (file) | Depends on |
|---|---|---|
| F1 Trip Intake | `js/ui/screens.js` (renderSetup) | store |
| F2 Itinerary Builder | `js/engines/itinerary.js` | route (F14), places |
| F3 Disruption Trigger | `js/ui/screens.js` (renderDisruption) | conflict |
| F4 Conflict Detector | `js/engines/conflict.js` | route (F14), places |
| F5 Re-plan Engine | `js/engines/replan.js` | conflict, transport, itinerary |
| F7 Decision Points | `js/ui/screens.js` (renderReview) | replan |
| F10 Transport Advisor | `js/engines/transport.js` | route |
| F11 Place Cards | `js/ui/screens.js` (renderExplorer) + `js/services/places.js` | city DB |
| F12 Nearby Essentials | `js/services/places.js` | route |
| F13 Safety & Needs | `js/services/places.js` | city DB |
| F14 Route Engine | `js/engines/route.js` | coordinates |
| F15 Group Chat | `js/services/chat.js` + `js/ui/screens.js` (renderChat) | store, notification bus |
| F16 Voting | `js/services/voting.js` | chat, places |
| F17 Expense Splitter | `js/services/expenses.js` | store, itinerary |
| Map screen (D7) | `js/ui/map.js` | route, transport, itinerary |
| SIM Member Switcher | `js/ui/app.js` | store |
| SYS Notification Bus | `js/core/store.js` (App.bus) | chat |

---

## 11. Build Phases

| Phase | Deliverable | Features exercised |
|---|---|---|
| P1 | City database + place schema | F11–F13 data |
| P2 | Place Explorer UI | F11, F12, F13 |
| P3 | Trip setup + member switcher | F1 + sim layer |
| P4 | Chat + voting | F15, F16 |
| P5 | Route engine + transport advisor | F14, F10 |
| P6 | Itinerary builder + day timeline | F2 |
| P7 | Disruption → conflict → re-plan → review | F3, F4, F5, F7 |
| P8 | Expense splitter | F17 |
| P9 | Integration, polish, system messages | all |
| P10 | Demo script + full test pass | all |

---

## 12. v1 Non-Goals (explicit)

- Real accounts, real-time sync, real payments (v2)
- Live flight/train APIs (v3)
- Multi-city trips (v3)
- AI/ML planning — v1 is fully rule-based and explainable
