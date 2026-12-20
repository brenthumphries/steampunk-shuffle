# Playtest notes

Triaged by `ss-playtest` from Brent's phone notes (plan §3, Phase 2 daily
playtesting). New items only ever get added here — moving an entry to
*Resolved*, or editing its text, happens when someone actually fixes it.

PT-1 through PT-32 were filed by plan step 3.7's newcomer design review
(`docs/newcomer-review.md`, Sept 12, 2026), which also groups them into
Phase 4 fix batches A–E with model assignments. Severity there is read for
a gift with a fixed date: **P1** = ship-blocking for Oct 30 (the game isn't
what design.md says it is, or the gift moment is damaged), **P2** = a
newcomer will hit it and be confused or misled, **P3** = polish.

## P1 — Blocking

## P2 — Bug

### PT-51: The "moved your ledger onto a shelf" beer mat is lost when the first launch resumes a match
- **Seen:** 2026-11-20 (x1), X-T upgrade playtest, web and Native projects
- **Repro:** 1. On the last released build (184aa2d) leave a match in progress (any tournament or pickup match). 2. Open the new build (Release 1.1) on the same storage. The match resumes straight away; no mat. 3. Close and reopen: `ws:ledgers.cellarMatShown` is already true, so the mat never appears. With no match in progress (hub on first launch) it appears exactly once, as designed. If she leaves the match in the same session the mat does show on the hub.
- **Why:** `runLaunchTasks` (`src/main.ts`) calls `takeCellarNotice()`, which sets `cellarMatShown` on read and pushes the line to an in-memory `pendingNotices`; only `showPubHub` drains that list, and a resumed match never calls it. Killing the app mid-match (normal on iOS) drops the line for good. No data is at risk (migration, backup and the Restore button are fine), but this mat is the only explanation of the change plan 14 §2.3 promised.
- **Suggested fix:** set `cellarMatShown` only when the hub actually shows the line (or re-queue while the flag is unset and the hub has not drained it).
- **Likely location:** `src/save/ledgers.ts` `takeCellarNotice`, `src/main.ts` `runLaunchTasks` (guess)
- **Status:** Fixed 2026-11-22 (Brent's call: exactly once, first hub visit). `takeCellarNotice` is now `peekCellarNotice` (reads, marks nothing) plus `markCellarNoticeShown`, which `showPubHub` calls only when it drains the queued line, so a launch that resumes a match leaves the mat pending across relaunches. Unit test in `tests/unit/save/ledgers.test.ts`; e2e in `tests/e2e/ledgers.spec.ts` (legacy save with an active match).

### PT-36: Hiawatha and Hercule Poirot "didn't flip" anything (notes 21, 22)
- **Seen:** 2026-10-11 (x1, two notes)
- **Note:** "Opponent's 2 point card did not flip when I played Hiawatha. However, when opponent played Hiawatha, my card was flipped." / "Expected Hercule Poirot card to flip opponent's highest card. No cards were flipped" (tournament game)
- **Repro:** not enough detail in the note — ask Brent: which opponent, which round, and what the opponent's board looked like (was the 2-point card face-up, Elusive, or buffed above 2 by a Friend/Location?). The confirm bar's line before tapping Play ("Flips X." or "No legal target — it does nothing.") is the quickest tell.
- **Checked 2026-10-11:** `tests/unit/match/humanTurnRealCards.test.ts` drives the real Hiawatha and Poirot through the same stage, choose, `playTurn` path the match screen uses; both flip correctly against an ordinary face-up card. The engine skips Elusive cards for Flip (design.md §5.5), uses effective points for the "2 or less" filter, and skips cards already face-down, so a no-op is expected in those three cases. Left open until a repro shows which (or whether it is something else).
- **Sweep 2026-10-16 (ATT-21): no wrong flip found; left open for a phone repro.** `tests/unit/match/flipPreviewSweep.test.ts` seeds an opposing board and, for Hiawatha and Poirot, checks that the confirm bar's line ("Flips X." / "No legal target — it does nothing.") matches what then flips, against an oracle read from design.md §5.5/§5.7. 33 hand-built boards (face-up, face-down, Elusive, a Friend pair, a Location buff to above 2, ties, empty), then 229 real plays across games against every authored opponent deck: all agree. A real-UI run (Chrome project, autopilot, 45 Tuesday Knockouts with Hiawatha x2 and Poirot in the deck, a temporary spec not kept) hit Hiawatha 58 times and checked the on-screen line against the board before and after: all 58 agree, 0 wrong flips. Poirot never came up in the UI run (legendary, short matches); it is covered by the unit sweep.
- **Most likely explanation for note 21:** Hiawatha did nothing on 42 of those 58 plays, and the bar said so each time. 33 had no face-up opposing card worth 2 or less, 4 had a 2-point card that was Elusive (The Hypnofrog, which a player reads as "a 2-point card that didn't flip"), 5 an empty board. The Elusive 2-pointer matches Brent's wording best, but only his board can confirm it. Note 22 (Poirot): his highest card was probably Elusive or already face-down, in which case the engine flips the highest *other* face-up card, or nothing if there is none; nothing in the sweep contradicts design.md.
- **Next:** ask Brent which opponent and board it was (the Hypnofrog is the first suspect). No rule or copy changed.
- **Likely location:** `src/engine/matchEngine.ts` flip resolution (guess; unconfirmed)

### PT-41: Card text reads "+-1" for a negative buff (Cunning Woman)
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** Any date in Nov with Cunning Woman owned (gifted Nov 13). Deck builder, Coven filter: the tile says "On Play: Give an opposing card +-1." In a match, staging her shows the same text.
- **Context:** `describeEffect` and `describeAutoTarget` (`src/ui/cardText.ts`) print `+${amount}` unconditionally; Cunning Woman's buff is `amount: -1`. Should read "-1" (design brief: "-1").
- **Likely location:** `src/ui/cardText.ts` `case "buff"` (two places)

### PT-42: Scorpio's text reads "Turn each 40 cards face-up."
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** Deck builder, Neutral filter, Scorpio tile and zoom; also in the Scry overlay and the hand. REMEMBER, REMEMBER will print "Flip each 40 cards ..." the same way (not opened).
- **Context:** the card uses `count: EVERY_BOARD_CARD` (`DECK_SIZE * 2` = 40, 2026-11-02 log) so the engine reaches every card; `describeCount` (`src/ui/cardText.ts`) prints the number. Should read "each card" (and "each face-up card").
- **Likely location:** `src/ui/cardText.ts` `describeCount`/`unflip` case

### PT-43: The mute toggle sits off the right edge of the pub hub header at 402px
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** Chromium, 402x874, deviceScaleFactor 3, the hub on any date (also 2026-09-22): the Checks badge is flush right and only an arc of the speaker button shows at the screen edge. Measured: mute-toggle spans x 373-416 on a 402px viewport. Match topbar is fine.
- **Context:** not November-specific. Headless Chromium, so confirm on the phone before treating it as a regression; if real, the mute is unreachable from the hub.
- **Likely location:** `.pub-hub-header` / `.pub-hub-header-actions` (`src/style.css` near line 1606)

## P3 — Balance / polish / idea

### PT-55: A face-down card's name and points are printed over the sleeve's centre medallion (default and Starfield)
- **Seen:** 2026-12-07 (x1), R1.1 ship-gate playtest, Chromium 402x874, deployed fb06da4
- **Repro:** Jan 12 2027 save owning Starfield, set on slot 1 in the deck builder; resume a match with a face-down card on each side. The "2 / Bramwell" label sits on the Starfield medallion and the opponent's "2 / Detective Sergeant Vale" over the default back's pattern; both read but with low contrast.
- **Context:** sleeve itself works (right art on the player's side, default for the opponent, `data-sleeve` correct). Polish only; may be the intended face-down look.
- **Likely location:** `.card--facedown` label styling in `src/style.css` (guess)

### PT-54: Dev-clock check list expected a full moon on 3 Jan 2027; the app shows a waning crescent (the app is right)
- **Seen:** 2026-12-07 (x1), R1.1 ship-gate playtest
- **Note:** the ship-gate brief said "Jan 3 2027 (full)". Full moons are 24 Dec 2026 and 22 Jan 2027; the hub shows `full` on both and `waning-crescent` on 2 and 3 Jan, last quarter on 1 Jan. No bug; filed so the checklist is corrected.

### PT-52: Receive screen for the same ledger does not say which copy is newer
- **Seen:** 2026-11-20 (x1), X-T
- **Note:** plan 14 §2.1 says the screen shows which copy is newer ("This copy: last played 3 Dec, 41 wins. The one you're receiving: 5 Dec, 44 wins."). The built screen (`webflow-24-receive-same-id.jpg`) shows both summaries and dates under "Which copy do you want?" with Replace (backup first) / Keep both / Cancel, but no newer/older wording and no extra confirm when both copies have been played since the send. Replace does take the backup first. Judgment call for Brent whether the plain dates are enough.
- **Likely location:** `src/ui/receiveLedgerScreen.ts` (guess)
- **Status:** Fixed 2026-11-22 (Brent: a plain date comparison is enough). The same-ledger screen marks the copy with the later date "Newer" (shelf `lastPlayedAt` against the file's `exportedAt`, by calendar day); same day or an unreadable date marks neither. No extra confirm added. `newerCopy` in `src/ui/receiveLedgerScreen.ts`, covered in `tests/unit/ui/receiveLedgerScreen.test.ts`.

### PT-53: `ws:backup:v1` stays in storage after the 30-day cellar window
- **Seen:** 2026-11-20 (x1), X-T
- **Repro:** Migrate, then launch with the clock at day 30 (Dec 20): the original `steampunk-shuffle:*` keys are deleted and the Restore button disappears, but `ws:backup:v1` (about 50 KB here: the keys plus the same save again as a v1 export) is never removed. Day 29 still shows the button and keeps all five originals. Harmless on a phone; on the web it is a permanent copy of the old save inside localStorage. Say so if it should be cleared with the originals.
- **Likely location:** `clearExpiredLegacyKeys` in `src/save/ledgers.ts` (guess)
- **Status:** Won't fix. Brent decided on 2026-11-06 that the migration backup is kept for good (design.md §12.5, privacy.html).

### PT-37: Desk Sergeant has no illustration (note 18)
- **Seen:** 2026-10-11 (x1)
- **Note:** "There was no illustration on card. The card is Desk Sergeant."
- **Repro:** Pick a Bar Bet or Pawnbroker card from Mudd's pool, or view Mudd's deck in a match; the card shows no art.
- **Context:** Desk Sergeant is Mudd's deck-local filler added in the 2026-09 balance pass (CLAUDE.md gotcha "draw mechanic ... Mudd"); it was left out of the art sheets, and is the only card whose `artId` has no file in `public/art/` after the 2026-10-11 Nightfall ingest.
- **Likely location:** `src/cards/data/decks/mudd.ts` (artId `desk-sergeant`); needs a prompt from `ss-art-prompts` and an ingest.

### PT-38: Idea: more seasonal characters (note 19)
- **Seen:** 2026-10-11 (x1)
- **Note:** "Seasonal Characters: Headless Horseman, Ichabod Crane, The Great Pumpkin, Krampus, St. Nick, etc."
- **Design call for Brent**, not a bug. The seasonal layer (`seasonal-events-plan.md`) already supports more events as data. Flag for the call: Headless Horseman and Ichabod Crane (Irving, 1820) are public domain; The Great Pumpkin is a Peanuts character and not safe to use, which `seasonal-events-plan.md` §3 already avoids for the film-protected monsters.

### PT-44: Mudd's November line is cut off with an ellipsis
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** Nov 20-30, hub: Mudd's tile reads "There's a lady with a cat who says she's from Camden. Camden's not m..." The punchline ("...my beat. I've checked.") never shows.
- **Likely location:** the patron line clamp in `src/ui/pubHubScreen.ts` / `.patron-line` CSS; or shorten the `lineOverrides` text in `src/events/packs/cunningFolk.ts`.
- **Fixed:** 2026-11-05, 014efbb. `.patron-line` (`src/style.css`) was clamped to two lines; Mudd's Nov 20 line needs three at 402px. The clamp is gone and the line wraps inside its row (`overflow-wrap: anywhere`). `tests/e2e/cunningFolk.spec.ts` checks every patron line on Nov 20 fits its row with nothing clipped.

### PT-45: Text on Almanack and legendary full-art cards is hard to read over the art
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** Deck builder > Neutral > Scorpio zoom; Mother Shipton's first-win reveal. The name, type, ability and italic flavour print straight over the armillary or the window with no backing; the flavour line crosses the gold ring and is close to illegible.
- **Likely location:** the Almanack frame and full-art card text layer in `src/style.css`
- **Fixed:** 2026-11-05, 014efbb. Zoom and reveal cards (`.card--zoom`, which the reveal card shares) now put the name, ability and flavour text on a translucent dark-parchment panel with a text shadow, and the flavour line is full opacity; the art stays visible around the panels. One shared rule in `src/style.css`, so every card gets it. Checked by the Dec 25 reveal assertion in `tests/e2e/ghostStory.spec.ts`.
- **Foil look (noted with PT-49):** the game's only foil style is the legendary shimmer sweep, so `.reveal-card--foil` (already set by `revealCard.ts`, previously unstyled) now gets the same sweep (still only with no-preference motion).

### PT-46: The Almanack Stakes show as a Locked row on Nov 19, with the prize spoiled
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** 2026-11-19, 3+ wins, chalkboard: a Locked "The Almanack Stakes" row lists "Win: 150 Checks + Mother Red Cap" and the field, a day before it opens. The runbook's check says "no Almanack Stakes on the chalkboard"; `tests/e2e/cunningFolk.spec.ts` pins the Locked row. Same pattern as the other locked tournaments, so likely intended; the call for Brent is whether the boss/prize should stay a surprise until Nov 20. (Related: the Nov 12 banner says Pixie "has hung a curtain" a day before the Booth tile exists.)
- **Fixed:** 2026-11-05, 014efbb. The Almanack Stakes now carry `listWindow` Nov 20-30 like the Fireside Circle, so the chalkboard does not list them (and so shows no prize or field) before Nov 20. Locked rows for win-count locks are unchanged. `tests/unit/tournaments/almanackStakes.test.ts` and the Nov 19 case in `tests/e2e/cunningFolk.spec.ts` now assert the row is absent.

### PT-47: The arrival gifts repeat every year, still described as "belated"
- **Seen:** 2026-11-03, N-SHIP playtest (x1)
- **Repro:** Play Nov 2026, then open on 2027-11-04: the same beer mat ("...For the Landlady, belated. Born under the Scorpion...") grants Scorpio, 2 x Hedge Witch and Witch Bottle again (collection now holds duplicates), plus the banner. Probably intended (gifts are keyed by year), but the "belated" wording only fits 2026. Design call: year-one wording or a short repeat line.
- **Also checked, fine:** 2027-11-04 no Penny for the Guy; 2027-11-05 gifted once, with its line; Sagittarius Nov 22 once; Pixie's card once on the first reading.
- **Fixed:** 2026-11-05, 014efbb. Cause: the gift's one `line` was used every year, and it says "belated". `ArrivalGift` gains `repeatLine`/`repeatFromYear` and `lateLine`; `giftLine()` (`src/events/arrivals.ts`) picks the late wording for a grace-period claim, the repeat line for an on-time claim from 2027, else `line`. The Scorpio gift's 2027 on-time line is "Someone left these on the step again..."; a late 2027 claim still says belated. `tests/unit/events/giftLine.test.ts`.

### PT-48: Snowfall drifts over the whole viewport, across the patron list and buttons
- **Seen:** 2026-11-04, D-SHIP playtest (x1)
- **Repro:** `?now=2026-12-01&preview=1`, scroll the hub: flakes fall over the patron cards, text and the Advent Cabinet tile, not just the window area at the top (a dot lands on "Sir Charles", on the Checks badge). The month plan (§5) says "over the hub windows only, never over interactive UI". Reduce Motion is right: static frost, no flakes.
- **Likely location:** `.hub-snow` positioning in `src/style.css` (fixed to the viewport rather than the header scene).
- **Fixed:** 2026-11-05, 014efbb. `.hub-snow` was `position: fixed` over the viewport. It is now the first child of `.pub-hub`, absolute at the top of the hub's scrolling content, 7.5rem high (the window area above the patron list), so it scrolls away with it; `pointer-events: none` and the Reduce Motion frost are unchanged. `tests/e2e/ghostStory.spec.ts` asserts the snow's bottom edge is above the first patron row.

### PT-49: Beer mats double the parentheses around a foil card name
- **Seen:** 2026-11-04, D-SHIP playtest (x1)
- **Repro:** 2026-12-25, Advent Cabinet, open door 25: the mat reads "...They didn't wrap it. (Bramwell (foil))". The Dec 24 mat is "(50 Checks)", the arrival gifts "(Salt at the Threshold)"; only foil names nest.
- **Likely location:** the reward suffix in the beer-mat builder (`src/ui/beerMat.ts` / `adventScreen.ts`); drop the inner parentheses or use "Bramwell, foil".
- **Fixed:** 2026-11-05, 014efbb. `withContents()` (`src/ui/adventCabinet.ts`) no longer wraps contents that already carry brackets: the mat reads "They didn't wrap it. Bramwell (foil)". Unit test in `tests/unit/events/giftLine.test.ts`; the Dec 25 e2e asserts it.

### PT-50: A missed Dec 22 Capricorn gift is still handed over on Jan 1, "next month's page"
- **Seen:** 2026-11-04, D-SHIP playtest (x1)
- **Repro:** Seed a save that claimed the Dec 1 salt but not Capricorn, open 2027-01-01: the beer mat "Longest night of the year. The almanack-seller came in for the fire and left next month's page. (Capricorn)" appears with the event over. Probably intended (late claim, as in November), but the line reads wrong in January. Compare PT-47.
- **Fixed:** 2026-11-05, 014efbb. The 7-day kindness rule is working as designed, but the line ("Longest night of the year... left next month's page") read wrong in January. The Capricorn gift gets a `lateLine` ("...came in for the fire on the longest night, and you'd gone. He left the new year's page on the bar for you."); the on-time Dec 22 line is unchanged. The Sagittarius gift got a matching `lateLine` for a December claim ("left next month's page early" was equally wrong then). Test in `tests/unit/events/giftLine.test.ts`.

## Known / already flagged (not filed as new)

### All nine tutorial turns are forced (design.md §13.1 says six of nine)
- **Seen:** 2026-09-12 — matches CLAUDE.md's 2.7 judgment call; from a newcomer's chair forcing all nine is fine, not a problem.

### Opponent hand shown as "Hand: N", not a fanned stack
- **Seen:** 2026-09-12 — matches CLAUDE.md's 2.1 note; reads fine.

### Auto-save as an app, and skip the tutorial on re-plays (note 8)
- **Seen:** 2026-10-11 — a feature request, not a bug; `wheatstone-bridge-bugfix-plan.md` scope line already excludes both, deferring them to plan 4.2's Capacitor wrap (Preferences storage) and the tutorial work. A fresh PWA install starts with an empty `localStorage`, which is why the tutorial plays again.

### N-SHIP playtest, 2026-11-03 (November, deployed build, 402x874 Chromium)
- Checked Nov 12/13/19/20/22/30, Dec 1, 2027-11-04/05: visitors, Booth, arrival gifts, Scry overlay, Coven frames, Stakes entry rule and first-match Well, first-win payouts. 0 P1. New items PT-41 to PT-47. Known art gaps (knaresborough-seer, dale-carter, galvanic-mechanic) 404 as expected and were not refiled. No console errors other than those three 404s.

### D-SHIP playtest, 2026-11-04 (December, deployed build c4ea737, 402x874 Chromium)
- Checked 2026-11-30, 12-01, 12-03, 12-11, 12-12, 12-17, 12-18, 12-22, 12-25, 2027-01-01, 01-06, 01-07: Pockett and Ghost of Present arrivals and art, Advent Cabinet (door states, grid at 402px, door 1/24/25 claims, foil Bramwell and the exact Christmas line), snow and Reduce Motion frost, December taproom, salt and banner mats once, Capricorn mat Dec 22, Fireside Circle gate (Dec 17 none, Dec 18 open, The Fireside Tale in play), Yet to Come absent from Tonight's Patrons, Dickens and Holmes (from Dec 18) overrides, Booth and Tarot album (High Priestess and Hermit locked Nov 30, unlocked Dec 1), cabinet claimable Jan 1 and Jan 6 and gone Jan 7. Played pickup matches against Mr Pockett (loss +7) and the Ghost of Christmas Present (loss +7; win +20 and first-win card). 0 P1. New items PT-48 to PT-50 (P3). The Dec 25 foil reveal shows only "(foil)" in the title; no distinct foil look. The mute toggle (PT-43) and Mudd's line (PT-44) both fit at 402px on this run. No console errors, no 404s. Pockett's Moonrise card shows 5 in round 2, as intended.

### Fireside Circle go-live check, 2026-12-18 (lost) and re-run 2026-12-20 (live build 8166d99, 402x874 Chromium)
- **Dec 18 (original):** the runbook's go-live check for the Fireside Circle (`12-orchestration-runbook.md`, "Dec 1 · Dec 18 · Dec 25"). Its results were lost in a restart before they were written down. On 2026-12-20 the repo (all branches, logs, PLAYTEST.md), GitHub, Linear, the Claude conversation archive and the local checkout on the Mac were searched; none hold a Dec 18 result. Who played and what was found are not known. The live build was the same on Dec 18 and Dec 20 (Pages deploy of main `8166d99`, Dec 13), so the re-run tests what was live then.
- **Re-run, Dec 20, live site, real clock (no dev clock):** seeded save, 3 wins, 200 Checks.
  - Chalkboard: with 2 wins the Fireside Circle is listed as Locked; with 3 wins it shows "Enter (13 Checks)", field, prize (150 Checks + the Ghost of Christmas Yet to Come), consolation 13 and the Fireside Tale house rule. Entry took 13 Checks.
  - Bracket: the four fixed seats (Present, Mr Pockett, Dickens, Yet to Come) plus three Seasoned (Bucket, Adler, Lovelace on the first run). Reloading on the bracket returns to the hub; the chalkboard resumes the bracket.
  - Match: The Fireside Tale is in the Location slot at the start; a mid-match reload resumes with it still in play; reloads every 7 moves through the match all resumed. Played the quarterfinal twice on fresh saves (lost to Bucket, lost to Dickens); "Out of The Fireside Circle", consolation 13 Checks paid, bracket cleared.
  - Tonight's Patrons: Yet to Come absent; Mr Pockett and the Ghost of Christmas Present seated; snow and the Advent Cabinet on the hub.
  - Advent door 18 opens on Dec 20 for 15 Checks and then shows as open; door 20 open, door 21 shut.
  - Holmes's Dec 18 line: Holmes is not in town on Dec 20 (legend rotation), so checked on the live site with the dev clock instead: on Dec 18 he reads "The tall one in black hasn't said a word all evening. I find I like him."; Dec 17, 19 and 20 he is not seated.
  - Errors: no console errors; the only 404 is `/favicon.ico` at the domain root (known, ignored by the e2e watcher).
  - **0 P1, 0 P2, 0 P3. No new PT items.**
- **Not covered:** the Dec 18 first-day opening on the real clock (only checkable on that date), a tournament win and the Yet to Come prize, a real iPhone or TestFlight build.

## Resolved

(moved here by whoever fixes an item — not touched by this skill)

### PT-40: A Bar Bet loss could lose a legendary or a foil for good
- **Fixed:** 2026-10-21, option (a), merged via PR #3 (ATT-21) and taken into the upload build. `stakeableCards` (`src/pub/barBet.ts`) offers no legendary and no `foil:` entry, because the Pawnbroker can't list either (design.md §11.4); the stake overlay can no longer show a raw `foil:` id. Unit tests for `sherlock-holmes`, `mr-griffin` and `foil:telegraph-boy` in `tests/unit/pub/barBet.test.ts`. design.md §11.5 still reads "a card from your collection"; the one-line edit proposed in the PR (non-legendary, non-foil) is for Brent to apply.

### PT-39: The Birthday Invitational never unlocked for a player who missed Oct 30 itself
- **Fixed:** 2026-10-13, ATT-26 pre-upload sweep. `checkInvitationalTrigger` (`src/tournaments/tournamentState.ts`) only set the flag when the app was opened on exactly Oct 30, so someone who first opened the game on Oct 31, or any day after, would not see the Invitational until the next October. It now triggers on Oct 30 or any later day of the same year (January to Oct 29 still keeps it hidden, and the flag stays set once triggered). Failing tests first: `tests/unit/tournaments/tournamentState.test.ts` and `tests/e2e/birthday.spec.ts` ("a player who misses Oct 30 itself", Oct 31, Nov 2 and Dec 25 against Playwright's clock). design.md §14.6 says "unlocks October 30 (any year), stays unlocked once triggered" and doesn't say "only on the day"; Brent to confirm this reading.

### PT-35: Séance (and Spirit Photograph, Resurrection Man) can't be played when there's a choice of face-down cards (notes 15, 23)
- **Fixed:** 2026-10-11. `buildCardEl` (`src/ui/matchScreen.ts`) returned early for a face-down card, before attaching the highlight, selection and tap handler, so a face-down Unflip candidate was neither highlighted nor tappable, and Play never appeared (the player's own phone note: "tapping on a flipped card resulted in no action and the play command did not appear"). The engine side was fine. Moved the highlight, selection, disabled and tap wiring into `applyTargetState` and call it from both the face-down and face-up paths. Only bites with two or more face-down cards (a single candidate auto-selects), which is why the starter-deck tutorial never hit it. Verified by a new `tests/e2e/unflipTarget.spec.ts` (fails without the fix: no highlighted face-down cards; passes with it) and `tests/unit/match/humanTurnRealCards.test.ts` for the staging path.
- **Note:** note 15's "(1 or more)" wording was already corrected on 2026-09-15 (`effectPromptLabel` now says "Choose one card to turn face-up"; a multi-target card says "up to N").

### Notes 20, 24: Turnip Lantern and "some newer cards" had no illustration
- **Fixed:** 2026-10-11, plan step F. The eleven Nightfall and deck-local images were generated and ingested (`public/art/`, 600x800 WebP each); every `artId` except Desk Sergeant's now resolves. Desk Sergeant is PT-37.

### PT-33: No way to leave a match in progress
- **Fixed:** 2026-09-26. Added a "Leave Game" button to the match screen's topbar, shown whenever `MatchScreenOptions.leaveGame` is set (`src/ui/matchScreen.ts`) — `mountMatch` in `src/main.ts` passes it for both pickup and tournament matches (`{ matchKind: params.context.kind }`); the tutorial mounts the screen directly with no such option, so it never appears there. Tapping it opens a confirm overlay naming the specific consequence ("Leaving now pays out the same as a loss." / "Leaving now counts as a loss and eliminates you from this tournament."), with Cancel returning to the match untouched. "Leave anyway" calls the screen's existing `onExit` with a synthetic `{ winner: otherPlayer(HUMAN), reason: "conceded" }` result (new `MatchResult.reason` member, `src/engine/matchTypes.ts`) — since `finishPickupMatch`/`finishTournamentMatch` in `main.ts` only ever branch on `result.winner`, not `reason`, this flows through the exact same win/loss payout path a real loss already uses (`recordPickupResult`, `recordTournamentMatchResult` + `advanceBracket`), with no new payout logic needed. Verified via a new `tests/e2e/leaveGame.spec.ts` (tutorial has no button; pickup Cancel/Leave-anyway with the exact Checks/loss-record payout asserted from localStorage; tournament Cancel/Leave-anyway with the bracket ending up eliminated) and manually in the browser.
- **Note:** the tournament wording ("eliminates you from this tournament") assumes every tournament is single-elimination with no lives/rerolls (confirmed against `advanceBracket` in `src/tournaments/bracket.ts`, which sets `status: "eliminated"` on any loss regardless of round) — worth revisiting if a future tournament format ever isn't.

### PT-34: Instant/Scheme-Headline animation still too fast to read; wants a tap-to-continue gate instead of a fixed timer
- **Fixed:** 2026-09-26. Both timer-driven holds in `src/ui/matchScreen.ts`'s `afterCommit` — the opponent's Instant (Scheme/Headline) announce overlay (`INSTANT_ANNOUNCE_MS`) and the general on-play/discard "resolving" hold (`holdMs`, cluster E / plan step 3.3) — still wait their full existing duration (so the animation/reveal isn't rushed or cut short), but no longer auto-advance once that timer fires. Instead a `ready` flag flips true, revealing a "Continue" button (on the instant-announce overlay, or in the action bar for the plain resolving hold) that the player must tap themselves before the next turn proceeds; `pendingProceed` holds the `proceed()` closure the timer used to call directly, invoked instead by that tap (`acknowledgeResolve`). Applies uniformly to both sides' plays (already true of the "resolving" hold; extended to instant-announce, which was opponent-only before). Verified via updated `tests/e2e/instantAnnounce.spec.ts` and `tests/e2e/onPlayAnimation.spec.ts` (both now assert the hold survives well past the old fixed-timer window and only clears on an explicit tap) and manually in the browser (Police Whistle's draw resolved, board dimmed, "Continue" sat waiting indefinitely).

### PT-32: Opponent decks are tuned by accident — printed points, not tier, decide who wins
- **Fixed:** 2026-09-12, plan step 4.0a-correction. The original 4.0a pass (committed alongside 3.7/4.0b, `b548302`) re-authored Nell Ashby, Lovelace, Adler, and Jekyll/Hyde toward the recommended tier bands (Regular 38–42 · Seasoned 44–48 · Legend 48–54) but was never actually re-verified with `npm run curve` before being committed, and PLAYTEST.md was never updated — re-running `curve` found most of it hadn't worked: Nell Ashby was still at 85% (target ~60%), Adler at 90% (target ~40-45%), and Reg Farrow/Hollis/Holmes/Christie/Jekyll/Shelley had never been touched at all. Re-pointed all 8 remaining decks (Nell Ashby, Reg Farrow, Miss Prudence Hollis, Irene Adler, Sherlock Holmes, Agatha Christie, Dr Jekyll/Mr Hyde, Mary Shelley) — see CLAUDE.md's "4.0a-correction" entry for the full breakdown, including the finding that raw printed points don't reliably predict win rate (Bucket/Dickens overperform their low points; several "fixed" decks still underperformed until given real ability synergy, not just points) and that the default 12-game legend-tier `curve` sample is too noisy to trust for fine-tuning — verified instead at 50 games/deck. Bucket, Dickens, Moriarty, and Poirot were left untouched (already within or close to target per the original 3.7 review). `npm run sim`: no card-lift outliers. Final sensible-column numbers: Regular 50-63% (target ~60%), Seasoned 33-60% (target ~40-45%, Bucket/Dickens unchanged from their already-accepted ~60%), Legend 18-30% at 50 games/deck (target ~30%).

### PT-3: The Parsonage Snug buffs every card on both sides, not Friend cards
- **Fixed:** 2026-09-12, plan step 4.0b (batch B). `TargetFilter.hasKeyword` added and honoured in `matchesFilter`; The Parsonage Snug, The Season's Most Talked-About Engagement, and The Landlady all now filter on `hasKeyword: "friend"`, matching their printed text. See CLAUDE.md's 4.0b entry.

### The Landlady buffs herself (+1 overstatement)
- **Fixed:** 2026-09-12, plan step 4.0b — fixed for free by PT-3's `hasKeyword` fix. The Landlady carries no Friend keyword herself, so the tighter filter already excludes her from her own buff; no separate `sourceInstanceId` exclusion was needed.

### PT-10: The Return hint chip fired with no Return card anywhere on the table
- **Fixed:** 2026-09-12, plan step 4.0b (batch B). `captureHintSnapshot`/`afterCommit` (`src/ui/matchScreen.ts`) now diff "on board, face-up, had Return before this turn" against "in hand after," per side, instead of checking either hand for any Return-keyword card at all.

### PT-25: Spent Schemes and Headlines stay on the table as 0-point cards
- **Fixed:** 2026-09-12, plan step 4.0b (batch B), after confirming the rules-change call with Brent (discard, per design.md §3's "then it's spent"). `resolvePlay` (`src/engine/matchEngine.ts`) now discards a Scheme/Headline right after its On Play effects resolve.

### PT-7: The match screen uses 475 of 874 px; hand cards are 58×78 px with 10.4 px text
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). `#app { height: 100dvh; display: flex; flex-direction: column }`, `.match-screen { flex: 1; min-height: 0 }`; `.card--mini` grown to 5.4×7.3rem at 0.75rem (12px) text. Verified via `getBoundingClientRect()` in a real browser: `.match-screen` now fills the full 874px viewport height.

### PT-8: A 6+-card hand clips off the right edge with no scroll cue
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). `.hand-row` wraps (`flex-wrap: wrap`) instead of scrolling horizontally, capped at two rows' height with `overflow-y: auto` as a fallback for a hand too large even for that. Verified live with a real 6-card round-2 hand.

### PT-9: The round-reveal overlay appears over the already-cleared next-round board
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). `RoundResult` gained `finalBoard` (`src/engine/matchTypes.ts`/`matchEngine.ts`), a snapshot taken after endOfRound abilities resolve but before the cleanup sweep; the round-reveal overlay's backdrop (`buildBoardRow`/`buildSideLabel` in `matchScreen.ts`) renders that instead of the live board/score. Verified live in both the tutorial and a real match — the round's actual final board and score show correctly behind the overlay.

### PT-11: No coin toss — the match opens with the opponent's card already on the table
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). A `coin-toss` phase shows "Heads."/"Tails.", who leads, and "Game on." before the first turn of any fresh (non-resumed, non-tutorial) match. Verified live.

### PT-12: Auto-targeted On Play never says what it will hit
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). The confirm bar now names the auto-chosen target ("Flips Charlotte.") or says there isn't one ("No legal target — it does nothing."), and highlights the auto-target on the board. Found and fixed a real pre-existing bug along the way: `stagePlay`'s auto-selected target for a "highest/lowest points" filter with multiple candidates picked the first one in raw board order, not the actual highest/lowest — now uses the engine's own `defaultSelect`. Verified the "no legal target" case live (Séance with no face-down cards); the named-target case is covered by new unit tests (`humanTurn.test.ts`, `cardText.test.ts`) exercising the same code path.

### PT-13: Face-down cards show an anonymous card back
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). A dimmed name + printed points label now sits over the card-back art (`buildCardEl`'s face-down branch). Verified visually in the browser.

### PT-14: Match-over overlay doesn't show the Checks earned
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). `MatchScreenOptions.previewResult` — a pure, read-only preview the caller supplies — renders a "+N Checks (+ reward card)" line on the match-over overlay; `main.ts` computes it by calling `recordPickupResult` on a loaded-fresh `PubState` and discarding the returned state. Verified live: "+7 Checks" (loss + first-game-of-day bonus) shown correctly.

### PT-22: The deciding round shows two overlays back to back
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). `afterCommit` now checks `state.status === "complete"` before choosing round-reveal vs. match-over, so a match-ending round goes straight to the one overlay that matters; that round's own score line moved into `buildMatchOverOverlay`. Verified live: a real match ending on round 2 showed one overlay with "Round 2: You 6 — 8 Constable Tobias Mudd" folded in.

### PT-27: Modified points aren't distinguished from printed
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). A face-up board card's points badge gets `card-points--boosted` (green) or `card-points--reduced` (grey) when its effective points differ from printed. Verified visually: two Friend cards buffed by each other showed green "4"s.

