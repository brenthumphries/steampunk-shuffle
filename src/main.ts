import "./style.css";
import type { RailNav, RailStop } from "./ui/bottomRail.ts";
import "@fontsource/cinzel/latin-700.css";
import { installButtonHaptics } from "./native/haptics.ts";
import type { Card, Deck } from "./cards/cardTypes.ts";
import { ALL_CARDS } from "./cards/data/index.ts";
import { starterDeck } from "./cards/data/decks/starterDeck.ts";
import type { Difficulty } from "./ai/aiOpponent.ts";
import type { MatchResult, MatchState } from "./engine/matchEngine.ts";
import { mountMatchScreen, type HintOptions } from "./ui/matchScreen.ts";
import { mountDeckBuilderScreen } from "./ui/deckBuilderScreen.ts";
import { mountPubHubScreen, type PendingReveal } from "./ui/pubHubScreen.ts";
import { mountTournamentsScreen } from "./ui/tournamentsScreen.ts";
import { mountBracketScreen, type BracketOutcome } from "./ui/bracketScreen.ts";
import { mountAcquisitionScreen } from "./ui/acquisitionScreen.ts";
import { mountSaveScreen } from "./ui/saveScreen.ts";
import { mountLedgerShelfScreen } from "./ui/ledgerShelfScreen.ts";
import { mountReceiveLedgerScreen } from "./ui/receiveLedgerScreen.ts";
import { initIncomingFiles, setIncomingLedgerHandler } from "./native/incomingFile.ts";
import { loadRegistry, markCellarNoticeShown, peekCellarNotice } from "./save/ledgers.ts";
import { mountHouseRulesScreen } from "./ui/houseRulesScreen.ts";
import { mountTutorialRewardScreen } from "./ui/tutorialRewardScreen.ts";
import { mountDedicationScreen } from "./ui/dedicationScreen.ts";
import { currentIntroEnvironment, introShouldPlay, mountIntroScreen } from "./ui/introScreen.ts";
import { computeLegality, slotToDeck } from "./decks/deckSlots.ts";
import { deckCardsById } from "./decks/cardCatalog.ts";
import { today } from "./events/eventClock.ts";
import { dueBanner, giftLine, grantArrivalGifts, markBannerSeen, updateHostsMet, type DueGift } from "./events/arrivals.ts";
import { ledgerAfterPickup, ledgerAfterTournamentEnd, ledgerAfterTournamentMatch, recordCardAcquired, recordCardPlay, recordChecksEarned, registerLaunch, type Ledger } from "./save/ledger.ts";
import { loadDeckSlotsState, saveDeckSlotsState, seedStarterDeckIfMissing } from "./decks/deckStorage.ts";
import { OPPONENTS, OPPONENTS_BY_ID, type Opponent } from "./pub/opponents.ts";
import { ACQUIRABLE_CARDS_BY_ID } from "./pub/acquirableCards.ts";
import { applyTournamentPayout, deductChecks, grantChecks, loadPubState, localDateKey, recordPickupResult, recordTournamentMatchResult, savePubState, type PubState } from "./pub/pubState.ts";
import { resolveBarBet } from "./pub/barBet.ts";
import { applyWinOmen, barBetInsuranceAvailable, markOneShotUsed, openingHandExtra, winOmenBonus } from "./booth/omens.ts";
import { mountAdventScreen } from "./ui/adventScreen.ts";
import { liveAdvent } from "./events/advent.ts";
import { mountBoothScreen } from "./ui/boothScreen.ts";
import { PIXIE_HOST_ID } from "./booth/booth.ts";
import { mountLetterAlbumScreen } from "./ui/letterAlbumScreen.ts";
import { albumEntries, markLetterOpened, waitingLetter } from "./letters/lettersLogic.ts";
import { mountTarotAlbumScreen } from "./ui/tarotAlbumScreen.ts";
import { hostMet } from "./events/arrivals.ts";
import { awardSleeves, recordEventWin, SLEEVE_AWARD_LINE } from "./cosmetics/sleeveAward.ts";
import { resolveSleeve, type Sleeve } from "./cosmetics/sleeves.ts";
import { clearActiveMatch, loadActiveMatch, saveActiveMatch, type MatchContext } from "./save/activeMatch.ts";
import type { Tournament } from "./tournaments/tournaments.ts";
import { TOURNAMENTS_BY_ID } from "./tournaments/tournaments.ts";
import { advanceBracket, breakTournamentDraw, createBracket, currentMatchIndex, type BracketRoundIndex, type TournamentBracket } from "./tournaments/bracket.ts";
import { resolvePrize } from "./tournaments/prizes.ts";
import { resolveHouseLocation } from "./tournaments/houseLocation.ts";
import { checkInvitationalTrigger, clearActiveBracket, loadTournamentState, saveTournamentState, startBracket, updateActiveBracket } from "./tournaments/tournamentState.ts";
import { TUTORIAL_BEFORE_DEAL, TUTORIAL_HOUSE_DECK, TUTORIAL_MATCH_END_MAT, TUTORIAL_PLAYER_DECK, TUTORIAL_REWARD_CHECKS, TUTORIAL_ROUND_END_MATS, TUTORIAL_TURNS } from "./tutorial/tutorialScript.ts";
import { HINT_IDS, HINT_TEXT, hasShownHint, isWithinHintWindow, loadTutorialState, markHintShown, markTutorialCompleted, recordMatchPlayed, saveTutorialState, type HintId } from "./tutorial/tutorialState.ts";
import { playSound, unlockAudio } from "./audio/soundEngine.ts";
import { dedicationShouldShow, loadPlayerState, markDedicationSeen, savePlayerState, setPlayerName } from "./player/playerState.ts";
import { captureInstallPrompt, installOfferDue, markInstallOfferShown, requestPersistentStorageOnce, runInstallPrompt } from "./install/installPrompt.ts";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("#app root element is missing from index.html");
}
installButtonHaptics(app);

