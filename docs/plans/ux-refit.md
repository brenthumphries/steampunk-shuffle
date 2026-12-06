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

## Phase 4: the rail and the tray (Option B)

- Fixed bottom rail, five stops: Taproom, Chalkboard, Back room, Decks, Ledger
  (House Rules, Save & data, Ledgers, sound). Engraved SVG icons. Hidden in a
  match, the tutorial and the dedication.
- Every screen's main action goes in a tray above the rail; back appears only
  one level down (deck editor, bracket, stake).
- Deck editor: filters move into a sheet; Done and the meter sit in the tray.
- Expect e2e churn: one nav helper in `tests/e2e/helpers/game.ts`, and the
  store screenshots retaken (`npm run store-screenshots`).

## Phase 5: flourishes (Option C)

- Galvanometer needle for the score race in a match.
- Telegraph-key primary for Play.
- Pawn tickets in the Pawnbroker, chalk lettering on the chalkboard.

## Timing

Aim to reach her in the TestFlight re-upload that has to happen anyway
(ATT-79: reminder Thu 7 Jan 2027, build expires Thu 21 Jan 2027).