### PT-30: Nothing tells the player who leads a round or why
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). The round-reveal overlay now names the next round's leader ("Sir Charles leads round 2."); House Rules' round-rules sentence about ties/wins now also states the leader-swap rule, still six sentences. Verified live.

### PT-2: Tutorial mats explaining the player's own play are overwritten ~0.9s later
- **Fixed:** 2026-09-12, plan step 4.0c (batch C). In tutorial mode, `scheduleNext()` now waits while `mat !== null`, and `dismissMat()` resumes it once the mat is cleared. Found and fixed a regression this same change introduced: the round-ending turn's own mat was never explicitly dismissed once the round-reveal/match-over overlay took over, which would have stalled the next round forever under the new gate — `afterCommit` now clears `mat` itself (tutorial mode only) when transitioning into either overlay. Verified live end to end: a mat now survives past `AI_DELAY_MS` until dismissed, and the house's next turn correctly fires once it is.

### PT-4: After "Take the deck," the deck builder shows thirteen empty, illegal slots
- **Fixed:** 2026-09-12, plan step 4.0d (batch D). `seedStarterDeckIfMissing` (`src/decks/deckStorage.ts`) seeds slot 1 with the starter composition, named "The Village Constable" and selected, whenever no slot is already legal and slot 1 is itself still empty — called both right at tutorial completion (`main.ts`'s `finishTutorial`) and as a boot-time backfill for a save that completed the tutorial before this fix existed (`bootAfterDedication`). Verified live: a fresh install's slot 1 reads "The Village Constable · 20/20 cards · 37/60 pts · Legal · Selected" the first time the builder opens.

### PT-1: The deck builder is not gated by what the player owns
- **Fixed:** 2026-09-12, plan step 4.0d (batch D). New `src/decks/ownership.ts`: owned = the starter deck's fixed quantities + `PubState.collection` (a `foil:` entry counts toward its base card). The deck builder's grid now shows "Owned: N" and caps "+" at `Math.min(owned, maxCopies)`; an unowned card renders dimmed with no +/− controls but stays zoomable (a wishlist) — design.md §14.3's Landlady "Reserved" case (plan step 3.5) folds into this same path, keeping only her specific note text as a per-card override. Also resolved the flagged "should base-60 cards become Bar-Bet-stakeable" question (`src/pub/barBet.ts`'s header): no — design.md's own wording is "stake one card from your collection," and `collection` has always specifically meant "owned beyond the base 60," so the existing behavior was correct, not a symptom of the missing ownership system. Verified live: an unowned Foundry card (Difference Engine) showed dimmed/no controls but zoomed correctly; a starter card (Constable on the Beat) showed "Owned: 2" with +/− capped at 2/2.

