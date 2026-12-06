// The pub hub (plan step 2.3, design.md §11.2): "tonight's patrons," the
// entry point into a pickup game, and the card-reward "unwrap" reveal.
// Same DOM-glue/full-rebuild pattern as the match screen and deck builder
// (src/ui/matchScreen.ts, src/ui/deckBuilderScreen.ts) — small trees, cheap
// to redo. Reads pub state (Checks, win/loss records) fresh on every mount;
// the caller (src/main.ts) is the one that applies a match result via
// src/pub/pubState.ts before remounting this screen.

import { abilityLines, keywordChips } from "./cardText.ts";
import { patronLine, tonightsPatrons, type Opponent, type OpponentTier } from "../pub/opponents.ts";
import { today } from "../events/eventClock.ts";
import { eventTaproomArtId, eventWeather, lockedVisitorHint } from "../events/seasonalEvents.ts";
import { loadPubState } from "../pub/pubState.ts";
import { titleForWins } from "../pub/progression.ts";
import { ACQUIRABLE_CARDS_BY_ID } from "../pub/acquirableCards.ts";
import { canOfferBarBet, stakeableCards } from "../pub/barBet.ts";
import { clearStakeSelection, selectStakeCard, type StakeSelectionState } from "../pub/barBetSelection.ts";
import { omenChipText, todaysOmen } from "../booth/omens.ts";
import { liveAdvent, openableCount } from "../events/advent.ts";
import { buildCabinetPicture } from "./adventCabinet.ts";
import { buildBeerMat } from "./beerMat.ts";
import { SLEEVES_BY_ID, setSleeveImage, type Sleeve } from "../cosmetics/sleeves.ts";
import { buildHubMoon } from "./hubMoon.ts";
import { moonPhase } from "../sky/moon.ts";
import { moonMatText } from "../sky/moonLines.ts";
import { buildCardZoomEl } from "./cardZoom.ts";
import { buildMuteToggle } from "./muteToggle.ts";
import { playSound } from "../audio/soundEngine.ts";

/** A card to show the "unwrap" overlay for — a first-win reward (§11.2) or a Bar Bet win (§11.5). Several can queue up from the same match. */
export interface PendingReveal {
  title: string;
  cardId: string;
  /** Set for a card-sleeve unwrap (design.md §17.5): the sleeve's back is shown instead of a card face (`cardId` is ignored). */
  sleeveId?: string;
}

export interface PubHubOptions {
  deckName: string;
  /** design.md §14.2: "Sara", pre-filled and editable. */
  playerName: string;
  onRenamePlayer: (name: string) => void;
  onBuildDeck: () => void;
  /** `stakedCardId` is non-null when the player chose to stake it in a Bar Bet (design.md §11.5) before this match. */
  onStartMatch: (opponent: Opponent, stakedCardId: string | null) => void;
  onOpenTournaments: () => void;
  onOpenBackRoom: () => void;
  onOpenSaveData: () => void;
  /** Opens the Ledger Shelf (design.md §12.5). */
  onOpenLedgers?: () => void;
  onOpenHouseRules: () => void;
  /** Set once the Booth host has arrived (hostMet); absent before that, and the hub shows nothing of the Booth. */
  onOpenBooth?: () => void;
  /** Set while an event's Advent Cabinet is live (src/events/advent.ts); the hub shows the brass cabinet behind the bar. */
  onOpenAdvent?: () => void;
  pendingReveals?: PendingReveal[];
  /** design.md §13.3's hub hint ("You've enough Checks for the Pawnbroker…"), shown once. */
  hint?: { text: string; onShown: () => void };
  /**
   * Beer-mat messages to slide across one at a time before the hint: an
   * event's arrival-gift line, or its "new this month" banner (content plan
   * §4.1). The caller records them as shown; dismissing here only advances the queue.
   */
  notices?: string[];
  /** The one-time install beer mat (src/install/installPrompt.ts), shown after the notices and the hint. */
  installOffer?: { text: string; onInstall: () => void; onShown: () => void };
}

const CARDS_BY_ID = ACQUIRABLE_CARDS_BY_ID;

