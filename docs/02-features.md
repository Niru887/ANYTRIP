# Adaptive Itinerary — Feature List (Advantages / Disadvantages)

Status: **DRAFT — for discussion before build**

---

## Core Features

### F1. Trip Intake
Enter city, dates, budget, interests, and constraints (must-see vs. nice-to-have).
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Foundation for personalization | Bad input → bad plan (garbage in, garbage out) |
| Quick to build as a simple form | Long forms create drop-off before value is seen |
| Constraints enable smart re-planning | Travelers often don't know budget precisely |

### F2. Itinerary Builder
Create a day plan: time-boxed activities with location, duration, cost, refundable flag.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Core artifact everything else operates on | Drag-and-drop UI = most complex frontend work |
| Visual timeline makes plan feel "real" | Users may expect booking integration immediately |
| Refundable flag powers conflict logic later | Manual entry is tedious for long trips |

### F3. Disruption Trigger (manual in v1)
User reports an event: "flight delayed 2h", "museum closed", "rain 4–7pm".
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Fully controllable, no external API needed | Manual entry = friction at the worst moment |
| Every disruption type is testable | User must notice the delay themselves |
| Perfect for validating the concept | Live APIs later add data-source complexity |

### F4. Conflict Detection
When a disruption lands, instantly show everything that breaks (cascade): expired slots, impossible travel times, chain effects.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Creates transparency and trust ("it understands MY plan") | Cascade logic is genuinely hard to get right |
| Turns a panic moment into an informed moment | Risk of over-alerting / crying wolf |
| Forces explicit modeling of "all possible outcomes" | Needs accurate activity metadata (duration, location) |

### F5. Re-plan Engine ⭐ (the core)
Automatically re-flows the remaining day: shifts time-boxed items, drops lowest-priority ones, respects budget and immutable history.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| The whole value proposition — the "wow" | Hardest component to build well |
| Runs in seconds vs. human's 30–90 min | Tradeoff logic is subjective (what should drop?) |
| Rule-based version is buildable without AI | Bad suggestions destroy trust instantly |
| Explainable if rule-based ("moved X because Y") | Needs hard limits to avoid infinite re-arranging |

### F6. Alternatives Ranking
For each broken item, suggest replacements ranked by proximity, cost, time, and interest match — each with a one-line reason.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Feels personalized and smart | Needs an activity database (cold start problem) |
| Explainability builds trust | Ranking criteria are debatable (distance vs. cost?) |
| Reasons teach the user the tradeoffs | Stale data = wrong suggestions |

### F7. Decision Points (Accept / Reject / Tweak)
Every suggested change is a choice, never an automatic fait accompli.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| User stays in control — graceful outcomes by design | Notification fatigue if too many prompts |
| Reject teaches the engine for next time (feedback loop) | More UI states to design and test |
| No branch ends in "nothing happens" | Slower than fully-auto mode |

### F8. Offline Mode (v2)
Cached plan + lightweight sync when connection returns.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Matches travel reality (roaming, dead zones) | Sync conflicts are a classic hard problem |
| Aviation-grade trust once solved | Duplicates logic (online + offline paths) |

### F9. Trip Timeline / Change History (v2)
Immutable log of the original plan + every change + reason.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Audit trail builds deep trust | Privacy: full movement history stored |
| "Why did it suggest this?" is always answerable | Extra storage + UI surface |

---

## Place Experience Layer (added per user request)

### F10. Transport Mode Advisor ("required vehicle for this trip")
For every leg between two places, recommends the best vehicle — metro / bus / cab / auto-rickshaw / bike / walk — based on distance, time, cost, and weather.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Answers the #1 traveler question: "how do I get there?" | Live availability (cabs, bike-share, surge) needs paid APIs |
| Re-planning outputs new legs → advisor re-runs automatically | Transit quality varies by city |
| Rule-based thresholds (<2km walk, <8km auto, >8km metro/cab) are simple and explainable | Can feel generic without live data |

### F11. Place Profile Cards (photos + reviews)
Every tourist place gets a rich card: photo gallery, star rating, and visitor reviews.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Visual + social proof = fast, confident decisions | Photo sourcing: curated free-license sets or paid API |
| Makes the app feel complete and real | Reviews need moderation (fake review risk) |
| Cards feed the itinerary builder and re-plan suggestions | Content must be maintained per place |