// Every card a saved deck or a prize can name — the labeled 60 plus reward and event cards (src/decks/cardCatalog.ts).
const cardsById: ReadonlyMap<string, Card> = deckCardsById();

// Sound (plan step 3.4). iOS needs audio unlocked by a real user gesture —
// `unlockAudio()` runs synchronously inside the very first tap anywhere in
// the app, whatever screen that tap happens to land on (the tutorial, most
// often, since it's a newcomer's first launch). A separate, persistent
// listener plays a UI click for every button-shaped tap app-wide — every
// screen's buttons and tappable cards already carry a real `<button>` or
// `role="button"` element (see src/ui/matchScreen.ts, src/ui/
// pubHubScreen.ts, etc.), so this one delegated listener covers them all
// without each screen having to call playSound("click") itself. Card-play/
// flip/round-reveal/bracket-advance/reward-unwrap sounds aren't plain
// clicks — those are wired at their specific state-transition points in
// each screen instead (matchScreen.ts, bracketScreen.ts, pubHubScreen.ts,
// acquisitionScreen.ts, tutorialRewardScreen.ts).
document.addEventListener("pointerdown", () => unlockAudio(), { capture: true, once: true });
document.addEventListener(
  "click",
  (event) => {
    if ((event.target as HTMLElement | null)?.closest("button, [role='button']")) playSound("click");
  },
  { capture: true },
);

let selectedDeck: Deck = starterDeck;
let selectedDeckName = "The Village Constable";
let teardownScreen: (() => void) | undefined;

// Picks up whatever legal deck the player last selected in the deck
// builder (plan step 2.2); falls back to the tutorial-locked starter deck
// (design.md §8.3) if nothing legal has been chosen yet.
function refreshSelectedDeck(): void {
  const stored = loadDeckSlotsState();
  if (stored.selectedIndex === null) return;
  const slot = stored.slots[stored.selectedIndex];
  if (!slot) return;
  const legality = computeLegality(slot, cardsById);
  if (!legality.valid) return;
  selectedDeck = slotToDeck(slot, cardsById);
  selectedDeckName = slot.name;
}

/**
 * Re-checks the Birthday Invitational's Oct-30 date trigger (design.md
 * §14.6) against "now" every time a screen that could reveal it is shown,
 * rather than only once at boot — same reasoning as
 * src/pub/opponents.ts's `legendsInTown` recomputing from `today()` on
 * every pub-hub render: a session left open across midnight into Oct 30
 * should still pick it up.
 */
function syncTournamentTrigger(): void {
  const state = loadTournamentState();
  const next = checkInvitationalTrigger(state, today());
  if (next !== state) saveTournamentState(next);
}

const BAR_BET_INSURANCE_LINE = "The Devil's chains slipped: your stake is back in your collection.";

/** Beer-mat lines waiting for the next hub visit (arrival gifts handed over at launch). Consumed by `showPubHub`. */
let pendingNotices: string[] = [];
/** Sleeve unwraps waiting for the next hub visit (a sleeve earned in a tournament match; a pickup win hands its own to `showPubHub`). */
let pendingSleeveReveals: PendingReveal[] = [];
/** The cellar beer mat is queued but not yet shown on a hub (a resumed match skips the hub). */
let cellarNoticeQueued = false;

