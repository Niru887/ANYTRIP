# Project: Adaptive Itinerary — Problem Statement

> "The Rigid Plan Problem" — when travel reality changes, plans don't.

---

## 1. Problem Statement

When a flight, train, or booking is delayed or cancelled mid-trip, a traveler's entire day plan collapses. Today's tools (Google Maps, TripIt, booking apps, notes) show **static information** — nothing re-plans the rest of the day automatically. The traveler must manually re-arrange everything under stress, in real time, often losing non-refundable money and missing paid activities.

**The problem is not delays (uncontrollable). The problem is rigid plans (controllable).**

## 2. Root Cause Analysis (5 Whys)

| Level | Question | Answer |
|---|---|---|
| Symptom | Why did the day get ruined? | Flight was delayed 2 hours |
| Why 1 | Why did that hurt? | The museum slot expired — it was time-boxed |
| Why 2 | Why did that matter? | The rest of the day had fixed, prepaid bookings |
| Why 3 | Why were they fixed? | No buffer or contingency was planned |
| Why 4 | Why no contingency? | No tool re-evaluates the plan when inputs change |
| Root cause | — | **Itineraries are treated as static documents, not adaptive systems** |

## 3. Who Faces This (Personas)

| Persona | Profile | Pain | Priority |
|---|---|---|---|
| **Solo Traveler** | Budget traveler, flexible schedule, prepaid activities | Loses money on missed slots, scrambles with 5 apps | Primary (v1) |
| **Business Traveler** | Tight windows between meetings/flights | One delay cascades into missed meetings | Secondary (v2) |
| **Group Trip** | 4–6 friends, mixed budgets/preferences | Arguments in chat, trips die, money fights at the end | Primary (v1 — simulated members) |

## 4. Current Journey (Where It Hurts)

| Stage | What happens | Emotion |
|---|---|---|
| Planning | Itinerary spread across notes, chats, booking apps | Confident (falsely) |
| Day-of disruption | "Flight delayed 2h" appears on one screen | 😨 Panic |
| Scramble | Re-googles everything, calls venues, asks strangers | Stressed, rushed |
| Outcome | Non-refundable money lost, activities missed | Frustrated |
| Aftermath | "Never again"… but no system changed | Resigned |

## 5. Cost of the Problem

- **Money**: non-refundable bookings wasted (museum slots, tours, restaurants)
- **Time**: 30–90 minutes of stressful re-planning per disruption
- **Experience**: missed activities, decision fatigue, trip satisfaction drops

## 6. Why Existing Tools Fail

| Tool | What it does | Why it doesn't solve this |
|---|---|---|
| Google Maps | Live routing | Routes a trip leg, doesn't know your itinerary |
| TripIt / notes apps | Store itinerary | Static document — never adapts |
| Booking apps | Manage one booking | Each only knows its own slice |
| Travel agent | Re-plans for you | Expensive, slow, not real-time |

**Gap: no tool treats the itinerary as a living plan that re-flows when reality changes.**

## 7. Scope

**In scope (v1)**
- Single traveler, single city, day-level itinerary
- Disruption entered manually (delay / cancellation / closure)
- Automatic re-plan of the remaining day
- User accepts / rejects / tweaks each suggested change

**Out of scope (later versions)**
- Live flight/train APIs, booking + payments, multi-city trips, real multi-user accounts & live sync (v1 simulates group members locally)

## 8. Success Criteria

1. Disruption → coherent new full-day plan in **under 30 seconds**
2. **Every disruption type has a designed outcome** (no dead ends — the "all possible outcomes" rule)
3. Re-planned day still respects the traveler's budget and time constraints
4. Nothing already completed is ever changed (history is immutable)

## 9. How Might We…

> **"How might we turn a travel itinerary from a static document into a living plan that adapts when reality changes?"**
