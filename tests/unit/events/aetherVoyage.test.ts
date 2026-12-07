// The Aether Voyage (January, docs/plans/monthly/03-january.md §2-§7, J-C):
// the pack's dates as the real registry sees them, the visitors and the boss,
// the arrival gifts, the sleeve, the Meridian Cup in both editions, and the
// cards. The public-edition seat count is the one the plan could not give
// (only four Seasoned exist), see MERIDIAN_CUP_PUBLIC_FILLER_ID.

import { beforeEach, describe, expect, it, vi } from "vitest";

import { validateCard } from "../../../src/cards/cardValidator.ts";
import { ALL_CARDS } from "../../../src/cards/data/index.ts";
import { EVENT_CARDS_BY_ID } from "../../../src/cards/data/eventCards.ts";
import { aetherVoyageCards } from "../../../src/cards/data/aetherVoyage.ts";
import { covenCards } from "../../../src/cards/data/families/coven.ts";
import { almanackCards } from "../../../src/cards/data/almanack.ts";
import { KNOWN_DECKS } from "../../../src/cards/data/decks/index.ts";
import { validateDeck } from "../../../src/cards/deckValidator.ts";
import { grantArrivalGifts } from "../../../src/events/arrivals.ts";
import { AETHER_VOYAGE } from "../../../src/events/packs/aetherVoyage.ts";
import { activeEvents, eventSirCharlesLines, isVisitorInTown, SEASONAL_EVENTS } from "../../../src/events/seasonalEvents.ts";
import { ACQUIRABLE_CARDS_BY_ID, acquirablePoolFor } from "../../../src/pub/acquirableCards.ts";
import { OPPONENTS, OPPONENTS_BY_ID, tonightsPatrons } from "../../../src/pub/opponents.ts";
import { countInCollection, defaultPubState, type PubState } from "../../../src/pub/pubState.ts";
import { migratedLedger } from "../../../src/save/ledger.ts";
import { SLEEVE_STARFIELD, resolveSleeve } from "../../../src/cosmetics/sleeves.ts";
import { awardSleeves, recordEventWin, SLEEVE_WINS_REQUIRED } from "../../../src/cosmetics/sleeveAward.ts";
import { createBracket } from "../../../src/tournaments/bracket.ts";
import { resolveHouseLocation } from "../../../src/tournaments/houseLocation.ts";
import { resolveFixedPrize, resolvePrize, FALLBACK_PRIZE_CHECKS } from "../../../src/tournaments/prizes.ts";
import { isTournamentListed, MERIDIAN_CUP_FIELD_IDS, MERIDIAN_CUP_PUBLIC_FILLER_ID, TOURNAMENTS_BY_ID, type Tournament } from "../../../src/tournaments/tournaments.ts";
import { ALL_CARDS as CARDS } from "../../../src/cards/data/index.ts";

const day = (year: number, month: number, date: number) => new Date(year, month - 1, date);
const fresh = (firstLaunch = "2026-12-30"): PubState => ({ ...defaultPubState(), ledger: migratedLedger(firstLaunch) });
const patronIds = (wins: number, date: Date): string[] => tonightsPatrons(wins, date).map((o) => o.id);
const meridian = (): Tournament => TOURNAMENTS_BY_ID.get("meridian-cup")!;

beforeEach(() => {
  localStorage.clear();
  vi.unstubAllEnvs();
});

