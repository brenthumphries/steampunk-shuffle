// The Time Traveller (January visitor, Foundry + Salon, docs/plans/monthly/
// 03-january.md §2): seasoned dial. Foundry bodies and the Salon's parlour
// trade around his two-faced card; his back face is the Elusive 5-pointer.

import type { Deck } from "../../cardTypes.ts";
import { apprenticeFitter, boilerHand, riveter, brassCog, steamHammer, foremanGudgeon, differenceEngine } from "../families/foundry.ts";
import { parlourGuest, amateurSleuth, bramwell, banshee, theHypnofrog, afternoonTea } from "../families/salon.ts";
import { timeTraveller } from "../aetherVoyage.ts";

export const timeTravellersDeck: Deck = [
  { card: timeTraveller, quantity: 1 },
  { card: apprenticeFitter, quantity: 1 },
  { card: boilerHand, quantity: 2 },
  { card: riveter, quantity: 2 },
  { card: brassCog, quantity: 2 },
  { card: steamHammer, quantity: 1 },
  { card: foremanGudgeon, quantity: 1 },
  { card: differenceEngine, quantity: 1 },
  { card: parlourGuest, quantity: 2 },
  { card: amateurSleuth, quantity: 2 },
  { card: bramwell, quantity: 2 },
  { card: banshee, quantity: 1 },
  { card: theHypnofrog, quantity: 1 },
  { card: afternoonTea, quantity: 1 },
];
