---
title: "UX refit: the bar rail"
date: 2026-12-06
tags: [plan, ux]
status: active
---

# UX refit: the bar rail

Brent's call, 6 Dec 2026, after a UX review of the build: **Option B (the bar
rail)**, built with **Option A's brass button kit**, plus **Option C's
flourishes** (the galvanometer score, the telegraph-key primary). The review
and the font comparison are claude.ai artifacts on Brent's account
("Wheatstone UX Review", "Wheatstone Font Choice").

## What the review found

- The hub's navigation (Build a deck, Chalkboard, Back room, House Rules,
  Save & data, Ledgers) sat 1,040–1,190px down an 874px screen, under the
  patron list, and a patron tap started a match at once.
- Back moved (right on House Rules), changed name ("bar", "taproom", "Done")
  and wrapped onto two lines.
- Main actions sat at the top, inline or at the end of a scroll; only the
  match kept them at the bottom.
- Four button classes, 28 primaries, no `:active` state, 16px and 26px tap
  targets, the system font everywhere, browser dropdowns.

## Phase 1: baseline (done 2026-12-06, branch `claude/elegant-archimedes-90ev7p`)

- A patron row opens a sheet (`buildPatronSheet`, `src/ui/pubHubScreen.ts`)
  with Sit down, Bar bet (when eligible) and Not now. PT-21 still holds: Bar bet
  never interposes.
- One header for every screen off the hub: `src/ui/screenHeader.ts`. Back is
  always top-left, a chevron plus one word; the accessible name keeps the old
  wording ("Back to the bar"). The Checks badge shows wherever Checks are spent.
- Pressed states on every button class; 44pt hit areas (`::after`) on the info
  dots, mute, Leave Game and the beer-mat close; − / + at 40px.
- One light iOS haptic per button press (`installButtonHaptics`,
  `src/native/haptics.ts`), delegated from `#app`.
- Tiers: one primary per screen or sheet; repeated list actions (Select, Fuse,
  the Pawnbroker) are secondary; the deck in use reads "In use", not a button.
- Themed dropdowns and the Owned-only checkbox in the deck editor.

## Phase 2: the display face (done 2026-12-06)

Brent picked **Cinzel**. `@fontsource/cinzel` (latin, weight 700 only, about
15 KB woff2) is imported in `src/main.ts`, so Vite bundles it for both builds;
the Workbox precache now includes `woff2` (`vite.config.ts`). Never load it from
Google Fonts (`tests/e2e/privacy.spec.ts`). It is set through `--display` on
titles, patron names, hub tiles, the back word and `.action-button` /
`.taproom-button`; card text, rules and numbers stay in the system sans.

## Phase 3: the brass kit (done 2026-12-06)

Cast-brass primary (bevel, engraved lettering, end rivets, press-in), leather
secondary with a brass inlay (also the hub tiles and the Advent cabinet),
engraved tertiary text, brass-rimmed chips, Checks badge, mute, Leave Game and
deck − / +. All CSS gradients and shadows, no raster: the "Brass fittings"
block at the end of `src/style.css`, colours in `--brass-*` / `--leather-*`.
Primary is `.action-button` / `.taproom-button` without a tier modifier, so a
new button picks the right look from its existing class.

## Phase 4: the rail and the tray (done 2026-12-06)

- **Rail:** `src/ui/bottomRail.ts`, five stops (Taproom, Chalkboard, Back room,
  Decks, Ledger) with engraved SVG icons, on the hub, the chalkboard, the back
  room and the deck list only. The current stop carries `aria-current="page"`.
  `main.ts` builds each screen's `RailNav` with `railFor(stop)`.
- **Ledger** opens a sheet: House Rules, Save & data, Ledgers. Sound stays on
  the mute button where it was.
- Those four screens lost their back buttons and the hub lost its nav tiles
  (deck row, chalkboard and back room tiles, secondary row). The hub shows
  "Deck: <name>" above Tonight's patrons; the booth tile stays.
- One level down (deck editor, bracket, house rules, save & data, booth,
  tarot album, ledger shelf) keeps the back header and no rail.
- **Tray:** `.action-tray`, sticky at the bottom. Used for the deck editor's
  legality meter.
- **Deviations from the plan:** the chalkboard's Enter buttons stay on each
  row rather than a select-then-Enter tray (one tap fewer, and no gain in
  reach). Deck filters stay inline, not in a sheet. The deck list marks the
  active deck "In use" and the others get a small "Select".
- E2e: `railTo(page, stop)` and `ledgerMenu(page, item)` in
  `tests/e2e/helpers/game.ts`. The patron sheet now fades in rather than
  sliding, because a moving button failed Playwright's stability check.
- Store screenshots not yet retaken (`npm run store-screenshots`).

## Phase 5: flourishes (done 2026-12-06)

- **Galvanometer** (`src/ui/galvanometer.ts`): a brass-cased needle gauge to
  the right of the Location slot, between the boards. Level is centre; the
  needle leans toward "YOU" or "THEM" and pins at a 15-point lead
  (`GALVO_FULL_SCALE`). It swings from where it last stood with a slight
  overshoot (none under reduced motion) and reads "You lead by N" to a screen
  reader. The score text beside each side stays.
- **Telegraph key:** the match's Play confirm is a bakelite knob on a brass
  lever (`.telegraph-key`) that presses down 3px.
- **Pawn tickets:** each Pawnbroker card is a cream ticket with a red number
  (`pawnTicketNumber`, stable per card) and notches on the perforation line.
  "Take my Checks — 15" fits on one line now.
- **Chalk lettering:** the chalkboard's list is a slate in a wooden frame, with
  chalk-white names and pale-yellow prizes. No extra font: Cinzel plus text
  shadow.

## Timing

Aim to reach her in the TestFlight re-upload that has to happen anyway
(ATT-79: reminder Thu 7 Jan 2027, build expires Thu 21 Jan 2027).
