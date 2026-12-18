// Devoted (design.md §5.18).

import { describe, expect, it } from "vitest";

import { devotedNudge } from "../../../src/ai/aiOpponent.ts";
import { devotedPartnerErrors, validateCard } from "../../../src/cards/cardValidator.ts";
import type { Card } from "../../../src/cards/cardTypes.ts";
import { createMatch, effectivePoints, playTurn, type MatchState, type PlayerId } from "../../../src/engine/matchEngine.ts";
import { bondsOnBoard } from "../../../src/ui/bondThreads.ts";
import { abilityLines, keywordChips } from "../../../src/ui/cardText.ts";
import { makeCard, orderedDeck } from "./fixtures/helpers.ts";

const partner = makeCard({ name: "Partner fixture", points: 2 });
const devotedCard = makeCard({ name: "Devoted fixture", points: 3, keywords: { devoted: { partner: partner.id, amount: 2 } } });

function newState(): MatchState {
  const filler = makeCard({ name: "Filler", points: 1 });
  return createMatch(orderedDeck([filler, filler, filler]), orderedDeck([filler, filler, filler]), { seed: 1, shuffle: false, leader: "A" });
}

let n = 0;
function put(state: MatchState, side: PlayerId, card: Card, faceUp = true) {
  n += 1;
  const bc = { instanceId: `bc-${n}`, card, faceIndex: 0 as const, faceUp, bonusPoints: 0 };
  state.players[side].board.push(bc);
  return bc;
}

describe("Devoted points", () => {
  it("is worth the bonus while a face-up partner is on the same side", () => {
    const state = newState();
    const d = put(state, "A", devotedCard);
    expect(effectivePoints(state, "A", d)).toBe(3);
    put(state, "A", partner);
    expect(effectivePoints(state, "A", d)).toBe(5);
  });

  it("ends when the partner leaves", () => {
    const state = newState();
    const d = put(state, "A", devotedCard);
    put(state, "A", partner);
    state.players.A.board.pop();
    expect(effectivePoints(state, "A", d)).toBe(3);
  });

  it("gets nothing while the partner is face-down", () => {
    const state = newState();
    const d = put(state, "A", devotedCard);
    put(state, "A", partner, false);
    expect(effectivePoints(state, "A", d)).toBe(3);
  });

  it("gets nothing from a partner on the other side", () => {
    const state = newState();
    const d = put(state, "A", devotedCard);
    put(state, "B", partner);
    expect(effectivePoints(state, "A", d)).toBe(3);
  });

  it("is one-directional: the partner gains nothing", () => {
    const state = newState();
    put(state, "A", devotedCard);
    const p = put(state, "A", partner);
    expect(effectivePoints(state, "A", p)).toBe(2);
  });

  it("does not stack per copy of the partner", () => {
    const state = newState();
    const d = put(state, "A", devotedCard);
    put(state, "A", partner);
    put(state, "A", partner);
    expect(effectivePoints(state, "A", d)).toBe(5);
  });

  it("a face-down Devoted card scores nothing", () => {
    const state = newState();
    const d = put(state, "A", devotedCard, false);
    put(state, "A", partner);
    expect(effectivePoints(state, "A", d)).toBe(0);
  });
});

describe("Devoted as a keyword", () => {
  it("a hasKeyword: devoted filter flips only Devoted cards", () => {
    const hunter = makeCard({
      name: "Devoted hunter",
      type: "scheme",
      points: 0,
      abilities: [{ trigger: "onPlay", effects: [{ effect: "flip", target: { side: "opponent", filter: { hasKeyword: "devoted" } } }] }],
    });
    const aPad = makeCard({ name: "A pad", points: 1 });
    const deckB = [partner, devotedCard, makeCard({ name: "B pad", points: 1 })];
    const deckA = [aPad, hunter];
    let state = createMatch(orderedDeck(deckA), orderedDeck(deckB), { seed: 1, shuffle: false, leader: "B" });
    const play = (id: PlayerId, card: Card) => {
      state = playTurn(state, id, state.players[id].hand.find((c) => c.card.id === card.id)!.instanceId);
    };
    play("B", partner);
    play("A", aPad);
    play("B", devotedCard);
    play("A", hunter);
    expect(state.players.B.board.map((bc) => [bc.card.id, bc.faceUp])).toEqual([[partner.id, true], [devotedCard.id, false]]);
    expect(validateCard(hunter).errors).toEqual([]);
  });

  it("validates its shape", () => {
    expect(validateCard(devotedCard).errors).toEqual([]);
    const bad = (devoted: unknown) => validateCard({ ...devotedCard, faces: [{ ...devotedCard.faces[0], keywords: { devoted } }] }).errors;
    expect(bad({ partner: "", amount: 1 })).not.toEqual([]);
    expect(bad({ partner: "x", amount: 0 })).not.toEqual([]);
    expect(bad("x")).not.toEqual([]);
  });

  it("devotedPartnerErrors flags a partner id that is not a card, and passes one that is", () => {
    expect(devotedPartnerErrors([devotedCard, partner])).toEqual([]);
    expect(devotedPartnerErrors([devotedCard])).toHaveLength(1);
  });

  it("shows a chip and a reminder naming the partner (falls back to the id outside the registry)", () => {
    expect(keywordChips(devotedCard.faces[0])).toContain("Devoted +2");
    expect(abilityLines(devotedCard.faces[0])).toEqual([`(Worth 2 more while ${partner.id} is face-up on your side.)`]);
  });

  it("bondsOnBoard pairs a face-up Devoted card with its face-up partner only", () => {
    const state = newState();
    const d = put(state, "A", devotedCard);
    const p = put(state, "A", partner, false);
    expect(bondsOnBoard(state.players.A.board)).toEqual([]);
    p.faceUp = true;
    expect(bondsOnBoard(state.players.A.board)).toEqual([{ devotedId: d.instanceId, partnerId: p.instanceId }]);
  });
});

describe("Devoted AI nudge", () => {
  it("values a Devoted card in hand when its partner is face-up, and the partner when the Devoted card is", () => {
    const state = newState();
    expect(devotedNudge(devotedCard, state, "A")).toBe(0);
    expect(devotedNudge(partner, state, "A")).toBe(0);
    put(state, "A", partner);
    expect(devotedNudge(devotedCard, state, "A")).toBe(2);
    state.players.A.board.pop();
    put(state, "A", devotedCard);
    expect(devotedNudge(partner, state, "A")).toBe(2);
    put(state, "A", partner);
    // Once the bond is live there is nothing left to gain from another copy.
    expect(devotedNudge(partner, state, "A")).toBe(0);
  });

  it("ignores a bond on the other side", () => {
    const state = newState();
    put(state, "B", partner);
    expect(devotedNudge(devotedCard, state, "A")).toBe(0);
  });
});
