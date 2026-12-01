// Caroline Herschel (January visitor, Irregulars + Foundry, docs/plans/
// monthly/03-january.md §2): seasoned dial. Cheap Irregular street trade and
// Foundry bodies behind her own Draw 2 and Elusive.

import type { Deck } from "../../cardTypes.ts";
import { flowerSeller, cabDriver, theMudlark, bakerStreetIrregular, hiawatha, nellsBasket, anonymousTip, goodNewsEverybody } from "../families/irregulars.ts";
import { apprenticeFitter, boilerHand, riveter, brassCog } from "../families/foundry.ts";
import { carolineHerschel } from "../aetherVoyage.ts";

export const carolineHerschelsDeck: Deck = [
  { card: carolineHerschel, quantity: 1 },
  { card: flowerSeller, quantity: 2 },
  { card: theMudlark, quantity: 2 },
  { card: cabDriver, quantity: 2 },
  { card: bakerStreetIrregular, quantity: 2 },
  { card: hiawatha, quantity: 1 },
  { card: nellsBasket, quantity: 1 },
  { card: anonymousTip, quantity: 1 },
  { card: goodNewsEverybody, quantity: 1 },
  { card: apprenticeFitter, quantity: 2 },
  { card: boilerHand, quantity: 2 },
  { card: riveter, quantity: 2 },
  { card: brassCog, quantity: 1 },
];