### PT-16: Deck-builder tiles carry no ability text and no zoom
- **Fixed:** 2026-09-12, plan step 4.0d (batch D), alongside PT-1/PT-17. New shared `src/ui/cardZoom.ts` (`buildCardZoomEl`/`buildCardZoomOverlay`, extracted from `matchScreen.ts`'s own card zoom per CLAUDE.md's 3.1 flagged duplication — not rewired into `matchScreen.ts` itself, that wasn't this fix's job) gives every deck-card-tile ability text and an `(i)` zoom button showing the full card. Verified live and via a new e2e test.

### PT-17: Pawnbroker tiles show name and rarity only
- **Fixed:** 2026-09-12, plan step 4.0d (batch D), same shared `cardZoom.ts` as PT-16. Pawnbroker tiles now show points, type, keyword chips, ability text, and a zoom button. Verified live and via a new e2e test.

### PT-24: There's no collection view
- **Fixed:** 2026-09-12, plan step 4.0d (batch D) — fell out of PT-1 exactly as predicted: an "Owned only" checkbox in the deck builder's filter row hides any card with zero owned copies. Verified live: checking it (all families) narrowed the grid from 60 to the 14 starter-deck cards a fresh player actually owns, with zero unowned tiles remaining.

### PT-5: The Birthday Invitational is spoiled on the chalkboard and House Rules
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). Went with "hide entirely," not an unlabeled "by invitation" slate — the plan's own exit check ("Invitational invisible day 1") reads as already having settled this in favour of surprise over §10/§13.4's literal table-listing. Both `tournamentsScreen.ts`'s tournament list and `houseRulesScreen.ts`'s tournament table now skip the row entirely (name, date, and prize included) until `invitationalTriggered`. Verified live and via e2e (`tests/e2e/tournaments.spec.ts`, `tests/e2e/houseRules.spec.ts`): the row is fully absent before the date trigger and appears once it fires.

