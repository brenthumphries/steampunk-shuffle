// UX baseline (2026-12-06): a patron row opens a sheet; only its Sit down starts
// the match, and Bar bet sits beside it rather than interposing (PT-21).

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Opponent } from "../../../src/pub/opponents.ts";
import { mountPubHubScreen } from "../../../src/ui/pubHubScreen.ts";

let teardown: (() => void) | undefined;
beforeEach(() => localStorage.clear());
afterEach(() => teardown?.());

function mount(onStartMatch: (o: Opponent, staked: string | null) => void): HTMLElement {
  const root = document.createElement("div");
  document.body.appendChild(root);
  teardown = mountPubHubScreen(root, {
    deckName: "The Village Constable",
    playerName: "Sara",
    onRenamePlayer: () => {},
    onBuildDeck: () => {},
    onStartMatch,
    onOpenTournaments: () => {},
    onOpenBackRoom: () => {},
    onOpenSaveData: () => {},
    onOpenHouseRules: () => {},
  });
  return root;
}

function row(root: HTMLElement, name: string): HTMLElement {
  return root.querySelector<HTMLElement>(`.patron-row[aria-label="${name}"]`)!;
}

describe("patron sheet", () => {
  it("opens on a row tap without starting the match, and Sit down starts it", () => {
    const start = vi.fn();
    const root = mount(start);
    row(root, "Constable Tobias Mudd").click();
    expect(start).not.toHaveBeenCalled();
    const sheet = root.querySelector('[role="dialog"].patron-sheet');
    expect(sheet?.getAttribute("aria-label")).toBe("Constable Tobias Mudd");
    sheet!.querySelector<HTMLButtonElement>('button[aria-label="Sit down with Constable Tobias Mudd"]')!.click();
    expect(start).toHaveBeenCalledWith(expect.objectContaining({ name: "Constable Tobias Mudd" }), null);
  });

  it("closes on Not now and on a tap outside the sheet", () => {
    const root = mount(vi.fn());
    row(root, "Old Nell Ashby").click();
    [...root.querySelectorAll<HTMLButtonElement>(".patron-sheet button")].find((b) => b.textContent === "Not now")!.click();
    expect(root.querySelector(".patron-sheet")).toBeNull();
    row(root, "Old Nell Ashby").click();
    root.querySelector<HTMLElement>(".sheet-scrim")!.click();
    expect(root.querySelector(".patron-sheet")).toBeNull();
  });

  it("offers Bar bet only once it is unlocked and something is stakeable", () => {
    const root = mount(vi.fn());
    row(root, "Constable Tobias Mudd").click();
    expect(root.querySelector(".patron-sheet")!.textContent).not.toContain("Bar bet");
    teardown?.();

    localStorage.setItem(
      "steampunk-shuffle:pub-state",
      JSON.stringify({ checks: 0, totalWins: 3, opponents: {}, collection: ["charlotte"], lastDailyBonusDate: null, lastLostAndFoundDate: null, pawnedCards: [] }),
    );
    const again = mount(vi.fn());
    row(again, "Constable Tobias Mudd").click();
    [...again.querySelectorAll<HTMLButtonElement>(".patron-sheet button")].find((b) => b.textContent === "Bar bet")!.click();
    expect(again.querySelector(".patron-sheet")).toBeNull();
    expect(again.textContent).toContain("Stake a card against Constable Tobias Mudd?");
  });
});
