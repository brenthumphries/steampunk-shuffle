// Caroline Herschel (January visitor, Irregulars + Foundry, docs/plans/
// monthly/03-january.md §2): seasoned dial. Cheap Irregular street trade and
// Foundry bodies behind her own Draw 2 and Elusive.

import type { Deck } from "../../cardTypes.ts";
import { flowerSeller, cabDriver, theMudlark, bakerStreetIrregular, telegraphBoy, hiawatha, nellsBasket } from "../families/irregulars.ts";
import { riveter, brassCog, steamHammer, foremanGudgeon, differenceEngine } from "../families/foundry.ts";
import { carolineHerschel } from "../aetherVoyage.ts";

export const carolineHerschelsDeck: Deck = [
  { card: carolineHerschel, quantity: 1 },
  { card: theMudlark, quantity: 2 },
  { card: flowerSeller, quantity: 1 },
  { card: cabDriver, quantity: 2 },
  { card: bakerStreetIrregular, quantity: 2 },
  { card: telegraphBoy, quantity: 2 },
  { card: hiawatha, quantity: 1 },
  { card: nellsBasket, quantity: 1 },
  { card: steamHammer, quantity: 2 },
  { card: foremanGudgeon, quantity: 2 },
  { card: differenceEngine, quantity: 1 },
  { card: riveter, quantity: 2 },
  { card: brassCog, quantity: 1 },
];