### PT-15: Hub navigation buries the thing to do next under five pub-slang buttons
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `pubHubScreen.ts`'s render order changed: "Tonight's patrons" now comes right after the header, before any button row. "The chalkboard" and "The back room" are now two-line subtitled tiles ("Tournaments" / "Lost & Found, Pawnbroker, Tinker's Bench"). "Save & data" sank to a small underlined link beside House Rules instead of its own row. Verified live at 402×874.

### PT-6: "You've been given the The Village Constable deck"
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `tutorialRewardScreen.ts`'s wording changed from "given the ${deckName} deck" to "given ${deckName}, and N Checks" — the deck name already carries its own "The". Verified live: "You've been given The Village Constable, and 10 Checks."

### PT-31: Checks are never introduced in-fiction
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `tutorialScript.ts`'s `TUTORIAL_AFTER_MAT` (Sir Charles's closing beer mat) now opens with "Checks. The pub's coin. The back room takes them." before its existing line. Verified live at the end of a full tutorial playthrough.

### PT-29: Card types (Character/Gadget/Scheme/Location/Headline) are never defined
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `houseRulesScreen.ts` gained a "Card types" section, one line each from design.md §3's table, using the same list styling as Keywords. Verified live and via e2e.

### PT-28: The second dedication beat is a text box on black
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). The greeting beat now shows `background-the-taproom` behind the overlay and `portrait-sir-charles-wheatstone` above his line, same `--scene-bg` JS-set convention the pub hub/deck builder/back room already use. Verified live.

