// The Aether Voyage (January 1-31, docs/plans/monthly/03-january.md §1-§7):
// Caroline Herschel arrives on the 1st, the Time Traveller on the 10th and
// Captain Starling (tournament-only, giftOnly) on the 20th, when the Meridian
// Cup opens. Moon Water is handed over from the 1st and Aquarius from the 20th.
// The sleeve is Starfield, earned with three wins inside the window. Captain
// Starling and the crew's very small robot are fan allusions (giftOnly).

import type { SeasonalEvent } from "../seasonalEvents.ts";

export const AETHER_VOYAGE = {
  id: "aether-voyage",
  name: "The Aether Voyage",
  window: { start: { month: 1, day: 1 }, end: { month: 1, day: 31 } },
  visitors: [
    { opponentId: "caroline-herschel", arrives: { month: 1, day: 1 } },
    { opponentId: "time-traveller", arrives: { month: 1, day: 10 } },
    // Tournament-only (Opponent.tournamentOnly): listed so the Moriarty line can react to him from Jan 20.
    { opponentId: "captain-starling", arrives: { month: 1, day: 20 } },
  ],
  tournaments: ["meridian-cup"],
  // Lost & Found and Pawnbroker rolls while live. The robot is a gift and never rolls.
  cardPool: ["the-quadrantids", "greenwich-time-ball", "the-grand-orrery", "moon-water", "almanack-aquarius"],
  minWins: 3,
  arrivalGifts: [
    {
      id: "moon-water-on-the-sill",
      cardIds: [{ id: "moon-water", qty: 1 }],
      from: { month: 1, day: 1 },
      line: "Pixie says to leave this on the windowsill next full moon. I've asked what it does. She says 'wait'.",
    },
    {
      id: "almanack-seller",
      cardIds: [{ id: "almanack-aquarius", qty: 1 }],
      from: { month: 1, day: 20 },
      line: "The almanack-seller's been. Water-bearer. He spilled some.",
    },
  ],
  almanackIds: ["almanack-aquarius"],
  tarotIds: ["tarot-the-emperor", "tarot-the-star"],
  covenCardIds: ["moon-water"],
  sleeveId: "sleeve-starfield",
  banner: "Clear skies over the Bridge. Miss Herschel's telescope is in the yard, and something has come through the cellar wall.",
  dressing: {
    taproomArtId: "background-the-taproom-aether-voyage",
    lockedHint: "Travellers on the cellar stairs, from further off than usual. Win a few hands first, and I'll introduce you.",
    sirCharlesLines: [
      "Happy New Year. The cellar door had several. I picked one.",
      "Miss Herschel found a comet from the yard. I've asked her to stop finding things on my roof.",
      { text: "There's an aether-ship in the cellar. Its crew have promised to pay for the wall.", giftOnly: true },
    ],
    lineOverrides: [
      { opponentId: "lovelace", line: "He says the Analytical Engine gets built, in his time. He won't say whether it works.", whenArrived: "time-traveller" },
      { opponentId: "shelley", line: "A man who went to the future and came back worse for it. I could have told him.", whenArrived: "time-traveller" },
      { opponentId: "moriarty", line: "Six of them in that ship and not one with a plan. I'm almost envious.", from: { month: 1, day: 20 }, giftOnly: true },
    ],
  },
} satisfies SeasonalEvent;
