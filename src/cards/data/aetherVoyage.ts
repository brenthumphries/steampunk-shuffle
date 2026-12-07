// The Aether Voyage (January, docs/plans/monthly/03-january.md §2-§3): the two
// visitors' signature legendaries, the Unlikely Venture's captain (tournament
// only, giftOnly), and four event cards. Event cards, so they sit outside
// ALL_CARDS (./eventCards.ts) and reach the game through ACQUIRABLE_CARDS_BY_ID.
//
// Judgment calls, flagged in docs/logs/2026-12-01.md:
// - The Quadrantids' "each player draws 1 / each player's lowest face-up card
//   gets +1" and Aquarius's "each player returns their lowest face-up card"
//   are scoped to the controller (the engine has no per-player draw, and a
//   Location's "each" pool is combined; see src/cards/data/README.md's
//   "Known engine-schema gaps"). Same precedent as Sagittarius (almanack.ts).

import type { Card } from "../cardTypes.ts";

// --- Visitors and boss -------------------------------------------------------

export const carolineHerschel: Card = {
  id: "caroline-herschel",
  rarity: "legendary",
  faces: [
    {
      name: "Caroline Herschel",
      type: "character",
      family: "irregulars",
      points: 2,
      keywords: { elusive: true },
      abilities: [{ trigger: "onPlay", effects: [{ effect: "draw", amount: 2 }] }],
      flavor: "Swept the sky every clear night for years. Found eight comets and most of her brother's spectacles.",
      artId: "caroline-herschel",
    },
  ],
};

// Two-faced (design.md §5.10), the Jekyll / Hyde shape: faces[0] is the front
// and the only face that counts for deck legality; faces[1] is the Returned
// man. The back face is a plain Elusive body, so it has no ability.
export const timeTraveller: Card = {
  id: "time-traveller",
  rarity: "legendary",
  faces: [
    {
      name: "The Time Traveller",
      type: "character",
      family: "foundry",
      points: 2,
      keywords: { persist: true },
      abilities: [{ trigger: "onPlay", effects: [{ effect: "draw", amount: 1 }] }],
      flavor: "Left Richmond on a Thursday.",
      artId: "time-traveller",
    },
    {
      name: "The Traveller, Returned",
      type: "character",
      family: "foundry",
      points: 5,
      keywords: { elusive: true },
      flavor: "Back the same Thursday, a great deal older and missing a slipper.",
      artId: "time-traveller-returned",
    },
  ],
};

// Tournament-only and giftOnly (a fan allusion to A Starstruck Odyssey): the
// Meridian Cup's boss. A public build never seats him or pays him out.
export const captainStarling: Card = {
  id: "captain-starling",
  rarity: "legendary",
  giftOnly: true,
  faces: [
    {
      name: "Captain Starling",
      type: "character",
      family: "irregulars",
      points: 4,
      keywords: { elusive: true },
      abilities: [
        {
          trigger: "onPlay",
          effects: [
            { effect: "return", target: { side: "self", count: 1 } },
            { effect: "draw", amount: 1 },
          ],
        },
      ],
      flavor: "One ship, six misfits, no money, a great deal of trouble. She wouldn't swap a single one of them.",
      artId: "captain-starling",
    },
  ],
};

// --- Event cards (03-january.md §3) -----------------------------------------

// Giftonly: the crew's very small robot, a fan allusion. Handed over by the
// pack's own rules only in a gift build; never in a public build's pools.
export const aVerySmallRobot: Card = {
  id: "a-very-small-robot",
  rarity: "common",
  giftOnly: true,
  faces: [
    {
      name: "A Very Small Robot",
      type: "character",
      family: "foundry",
      points: 1,
      keywords: { friend: 2 },
      flavor: "Insists it is a member of the crew. Nobody at the Bridge has argued.",
      artId: "a-very-small-robot",
    },
  ],
};

// The controller's draw and lowest-card buff (see the header on "each player").
export const theQuadrantids: Card = {
  id: "the-quadrantids",
  rarity: "uncommon",
  faces: [
    {
      name: "SHOOTING STARS OVER LONDON",
      type: "headline",
      family: "neutral",
      points: 0,
      abilities: [
        {
          trigger: "onPlay",
          effects: [
            { effect: "draw", amount: 1 },
            { effect: "buff", target: { side: "self", filter: { lowestPoints: true } }, amount: 1 },
          ],
        },
      ],
      flavor: "Astronomers delighted. Cabmen distracted.",
      artId: "the-quadrantids",
    },
  ],
};

export const greenwichTimeBall: Card = {
  id: "greenwich-time-ball",
  rarity: "uncommon",
  faces: [
    {
      name: "The Greenwich Time Ball",
      type: "gadget",
      family: "neutral",
      points: 1,
      keywords: { persist: true },
      abilities: [{ trigger: "onPlay", effects: [{ effect: "draw", amount: 1 }] }],
      flavor: "Drops at one o'clock exactly, every day since 1833. Sir Charles sets the bar clock by it, then corrects it.",
      artId: "greenwich-time-ball",
    },
  ],
};

// The house Location of the Meridian Cup (tournaments.ts). Continuous, so it
// reads the printed points of each Character it buffs (see matchesFilter's
// call site in matchEngine.ts).
export const theGrandOrrery: Card = {
  id: "the-grand-orrery",
  rarity: "rare",
  faces: [
    {
      name: "The Grand Orrery",
      type: "location",
      family: "neutral",
      points: 0,
      abilities: [{ trigger: "continuous", effects: [{ effect: "buff", target: { side: "each", filter: { cardType: "character", maxPoints: 2 } }, amount: 1 }] }],
      flavor: "Every planet in its place, and one extra that Sir Charles won't explain.",
      artId: "the-grand-orrery",
    },
  ],
};

export const aetherVoyageVisitorCards: Card[] = [carolineHerschel, timeTraveller, captainStarling];
export const aetherVoyageEventCards: Card[] = [aVerySmallRobot, theQuadrantids, greenwichTimeBall, theGrandOrrery];
export const aetherVoyageCards: Card[] = [...aetherVoyageVisitorCards, ...aetherVoyageEventCards];