### PT-26: A Regular's first-win reward is buyable at the Pawnbroker before beating them
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `pawnbroker.ts`'s random-rotation fill now skips any opponent's reward card while that opponent's `rewardClaimed` is still false (a pawned copy already in `pawnedCards` is unaffected — it was earned once already). Two new tests in `pawnbroker.test.ts` pin both the exclusion and that the card can reappear once claimed.

### PT-23: Chalkboard "Lose: 10 Checks" reads as a penalty
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `tournamentsScreen.ts`'s prize line now reads "Consolation: N Checks" instead of "Lose: N Checks". Verified live.

### PT-21: The Bar Bet prompt interposes on every patron tap
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). Tapping a patron row now always starts the match directly; a new opt-in "Bar bet" chip on the row (shown only when eligible) opens the stake overlay instead, via `event.stopPropagation()` so it doesn't also trigger the row's own tap. The overlay now names the opponent's actual bet-pool cards ("you'll take one of theirs — Charlotte, Telegraph Boy or Anonymous Tip") instead of "one of theirs". Verified live and via e2e (`tests/e2e/pubHub.spec.ts`).

### PT-20: The tutorial reward screen is a bare text box
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `tutorialRewardScreen.ts` now shows the same unwrap treatment as every other card reveal: a card-back-illustrated deck card with the deck's name, and a brass "Checks" disc, both animating in. Verified live at the end of a full tutorial playthrough.