/** Applies `change` to the Ledger inside `pub` (src/save/ledger.ts); the caller saves. */
function withLedger(pub: PubState, change: (ledger: Ledger) => Ledger): PubState {
  return { ...pub, ledger: change(pub.ledger) };
}

function describeGift(due: DueGift): string {
  const names = due.gift.cardIds.map((c) => {
    const name = ACQUIRABLE_CARDS_BY_ID.get(c.id)?.faces[0].name;
    return name ? (c.qty > 1 ? `${c.qty} x ${name}` : name) : null;
  });
  const list = names.filter((n): n is string => n !== null).join(", ");
  const line = giftLine(due);
  return list ? `${line} (${list})` : line;
}

/**
 * Once per launch (content plan §4): registers the first launch, meets any
 * host whose arrival date has passed, hands over due arrival gifts (queueing
 * their beer-mat lines for the hub), and notes the first legendary the player
 * owns, however it arrived. All of it is idempotent, so running it twice in a
 * day grants nothing twice.
 */
function runLaunchTasks(): void {
  const date = today();
  let pub = withLedger(loadPubState(), (l) => registerLaunch(l, localDateKey(date)));
  pub = updateHostsMet(pub, date);
  const { next, granted } = grantArrivalGifts(pub, date);
  pub = next;
  for (const id of pub.collection) {
    const rarity = ACQUIRABLE_CARDS_BY_ID.get(id)?.rarity;
    if (rarity) pub = withLedger(pub, (l) => recordCardAcquired(l, id, rarity, localDateKey(date)));
  }
  const cellarNotice = peekCellarNotice();
  if (cellarNotice) {
    pendingNotices.push(cellarNotice);
    cellarNoticeQueued = true;
  }
  pendingNotices.push(...granted.map(describeGift));
  void requestPersistentStorageOnce();
  // Always saved: a save that predates the ledger was migrated in memory by loadPubState, and its
  // first-launch day (today) must be written down now or it would drift to each later launch's date.
  savePubState(pub);
}

/**
 * After a win (pickup or tournament; not Sir Charles, like `totalWins`): counts it toward any live
 * event's sleeve, and hands over a sleeve the player has just earned with the unwrap and beer mat
 * (design.md §17.5). Returns the updated PubState; the caller saves.
 */
function applySleeveProgress(pub: PubState): PubState {
  const counted = recordEventWin(pub, today());
  const { next, awarded } = awardSleeves(counted);
  for (const sleeve of awarded) {
    pendingSleeveReveals.push({ title: "From the cellar", cardId: "", sleeveId: sleeve.id });
    pendingNotices.push(SLEEVE_AWARD_LINE);
  }
  return next;
}

/** The card sleeve of the deck slot in play (the selected one), falling back to the default when it isn't owned. */
function selectedSleeve(): Sleeve {
  const stored = loadDeckSlotsState();
  const slot = stored.selectedIndex === null ? undefined : stored.slots[stored.selectedIndex];
  return resolveSleeve(slot?.sleeveId, loadPubState().ownedSleeves);
}

/** The bar rail's wiring for one of the four top-level screens (docs/plans/ux-refit.md). */
function railFor(active: RailStop): RailNav {
  const places: Record<RailStop, () => void> = {
    taproom: () => showPubHub(),
    chalkboard: showTournaments,
    backroom: showBackRoom,
    decks: startDeckBuilder,
  };
  return {
    active,
    // Leaving the deck builder by any stop picks up an edit to the deck in use.
    go: (stop) => {
      refreshSelectedDeck();
      places[stop]();
    },
    onHouseRules: showHouseRules,
    onSaveData: showSaveScreen,
    onLedgers: showLedgerShelf,
  };
}