describe("the pack's window and registry", () => {
  it("runs Jan 1-31 and is registered once", () => {
    expect(SEASONAL_EVENTS.filter((e) => e.id === "aether-voyage")).toEqual([AETHER_VOYAGE]);
    expect(activeEvents(day(2026, 12, 31)).map((e) => e.id)).not.toContain("aether-voyage");
    expect(activeEvents(day(2026, 1, 1)).map((e) => e.id)).toContain("aether-voyage");
    expect(activeEvents(day(2026, 1, 31)).map((e) => e.id)).toContain("aether-voyage");
    expect(activeEvents(day(2026, 2, 1)).map((e) => e.id)).not.toContain("aether-voyage");
    expect(AETHER_VOYAGE.minWins).toBe(3);
  });

  it("keeps every card and line date inside January and names the sleeve", () => {
    for (const visitor of AETHER_VOYAGE.visitors) expect(visitor.arrives.month).toBe(1);
    for (const gift of AETHER_VOYAGE.arrivalGifts) expect(gift.from?.month).toBe(1);
    expect(AETHER_VOYAGE.sleeveId).toBe("sleeve-starfield");
    expect(AETHER_VOYAGE.dressing.taproomArtId).toBe("background-the-taproom-aether-voyage");
  });

  it("registers the Starfield sleeve against the January event", () => {
    expect(SLEEVE_STARFIELD).toEqual({ id: "sleeve-starfield", name: "Starfield", artId: "sleeve-starfield", source: { kind: "event", eventId: "aether-voyage" } });
    expect(resolveSleeve("sleeve-starfield", ["sleeve-starfield"]).id).toBe("sleeve-starfield");
  });

  it("gives every January card a validating shape and a registered id", () => {
    for (const card of [...aetherVoyageCards, ...covenCards.filter((c) => c.id === "moon-water"), ...almanackCards.filter((c) => c.id === "almanack-aquarius")]) {
      expect(validateCard(card).errors, card.id).toEqual([]);
      expect(EVENT_CARDS_BY_ID.get(card.id), card.id).toBe(card);
    }
    expect(ALL_CARDS.some((c) => c.id === "time-traveller" || c.id === "moon-water")).toBe(false);
  });

  it("gives the Time Traveller the Jekyll shape: a Persist front and an Elusive back, both 'time-traveller' art", () => {
    const card = ACQUIRABLE_CARDS_BY_ID.get("time-traveller")!;
    expect(card.faces.map((f) => f.artId)).toEqual(["time-traveller", "time-traveller-returned"]);
    expect(card.faces[0]).toMatchObject({ points: 2, keywords: { persist: true } });
    expect(card.faces[1]).toMatchObject({ points: 5, keywords: { elusive: true } });
    expect(card.faces[1]?.abilities).toBeUndefined();
  });

  it("uses the printed gift-only flags: Starling and the robot only", () => {
    expect(ACQUIRABLE_CARDS_BY_ID.get("captain-starling")?.giftOnly).toBe(true);
    expect(ACQUIRABLE_CARDS_BY_ID.get("a-very-small-robot")?.giftOnly).toBe(true);
    expect(ACQUIRABLE_CARDS_BY_ID.get("caroline-herschel")?.giftOnly).toBeUndefined();
    expect(ACQUIRABLE_CARDS_BY_ID.get("time-traveller")?.giftOnly).toBeUndefined();
  });

  it("validates every January deck and names each from the plan's families", () => {
    for (const name of ["Caroline Herschel", "The Time Traveller", "Captain Starling"]) {
      const entry = KNOWN_DECKS.find((d) => d.name === name);
      expect(entry, name).toBeDefined();
      expect(validateDeck(entry!.deck).errors, name).toEqual([]);
    }
  });
});