### PT-19: Reveal cards render as a wide, short strip with the art cropped
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `.reveal-card` (`src/style.css`) now gets `aspect-ratio: 3/4`, same fix 3.2 already gave `.dedication-card`. Verified live: a Lost & Found pull's art now fills a proper portrait frame instead of a cropped strip.

### PT-18: The chalkboard never says what a tournament is
- **Fixed:** 2026-09-12, plan step 4.0e (batch E). `tournamentsScreen.ts` now prints "Three matches, single elimination, seven opponents drawn from the pool." under the title. Verified live.

### Notes #1/#2 (`wheatstone-bridge-bugfix-plan.md` cluster A): Bar Bet stakes a card instantly, with no stats and no way to back out
- **Fixed:** 2026-09-15, `wheatstone-bridge-bugfix-plan.md` cluster A. Split select from confirm: `src/pub/barBetSelection.ts` (new, unit-tested) holds a pure preview-selection state; tapping a card in `pubHubScreen.ts`'s stake overlay now only selects it for preview (full card detail via the shared `buildCardZoomEl`, same component the deck builder/match screen use) — a distinct "Stake {name}" button is what actually commits, and "Choose a different card" clears the preview without staking anything. Verified via new unit tests (`tests/unit/pub/barBetSelection.test.ts`) and e2e tests (`tests/e2e/pubHub.spec.ts`: select→preview→confirm, and cancel-with-no-bet-placed).