function showPubHub(pendingReveals?: PendingReveal[]): void {
  syncTournamentTrigger();
  pendingReveals = [...(pendingReveals ?? []), ...pendingSleeveReveals];
  pendingSleeveReveals = [];
  // The "new this month" banner, once per event per year, after any gift lines.
  const notices = pendingNotices;
  pendingNotices = [];
  if (cellarNoticeQueued) {
    markCellarNoticeShown();
    cellarNoticeQueued = false;
  }
  const date = today();
  const pubNow = loadPubState();
  const banner = dueBanner(pubNow, date);
  if (banner) {
    savePubState(markBannerSeen(pubNow, banner.eventId, banner.year));
    notices.push(banner.text);
  }
  const waitingNow = waitingLetter(pubNow, date);
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();

  const tutorial = loadTutorialState();
  const hint =
    tutorial.matchesPlayed >= 4 && !hasShownHint(tutorial, "hub")
      ? {
          text: HINT_TEXT.hub,
          onShown: () => saveTutorialState(markHintShown(loadTutorialState(), "hub")),
        }
      : undefined;

  teardownScreen = mountPubHubScreen(app!, {
    deckName: selectedDeckName,
    playerName: loadPlayerState().name,
    onRenamePlayer: (name) => savePlayerState(setPlayerName(loadPlayerState(), name)),
    onStartMatch: startMatch,
    rail: railFor("taproom"),
    onOpenBooth: hostMet(pubNow, PIXIE_HOST_ID) ? showBooth : undefined,
    onOpenAdvent: liveAdvent(date) ? showAdvent : undefined,
    letter: waitingNow
      ? { letter: waitingNow.letter, onOpened: () => savePubState(markLetterOpened(loadPubState(), waitingNow.letter.id, waitingNow.year)) }
      : undefined,
    pendingReveals,
    notices,
    hint,
    installOffer: installOfferDue()
      ? { text: "Keep the Bridge on your home screen?", onShown: markInstallOfferShown, onInstall: () => void runInstallPrompt() }
      : undefined,
  });
}

function showAdvent(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountAdventScreen(app!, { onBack: () => showPubHub() });
}

function showBooth(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountBoothScreen(app!, { onBack: () => showPubHub(), onOpenAlbum: () => showTarotAlbum(showBooth) });
}

function showTarotAlbum(back: () => void): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountTarotAlbumScreen(app!, { onBack: back });
}

function showLetterAlbum(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountLetterAlbumScreen(app!, { onBack: startDeckBuilder });
}

function showBackRoom(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountAcquisitionScreen(app!, { rail: railFor("backroom") });
}

function showSaveScreen(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountSaveScreen(app!, { onBack: () => showPubHub(), onOpenLedgers: showLedgerShelf, onRestored: () => window.location.reload(), onReceive: showReceiveLedger });
}

function showReceiveLedger(text: string): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountReceiveLedgerScreen(app!, {
    text,
    // A file can arrive mid-match: going back resumes the saved match rather than leaving it dormant behind the hub.
    onBack: () => {
      if (!loadTutorialState().completed) startTutorial();
      else if (!tryResumeActiveMatch()) showPubHub();
    },
    onOpenShelf: showLedgerShelf,
    onReload: () => window.location.reload(),
  });
}

function showLedgerShelf(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountLedgerShelfScreen(app!, { onBack: () => (loadTutorialState().completed ? showPubHub() : startTutorial()), onReload: () => window.location.reload() });
}

function showHouseRules(): void {
  syncTournamentTrigger();
  const invitationalTriggered = loadTournamentState().invitationalTriggered;
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountHouseRulesScreen(app!, { invitationalTriggered, onBack: () => showPubHub() });
}

/**
 * design.md §13.3's hint chips, active for the player's 2nd-4th match
 * (`isWithinHintWindow`) and only ones never shown before. Tutorial matches
 * don't get this — `startTutorial` mounts the match screen with `tutorial`
 * instead of `hints`.
 */
function buildHintOptions(): HintOptions | undefined {
  const tutorial = loadTutorialState();
  if (!isWithinHintWindow(tutorial.matchesPlayed)) return undefined;
  const active = new Set<HintId>(HINT_IDS.filter((id) => id !== "hub" && !hasShownHint(tutorial, id)));
  if (active.size === 0) return undefined;
  return {
    active,
    text: HINT_TEXT,
    onShown: (hint) => saveTutorialState(markHintShown(loadTutorialState(), hint)),
  };
}

/**
 * Mounts the match screen and wires it to autosave (plan step 2.6, design.md
 * §12.4: "current match state" persists so killing the app mid-match can
 * resume it) — `context` identifies what to resume into
 * (`tryResumeActiveMatch` below), `resume` optionally replays a saved
 * mid-match state instead of dealing a fresh one, and `onFinish` gets the
 * final result once the active-match save has already been cleared.
 */