const TIER_LABEL: Record<OpponentTier, string> = {
  house: "The house",
  regular: "Regular",
  seasoned: "Seasoned",
  legend: "Legend",
  visitor: "Visitor",
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function artUrl(assetId: string): string {
  return `${import.meta.env.BASE_URL}art/${assetId}.webp`;
}

const TAPROOM_ART_ID = "background-the-taproom";

/** Event art ids already confirmed to load, so a re-render doesn't flash the everyday taproom while re-probing. */
const loadedEventArt = new Set<string>();

/**
 * The taproom background, redressed while a seasonal event is live
 * (seasonal-events-plan.md §2 rule 5). Falls back to the everyday taproom if
 * the event art can't be loaded — a browser can't ask "does this asset
 * exist" any other way than trying to load it — so a missing file never
 * leaves the hub without a background.
 */
function applyTaproomBackground(screen: HTMLElement): void {
  const eventArtId = eventTaproomArtId(today());
  if (eventArtId && loadedEventArt.has(eventArtId)) {
    screen.style.setProperty("--scene-bg", `url(${artUrl(eventArtId)})`);
    return;
  }
  screen.style.setProperty("--scene-bg", `url(${artUrl(TAPROOM_ART_ID)})`);
  if (!eventArtId) return;
  const probe = new Image();
  probe.onload = () => {
    loadedEventArt.add(eventArtId);
    screen.style.setProperty("--scene-bg", `url(${artUrl(eventArtId)})`);
  };
  probe.src = artUrl(eventArtId);
}

function joinWithOr(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
}

/** PT-15: a hub-navigation button that names both what it's called at the bar and what it actually does. */
function buildActionTile(title: string, subtitle: string, onClick: () => void): HTMLElement {
  const btn = el("button", "hub-action-tile");
  btn.type = "button";
  btn.appendChild(el("span", "hub-action-title", title));
  btn.appendChild(el("span", "hub-action-subtitle", subtitle));
  btn.addEventListener("click", onClick);
  return btn;
}

const SNOWFLAKES = 22;

/**
 * Light snow over the hub's window area only (design.md §17.3): a strip across the top of the hub's own
 * scrolling content (so it scrolls away with the window, never over the patron list) that never takes a tap. CSS-animated transforms on a capped number of flakes keep an iPhone at 60fps;
 * with Reduce Motion the flakes are hidden and a still frost overlay shows instead.
 */
function buildSnow(): HTMLElement {
  const snow = el("div", "hub-snow");
  snow.setAttribute("aria-hidden", "true");
  snow.appendChild(el("div", "hub-frost"));
  for (let i = 0; i < SNOWFLAKES; i++) {
    const flake = el("span", "hub-snowflake");
    // Deterministic spread, so a re-render doesn't reshuffle the snow.
    flake.style.left = `${(i * 37) % 100}%`;
    flake.style.animationDuration = `${7 + ((i * 5) % 6)}s`;
    flake.style.animationDelay = `-${(i * 3) % 9}s`;
    flake.style.setProperty("--flake-size", `${3 + (i % 3)}px`);
    flake.style.setProperty("--flake-drift", `${(i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 4)}px`);
    snow.appendChild(flake);
  }
  return snow;
}

/** Mounts the pub hub into `root` and returns a teardown function. */
export function mountPubHubScreen(root: HTMLElement, options: PubHubOptions): () => void {
  const pub = loadPubState();
  let revealQueue: PendingReveal[] = [...(options.pendingReveals ?? [])];
  let stakePrompt: Opponent | undefined;
  /** The patron whose sheet is open (UX baseline): a row tap opens it, and only its Sit down starts the match. */
  let patronSheet: Opponent | undefined;
  let stakeSelection: StakeSelectionState = clearStakeSelection();
  let hintDismissed = false;
  let installDismissed = false;
  let installOfferReported = false;
  let noticeQueue: string[] = [...(options.notices ?? [])];
  let moonMat: string | null = null;
  let torn = false;

  function dismissNotice(): void {
    noticeQueue = noticeQueue.slice(1);
    render();
  }

  function dismissInstall(): void {
    installDismissed = true;
    render();
  }

  function acceptInstall(): void {
    installDismissed = true;
    options.installOffer?.onInstall();
    render();
  }

  function dismissHint(): void {
    hintDismissed = true;
    options.hint?.onShown();
    render();
  }

  function dismissReveal(): void {
    revealQueue = revealQueue.slice(1);
    if (revealQueue[0]) playSound("brassHit");
    render();
  }

  /**
   * UX baseline (2026-12-06): a row tap opens the patron's sheet rather than
   * starting the match, because the hub's other destinations sit below the
   * list and a tap meant to stop a scroll used to start a game. PT-21 still
   * holds: Bar bet never interposes; it is a second button beside Sit down.
   */
  function handlePatronTap(opponent: Opponent): void {
    patronSheet = opponent;
    render();
  }

  function closePatronSheet(): void {
    patronSheet = undefined;
    render();
  }

  function openBarBet(opponent: Opponent): void {
    patronSheet = undefined;
    stakePrompt = opponent;
    stakeSelection = clearStakeSelection();
    render();
  }

  function offersBarBet(opponent: Opponent): boolean {
    return canOfferBarBet(opponent, pub.totalWins) && stakeableCards(pub.collection).length > 0;
  }

  function buildPatronMeta(opponent: Opponent): HTMLElement {
    const record = pub.opponents[opponent.id];
    const meta = el("div", "patron-meta");
    meta.appendChild(el("span", `patron-tier patron-tier--${opponent.tier}`, TIER_LABEL[opponent.tier]));
    if (record && (record.wins > 0 || record.losses > 0)) {
      meta.appendChild(el("span", "patron-record", `${record.wins}–${record.losses}`));
    }
    if (opponent.rewardCardId) {
      const claimed = record?.rewardClaimed ?? false;
      if (claimed) {
        meta.appendChild(el("span", "patron-reward patron-reward--claimed", "Reward claimed"));
      } else {
        const rewardName = CARDS_BY_ID.get(opponent.rewardCardId)?.faces[0].name ?? opponent.rewardCardId;
        meta.appendChild(el("span", "patron-reward", `First win: ${rewardName}`));
      }
    }
    return meta;
  }

  function buildPortrait(opponent: Opponent, className: string): HTMLElement {
    if (!opponent.portraitArtId) return el("div", `${className} patron-portrait--placeholder`);
    const img = document.createElement("img");
    img.src = artUrl(opponent.portraitArtId);
    img.alt = "";
    img.className = className;
    return img;
  }

  function buildPatronSheet(opponent: Opponent): HTMLElement {
    const scrim = el("div", "sheet-scrim");
    scrim.addEventListener("click", (event) => {
      if (event.target === scrim) closePatronSheet();
    });
    const sheet = el("div", "patron-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", opponent.name);
    sheet.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closePatronSheet();
    });

    const top = el("div", "patron-sheet-top");
    top.appendChild(buildPortrait(opponent, "patron-sheet-portrait"));
    const info = el("div", "patron-info");
    info.appendChild(el("h2", "patron-sheet-name", opponent.name));
    info.appendChild(el("p", "patron-line", `"${patronLine(opponent, today())}"`));
    info.appendChild(buildPatronMeta(opponent));
    top.appendChild(info);
    sheet.appendChild(top);

    const actions = el("div", "patron-sheet-actions");
    const sit = el("button", "action-button patron-sheet-play", "Sit down");
    sit.type = "button";
    sit.setAttribute("aria-label", `Sit down with ${opponent.name}`);
    sit.addEventListener("click", () => options.onStartMatch(opponent, null));
    actions.appendChild(sit);
    if (offersBarBet(opponent)) {
      const bet = el("button", "action-button action-button--secondary", "Bar bet");
      bet.type = "button";
      bet.setAttribute("aria-label", `Stake a card in a bar bet against ${opponent.name}`);
      bet.addEventListener("click", () => openBarBet(opponent));
      actions.appendChild(bet);
    }
    sheet.appendChild(actions);
    const notNow = el("button", "text-button", "Not now");
    notNow.type = "button";
    notNow.addEventListener("click", closePatronSheet);
    sheet.appendChild(notNow);

    scrim.appendChild(sheet);
    queueMicrotask(() => sit.focus({ preventScroll: true }));
    return scrim;
  }

  function buildPatronRow(opponent: Opponent): HTMLElement {
    const row = el("div", "patron-row");
    row.tabIndex = 0;
    row.setAttribute("role", "button");
    row.setAttribute("aria-haspopup", "dialog");
    row.setAttribute("aria-label", opponent.name);
    row.appendChild(buildPortrait(opponent, "patron-portrait"));

    const info = el("div", "patron-info");
    info.appendChild(el("span", "patron-name", opponent.name));
    info.appendChild(el("span", "patron-line", `"${patronLine(opponent, today())}"`));

    info.appendChild(buildPatronMeta(opponent));
    row.appendChild(info);

    // PT-21's chip is now a marker: the sheet holds the Bar bet button.
    if (offersBarBet(opponent)) {
      const tag = el("span", "patron-barbet-chip", "Bar bet");
      tag.setAttribute("aria-hidden", "true");
      row.appendChild(tag);
    }

    row.addEventListener("click", () => handlePatronTap(opponent));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handlePatronTap(opponent);
      }
    });
    return row;
  }

  /**
   * Bugfix cluster A (notes #1, #2): selecting a card here used to stake it
   * immediately, with only its bare name shown — no stats, no confirm, no
   * way to back out. Now selecting a card just previews it (full card
   * detail via the shared cardZoom component, same one the deck builder
   * and match screen use) and a distinct "Stake This Card" action is what
   * actually commits — `options.onStartMatch` (the only thing that starts
   * the match and locks in the stake) is called from that confirm button
   * alone, never from picking a card in the list.
   */
  function buildStakeOverlay(opponent: Opponent): HTMLElement {
    const overlay = el("div", "overlay overlay--reveal");
    const box = el("div", "overlay-box reveal-box stake-overlay-box");
    box.appendChild(el("h2", "overlay-title", `Stake a card against ${opponent.name}?`));
    // PT-21: name what's actually on offer, instead of "one of theirs."
    const betNames = opponent.betPool.map((id) => CARDS_BY_ID.get(id)?.faces[0].name ?? id);
    box.appendChild(el("p", "overlay-score", `Win it, and you'll take one of theirs — ${joinWithOr(betNames)}. Lose, and yours goes to the Pawnbroker's window.`));

    const list = el("div", "stake-card-list");
    for (const cardId of stakeableCards(pub.collection)) {
      const card = CARDS_BY_ID.get(cardId);
      const name = card?.faces[0].name ?? cardId;
      const selected = stakeSelection.selectedCardId === cardId;
      const btn = el("button", `action-button action-button--secondary stake-card-option${selected ? " stake-card-option--selected" : ""}`, name);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(selected));
      btn.addEventListener("click", () => {
        stakeSelection = selectStakeCard(cardId);
        render();
      });
      list.appendChild(btn);
    }
    box.appendChild(list);

    const selectedCardId = stakeSelection.selectedCardId;
    if (selectedCardId) {
      const selectedCard = CARDS_BY_ID.get(selectedCardId);
      if (selectedCard) {
        box.appendChild(el("p", "overlay-score", "What you're staking:"));
        box.appendChild(buildCardZoomEl(selectedCard));
      }
      const confirmBtn = el("button", "action-button", `Stake ${selectedCard?.faces[0].name ?? selectedCardId}`);
      confirmBtn.type = "button";
      confirmBtn.addEventListener("click", () => options.onStartMatch(opponent, selectedCardId));
      box.appendChild(confirmBtn);

      const deselectBtn = el("button", "action-button action-button--secondary", "Choose a different card");
      deselectBtn.type = "button";
      deselectBtn.addEventListener("click", () => {
        stakeSelection = clearStakeSelection();
        render();
      });
      box.appendChild(deselectBtn);
    }

    const skipBtn = el("button", "action-button action-button--secondary", "Play without staking");
    skipBtn.type = "button";
    skipBtn.addEventListener("click", () => options.onStartMatch(opponent, null));
    box.appendChild(skipBtn);

    const cancelBtn = el("button", "action-button action-button--secondary", "Never mind");
    cancelBtn.type = "button";
    cancelBtn.addEventListener("click", () => {
      stakePrompt = undefined;
      stakeSelection = clearStakeSelection();
      render();
    });
    box.appendChild(cancelBtn);

    overlay.appendChild(box);
    return overlay;
  }

  function buildSleeveRevealOverlay(pending: PendingReveal, sleeve: Sleeve): HTMLElement {
    const overlay = el("div", "overlay overlay--reveal overlay--reveal-sleeve");
    const box = el("div", "overlay-box reveal-box");
    box.appendChild(el("h2", "overlay-title", pending.title));
    const cardEl = el("div", "card card--zoom reveal-card reveal-card--sleeve");
    cardEl.dataset.sleeve = sleeve.id;
    const img = document.createElement("img");
    img.className = "card-back-img";
    img.alt = "";
    setSleeveImage(img, sleeve);
    cardEl.appendChild(img);
    box.appendChild(cardEl);
    box.appendChild(el("p", "overlay-score", `${sleeve.name}: pick it for any deck in the deck builder.`));
    const btn = el("button", "action-button", "Collect");
    btn.type = "button";
    btn.addEventListener("click", dismissReveal);
    box.appendChild(btn);
    overlay.appendChild(box);
    return overlay;
  }

  function buildRevealOverlay(pending: PendingReveal): HTMLElement {
    const sleeve = pending.sleeveId ? SLEEVES_BY_ID.get(pending.sleeveId) : undefined;
    if (sleeve) return buildSleeveRevealOverlay(pending, sleeve);
    const card = CARDS_BY_ID.get(pending.cardId);
    const face = card?.faces[0];
    const overlay = el("div", "overlay overlay--reveal");
    const box = el("div", "overlay-box reveal-box");
    box.appendChild(el("h2", "overlay-title", pending.title));

    const cardEl = el("div", "card card--zoom reveal-card");
    if (face) {
      cardEl.dataset.family = face.family;
      cardEl.dataset.rarity = card!.rarity;
      cardEl.style.setProperty("--illustration", `url(${artUrl(face.artId)})`);
      cardEl.appendChild(el("span", "card-points", String(face.points)));
      cardEl.appendChild(el("span", "card-name", face.name));
      const chips = keywordChips(face);
      if (chips.length > 0) {
        const row = el("div", "card-chip-row");
        for (const chip of chips) row.appendChild(el("span", "card-chip", chip));
        cardEl.appendChild(row);
      }
      for (const line of abilityLines(face)) cardEl.appendChild(el("p", "card-ability", line));
      if (face.flavor) cardEl.appendChild(el("p", "card-flavor", `"${face.flavor}"`));
    } else {
      cardEl.appendChild(el("span", "card-name", pending.cardId));
    }
    box.appendChild(cardEl);
    box.appendChild(el("p", "overlay-score", "Added to your collection."));

    const btn = el("button", "action-button", "Collect");
    btn.type = "button";
    btn.addEventListener("click", dismissReveal);
    box.appendChild(btn);

    overlay.appendChild(box);
    return overlay;
  }

  function render(): void {
    if (torn) return;
    root.replaceChildren();

    const screen = el("div", "pub-hub");
    applyTaproomBackground(screen);

    const header = el("div", "pub-hub-header");
    const titleWrap = el("div", "pub-hub-title-wrap");
    titleWrap.appendChild(el("h1", "pub-hub-title", "The Wheatstone Bridge"));

    const nameInput = el("input", "player-name-input") as HTMLInputElement;
    nameInput.type = "text";
    nameInput.value = options.playerName;
    nameInput.maxLength = 24;
    nameInput.setAttribute("aria-label", "Your name");
    nameInput.addEventListener("input", () => {
      // Mutate in place rather than calling render(), same reasoning as
      // deckBuilderScreen.ts's deck-name input — don't lose focus/cursor
      // position mid-edit.
      options.onRenamePlayer(nameInput.value);
    });
    titleWrap.appendChild(nameInput);
    titleWrap.appendChild(el("span", "pub-hub-subtitle", titleForWins(pub.totalWins)));
    header.appendChild(titleWrap);
    const headerActions = el("div", "pub-hub-header-actions");
    const checksBadge = el("div", "checks-badge");
    checksBadge.appendChild(el("span", "checks-badge-value", String(pub.checks)));
    checksBadge.appendChild(el("span", "checks-badge-label", "Checks"));
    headerActions.appendChild(checksBadge);
    headerActions.appendChild(buildMuteToggle());
    header.appendChild(headerActions);
    screen.appendChild(header);

    // The Booth's omen of the day, until local midnight (src/booth/omens.ts).
    const omenToday = options.onOpenBooth ? todaysOmen(pub, today()) : null;
    if (omenToday) screen.appendChild(el("div", "omen-chip", omenChipText(omenToday)));

    // PT-15: what to do next (play someone) comes before the pub-slang
    // button row, not buried under five of them.
    screen.appendChild(el("h2", "patron-section-title", "Tonight's patrons"));
    const hint = lockedVisitorHint(pub.totalWins, today());
    if (hint) screen.appendChild(el("p", "patron-notice", `Sir Charles: "${hint}"`));
    const list = el("div", "patron-list");
    for (const opponent of tonightsPatrons(pub.totalWins, today())) {
      list.appendChild(buildPatronRow(opponent));
    }
    screen.appendChild(list);

    if (options.onOpenAdvent) {
      const live = liveAdvent(today());
      if (live) {
        const ready = openableCount(pub, live, today());
        const cabinet = el("button", `hub-advent${ready > 0 ? " hub-advent--ready" : ""}`);
        cabinet.type = "button";
        cabinet.setAttribute("aria-label", `The Advent Cabinet, ${ready} ${ready === 1 ? "door" : "doors"} ready`);
        cabinet.appendChild(buildCabinetPicture());
        const label = el("span", "hub-advent-label");
        label.appendChild(el("span", "hub-action-title", "The Advent Cabinet"));
        label.appendChild(el("span", "hub-action-subtitle", ready > 0 ? `${ready} ${ready === 1 ? "door" : "doors"} ready to open` : "Nothing new behind the doors"));
        cabinet.appendChild(label);
        cabinet.addEventListener("click", options.onOpenAdvent);
        screen.appendChild(cabinet);
      }
    }

    const deckRow = el("div", "pub-hub-deck-row");
    deckRow.appendChild(el("span", "taproom-deck", `Deck: ${options.deckName}`));
    const deckBtn = el("button", "taproom-button taproom-button--secondary", "Build a deck");
    deckBtn.type = "button";
    deckBtn.addEventListener("click", options.onBuildDeck);
    deckRow.appendChild(deckBtn);
    screen.appendChild(deckRow);

    // PT-15: each button now names what it actually does, since "the
    // chalkboard" and "the back room" mean nothing to a newcomer yet.
    const actionTiles = el("div", "pub-hub-actions");
    actionTiles.appendChild(buildActionTile("The chalkboard", "Tournaments", options.onOpenTournaments));
    actionTiles.appendChild(buildActionTile("The back room", "Lost & Found, Pawnbroker, Tinker's Bench", options.onOpenBackRoom));
    if (options.onOpenBooth) actionTiles.appendChild(buildActionTile("The Fortune-teller's Booth", "One tarot reading a day", options.onOpenBooth));
    screen.appendChild(actionTiles);

    // PT-15: House Rules stays a real button; "Save & data" sinks to a
    // smaller, lower-priority link beside it rather than its own row.
    const secondaryRow = el("div", "pub-hub-secondary-row");
    const houseRulesBtn = el("button", "taproom-button taproom-button--secondary", "House Rules");
    houseRulesBtn.type = "button";
    houseRulesBtn.addEventListener("click", options.onOpenHouseRules);
    secondaryRow.appendChild(houseRulesBtn);
    const saveDataBtn = el("button", "taproom-button taproom-button--tertiary", "Save & data");
    saveDataBtn.type = "button";
    saveDataBtn.addEventListener("click", options.onOpenSaveData);
    secondaryRow.appendChild(saveDataBtn);
    if (options.onOpenLedgers) {
      const ledgersBtn = el("button", "taproom-button taproom-button--tertiary", "Ledgers");
      ledgersBtn.type = "button";
      ledgersBtn.addEventListener("click", options.onOpenLedgers);
      secondaryRow.appendChild(ledgersBtn);
    }
    screen.appendChild(secondaryRow);

    if (eventWeather(today()) === "snow") screen.prepend(buildSnow());
    // The real moon in the window (design.md §5.17); a tap slides over a beer mat naming the phase.
    screen.prepend(buildHubMoon(moonPhase(today()).name, () => {
      moonMat = moonMatText(today());
      render();
    }));
    root.appendChild(screen);
    if (revealQueue[0]) root.appendChild(buildRevealOverlay(revealQueue[0]));
    else if (stakePrompt) root.appendChild(buildStakeOverlay(stakePrompt));
    else if (patronSheet) root.appendChild(buildPatronSheet(patronSheet));
    if (moonMat !== null) {
      root.appendChild(buildBeerMat(moonMat, () => {
        moonMat = null;
        render();
      }));
    } else if (noticeQueue[0] !== undefined) root.appendChild(buildBeerMat(noticeQueue[0], dismissNotice));
    else if (options.hint && !hintDismissed) root.appendChild(buildBeerMat(options.hint.text, dismissHint));
    else if (options.installOffer && !installDismissed) {
      if (!installOfferReported) {
        installOfferReported = true;
        options.installOffer.onShown();
      }
      root.appendChild(buildBeerMat(options.installOffer.text, dismissInstall, { label: "Install app", onClick: acceptInstall }));
    }
  }

  render();
  if (revealQueue[0]) playSound("brassHit");

  return () => {
    torn = true;
    root.replaceChildren();
  };
}