describe("the dates", () => {
  it("Dec 31 brings nothing", () => {
    expect(patronIds(40, day(2026, 12, 31))).not.toContain("caroline-herschel");
    expect(grantArrivalGifts(fresh("2026-12-30"), day(2026, 12, 31)).granted.map((g) => g.gift.id)).not.toContain("moon-water-on-the-sill");
  });

  it("Jan 1: Herschel is in town and the Moon Water gift is handed over once", () => {
    expect(patronIds(3, day(2026, 1, 1))).toContain("caroline-herschel");
    const first = grantArrivalGifts(fresh("2025-12-30"), day(2026, 1, 1));
    expect(first.granted.map((g) => g.gift.id)).toContain("moon-water-on-the-sill");
    expect(countInCollection(first.next.collection, "moon-water")).toBe(1);
    expect(grantArrivalGifts(first.next, day(2026, 1, 2)).granted).toEqual([]);
  });

  it("Jan 9: no Time Traveller yet; Jan 10: he is in town", () => {
    expect(patronIds(3, day(2026, 1, 9))).not.toContain("time-traveller");
    expect(patronIds(3, day(2026, 1, 10))).toContain("time-traveller");
  });

  it("Jan 20: the Meridian Cup opens, Starling is seated but not in Tonight's Patrons, and Aquarius is handed over once", () => {
    const jan20 = day(2026, 1, 20);
    expect(isTournamentListed(meridian(), false, jan20, false)).toBe(true);
    expect(meridian().isUnlocked(3, false, jan20)).toBe(true);
    expect(meridian().isUnlocked(2, false, jan20)).toBe(false);
    expect(isVisitorInTown("captain-starling", 40, jan20)).toBe(true);
    expect(patronIds(40, jan20)).not.toContain("captain-starling");
    expect(meridian().eligiblePool(OPPONENTS).map((o) => o.id)).toContain("captain-starling");

    expect(grantArrivalGifts(fresh("2025-12-30"), jan20).granted.map((g) => g.gift.id)).toContain("almanack-seller");
    const once = grantArrivalGifts(fresh("2026-01-19"), jan20);
    expect(countInCollection(once.next.collection, "almanack-aquarius")).toBe(1);
    expect(grantArrivalGifts(once.next, day(2026, 1, 25)).granted.map((g) => g.gift.id)).not.toContain("almanack-seller");
  });

  it("Jan 19: no Aquarius yet", () => {
    expect(grantArrivalGifts(fresh("2026-01-02"), day(2026, 1, 19)).granted.map((g) => g.gift.id)).not.toContain("almanack-seller");
  });

  it("Sir Charles has his January lines; the aether-ship line is a gift-edition line only", () => {
    const ship = "There's an aether-ship in the cellar. Its crew have promised to pay for the wall.";
    expect(eventSirCharlesLines(day(2026, 1, 1))).toContain("Happy New Year. The cellar door had several. I picked one.");
    expect(eventSirCharlesLines(day(2026, 1, 15))).toContain(ship);
    vi.stubEnv("VITE_EDITION", "public");
    expect(eventSirCharlesLines(day(2026, 1, 15))).not.toContain(ship);
  });

  it("Feb 1: everything is gone except what is owned: the card, the sleeve, and no Cup", () => {
    const feb1 = day(2026, 2, 1);
    expect(activeEvents(feb1)).toEqual([]);
    expect(patronIds(40, feb1)).not.toContain("caroline-herschel");
    expect(patronIds(40, feb1)).not.toContain("time-traveller");
    expect(isTournamentListed(meridian(), false, feb1, false)).toBe(false);
    expect(acquirablePoolFor(feb1).map((c) => c.id)).not.toContain("the-grand-orrery");
    expect(acquirablePoolFor(feb1).map((c) => c.id)).not.toContain("moon-water");
    const owned = { ...fresh(), collection: ["moon-water", "the-grand-orrery"], ownedSleeves: ["sleeve-the-bridge", "sleeve-starfield"] };
    expect(countInCollection(owned.collection, "moon-water")).toBe(1);
    expect(resolveSleeve("sleeve-starfield", owned.ownedSleeves).id).toBe("sleeve-starfield");
  });
});

describe("the Starfield sleeve", () => {
  it("is earned by three wins inside January, awarded once", () => {
    let pub = defaultPubState();
    for (const d of [day(2026, 1, 3), day(2026, 1, 12), day(2026, 1, 28)]) pub = recordEventWin(pub, d);
    const { next, awarded } = awardSleeves(pub);
    expect(SLEEVE_WINS_REQUIRED).toBe(3);
    expect(awarded.map((s) => s.id)).toEqual(["sleeve-starfield"]);
    expect(next.ownedSleeves).toContain("sleeve-starfield");
    expect(awardSleeves(next).awarded).toEqual([]);
  });

  it("does not count wins before or after the window", () => {
    let pub = defaultPubState();
    for (const d of [day(2025, 12, 31), day(2026, 2, 1), day(2026, 2, 2)]) pub = recordEventWin(pub, d);
    expect(awardSleeves(pub).awarded).toEqual([]);
  });

});