### F12. Nearby Essentials ("shops near the tourist place")
Around each place: shops, ATMs, pharmacies, food, water, restrooms — sorted by walking distance.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Solves real mid-trip needs ("where's water / ATM?") | Shops close and change — staleness risk |
| Low technical complexity with curated data | Data volume grows with each place |
| Perfect mobile moment, deepens daily-use value | Needs F14 (distance) to sort meaningfully |

### F13. Needs & Safety Precautions (per place)
What to bring (water, sunscreen, ID, dress code, footwear) + safety notes (common scams, zones to avoid, emergency numbers).
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| High real value — a genuine differentiator vs. Google Maps | Content-writing effort per place |
| Simple structured text — no complex tech | Needs a disclaimer; must be kept current |
| Safety angle builds deep user trust | Wrong/outdated info damages credibility |

### F14. Time & Distance Engine
Between any two places: straight-line + route distance and estimated travel time **per transport mode**.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Foundation for realistic itineraries, conflict detection, and re-planning | Needs coordinates + per-mode speed assumptions |
| Powers F10 (vehicle advice), F4 (cascades), F5 (re-plan) | Accuracy is limited without live traffic |
| Rule-based math (distance + mode speed) is fully explainable | Walking pace varies by person and terrain |

---

## Group Experience Layer (added per user request)

### F15. Trip Group Chat
Every trip gets its own chat room. Members message each other, and the system auto-posts key events: plan changes, vote results, expense updates.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| One home for trip talk instead of a scattered WhatsApp group | Real multi-user chat needs a backend; v1 uses simulated members |
| System messages make the chat the trip's "nervous system" | Must beat WhatsApp's convenience or it gets ignored |
| Re-plan results are shared to the whole group instantly | Message fatigue if too many system posts |

### F16. In-Chat Voting on Places
Any member proposes a place (from the place cards); others vote 👍 / 👎; winners get added to the itinerary in one tap.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Directly solves "group consensus hell" — arguments become structured decisions | Tie-breaking rules needed (default: proposer decides or drop) |
| Vote winners feed the itinerary builder — chat becomes planning input | Silent members = no quorum; needs a voting deadline |
| Async: nobody has to be online at the same time | Only places in the database can be proposed in v1 |

### F17. Expense Splitter
Log who paid for what (equal or custom splits); live balances and a minimum-settlement "who owes whom" summary.
| ✅ Advantages | ❌ Disadvantages |
|---|---|
| Kills end-of-trip money fights — the #1 group trip complaint | Relies on members honestly logging expenses |
| Ties into trip budget (F1) and activity costs (F2/F5) | Multi-currency is painful (v1: single currency only) |
| Simple math, very high perceived value | v1 tracks balances only — no actual payments |

---

## Proposed MVP Cut

| Version | Features |
|---|---|
| **v1 (prototype)** | Core loop F1–F5, F7 + place layer F10–F14 + group layer F15–F17 — full journey: propose → vote → build plan → disrupt → re-plan → decide → split costs |
| **v2** | + F6 (alternatives), F8 (offline), F9 (history), real multi-user accounts & live sync |
| **v3+** | Live delay APIs, real booking + payments, multi-city trips |

**Rule for v1: curated data for ONE demo city — no live APIs, no real payments. Group members are simulated with a member-switcher control. Everything must be demoable offline in a single browser.**

## Open Questions for Discussion

1. **F5 engine type**: pure rule-based (explainable, predictable) vs. scoring/heuristic (smarter, fuzzier)? — Recommendation: rules first.
2. **F3 scope**: which disruption types must v1 support? — Recommendation: delay, cancellation, early-closure, weather. Four is enough.
3. **Platform**: responsive web app (fastest to iterate) vs. mobile-first (truest to usage context)? — Recommendation: web app first.
4. **Activity data**: hand-curated mini-database (10–20 demo items per city) vs. real integration? — Recommendation: curated demo data, clearly labeled as pilot.
5. **F7 granularity**: prompt per change vs. one batched "new plan" review? — Recommendation: batched review with per-item override.