function mountMatch(params: {
  humanDeck: Deck;
  humanDeckName: string;
  aiDeck: Deck;
  aiName: string;
  aiPortraitArtId?: string;
  difficulty: Difficulty | ((state: MatchState) => Difficulty);
  /** A tournament's house Location, seeded into a fresh match's shared slot (not needed on `resume`). */
  houseLocation?: Card;
  context: MatchContext;
  resume?: { state: MatchState; aiSeed: number };
  hints?: HintOptions;
  /** PT-14: a read-only Checks/reward preview for the match-over overlay — see mountMatchScreen's own doc. */
  previewResult?: (result: MatchResult) => string | null;
  onFinish: (result: MatchResult) => void;
}): void {
  // The Booth's openingHandPlusOne omen: the first fresh match of the day opens with an extra card.
  let humanExtraOpeningCards = 0;
  if (!params.resume) {
    const date = today();
    const pub = loadPubState();
    humanExtraOpeningCards = openingHandExtra(pub, date);
    if (humanExtraOpeningCards > 0) savePubState(markOneShotUsed(pub, date, "openingHandPlusOne"));
  }
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountMatchScreen(app!, {
    humanExtraOpeningCards,
    humanDeck: params.humanDeck,
    humanSleeve: selectedSleeve(),
    aiDeck: params.aiDeck,
    aiName: params.aiName,
    aiPortraitArtId: params.aiPortraitArtId,
    difficulty: params.difficulty,
    houseLocation: params.houseLocation,
    initialState: params.resume,
    hints: params.hints,
    previewResult: params.previewResult,
    leaveGame: { matchKind: params.context.kind },
    // The Ledger's per-card play counts (src/save/ledger.ts); tutorial matches don't go through mountMatch.
    onCardPlayed: (card) => savePubState(withLedger(loadPubState(), (l) => recordCardPlay(l, card.id))),
    onStateChange: (state, aiSeed) => {
      saveActiveMatch({ matchState: state, aiSeed, humanDeck: params.humanDeck, humanDeckName: params.humanDeckName, context: params.context });
    },
    onExit: (result) => {
      clearActiveMatch();
      params.onFinish(result);
    },
  });
}

/**
 * PT-14: what leaving the table will pay out, read live off the current
 * PubState each time it's asked — pure preview, `recordPickupResult`'s
 * returned `next` state is simply discarded. A draw pays nothing (design.md
 * §6.3), so there's nothing to preview.
 */
function formatPickupReward(opponent: Opponent, result: MatchResult): string | null {
  if (result.winner === "draw") return null;
  const outcome = result.winner === "A" ? "win" : "loss";
  const pub = loadPubState();
  const { checksEarned, rewardCardId } = recordPickupResult(pub, opponent.id, opponent.tier, opponent.rewardCardId, outcome, today());
  const omenBonus = opponent.tier !== "house" && outcome === "win" ? winOmenBonus(pub, today()) : 0;
  const parts = [`+${checksEarned + omenBonus} Checks`];
  if (rewardCardId) {
    const card = ACQUIRABLE_CARDS_BY_ID.get(rewardCardId);
    parts.push(`+ ${card ? card.faces[0].name : "a reward card"} (first win!)`);
  }
  return parts.join(" · ");
}

/** A card id with its rarity, for the Ledger's first-legendary note (null for no card or one the registry can't resolve). */
function cardRef(cardId: string | null): { id: string; rarity: string } | null {
  const rarity = cardId ? ACQUIRABLE_CARDS_BY_ID.get(cardId)?.rarity : undefined;
  return cardId && rarity ? { id: cardId, rarity } : null;
}

/** Ledger: a card just reached the collection (a bet win); notes the first legendary. */
function noteAcquired(pub: PubState, cardId: string): PubState {
  const rarity = ACQUIRABLE_CARDS_BY_ID.get(cardId)?.rarity;
  return rarity ? withLedger(pub, (l) => recordCardAcquired(l, cardId, rarity, localDateKey(today()))) : pub;
}

