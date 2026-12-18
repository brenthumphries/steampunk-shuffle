// The unified export/import blob (plan step 2.6, design.md §12.4).

import { beforeEach, describe, expect, it } from "vitest";

import { ALL_CARDS } from "../../../src/cards/data/index.ts";
import { addCopy, createEmptySlots } from "../../../src/decks/deckSlots.ts";
import { loadDeckSlotsState, saveDeckSlotsState } from "../../../src/decks/deckStorage.ts";
import { defaultPubState, loadPubState, recordPickupResult, savePubState } from "../../../src/pub/pubState.ts";
import { storageKey } from "../../../src/save/storageKey.ts";
import { applySaveFile, buildSaveFile } from "../../../src/save/saveFile.ts";
import { defaultTournamentState, loadTournamentState } from "../../../src/tournaments/tournamentState.ts";
import { defaultTutorialState, loadTutorialState, markTutorialCompleted, saveTutorialState } from "../../../src/tutorial/tutorialState.ts";
import { defaultAudioState, loadAudioState, saveAudioState } from "../../../src/audio/audioState.ts";
import { defaultPlayerState, loadPlayerState, savePlayerState } from "../../../src/player/playerState.ts";

beforeEach(() => {
  localStorage.clear();
});

describe("buildSaveFile", () => {
  it("gathers defaults from all four stores when nothing is saved", () => {
    const file = buildSaveFile(new Date("2026-01-01T00:00:00Z"));
    expect(file.version).toBe(2);
    expect(file.pub).toEqual(defaultPubState());
    expect(file.tournament).toEqual(defaultTournamentState());
    expect(file.activeMatch).toBeNull();
    expect(file.tutorial).toEqual(defaultTutorialState());
    expect(file.audio).toEqual(defaultAudioState());
    expect(file.player).toEqual(defaultPlayerState());
  });

  it("reflects real edits made through each store", () => {
    const { next } = recordPickupResult(defaultPubState(), "constable-tobias-mudd", "regular", null, "win", new Date());
    savePubState(next);
    const slots = createEmptySlots();
    slots[0] = addCopy(slots[0]!, ALL_CARDS[0]!);
    saveDeckSlotsState({ slots, selectedIndex: 0 });

    const file = buildSaveFile();
    expect(file.pub.checks).toBeGreaterThan(0);
    expect(file.deckSlots.slots[0]!.entries).toEqual([{ cardId: ALL_CARDS[0]!.id, quantity: 1 }]);
  });
});

describe("applySaveFile / buildSaveFile round trip", () => {
  it("restores everything from an exported blob after clearing storage", () => {
    const { next } = recordPickupResult(defaultPubState(), "constable-tobias-mudd", "regular", null, "win", new Date());
    savePubState(next);
    const slots = createEmptySlots();
    slots[0] = addCopy(slots[0]!, ALL_CARDS[0]!);
    saveDeckSlotsState({ slots, selectedIndex: 0 });
    saveTutorialState(markTutorialCompleted(defaultTutorialState()));
    saveAudioState({ muted: true });
    savePlayerState({ name: "Constance", dedicationSeen: true });

    const exported = buildSaveFile();

    localStorage.clear();
    expect(loadPubState()).toEqual(defaultPubState());

    const result = applySaveFile(JSON.parse(JSON.stringify(exported)));
    expect(result.ok).toBe(true);
    expect(loadPubState()).toEqual(exported.pub);
    expect(loadDeckSlotsState()).toEqual(exported.deckSlots);
    expect(loadTournamentState()).toEqual(exported.tournament);
    expect(loadTutorialState()).toEqual(exported.tutorial);
    expect(loadTutorialState().completed).toBe(true);
    expect(loadAudioState()).toEqual({ muted: true });
    expect(loadPlayerState()).toEqual({ name: "Constance", dedicationSeen: true });
  });

  it("carries opened letters through export and import (design.md §17.6)", () => {
    savePubState({ ...defaultPubState(), lettersOpened: { fixture: [2027] } });
    const exported = buildSaveFile();
    localStorage.clear();
    expect(applySaveFile(JSON.parse(JSON.stringify(exported))).ok).toBe(true);
    expect(loadPubState().lettersOpened).toEqual({ fixture: [2027] });
  });

  it("a save from before letters loads with none opened", () => {
    const { lettersOpened: _omit, ...old } = defaultPubState();
    localStorage.setItem(storageKey("pub-state"), JSON.stringify(old));
    expect(loadPubState().lettersOpened).toEqual({});
  });

  it("rejects a file that isn't a save at all", () => {
    expect(applySaveFile({ hello: "world" }).ok).toBe(false);
    expect(applySaveFile(null).ok).toBe(false);
    expect(applySaveFile("just a string").ok).toBe(false);
    expect(applySaveFile(42).ok).toBe(false);
  });
});