### Notes #3/#4/#5/#10/#11 (cluster B): Deck builder gives no reliable visual signal for family, rarity, or "already in this deck"
- **Fixed:** 2026-09-15, cluster B. `.deck-card-tile` already had a family-colored border (since plan step 2.2) — the actual gaps were rarity having zero visual channel, the "in deck" ring being a barely-visible 1px box-shadow, and no legend tying the family dropdown's names to its colors. Added: rarity texture on deck-card-tile (rivets/groove/gold-tint+shimmer, mirroring the full `.card` component's rarity treatment at a smaller scale) via a new `data-rarity` attribute; a clear "✓ In this deck" badge (`.deck-card-badge`) alongside the existing ring; a family-color legend row under the filters (`src/ui/familyColors.ts`, new and unit-tested, is the one place the family→color mapping is exhaustively checked). Also changed `.card[data-rarity="legendary"]` (src/style.css) so gold-leaf blends with family color via `color-mix` instead of overriding it outright — family and rarity no longer collide on the same channel for legendary cards either, per the bugfix plan's "Decisions already made." **Note #10 (Charlotte's family) resolved as no bug**: her `family: "yard"` matches design.md §8.3's own table exactly, and she renders with Yard's correct blue-grey border — confirmed live and pinned in a new e2e test. Verified via new unit tests (`tests/unit/ui/familyColors.test.ts`) and e2e tests (`tests/e2e/deckBuilder.spec.ts`).