function finishPickupMatch(opponent: Opponent, stakedCardId: string | null, result: MatchResult): void {
  saveTutorialState(recordMatchPlayed(loadTutorialState())); // design.md §13.3's "matches 2-4" window

  const outcome = result.winner === "draw" ? "draw" : result.winner === "A" ? "win" : "loss";
  let pub = loadPubState();
  const { next, rewardCardId, checksEarned } = recordPickupResult(pub, opponent.id, opponent.tier, opponent.rewardCardId, outcome, today());
  pub = withLedger(next, (l) => ledgerAfterPickup(l, { opponentId: opponent.id, outcome, checksEarned, reward: cardRef(rewardCardId), dateKey: localDateKey(today()) }));
  // The Booth's win omens (firstWinBonus, checksPerWin). Sir Charles pays no Checks, so no omen bonus either.
  if (outcome === "win" && opponent.tier !== "house") pub = applyWinOmen(pub, today()).next;
  if (outcome === "win" && opponent.tier !== "house") pub = applySleeveProgress(pub);

  const reveals: PendingReveal[] = [];
  if (rewardCardId) reveals.push({ title: `First win against ${opponent.name}!`, cardId: rewardCardId });

  if (stakedCardId) {
    // barBetInsurance: the first lost Bar Bet of the day comes straight back, with a beer mat.
    const insured = outcome === "loss" && barBetInsuranceAvailable(pub, today());
    const { next: afterBet, wonCardId } = resolveBarBet(pub, stakedCardId, opponent, outcome, Date.now(), insured);
    pub = afterBet;
    if (insured) {
      pub = markOneShotUsed(pub, today(), "barBetInsurance");
      pendingNotices.push(BAR_BET_INSURANCE_LINE);
    }
    if (wonCardId) {
      reveals.push({ title: `Won the bet against ${opponent.name}!`, cardId: wonCardId });
      pub = noteAcquired(pub, wonCardId);
    }
  }

  savePubState(pub);
  showPubHub(reveals.length > 0 ? reveals : undefined);
}

function startMatch(opponent: Opponent, stakedCardId: string | null): void {
  mountMatch({
    humanDeck: selectedDeck,
    humanDeckName: selectedDeckName,
    aiDeck: opponent.deck,
    aiName: opponent.name,
    aiPortraitArtId: opponent.portraitArtId,
    difficulty: opponent.difficulty,
    context: { kind: "pickup", opponentId: opponent.id, stakedCardId },
    hints: buildHintOptions(),
    previewResult: (result) => formatPickupReward(opponent, result),
    onFinish: (result) => finishPickupMatch(opponent, stakedCardId, result),
  });
}

/** The tutorial's forced-script match (plan step 2.7, design.md §13). */
function startTutorial(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountMatchScreen(app!, {
    humanDeck: TUTORIAL_PLAYER_DECK,
    aiDeck: TUTORIAL_HOUSE_DECK,
    aiName: "Sir Charles",
    difficulty: "regular",
    tutorial: {
      beforeDeal: TUTORIAL_BEFORE_DEAL,
      turns: TUTORIAL_TURNS,
      roundEndMats: TUTORIAL_ROUND_END_MATS,
      matchEndMat: TUTORIAL_MATCH_END_MAT,
    },
    onExit: finishTutorial,
    // Only worth offering when there is another ledger to go to (design.md §12.5).
    leaveToShelf: (loadRegistry()?.ledgers.length ?? 0) > 1 ? showLedgerShelf : undefined,
  });
}

/** design.md §13.2's "After": the reward reveal (starter deck + Checks), then the pub hub opens for the first time. */
function finishTutorial(): void {
  savePubState(withLedger(grantChecks(loadPubState(), TUTORIAL_REWARD_CHECKS), (l) => recordChecksEarned(l, TUTORIAL_REWARD_CHECKS)));
  saveTutorialState(markTutorialCompleted(loadTutorialState()));
  // PT-4: "Take the deck. It was always going to be yours" should mean the
  // builder actually has it, not 13 empty illegal slots.
  saveDeckSlotsState(seedStarterDeckIfMissing(loadDeckSlotsState(), starterDeck, cardsById));
  refreshSelectedDeck();

  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountTutorialRewardScreen(app!, {
    deckName: selectedDeckName,
    onContinue: () => showPubHub(),
  });
}

function startDeckBuilder(): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountDeckBuilderScreen(app!, {
    rail: railFor("decks"),
    onSelectDeck: (deck, name) => {
      selectedDeck = deck;
      selectedDeckName = name;
    },
    onOpenTarotAlbum: hostMet(loadPubState(), PIXIE_HOST_ID) ? () => showTarotAlbum(startDeckBuilder) : undefined,
    onOpenLetters: albumEntries(loadPubState()).length > 0 ? showLetterAlbum : undefined,
  });
}

function showTournaments(): void {
  syncTournamentTrigger();
  const pub = loadPubState();
  const tournamentState = loadTournamentState();
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountTournamentsScreen(app!, {
    totalWins: pub.totalWins,
    invitationalTriggered: tournamentState.invitationalTriggered,
    checks: pub.checks,
    deckName: selectedDeckName,
    deck: selectedDeck,
    ownedCardIds: pub.collection,
    activeBracketTournamentId: tournamentState.active?.tournamentId ?? null,
    onEnter: (tournament) => enterTournament(tournament),
    onResume: (tournament) => showBracket(tournament, tournamentState.active!),
    rail: railFor("chalkboard"),
  });
}

