// Captain Starling of the Unlikely Venture (January, tournament only, giftOnly,
// docs/plans/monthly/03-january.md §2): the Meridian Cup's boss on the legend
// dial. Irregular misfits and Foundry hardware for her crew.

import type { Deck } from "../../cardTypes.ts";
import { flowerSeller, cabDriver, theMudlark, bakerStreetIrregular, hiawatha } from "../families/irregulars.ts";
import { boilerHand, riveter, steamHammer, foremanGudgeon, brassCog, sabotage } from "../families/foundry.ts";
import { captainStarling } from "../aetherVoyage.ts";

export const captainStarlingsDeck: Deck = [
  { card: captainStarling, quantity: 1 },
  { card: flowerSeller, quantity: 2 },
  { card: theMudlark, quantity: 2 },
  { card: cabDriver, quantity: 2 },
  { card: bakerStreetIrregular, quantity: 2 },
  { card: hiawatha, quantity: 1 },
  { card: boilerHand, quantity: 2 },
  { card: riveter, quantity: 2 },
  { card: steamHammer, quantity: 2 },
  { card: foremanGudgeon, quantity: 1 },
  { card: brassCog, quantity: 2 },
  { card: sabotage, quantity: 1 },
];