### Note #12 (cluster C): Adding a card in the deck builder jumps the screen back to the top
- **Fixed:** 2026-09-15, cluster C. Every state change in `deckBuilderScreen.ts` does a full `root.replaceChildren()` rebuild, so the new `.deck-builder` element (the actual scroll container) always started at `scrollTop: 0`. `render()` now captures the outgoing screen's `scrollTop` and reapplies it to the incoming one. Verified via a new e2e test that scrolls partway down, clicks an enabled "+" by raw coordinates (so Playwright's own auto-scroll-into-view can't mask the bug), and asserts the scroll position barely moved.

### Note #7 (cluster D): House Rules scrolls on phone but not with a mouse wheel/trackpad
- **Fixed:** 2026-09-15, cluster D. `.house-rules-screen` was the one screen missing the `height: 100%; overflow-y: auto` every sibling screen (`.deck-builder`, `.pub-hub`, `.tournaments-screen`) already has — as a flex item of `#app` with no bound, it just overflowed unclipped. Verified via a new e2e test (shrunk viewport, wheel-scrolled, asserted it reaches the bottom content) run across all four Playwright browser projects (touch and non-touch).

### Note #6 (cluster E): The opponent's Instant (Scheme/Headline) card resolves and disappears too fast to read
- **Fixed:** 2026-09-15, cluster E. A Scheme/Headline resolves its On Play and discards in the same atomic `playTurn()` call (unchanged — design.md's On Play is instant, and the "stay on the table" preference was explicitly out of scope per the bugfix plan's own DESIGN CHECK). Added a UI-only hold instead: `afterCommit` (`src/ui/matchScreen.ts`) now detects when the card that just left the opponent's hand is a Scheme/Headline and shows a non-interactive "{opponent} plays…" overlay (full card detail) for `INSTANT_ANNOUNCE_MS` (1.3s) before moving on to the next turn/overlay. Scoped to the opponent's plays only — the human already sees their own card while staging/confirming it. Verified via a new e2e test (`tests/e2e/instantAnnounce.spec.ts`) that forces a deterministic scenario (a resumed match whose only legal AI move is Inspector's Warrant) and asserts the overlay stays up for a real beat and the effect actually resolved.

### Note #9 (cluster F): Hand doesn't refill after playing a card
- **Resolved as a communication gap, not a bug**, 2026-09-15, cluster F. design.md §6.1 ("if this isn't round 1, each player draws 3") is real and already correctly implemented (`startOfRound`, `src/engine/matchEngine.ts`) — hands *do* grow, just at round boundaries, not per turn, plus whatever a card's own Draw effect adds mid-round. Nothing in-game ever explained this. Added it to the House Rules page's round-structure sentence, still six sentences total (design.md §13.4). A draw-effect card (Police Whistle) is already in the starter deck at 2 copies, reachable in any normal game — no change needed there. Verified via a new e2e test.

### Note #13 (cluster G): Inspector's Warrant's "flip a card worth 3 or less" reads like it could flip more than one
- **Resolved as correct-as-implemented; copy clarified**, 2026-09-15, cluster G. design.md §8.3's printed text and its own tutorial narration ("Turn *a* card of mine face-down... Nicked" — singular) both confirm exactly one card flips; the engine already does this (`Effect.target.count` defaults to 1, and the only card that ever sets `count > 1` — The Reichenbach Falls — is an untargeted `endOfRound` trigger, never a human-staged pick). The printed card text itself is quoted verbatim from design.md and wasn't changed. What *was* genuinely ambiguous: the on-selection prompt just said "Choose a card to Flip" with no reminder there's only one. `effectPromptLabel` (`src/ui/cardText.ts`) now says "Choose one card to Flip" (and the equivalent for unflip/return/buff — every one of them also defaults to a single target). Verified via a new unit test pinning Inspector's Warrant's actual resolution against a board with two qualifying targets (exactly one flips, the higher-points one, per `defaultSelect`'s documented tiebreak) and an updated `cardText.test.ts` assertion.