function enterTournament(tournament: Tournament): void {
  const pool = tournament.eligiblePool(OPPONENTS);
  const bracket = createBracket(tournament, pool, Date.now());
  let pub = loadPubState();
  pub = deductChecks(pub, tournament.entryChecks);
  savePubState(pub);
  const tournamentState = startBracket(loadTournamentState(), bracket);
  saveTournamentState(tournamentState);
  showBracket(tournament, bracket);
}

function showBracket(tournament: Tournament, bracket: TournamentBracket, payout?: BracketOutcome["payout"], justAdvancedIndex?: BracketRoundIndex): void {
  teardownScreen?.();
  teardownScreen = undefined;
  app!.replaceChildren();
  teardownScreen = mountBracketScreen(app!, {
    tournament,
    outcome: { bracket, payout },
    opponentsById: OPPONENTS_BY_ID,
    onPlayMatch: (opponent, matchIndex) => startBracketMatch(tournament, bracket, opponent, matchIndex),
    onLeave: showTournaments,
    justAdvancedIndex,
  });
}

function finishTournamentMatch(tournament: Tournament, bracket: TournamentBracket, opponent: Opponent, result: MatchResult): void {
  const outcome = result.winner === "draw" ? breakTournamentDraw(Date.now()) : result.winner === "A" ? "win" : "loss";
  const advancedIndex = currentMatchIndex(bracket); // the match slot this result just resolved, before advanceBracket moves the bracket past it

  let pub: PubState = loadPubState();
  pub = recordTournamentMatchResult(pub, opponent.id, opponent.tier, opponent.rewardCardId, outcome);
  pub = withLedger(pub, (l) => ledgerAfterTournamentMatch(l, opponent.id, outcome));
  if (outcome === "win") pub = applyWinOmen(pub, today()).next;
  if (outcome === "win" && opponent.tier !== "house") pub = applySleeveProgress(pub);

  const nextBracket = advanceBracket(bracket, outcome);
  let tournamentState = loadTournamentState();
  let payout: BracketOutcome["payout"];

  if (nextBracket.status === "eliminated") {
    pub = applyTournamentPayout(pub, tournament.consolationChecks, null);
    pub = withLedger(pub, (l) => ledgerAfterTournamentEnd(l, { tournamentId: tournament.id, champion: false, checks: tournament.consolationChecks, dateKey: localDateKey(today()) }));
    payout = { checks: tournament.consolationChecks, cardId: null, card: null };
    tournamentState = clearActiveBracket(tournamentState);
  } else if (nextBracket.status === "champion") {
    const prize = resolvePrize(tournament, ALL_CARDS, pub, Date.now());
    pub = applyTournamentPayout(pub, prize.checks, prize.cardId);
    pub = withLedger(pub, (l) => ledgerAfterTournamentEnd(l, { tournamentId: tournament.id, champion: true, checks: prize.checks, prize: cardRef(prize.cardId), dateKey: localDateKey(today()) }));
    payout = { checks: prize.checks, cardId: prize.cardId, card: prize.cardId ? (cardsById.get(prize.cardId) ?? null) : null };
    tournamentState = clearActiveBracket(tournamentState);
  } else {
    tournamentState = updateActiveBracket(tournamentState, nextBracket);
  }

  savePubState(pub);
  saveTournamentState(tournamentState);
  showBracket(tournament, nextBracket, payout, advancedIndex === -1 ? undefined : advancedIndex);
}

function startBracketMatch(tournament: Tournament, bracket: TournamentBracket, opponent: Opponent, matchIndex: BracketRoundIndex): void {
  void matchIndex; // resolved fresh from the persisted bracket on resume — see tryResumeActiveMatch
  mountMatch({
    humanDeck: selectedDeck,
    humanDeckName: selectedDeckName,
    aiDeck: opponent.deck,
    aiName: opponent.name,
    aiPortraitArtId: opponent.portraitArtId,
    difficulty: opponent.difficulty,
    houseLocation: resolveHouseLocation(tournament),
    context: { kind: "tournament", tournamentId: tournament.id },
    onFinish: (result) => finishTournamentMatch(tournament, bracket, opponent, result),
  });
}

