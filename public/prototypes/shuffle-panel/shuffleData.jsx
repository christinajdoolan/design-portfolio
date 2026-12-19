/* global window */
/* Realistic shuffle history — newest first. Each shuffle is one "cascade":
   a single trigger event and the chain of reassignments the system tried
   in response. We model 4 kinds of nodes in the cascade:
     - "fill"     : a person was assigned to a previously-empty slot
     - "swap"     : a person was removed (taken to fill a higher-priority gap)
                    AND someone else was added to backfill
     - "gap"      : a person was removed, and no one could be slotted in
     - "drop"     : the trigger itself — the assignment that was lost
   Each node references the task it belongs to and (for swaps) the destination
   task that the removed person moved to.
*/

const SHUFFLES = [
  {
    id: "s-2041",
    time: "14:32",
    relative: "2 min ago",
    trigger: {
      kind: "Agent unavailable",
      headline: "Sarah Chen marked unavailable",
      detail: "Called out — shift end forced to 14:30",
      actorRole: "Cabin Lead",
    },
    aiSummary: "Pulled Marcus Patel from MW1820 deicing to cover Sarah's cabin clean on MW2241 (P1, 18 min to door close). Backfilled deicing with Aisha Khan off MW3104 lavatory service — that one couldn't be backfilled, no qualified agent within 30 min of stand C04. 2 efficiency swaps not shown.",
    counters: { changed: 3, unfilled: 1, hidden: 2, totalUnassignedAfter: 1 },
    cascade: [
      {
        step: 1,
        kind: "swap",
        reason: "P1 backfill — door close in 18 min",
        task: {
          flight: "MW2241",
          name: "Cabin Cleaning",
          stand: "A12",
          window: "14:30–14:55",
          priority: "P1",
          slot: "1 of 4",
        },
        removed: { name: "Sarah Chen", role: "Cabin", note: "unavailable" },
        added: { name: "Marcus Patel", role: "Cabin", from: { flight: "MW1820", task: "Deicing" } },
      },
      {
        step: 2,
        kind: "swap",
        reason: "Refill slot vacated by step 1",
        task: {
          flight: "MW1820",
          name: "Deicing",
          stand: "C04",
          window: "14:25–14:50",
          priority: "P2",
          slot: "2 of 3",
        },
        removed: { name: "Marcus Patel", role: "Deice op", to: { flight: "MW2241", task: "Cabin Cleaning" } },
        added: { name: "Aisha Khan", role: "Deice op", from: { flight: "MW3104", task: "Lavatory Service" } },
      },
      {
        step: 3,
        kind: "gap",
        reason: "Refill slot vacated by step 2 — no candidate",
        task: {
          flight: "MW3104",
          name: "Lavatory Service",
          stand: "B07",
          window: "14:40–15:00",
          priority: "P3",
          slot: "1 of 1",
        },
        removed: { name: "Aisha Khan", role: "Service", to: { flight: "MW1820", task: "Deicing" } },
        gapReason: "No qualified agent free within 30 min of B07",
      },
    ],
  },
  {
    id: "s-2040",
    time: "14:15",
    relative: "19 min ago",
    trigger: {
      kind: "Flight delay",
      headline: "MW1305 inbound delayed +25 min",
      detail: "New ETA 14:48 · ATC ground hold ORD",
      actorRole: "Automation",
    },
    aiSummary: "Slid 4 turnaround tasks +25 min, freeing Team Echo to take an earlier window. No gaps — all reassigned within priority bounds.",
    counters: { changed: 4, unfilled: 0, hidden: 1, totalUnassignedAfter: 1 },
    cascade: [],
  },
  {
    id: "s-2039",
    time: "13:48",
    relative: "46 min ago",
    trigger: {
      kind: "Break window shifted",
      headline: "Team Bravo break moved to 14:00–14:30",
      detail: "Compliance — 6 hr continuous worked",
      actorRole: "Automation",
    },
    aiSummary: "Reassigned 6 tasks across the break gap. 2 P3 tasks could not be covered (catering load MW2890, water service MW1612) — flagged for lead to manually resolve or accept delay.",
    counters: { changed: 6, unfilled: 2, hidden: 0, totalUnassignedAfter: 3 },
    cascade: [],
  },
  {
    id: "s-2038",
    time: "13:22",
    relative: "1 hr ago",
    trigger: {
      kind: "Flight added",
      headline: "MW4421 added to manifest",
      detail: "Diverted from SJC · arriving 15:05 stand D02",
      actorRole: "Ops Control",
    },
    aiSummary: "Built a fresh 8-task turnaround from scratch, pulling from idle agents and one efficiency swap on Team Delta. All slots filled.",
    counters: { changed: 8, unfilled: 0, hidden: 1, totalUnassignedAfter: 1 },
    cascade: [],
  },
  {
    id: "s-2037",
    time: "12:55",
    relative: "1 hr ago",
    trigger: {
      kind: "Agent clocked in",
      headline: "Liam Schmidt clocked in early",
      detail: "+45 min available before scheduled shift",
      actorRole: "Automation",
    },
    aiSummary: "Slotted Liam into 3 open lavatory tasks, releasing Priya Iyer to cover a P2 fueling that was at risk.",
    counters: { changed: 3, unfilled: 0, hidden: 0, totalUnassignedAfter: 1 },
    cascade: [],
  },
  {
    id: "s-2036",
    time: "12:30",
    relative: "2 hr ago",
    trigger: {
      kind: "Stand change",
      headline: "MW0944 reassigned A05 → B11",
      detail: "Stand A05 closed — FOD on apron",
      actorRole: "Ops Control",
    },
    aiSummary: "Reassigned all 5 MW0944 turn tasks to agents nearer B11. 1 efficiency swap on Team Alpha. No gaps.",
    counters: { changed: 5, unfilled: 0, hidden: 1, totalUnassignedAfter: 1 },
    cascade: [],
  },
];

window.SHUFFLES = SHUFFLES;