describe("the Meridian Cup's field", () => {
  it("is the four named seats, with the Starling full-edition field of seven", () => {
    expect(MERIDIAN_CUP_FIELD_IDS).toEqual(["caroline-herschel", "time-traveller", "captain-starling", "lovelace"]);
    const pool = meridian().eligiblePool(OPPONENTS);
    expect(pool.map((o) => o.id).sort()).toEqual(["adler", "bucket", "caroline-herschel", "captain-starling", "dickens", "lovelace", "time-traveller"].sort());
  });

  it("seats seven in the full edition, Starling always, and never throws", { timeout: 60_000 }, () => {
    for (let seed = 1; seed <= 3; seed++) {
      const bracket = createBracket(meridian(), meridian().eligiblePool(OPPONENTS), seed * 7919);
      expect(bracket.seatOpponentIds).toHaveLength(7);
      expect(bracket.seatOpponentIds).toContain("captain-starling");
      expect(bracket.seatOpponentIds).not.toContain(MERIDIAN_CUP_PUBLIC_FILLER_ID);
    }
  });

  it("seats seven in a public build without Starling, with the Regular filler in his place, and never throws", { timeout: 60_000 }, () => {
    vi.stubEnv("VITE_EDITION", "public");
    const pool = meridian().eligiblePool(OPPONENTS);
    expect(pool.map((o) => o.id)).not.toContain("captain-starling");
    expect(pool.map((o) => o.id)).toContain(MERIDIAN_CUP_PUBLIC_FILLER_ID);
    expect(pool).toHaveLength(7);
    for (let seed = 1; seed <= 3; seed++) {
      const bracket = createBracket(meridian(), pool, seed * 7919);
      expect(bracket.seatOpponentIds).toHaveLength(7);
      expect(bracket.seatOpponentIds).not.toContain("captain-starling");
      for (const id of ["caroline-herschel", "time-traveller", "lovelace"]) expect(bracket.seatOpponentIds).toContain(id);
      const filled = bracket.seatOpponentIds.filter((id) => ["bucket", "adler", "dickens", MERIDIAN_CUP_PUBLIC_FILLER_ID].includes(id));
      expect(filled).toHaveLength(4);
    }
  });

  it("is listed for the chalkboard in both editions from Jan 20, with the Grand Orrery as its house Location", () => {
    expect(resolveHouseLocation(meridian())?.id).toBe("the-grand-orrery");
    vi.stubEnv("VITE_EDITION", "public");
    expect(isTournamentListed(meridian(), false, day(2026, 1, 20), false)).toBe(true);
  });

  it("pays Starling's printed prize in the gift edition", () => {
    const pub = fresh();
    expect(resolvePrize(meridian(), CARDS, pub, 1).cardId).toBe("captain-starling");
    expect(resolvePrize(meridian(), CARDS, pub, 1).checks).toBe(150);
  });

  it("pays the fallback in a public build: Herschel's card if not owned, else 300 Checks", () => {
    vi.stubEnv("VITE_EDITION", "public");
    const notOwned = resolveFixedPrize(meridian(), []);
    expect(notOwned).toEqual({ cardId: "caroline-herschel", fellBack: true });
    const owned = resolveFixedPrize(meridian(), ["caroline-herschel"]);
    expect(owned).toEqual({ cardId: null, checks: FALLBACK_PRIZE_CHECKS, fellBack: true });
    expect(resolvePrize(meridian(), CARDS, { ...fresh(), collection: ["caroline-herschel"] }, 1).checks).toBe(FALLBACK_PRIZE_CHECKS);
  });
});

describe("the public edition", () => {
  it("drops Starling and the robot, and the gift edition keeps them", () => {
    vi.stubEnv("VITE_EDITION", "public");
    expect(patronIds(40, day(2026, 1, 20))).not.toContain("captain-starling");
    expect(EVENT_CARDS_BY_ID.has("captain-starling")).toBe(true);
    expect(acquirablePoolFor(day(2026, 1, 5)).map((c) => c.id)).not.toContain("a-very-small-robot");
  });
});