/**
 * Resumes a match that was still in progress when the app last closed
 * (design.md §12.4's exit check: "kill the app mid-match → resume"). A
 * pickup match resolves its opponent from the id it saved; a tournament
 * match instead re-derives its opponent and match index from the
 * tournament's own persisted bracket (`currentMatchIndex`) rather than
 * trusting a possibly-stale copy, so if the two ever disagree (a bracket
 * that's since finished, say) this just discards the stale match save and
 * falls through to the pub hub instead of resuming into something wrong.
 */
function tryResumeActiveMatch(): boolean {
  const saved = loadActiveMatch();
  if (!saved) return false;

  if (saved.context.kind === "pickup") {
    const opponent = OPPONENTS_BY_ID.get(saved.context.opponentId);
    if (!opponent) {
      clearActiveMatch();
      return false;
    }
    const stakedCardId = saved.context.stakedCardId;
    mountMatch({
      humanDeck: saved.humanDeck,
      humanDeckName: saved.humanDeckName,
      aiDeck: opponent.deck,
      aiName: opponent.name,
      aiPortraitArtId: opponent.portraitArtId,
      difficulty: opponent.difficulty,
      context: saved.context,
      resume: { state: saved.matchState, aiSeed: saved.aiSeed },
      hints: buildHintOptions(),
      previewResult: (result) => formatPickupReward(opponent, result),
      onFinish: (result) => finishPickupMatch(opponent, stakedCardId, result),
    });
    return true;
  }

  const tournament = TOURNAMENTS_BY_ID.get(saved.context.tournamentId);
  const bracket = loadTournamentState().active;
  if (!tournament || !bracket || bracket.tournamentId !== tournament.id) {
    clearActiveMatch();
    return false;
  }
  const idx = currentMatchIndex(bracket);
  const opponentId = idx === -1 ? undefined : bracket.playerMatches[idx]?.opponentId;
  const opponent = opponentId ? OPPONENTS_BY_ID.get(opponentId) : undefined;
  if (!opponent) {
    clearActiveMatch();
    return false;
  }
  mountMatch({
    humanDeck: saved.humanDeck,
    humanDeckName: saved.humanDeckName,
    aiDeck: opponent.deck,
    aiName: opponent.name,
    aiPortraitArtId: opponent.portraitArtId,
    difficulty: opponent.difficulty,
    context: saved.context,
    resume: { state: saved.matchState, aiSeed: saved.aiSeed },
    onFinish: (result) => finishTournamentMatch(tournament, bracket, opponent, result),
  });
  return true;
}

/**
 * Everything that happens after the dedication screen (design.md §14.1) is
 * out of the way — a truly fresh install sees it once, first; a returning
 * player skips straight past it. design.md §13's tutorial-first ordering
 * is otherwise unchanged.
 */
function bootAfterDedication(): void {
  runLaunchTasks();
  if (!loadTutorialState().completed) {
    // A newcomer's very first launch (design.md §13): the tutorial itself
    // isn't resumable mid-match (see startTutorial) — if the app was killed
    // partway through, it just deals a fresh one, which is fine since it's
    // the same deterministic script either way.
    startTutorial();
  } else {
    // PT-4's backfill half: a save that completed the tutorial before this
    // fix existed could still have no legal slot — no-ops once one exists.
    saveDeckSlotsState(seedStarterDeckIfMissing(loadDeckSlotsState(), starterDeck, cardsById));
    refreshSelectedDeck();
    if (!tryResumeActiveMatch()) showPubHub();
  }
  // A file opened from outside the app waits here until there is a screen to show it on.
  setIncomingLedgerHandler(showReceiveLedger);
}

function bootGame(): void {
  if (dedicationShouldShow(today(), loadPlayerState().dedicationSeen)) {
    teardownScreen = mountDedicationScreen(app!, {
      onContinue: () => {
        savePlayerState(markDedicationSeen(loadPlayerState()));
        teardownScreen?.();
        teardownScreen = undefined;
        app!.replaceChildren();
        bootAfterDedication();
      },
    });
  } else {
    bootAfterDedication();
  }
}

captureInstallPrompt();
initIncomingFiles();
refreshSelectedDeck();
// The launch intro film (src/ui/introScreen.ts) plays on every launch, ahead of
// the dedication and everything else; it is skippable and never blocks the boot.
if (introShouldPlay(currentIntroEnvironment())) {
  teardownScreen = mountIntroScreen(app!, {
    onDone: () => {
      teardownScreen?.();
      teardownScreen = undefined;
      app!.replaceChildren();
      bootGame();
    },
  });
} else {
  bootGame();
}
