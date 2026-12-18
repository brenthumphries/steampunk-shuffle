# Steampunk Shuffle — Game Design Brief

**Status:** v1, **approved by Brent September 10, 2026** (plan step 0.2 complete).
**Authority:** once approved, this document outranks the plan on anything about the game itself. Later steps cite section numbers (`design.md §6.3`). If a downstream step needs a rule this document doesn't give, it adds the rule *here* first, then implements it.
**Notation:** anything in a `Rules text:` block is literal, engine-facing wording. Everything else is intent and flavour.

---

## 1. The pub

### 1.1 Name and address

**The Wheatstone Bridge**, Galvanic Court, off the Strand, London. The year outside is 1871. The year inside is negotiable.

Sir Charles wanted to call it *The Galvanometer*. Nobody could spell it, the sign-writer quoted by the letter, and the regulars had been calling it "the Bridge" for a month before the paint was dry. He has never quite forgiven Faraday for laughing. (Alternatives if you'd rather: *The Concertina & Crown*, *The Playfair Arms*. Both are his inventions too. The Bridge is the recommendation — a pub called *The Something Bridge* is the most English thing there is, and this one happens to be a bridge in the other sense.)

### 1.2 What the Bridge is

A narrow, gaslit public house — taproom, snug, back parlour, cellar — that is considerably roomier inside than the frontage on Galvanic Court suggests. It sits on a fault in time. Sir Charles found it by accident while measuring the earth's current through the cellar floor: his bridge circuit refused to balance, then balanced perfectly, and when the galvanometer read zero the cellar door opened onto a Tuesday in 1603.

He has since understood the arrangement well enough to run a pub on it. The bridge circuit in the cellar keeps the fault *balanced*; while it's balanced, the front door opens on the Strand in 1871 and the cellar door opens on whenever it likes. Patrons who come up the cellar stairs are welcome, as long as they settle their tab. Nobody remembers painting the cellar door blue.

That's the whole science-fiction budget of the game and it buys three things: historical figures from any century can be pub regulars without explanation; legends "in town tonight" is a natural rotation; and the birthday can be a fixed point that the pub has been waiting for.

### 1.3 Sir Charles Wheatstone, proprietor and barkeep

Real man, lightly fictionalised: physicist, inventor of the concertina, the stereoscope and the Playfair cipher, co-inventor of the electric telegraph, populariser of the Wheatstone bridge (he will tell you it was Samuel Hunter Christie's bridge, if you ask; nobody asks), knighted 1868, famously so shy of public speaking that Faraday delivered his lectures for him.

That shyness is the character. He narrates the tutorial in short sentences, apologises when he wins a round, keeps a concertina behind the bar and plays it only when the pub is empty, and communicates anything important by writing it on a beer mat and sliding it across. He is kind, exact, and a little sad that everyone else is better at talking than he is. He is the house: every newcomer's first game is against him, and he never plays a legend's deck — he plays the Foundry, because he built most of it.

**Voice sample (tutorial):**
> "Evening. I'm Wheatstone. This is the Bridge. You'll want a drink and a deck, and I've only got one of those licensed, so — deck. Sit anywhere. Not there. That's Charlotte's."

### 1.4 The Landlady

Sir Charles runs the Bridge. He doesn't own it. The licence over the door reads **SARA ALOYSIUS — Licensed to sell intoxicating liquors, and to keep a house at all hours** and always has, in a hand nobody recognises, on a board that predates the building. The regulars refer to "the Landlady" the way sailors refer to weather. Sir Charles keeps her chair by the fire, keeps the cats fed on her account, and has been holding the cellar door for a specific evening for some years now.

The Landlady is Sara. She is the game's default player name, the dedication, the Birthday Invitational's guest of honour, and the last card you can earn (§14).

### 1.5 The house rules (posted by the bar)

1. No wagers above a sovereign.
2. No arguing with the galvanometer.
3. Cats have right of way.
4. Settle your tab in the century you ran it up.
5. The Landlady's chair is the Landlady's chair.

These appear on the House Rules reference page (§13.4) above the actual rules, so the rules page opens with a joke and feels like part of the pub rather than a manual.

### 1.6 Nokturna in the Bridge's terms

Nokturna is a points game (plan §8). Here it's the pub's card game — "**the Shuffle**" — played at every table, with decks built from cards the regulars trade, win and pawn. Cards depict the people, places, contraptions and headlines of the Bridge's world. Winning a round is "taking the round"; winning the match is "taking the table". Flipping a card is "nicking" it — as in arrest, and as in theft, depending on which family did it.

---

## 2. Tone

**Cozy mystery to Law & Order.** Crimes happen; bodies are discovered, tastefully, off-card. Villains are villains and detectives are clever. Nothing is gory and nobody is cruel for fun. The steampunk is Victorian-engineering steampunk — brass, steam, telegraph wire, difference engines, a dirigible over Holborn — not goggles-and-corsets cosplay. The comedy is dry, mostly in flavour text, and occasionally lets a 20th-century film line walk in through the cellar door (§15).

Rules for writers (the `ss-card-author` skill enforces these):

- Flavour text is one or two sentences, in-world, and never explains the mechanic.
- Historical figures are treated with affection and accuracy where it's funny (Wheatstone's shyness, Christie's eleven missing days, Brunel's hat). Literary figures behave as in their books.
- Violence is implied, past tense, and solved. "The body in the library" is fine; the wound is not described.
- Cats are always right.
- No lettering in art prompts — the UI supplies all text (plan §6).

---

## 3. Card anatomy and types

Every card has: **name**, **type**, **family** (Characters and family-affiliated Gadgets/Schemes) or *neutral*, **printed points** (0–6), **rarity** (common / uncommon / rare / legendary), zero or more **keywords**, optional **ability text**, **flavour text**, **art id**, and (rare) a **second face** (§5.9).

| Type | Nokturna analogue | Has family? | Points | What it is |
|---|---|---|---|---|
| **Character** | family cards | yes | 1–6 | People (and cats). The bulk of every deck. |
| **Gadget** | Item | usually | 0–2 | Contraptions, tools, documents. Small points, small effects, often Persist. |
| **Scheme** | Spell | usually | 0 | One-shot: On Play, then it's spent. Flips, draws, un-flips. |
| **Location** | Location | never | 0 | A place. One active at a time, shared, replaces the last (§5.6). |
| **Headline** | Deity | never | 0 | A newspaper front page — a big, symmetrical, world-changing event. Rare by rarity. |

Family affiliation on Gadgets/Schemes matters only for **Friend** counting (§5.4) and deck-building filters.

---

## 4. The six families

Each family is a playstyle first and a theme second. Newcomers should be able to say "I play the Yard" and know what that means in one sentence. Frame colours are for step 3.1; palette names match the style bible (0.3).

| Family | Who | Playstyle | Signature keywords | Frame |
|---|---|---|---|---|
| **The Yard** | Constables, inspectors, magistrates, the Peelers | **Grind.** Mid points, arrests (Flip), officers who Persist across rounds. Wins round three by still being on the board. | Flip, Persist | Gunmetal blue |
| **The Irregulars** | Street kids, informants, consulting detectives, flower sellers, cabbies — everyone who *knows things* | **Trickery / information.** Low points, Elusive, draw, reveal, cheap answers. Wins by having the right card, not the biggest. | Elusive, Draw, Return | Gaslight amber |
| **The Rookery** | Cracksmen, forgers, fences, Moriarty's web | **Trickery / aggro.** Low-to-mid points, Flips that steal tempo, cards that leave before they can be arrested. Wins round one fast and bluffs round two. | Flip, Return, Elusive | Oxblood leather |
| **The Foundry** | Engineers, inventors, automatons, the works | **Points-fast / ramp.** The highest printed points in the game and the fewest abilities. Machines that Persist and stack up. Wins by weight. | Persist, high points | Brass and copper |
| **The Salon** | Authors, aristocrats, vicars' daughters, mediums, the village green — the cozy-mystery cast | **Friend synergy.** Individually weak, collectively strong; un-flips, protections, the pub cats. Wins when the drawing room is full. | Friend, un-flip | Verdigris |
| **The Coven** *(added with the Cunning Folk, November)* | Hedge witches, cunning folk, tea-leaf readers, herbwives, almanack-makers | **Foresight.** Set up your draws with Scry (§5.16), soften threats with hexes, and always know what's coming. | Scry, hexes | Heather |

**Points curves** (average printed points across the family's Characters; 1.5 authors to these, 1.4 verifies): Foundry 3.8 · Yard 3.0 · Coven 2.6 · Salon 2.4 · Rookery 2.4 · Irregulars 2.0. Total printed points across a family's nine cards should land between 18 (Irregulars) and 30 (Foundry).

**Archetypes players discover** (for opponent decks and the House Rules page): *Yard + Salon* "the Village Constable" (starter deck) · *Foundry + Yard* "Heavy Industry" · *Rookery + Irregulars* "The Long Con" · *Salon + Irregulars* "The Parlour Game" · *Foundry + Rookery* "Sabotage" · *Coven + Salon* "The Reading Room" · *Coven + Foundry* "Natural Philosophy".

---

## 5. Keywords and rules text (engine spec)

Keyword names are canonical and appear in the UI exactly as written. Reminder text (in parentheses on the card, MTG-style) is what a newcomer sees.

### 5.1 Points
Every card has printed points. A player's **score** for the round is the sum of the **effective points** of face-up cards on their side. Effective points = printed points + modifiers (Friend, Locations, abilities). Face-down cards have 0 effective points and no keywords or abilities. Effective points cannot go below 0.

### 5.2 On Play
*(Does something once, when you play it.)*
Rules text: `On Play` abilities resolve immediately after the card enters play, before the turn passes. If a card enters play any other way (e.g. un-flipped, transformed), On Play does **not** trigger.

### 5.3 Persist
*(Stays on the table at the end of the round.)*
Rules text: At end of round, a face-up card with Persist stays in play on its side and its points count in the next round. A face-down card is discarded at end of round even if it has Persist.

### 5.4 Friend +N
*(Worth N more while another face-up Friend is on your side.)*
Rules text: While at least one **other** face-up card on your side has Friend, this card gets +N effective points. The bonus does not stack per Friend unless the card says "for each". Face-down Friends don't count.

### 5.5 Elusive
*(Can't be flipped.)*
Rules text: This card cannot be Flipped and cannot be chosen by an opponent's Return or steal effect. It can still be discarded at end of round normally.

### 5.6 Location
*(One at a time, shared. A new one replaces the old.)*
Rules text: Locations play to the shared centre slot, not to a side. Playing a Location discards the current one. A Location stays through round ends. Locations have 0 points, cannot be Flipped, and are not on either side for Friend purposes. Location effects apply to both players unless the text says "your".

### 5.7 Flip
*(Turn an opposing face-up card face-down. It's worth 0 and does nothing.)*
Rules text: `Flip <target>` turns a face-up card on the opponent's side face-down. Flipped cards keep their identity (so an un-flip restores them) but have 0 points and no keywords/abilities while face-down. All face-down cards are discarded at end of round. Flip cannot target Elusive cards or Locations. If no legal target exists the Flip does nothing. Targeting constraints like "worth 3 or less" test **effective** points at the moment of the Flip.

**Un-flip** is not a keyword; it's ability text: "Turn one of your face-down cards face-up." An un-flipped card resumes its printed points, keywords and continuous effects; On Play does not retrigger.

### 5.8 Return
*(Goes back to your hand at the end of the round.)*
Rules text: At end of round, a face-up card with Return goes to its owner's hand instead of being discarded. Face-down cards are discarded regardless. Return beats Persist if a card somehow has both.

### 5.9 Draw N
Rules text: Draw N cards from the top of your deck. If the deck has fewer than N, draw what's there. There is no hand limit.

### 5.10 Transform (legend-only, two-faced cards)
*(At the start of each round, this card turns over to its other face.)*
Rules text: A two-faced card is one card with a front face and a back face, each with its own name, points, keywords and text. Only the front face counts for deck-building points. At the start of each round (before draws), every face-up two-faced card in play transforms to its other face; this is not "entering play", so On Play doesn't trigger. Transforming keeps any Persist/face-down state. Only Dr Jekyll uses this in v1 (§9.3); the schema (1.1) must support it, the engine (1.2) must test it.

### 5.11 Reveal
Rules text: "Reveal your opponent's hand" shows the opponent's hand face-up to you until end of turn. In the UI this is a fanned overlay; the AI, when it reveals yours, just knows (it already samples hidden hands — this sets its sample to the truth for one turn). Holmes only, v1.

### 5.12 Legendary (rarity rule)
Rules text: A deck may contain at most **one** copy of each legendary card.

### 5.13 Timing and ordering
- Continuous effects (Friend, Location modifiers) are recomputed whenever the board changes.
- When a card is played: it enters play → its own On Play resolves → then any "whenever a card is played" effects from Locations resolve. There are no other triggered effects in v1; keep it that way unless this section is amended.
- The engine must never ask a question it can't answer deterministically: every targeted ability has a target-selection rule for the AI (highest effective points, then leftmost/oldest) and prompts the human.

### 5.14 Undying (seasonal — Hallowe'en, §17)
*(If this is face-down at the end of the round, it goes back to your hand instead of the discard.)*
Rules text: At end of round, a **face-down** card with Undying goes to its owner's hand instead of the discard. It is the one keyword that works while its card is face-down, so it is the answer to Flip, just as Return (§5.8) only ever works on face-up cards. If a card has both Return and Undying, Return applies while it is face-up and Undying while it is face-down, so it reaches the hand either way. If it has both Persist and Undying, it stays on the table while face-up and goes to hand instead of the discard once flipped. Undying is resolved in the end-of-round cleanup (§6.2 step 3), not as a triggered effect, so it does not add a trigger kind (§5.13). It resolves after any end-of-round ability, so a card flipped by one still comes home.

### 5.15 Moonrise +N (seasonal — Hallowe'en, §17)
*(Worth N more in the final round.)*
Rules text: While it is the final round, a face-up card with Moonrise gets +N effective points. Continuous, like Friend (§5.4): recomputed whenever the board changes, and it stacks with Friend and Location modifiers. A face-down card has no Moonrise. **The final round** is round 3, which always ends the match (§6.3), and also round 2 when one player already holds a round win, since that round can end the match too (2–0). Round 2 after a tied round 1 is not final: no one can take the table yet. The check reads only rounds *before* the current one, so a round's score means the same before and after its result is recorded.

### 5.16 Scry N (the Coven, November)
*(Look at the top N cards of your deck. Put any of them on the bottom and the rest back on top, in any order.)*
Rules text: `Scry N` looks at the top N cards of the controller's deck (as many as are there, if the deck has fewer than N). The controller chooses any of them to put on the bottom of the deck, in an order they choose, and puts the rest back on top, in an order they choose. If the deck is empty, nothing happens and nothing is asked. Scry changes the order of cards and never their number: no card is drawn, discarded or revealed to the opponent. It resolves wherever it is printed, in order with the card's other effects, so "draw 1, then Scry 2" Scrys the deck as it stands after the draw. A Location has no controller and no deck, so it cannot Scry. Engine: the `scry` effect, with an optional `chooseScry` callback on `playTurn`, the way targeted effects take `chooseTargets`; with no callback the order is left alone, which is what the AI's lookahead does, so Scry adds nothing to the legend dial's search cost. Human: a Scry overlay shows the looked-at cards in a Top row and a Bottom row; tap a card to send it to the other row, use the arrows to reorder within a row, and tap Done. AI: it keeps a card on top when its value (printed points, with the Persist, Friend and Moonrise nudges the hand evaluator already uses) is at least the average of its own deck, best card first, and bottoms the rest.

### 5.17 Full Moon +N (January, the real moon)
*(Worth N more on the nights around a full moon.)*
Rules text: While the local calendar day of the match's start is the day before, the day of, or the day after a full-moon instant (read in local time), a face-up card with Full Moon gets +N effective points. Continuous, like Moonrise (§5.15): recomputed whenever the board changes, and it stacks with Friend and Location modifiers. A face-down card has no Full Moon. **The flag is fixed at match start**: `createMatch` records `fullMoon: isFullMoonNight(startDate)` on `MatchState` and nothing reads a clock afterwards, so a match that runs past midnight, a resumed match and a replay all agree. A match saved before the keyword existed has no flag, which reads as false. Matches created without a `startDate` (tests, simulations, the tutorial's forced hands, AI-vs-AI bracket simulation) have no moon. AI: a card with Full Moon is worth its full bonus in hand when the flag is set, and nothing otherwise.

The moon itself is `src/sky/moon.ts`: new and full moon instants from Jean Meeus, *Astronomical Algorithms* (2nd ed.), chapter 49 (main periodic terms and the fourteen planetary arguments, ΔT for 2005-2050), good to a few minutes, pure and offline. `moonPhase(date)` gives one of eight named states and an illumination 0-1, interpolating between the true new and full instants; `isFullMoonNight(date)` is the rule above. Callers pass `today()` (`src/events/eventClock.ts`), so the `?now=` dev clock reaches it.

**Hub moon.** A small moon in the taproom window, drawn in SVG by code (eight states, a soft glow on the full moon), year-round. Tapping it shows a beer mat: the phase's name and a line in Sir Charles's voice (`src/sky/moonLines.ts`), plus "Full moon tonight. The Hampstead gentleman sends his apologies." on a full-moon night. No new storage: the moon is computed.

### 5.18 Devoted +N (February)
*(Worth N more while <partner> is face-up on your side.)*
Rules text: a face-up card with Devoted gets +N effective points while a face-up card with the id named by its `devoted.partner` is on the same side. Continuous, like Friend (§5.4): recomputed whenever the board changes, and it stacks with Friend, Moonrise, Full Moon and Location modifiers. It is one-directional: the partner needs no Devoted of its own and gains nothing. It does not stack per copy: two face-up partners give the bonus once. A face-down Devoted card scores nothing, and a face-down partner does not count. A partner on the other side never counts, and neither does the Devoted card itself. `partner` is a card id; the validator (`devotedPartnerErrors`) checks it names a real card in the full registry. In a public build a giftOnly partner is simply never in play, so its Devoted card never gets the bonus. `TargetFilter.hasKeyword: "devoted"` works with no change. The reminder text names the partner ("Worth 2 more while Heathcliff is face-up on your side."). AI: in its hand evaluation a Devoted card is worth its bonus when its partner is already face-up on its side, and a partner is worth the bonus of each face-up Devoted card still waiting for it (`devotedNudge`); the search itself sees the bonus through `boardScore`. UI: a faint gold thread joins a bonded pair on the board row, animated, and static under Reduce Motion (`src/ui/bondThreads.ts`).

---

## 6. Match rules (engine spec)

### 6.1 Setup
Each player has a legal 20-card deck (§7.2). Shuffle. Draw 4. Sir Charles's sovereign is tossed to decide who **leads** round 1 (animated coin; in the tutorial the house always leads).

### 6.2 Round
1. **Start of round.** Transform any two-faced cards (§5.10).
2. **Three turns each, alternating**, leader first. At the start of your turn, draw one card (§5.9) — then you must play exactly one card from your hand. If your hand is empty you pass. There is no voluntary pass.
3. **End of round.** Compare scores. Higher score takes the round; equal scores, nobody takes it. Then: Return cards go to hand; face-down cards are discarded; face-up non-Persist cards are discarded; Persist cards and the Location stay.
4. **Next leader:** whoever did **not** take the previous round. If nobody took it, the player who did not lead it.

### 6.3 Match end
- First player to take **two rounds** takes the table. The match ends immediately (a third round isn't played after 2–0).
- After three rounds with no player on two: more rounds taken wins; else higher **total** score across all three rounds wins; else the match is a **draw**.
- Draws: pickup games pay no reward and count as neither win nor loss. Tournaments cannot end in a draw — the sovereign is tossed ("The galvanometer's call").

### 6.4 Undo
A human may take back a card before the turn commits (plan 2.1). The commit is the moment On Play resolves. No undo after commit; the AI never undoes.

### 6.5 Hidden information
Hands and decks are hidden; discards are public; the top of the deck is unknown. The AI (1.3) samples opponent hands from the known deck list minus seen cards — every opponent's deck list is public in the pub ("everyone knows what Mudd plays"), and the player's own deck is known to the AI likewise. This is a design choice: it keeps the AI honest and makes deck lists a thing players read.

---

## 7. Points economy, rarity and deck legality

### 7.1 Why points are the economy
There is no mana. The **60-printed-point cap** across 20 cards is the entire resource system: every high-point card you add forces low-point cards elsewhere, and low-point cards are where the abilities live. The community wisdom for Nokturna — 50–60 points, focus on one or two families, abilities over vanilla — is the intended endgame here too, and the starter deck deliberately sits at 37 so there is room to grow into.

### 7.2 Deck legality (1.1 validator)
Rules text: A deck is legal when it has exactly 20 cards; no more than 2 copies of any card by name; no more than 1 copy of any legendary; total printed points (front faces) ≤ 60. The player's 13 deck slots may hold illegal decks; illegal decks cannot be selected for play and the builder says why.

### 7.3 Rarity
Rarity governs how much a card *does*, not how many points it's worth. A common can be a 5-point vanilla; a rare is usually cheap points with a clever text box.

| Rarity | Design rule | Frame treatment (3.1) |
|---|---|---|
| Common | Vanilla, or one keyword | Plain family frame |
| Uncommon | One keyword + one short ability | Frame with rivets |
| Rare | Two keywords, or a targeted ability with a condition | Engraved frame |
| Legendary | Unique, one per deck, signature of a legend or the Landlady | Gold-leaf frame, foil shimmer |

### 7.4 Printed-point ranges
Character 1–6 · Gadget 0–2 · Scheme 0 · Location 0 · Headline 0 · Legendary Character 2–6. Nothing prints above 6. Effective points can exceed 6 via Friend and Locations; the sim (1.4) flags any card whose *average* effective points exceed printed + 3.

---

## 8. Card set v1 (what 1.5 authors)

### 8.1 Composition — 60 cards

| Slice | Count | Rarity split |
|---|---|---|
| 5 families × 9 (6 Characters incl. 1 pub cat, 1 Gadget, 1 Scheme, 1 Headline) | 45 | per family: 4 C, 3 U, 2 R |
| Locations | 8 | 4 U, 4 R |
| Legend signature cards (§9.3) | 6 | legendary |
| The Landlady (§14.3) | 1 | legendary |
| **Total** | **60** | 20 C · 15 U · 10 R · 8 Loc · 7 L |

Headlines are family-flavoured but **neutral** for Friend purposes, so any deck can run them.

### 8.2 The pub cats (one per family, all Friend — "the clowder")

The five cats of the Bridge. All are Characters, all have Friend, and because Friend counts any other Friend, a Salon player running three cats gets the whole clowder purring. They are the most personal cards in the set; the art brief for each cites the real cat.

| Cat | Family | Card | Rules | Flavour |
|---|---|---|---|---|
| **Hiawatha** | Irregulars | 2 pts, rare | Elusive. Friend +1. On Play: Flip an opposing card worth 2 or less. | *He called from down the hall and round the corner. You went. That was the mistake.* — Art: black American shorthair, half in shadow, eyes only. |
| **Banshee** | Salon | 3 pts, uncommon | Friend +1. On Play: discard the active Location. | *Nobody is going anywhere in the carriage. Nobody. Ask her.* — Art: long-haired tortoiseshell mid-yowl in a hansom cab. |
| **Bramwell** | Salon | 2 pts, common | Friend +2. | *Announces himself in the doorway, then in your lap, then again in case you missed it.* — Art: tuxedo cat in evening dress posture, mouth open. |
| **Charlotte** | Yard | 2 pts, uncommon | Persist. Friend +1. | *Once settled she is not moving, and neither, constable, are you.* — Art: grey-on-grey American shorthair asleep on a constable's helmet. |
| **Emily** | Rookery | 1 pt, rare | Elusive. Return. On Play: Draw 1. | *Small, brown, and gone before the treat tin closes.* — Art: tiny long-haired brown tabby on a pawnbroker's counter, one paw in a tin. |

A Location and a Headline complete the set: **The Parsonage Snug** (Location, uncommon: *Each face-up Friend card gets +1.* — *Where the cats sleep. Named for a house in Haworth none of them have visited.*) and **CAT BURGLAR STRIKES AGAIN** (Headline, rare: *On Play: each player Flips their own lowest-point non-Elusive card.* — *Nothing taken but a sardine. Constabulary baffled.*)

### 8.3 Tutorial cards (must exist with exactly these stats)

The tutorial (§13) forces specific hands. These cards are locked; 1.5 may retune anything *else*.

**Player's starter deck — "the Village Constable" (Yard + Salon), 20 cards, 37 printed points:**

| × | Card | Family / type | Pts | Rarity | Text |
|---|---|---|---|---|---|
| 2 | Constable on the Beat | Yard Character | 3 | C | — |
| 2 | Night Watchman | Yard Character | 5 | C | — |
| 1 | Sergeant Pike | Yard Character | 4 | U | Persist. |
| 2 | Inspector's Warrant | Yard Scheme | 0 | C | On Play: Flip an opposing card worth 3 or less. |
| 2 | Police Whistle | Yard Gadget | 1 | C | On Play: Draw 1. |
| 1 | Charlotte | Yard Character | 2 | U | Persist. Friend +1. |
| 2 | Parlour Guest | Salon Character | 2 | C | Friend +1. |
| 1 | Amateur Sleuth | Salon Character | 2 | U | Friend +2. |
| 1 | Bramwell | Salon Character | 2 | C | Friend +2. |
| 1 | Séance | Salon Scheme | 0 | U | On Play: turn one of your face-down cards face-up. |
| 2 | Afternoon Tea | Salon Gadget | 1 | C | Friend +1. |
| 1 | The Parsonage Snug | Location | 0 | U | Each face-up Friend card gets +1. |
| 1 | Hiawatha | Irregulars Character | 2 | R | Elusive. Friend +1. On Play: Flip an opposing card worth 2 or less. |
| 1 | Emily | Rookery Character | 1 | R | Elusive. Return. On Play: Draw 1. |

(Two cats outside the deck's families on purpose: the starter teaches that families are a guide, not a rule, and it shows off two cats early.)

**The House deck — Sir Charles's Foundry deck for the tutorial** (also his everyday deck; only these nine cards are locked):

| Card | Type | Pts | Rarity | Text |
|---|---|---|---|---|
| Apprentice Fitter | Foundry Character | 2 | C | — |
| Boiler Hand | Foundry Character | 3 | C | — |
| Riveter | Foundry Character | 3 | C | — |
| Brass Cog | Foundry Gadget | 1 | C | Persist. |
| Steam Hammer | Foundry Character | 4 | C | — |
| Foreman Gudgeon | Foundry Character | 5 | U | — |
| Difference Engine | Foundry Character | 6 | U | — *(No Persist: it must not carry into round 3 of the tutorial.)* |
| Sabotage | Foundry Scheme | 0 | U | On Play: Flip an opposing card worth 3 or less. |
| The Concertina Works | Location | 0 | U | Each face-up Foundry Character gets +1. *(Sign on the wall: NO STAIRWAY.)* |

---

## 9. Opponents

Every opponent has a **tier** (sets the AI dial from 1.3), a **deck** (public), a **reward card** (given once, on your first win against them), a **bet pool** (cards they'll stake in a Bar Bet, §11.5) and a **line** (what they say when they sit down). Authoring priority for 1.5 is the table order; the plan's "10 decks" in 1.5 covers the House deck, four regulars, three seasoned and Holmes, Christie, Jekyll. The rest land in 2.3.

### 9.1 Regulars (tier 1 — AI "regular": loses ~40% to the starter deck played sensibly)

| Opponent | Family | Deck archetype | Reward card | Line |
|---|---|---|---|---|
| **Constable Tobias Mudd** — a rookie Peeler, earnest, always slightly out of breath | Yard | Straight points, one Warrant | *Sergeant Pike* | "I'm not on duty. Well. I'm a bit on duty." |
| **Old Nell Ashby** — flower seller, knows everything, tells you half | Irregulars | Cheap Elusive cards, draw | *Nell's Basket* (Gadget: On Play: Draw 2) | "Violets, guv? Or the other thing?" |
| **"Dodgy" Reg Farrow** — a fence with a wounded sense of honour | Rookery | Return tricks, one Flip | *Reg's Ledger* (Scheme: Flip an opposing card worth 2 or less; Draw 1) | "Everything on this table's legitimate. Mostly." |
| **Miss Prudence Hollis** — the vicar's daughter, writes mysteries under a man's name | Salon | Friend, Afternoon Tea, the cats | *Miss Hollis, Authoress* (3 pts, Friend +2, Elusive) | "I've already worked out how you did it. Sit down." |

### 9.2 Seasoned (tier 2 — AI "seasoned": wins ~55–60% vs the starter, ~45% vs a tuned deck)

| Opponent | Family | Deck archetype | Reward card | Line |
|---|---|---|---|---|
| **Inspector Bucket** (Dickens, *Bleak House*, 1853) — the first police detective in English fiction, patient, forefinger raised | Yard + Irregulars | Persist officers, two Flips, reveal-ish draw | *Bucket's Forefinger* (Scheme: Flip an opposing card worth 4 or less) | "I'll just sit here, if I may, and think about you." |
| **Ada Lovelace** — the Countess, Babbage's collaborator, the first programmer | Foundry | Heavy Industry with engines that Persist | *The Analytical Engine* (5 pts, Persist, Elusive) | "Your deck has a loop in it. I can see it from here." |
| **Irene Adler** (Doyle) — *the* woman; the only one who beat Holmes | Rookery + Irregulars | The Long Con: Elusive, Return, one big Flip | *The Photograph* (Scheme: Return one of your cards to hand; Draw 1) | "Good night, Mr Sherlock Holmes." |
| **Charles Dickens** — serialist, public reader, walks twenty miles a night | Salon | The Parlour Game: Friend and draw, Return cards that come back every round | *Next Instalment* (Gadget, 1 pt, Return, Friend +1) | "You'll have to wait for the ending. Everyone does." |

### 9.3 Legends (tier 3 — AI "legend": beats random play >95%; ~70% vs the starter, ~50% vs a tuned deck)

Legends come up the cellar stairs. Two are "in town" on any given real-world day (§12.3). Each carries a **signature legendary card** that you earn on your first win against them.

| Legend | Family | Signature card | Deck and personality |
|---|---|---|---|
| **Sherlock Holmes** | Irregulars | *Sherlock Holmes* — 4 pts. Elusive. On Play: Reveal your opponent's hand, then Flip an opposing card worth 3 or less. | Irregulars + Yard (Lestrade, Mrs Hudson, the Baker Street boys). Plays the information game: cheap Elusive cards, holds his Flips for round three. Bored between turns. "You've been to the Foundry. It's on your cuff." |
| **Professor Moriarty** | Rookery | *Professor Moriarty* — 5 pts. Persist. On Play: Flip an opposing card worth 4 or less. | Rookery + Foundry ("Sabotage"). Round one is a feint; round two he Persists something ugly and rounds three is arithmetic. His deck contains the Location *The Reichenbach Falls* (rare: *At end of round, each player Flips their own highest-point card* — no Elusive exception) and he'll use it when behind. "You stand fire admirably." |
| **Agatha Christie** | Salon | *Dame Agatha* — 3 pts. Elusive. Friend +2. On Play: Return one of your other face-up cards to hand. *(Flavour: "Missing for eleven days in 1926. Not related to Samuel Hunter Christie, who actually invented the bridge — Sir Charles mentions this more than you'd expect.")* | The Parlour Game with a twist: Friend deck that Returns key cards so the drawing room fills again next round. Her deck holds the Location *The Overnight Express* (rare: *At end of round, Persist cards are discarded instead*) — everybody did it. "The obvious suspect is the deck you built." |
| **Hercule Poirot** | Yard | *Hercule Poirot* — 4 pts. Friend +1. On Play: Flip the opposing card with the most effective points. | Yard + Salon, order and method: Persist officers, then Poirot in round three to remove the biggest thing on your side. Fussy about the arrangement of his cards on the table (UI: his cards always snap to a perfect row). "The little grey cells, mon ami, have already finished." |
| **Dr Jekyll / Mr Hyde** | Salon / Rookery | *Dr Henry Jekyll* — 2 pts. Persist. Friend +2. **Transforms** at the start of each round into **Mr Edward Hyde** — 6 pts. Elusive. At end of round, if Hyde is face-up, Flip one of your own other cards (he's a liability). | Salon front, Rookery back. Plays Jekyll in round one so round two opens with a 6-point Hyde already on the board, then plays round three around Hyde's liability. The AI's dial flips too: Jekyll rounds play "seasoned", Hyde rounds play "legend" — implement as a per-round dial override. "I'm quite well. Round two, ask again." |
| **Mary Shelley** | Foundry | *Mary Shelley* — 3 pts. On Play: turn one of your face-down cards face-up; it gets +2 this round. *(It's alive.)* | Foundry "creature" deck with the Young Frankenstein easter eggs (§15): *Abby Normal* (6 pts, On Play: Flip one of your own cards worth 2 or less), *Put the Candle Back* (Location: *Whenever a card is played, its owner may un-flip one of their face-down cards worth 1 or less* — the bookcase turns), *Eye-gor* (1 pt, On Play: Draw 1 — "walk this way"). She un-flips her own wreckage every round. "I wrote him at nineteen. What have you made?" |

**Stretch legends** (post-v1, only if 1.5 has room; both are in the plan's public-domain pool): **William Shakespeare** (Salon — Location *The Globe*: every face-up Character has Friend +0, i.e. counts as a Friend) and **Robin Hood** (Rookery/Irregulars — *Robin of Locksley*, 3 pts, Elusive, On Play: take control of an opposing non-Elusive card worth 2 or less — the only steal in the game, and the reason §5.5 mentions steal).

### 9.4 AI dials (for 1.3)

| Dial | regular | seasoned | legend |
|---|---|---|---|
| Lookahead | 1 turn | 2 turns | 3 turns |
| Hidden-hand samples | 1 | 8 | 32 |
| Evaluator noise | high (picks a random top-3 move 40%) | low (top-2, 15%) | none |
| Holds Flips for the last turn of a round | never | sometimes | when it wins the round |
| Concedes a round it can't win (dumps low cards) | never | yes | yes, and saves the good cards |

---

## 10. Tournaments

All tournaments are **8-seat single elimination** vs AI (quarter, semi, final — three matches). Seats are the player plus seven opponents drawn from the eligible pool; brackets are shown as a chalkboard by the bar. Entry costs Checks (§11.1). Losing at any stage pays the consolation; only the final pays the prize card.

| Tournament | When | Eligible field | Entry rule (deck) | Entry | Prize (winner) | Consolation |
|---|---|---|---|---|---|---|
| **The Tuesday Knockout** | always | Regulars + Seasoned | any legal deck | 20 Checks | 60 Checks + a random uncommon | 10 Checks |
| **The Peelers' Cup** | after 5 wins | Regulars + Seasoned (Yard opponents favoured) | ≤ 45 printed points *(the "pauper" format — abilities over weight)* | 40 Checks | 120 Checks + a random rare | 15 Checks |
| **The Reichenbach Open** | after 20 wins | Seasoned + all Legends | at least 12 cards from a single family | 80 Checks | 250 Checks + a random legendary you don't own (or 300 Checks if you own them all) | 30 Checks |
| **The Birthday Invitational** | unlocks **October 30** (any year), stays unlocked once triggered | All six legends + Sir Charles | any legal deck | free | *The Landlady* (§14.3), 500 Checks, and the toast (§14.4) | the toast anyway |

Tournament matches use the normal rules; draws are broken by the sovereign (§6.3). The bracket persists in the save, so a tournament can be left mid-way and resumed. 2.4 tests the Oct 30 trigger by faking the clock.

---

## 11. Card acquisition and the Checks economy

The pub's currency is **Checks** — brass pub checks, the real Victorian tokens pubs stamped and redeemed. The UI shows them as a small brass disc with a "W". Nothing is ever *lost* permanently: cards you gamble away go to the Pawnbroker's window where you can buy them back.

### 11.1 Earning Checks

| Event | Checks |
|---|---|
| Win a pickup game vs a Regular / Seasoned / Legend | 8 / 15 / 30 |
| Lose a pickup game (any tier) | 2 |
| Tournament consolation / prize | see §10 |
| First win vs each opponent | + their reward card |
| Daily: first pickup game of the real-world day | +5 |

### 11.2 Pickup games (2.3)
"Tonight's patrons" shows who's in: all unlocked Regulars and Seasoned, the two Legends in town, and Sir Charles (always). Beat someone for the first time → their reward card is revealed with the "unwrap" animation and goes to your collection. Subsequent wins pay Checks.

### 11.3 Lost & Found (Haiku, 2.5)
Once per real-world day, the box behind the bar has something in it: 70% common, 25% uncommon, 5% rare, weighted away from cards you already have two of. Free. Sir Charles: "Nobody's claimed it. I've asked."

### 11.4 The Pawnbroker (2.5)
Three cards in the window, rotating daily (seeded from the date so it's testable): common 15, uncommon 35, rare 90 Checks. Legendaries never appear. Cards you lost in Bar Bets appear here first, at their rarity price. Buy button reads *Take my Checks*.

### 11.5 Bar Bet (2.5)
Before a pickup game you may stake one card from your collection (not one that would make any saved deck illegal — the builder shows which). Win → you also receive a card from the opponent's **bet pool** (each opponent lists 3–4 cards, mostly uncommons, one rare for Seasoned/Legends). Lose → your staked card goes to the Pawnbroker's window. House rule 1 applies: one card per bet.

### 11.6 The Tinker's Bench (2.5)
Sir Charles will take **two copies** of the same card plus 10 Checks and give you back **either** a **foil** of that card (cosmetic shimmer, same rules, shows as a distinct collection entry) **or** a random card of the **next rarity up** (common → uncommon → rare; rares can only become foils; legendaries can't be fused). Since decks cap at two copies, a third copy is exactly the thing you'd want to fuse.

### 11.7 Budget check (for 1.4 / 2.5)
A sensible newcomer playing ~4 games a day earns ~40–60 Checks/day plus a Lost & Found card. That buys one Pawnbroker uncommon a day, one Knockout entry every other day, and the Peelers' Cup weekly — about right for a game that should feel generous over the ~six weeks she'll have it before the Invitational.

---

## 12. Progression

### 12.1 Titles and unlocks (by pickup + tournament wins combined)

| Wins | Title (shown on the deck-slot screen) | Unlocks |
|---|---|---|
| 0 | Newcomer | Sir Charles, the four Regulars, the Tuesday Knockout, Lost & Found, Pawnbroker |
| 3 | Regular | Bar Bet, Tinker's Bench, first Seasoned opponent (Bucket) |
| 5 | Known at the Bar | All Seasoned, the Peelers' Cup |
| 10 | Seasoned | Legends begin coming through the cellar door (§12.3) |
| 20 | Notorious | The Reichenbach Open |
| 35 | Legend of the Bridge | Foil frame on the player's name; nothing else — it's a title |

### 12.2 Difficulty curve intent
The starter deck should beat Regulars about 60% of the time when played sensibly and lose to Seasoned about as often, so the first deck-building moment ("I need better cards") arrives naturally around win 5. Legends should feel unfair the first time and fair once the player has a 55+-point deck built around one family. 3.7 reviews this with a newcomer's eyes.

### 12.3 Legends in town
From 10 wins, two Legends are in the pub each real-world day, chosen deterministically from the date (so tests can pin it) with the rule that each of the six appears at least every third day. On tournament days for the Open and the Invitational, everyone eligible is in.

### 12.4 Save (2.6)
Autosave after every committed turn and every screen transition. Save contains: collection (with foil flags), 13 deck slots, Checks, win/loss record per opponent, reward-card flags, unlock flags, active tournament bracket, current match state, tutorial/hint progress, settings, first-launch flag, Invitational-triggered flag. Export/import via Share sheet as a single JSON blob.

### 12.5 Ledgers
A **ledger** is one separate game on a device: its own wins, collection, decks, Checks, tournaments, active match, tutorial/hint progress, player name, and every seasonal-event system that lives inside the pub state (gifts, advent doors, Booth draws and salt, the year's recap stats). Up to **4** (`MAX_LEDGERS`) per device. Release 1.1; the plan is `docs/plans/monthly/14-saves-and-android.md` §2.

- **Keys.** The registry is the global key `ws:ledgers` (`activeId`, plus `{ id (uuid), name, createdAt, lastPlayedAt, summary: { title, wins, collectionCount } }` per ledger). Every per-game store is `ws:<id>:<name>` (`pub-state`, `deck-slots`, `tournament-state`, `active-match`, `tutorial-state`, `player`), built only by `storageKey(name)` in `src/save/storageKey.ts`. Device-wide keys are the registry, `ws:backup:v1` and the mute toggle (`steampunk-shuffle:audio-muted`); they are the `GLOBAL_KEYS`. `tests/unit/save/namespacing.test.ts` scans `src/` and fails on any storage call that is neither.
- **The Ledger Shelf** (`src/ui/ledgerShelfScreen.ts`; from the hub's "Ledgers" button and from Save & data): a book per ledger with its name, title, wins, cards collected and last played, the one in use marked. **New** (a name is required; it begins at the tutorial and skips the dedication), **Switch**, **Rename**, **Delete**. A name is unique on the device, ignoring case. The ledger name is the shelf's label; it is separate from the player name typed in the taproom.
- **Switching** makes the other ledger active and reloads the app, so every module reads the new keys. A match in progress needs no extra save (it is written on every move) and resumes when the player switches back. The shelf cannot be opened mid-match.
- **Leaving a tutorial.** A ledger that is still in its tutorial shows a "Ledger Shelf" button in the match's top bar, but only when the device has more than one ledger (a first-ever install keeps the tutorial as it was). It asks "Back to the shelf?", then opens the shelf. This is not a concession: the tutorial is not marked done, and opening that ledger again deals the tutorial afresh (the forced script is not resumable mid-match); the shelf's Back returns to it.
- **Deleting** needs the ledger's name typed, and exports that ledger to a file through the same share-or-download path as "Export save" first (`deleteLedger` refuses without `backedUp: true`). On the web a download counts. In the iOS app the backup is written to a cache file and handed to the native share sheet (Capacitor Filesystem and Share), and the ledger is deleted only if the share resolves as completed; if the player cancels or it fails, nothing is deleted and the shelf says "The backup was not saved. <Name> is still on the shelf." Deleting the active ledger activates the most recently played other; deleting the last starts a blank one.
- **Migration** (non-negotiable, plan §2.3). On the first launch with no registry and an old save present, `initLedgers()` writes `ws:backup:v1` (every old key raw, plus a normal export), then **copies** (never moves) each `steampunk-shuffle:*` per-game key into a new ledger named from the player name, then writes the registry with `migratedAt`. It is idempotent, and an interrupted run re-uses the id recorded in the backup. The original keys stay for `CELLAR_DAYS` (30); the first launch on or after day 30 deletes them (`today()`, not `new Date()`). During those 30 days Save & data offers "Restore the cellar copy" (puts the pre-move save back as that ledger, after a confirmation), and the first launch shows a beer mat once: "Sir Charles has moved your ledger onto a shelf. Nothing's changed. There's a copy in the cellar, should you want it." A fresh install gets one ledger called Sara and none of this.
- **The migration backup is kept for good.** `ws:backup:v1` is never deleted by the 30 days, by deleting a ledger or by any later release; only the original keys and the "Restore the cellar copy" button expire. It sits on the device (and in the Preferences mirror on iOS) and is never sent anywhere; `public/privacy.html` says so.
- **Native.** The Capacitor Preferences mirror (`src/native/storageMirror.ts`) mirrors both the old `steampunk-shuffle:*` keys and every `ws:*` key, and hydrates them at launch.
- **The ledger file (`.wheatstone`, save-file version 2).** `{ version: 2, ledgerId, ledgerName, summary: { title, wins, collectionCount }, exportedAt, keys, sha256 }` (`src/save/saveFile.ts`). `keys` holds the raw localStorage string of each per-game store by name (not the `ws:<id>:` key), for the one ledger exported, so a round trip is byte-identical; the device-wide mute toggle is not in it. `sha256` is the SHA-256 (hex, `src/save/sha256.ts`, synchronous so it works everywhere) of `[version, ledgerId, ledgerName, [title, wins, collectionCount], exportedAt, sorted [name, raw] pairs]` as JSON. A file whose checksum does not match, that has an unknown key name, or that is not a ledger is refused with a plain message and nothing is written; a newer `version` says to update the game. The older whole-save blob (version 1, and the short-lived blob that also said version 2; told apart because it has `pub` and no `keys`) is still accepted and becomes a new ledger with no id of its own.
- **Send** ("Send this ledger" on Save & data) writes `<name>-<date>.wheatstone` and opens the share sheet: Capacitor Share + Filesystem in the iOS app, the Web Share API with a file on the web, a plain download where the browser cannot share files. Deleting a ledger uses the same file.
- **Receive** ("Receive a ledger" on Save & data, a file picker, or opening a `.wheatstone` file from outside: iOS Info.plist document type and exported UTI `com.brenthumphries.steampunkshuffle.ledger` with `@capacitor/app`'s `appUrlOpen`, the web manifest's `file_handlers` through `launchQueue`, and `window.wheatstoneReceiveLedger(text)`, which the Android intent filter will call in X-B2 and tests use) opens the receive screen (`src/ui/receiveLedgerScreen.ts`). A new id is added with the sender's id (a later copy of the same ledger is then recognised); a name already taken gets " (2)". Same id already on the device: both summaries and dates are shown, with **Replace (backup first)** or **Keep both** (a new id). Shelf full: pick a ledger to replace, or cancel. Every replace shares a backup of the ledger being replaced first and goes ahead only once that share has completed, exactly like deleting. A received active-match is kept; replacing the active ledger reloads the app.

---

## 13. Tutorial

### 13.1 Shape
The first match is against Sir Charles with **forced draws on both sides** so his narration lands every time. The narration is beer mats: short lines that slide in from the bar, tap to dismiss, never blocking a legal move. He explains exactly one idea per turn. The player is prompted ("play this one") for six of nine turns and free for three; the free turns are ones where every choice is fine.

Teaches: points, taking a round (R1) · Persist, Flip (R1–2) · Friend (R2) · being Flipped and un-flipping (R3) · winning the table. Left for hint chips (§13.3): Locations, Elusive, Return, Headlines, deck-building.

### 13.2 Script

Player's forced draws: opening hand **Constable on the Beat, Night Watchman, Police Whistle, Inspector's Warrant**. From there every turn also draws one card (§6.2 step 2) before the play: round 1's remaining turn-draws surface **The Parsonage Snug, Hiawatha, Emily** as unused distractors, then Police Whistle's own On Play effect — not an ordinary turn-draw — draws **Bramwell** specifically, so "the whistle fetched you a card" lands on cue. The rest of the match's turn-draws bring up **Parlour Guest, Amateur Sleuth, Charlotte, Séance** in that order, each arriving a turn or two ahead of when it's actually played.

House forced plays are in order below. The house leads round 1.

**Before the deal**
> "Evening. I'm Wheatstone. This is the Bridge. You'll want a drink and a deck, and I've only got one of those licensed, so — deck. Sit anywhere. Not there. That's Charlotte's."
> "Best of three rounds. Three cards each a round. Most points on the table takes the round. That's the whole of it, really. The rest is people being clever."

**Round 1**
| Turn | Play | Beer mat |
|---|---|---|
| H1 | Apprentice Fitter (2) | "I go first. House leads, the first time. That's two points, there, on my side." |
| P1 *(prompt: Constable)* | Constable on the Beat (3) | "Three. Three beats two. You're ahead. Enjoy it." |
| H2 | Boiler Hand (3) | "Five to three." |
| P2 *(prompt: Night Watchman)* | Night Watchman (5) | "Eight. Big cards are big. They are also, you'll notice, all you've got in that hand that's big." |
| H3 | Brass Cog (1, Persist) | "One point. But look — *Persist*. He stays on the table when the round ends. Most cards don't. Remember him." |
| P3 *(prompt: Police Whistle)* | Police Whistle (1, Draw 1) → draws Bramwell | "Nine to six. And the whistle fetched you a card. Small cards that *do* something. That's the Bridge's game." |
| *round end* | | "Round's yours. First to two. Sit tight while I clear the table. Not the cog. The cog stays." |

**Round 2** (house leads — he lost)
| Turn | Play | Beer mat |
|---|---|---|
| H1 | Foreman Gudgeon (5) | "Six on my side already, with the cog. This is what Persist is for." |
| P1 *(prompt: Inspector's Warrant)* | Warrant → Flip Brass Cog | "A *Flip*. Turn a card of mine face-down. It's worth nothing now and does nothing, and it'll be swept at the end of the round, Persist or no. The warrant says 'three or less' — the cog's a one. Nicked." |
| H2 | Steam Hammer (4) | "Nine. Sorry." |
| P2 *(prompt: Parlour Guest)* | Parlour Guest (2, Friend +1) | "*Friend*. She's worth more with company. No company yet. Two." |
| H3 | Difference Engine (6) | "Fifteen. I did say sorry." |
| P3 *(prompt: Amateur Sleuth)* | Amateur Sleuth (2, Friend +2) | "Now they've got each other. Three and four — seven. Not fifteen. But you see how it works." |
| *round end* | | "One round each. Round two is where the house shows its hand. Round three is where you show yours." |

**Round 3** (player leads — lost the previous round)
| Turn | Play | Beer mat |
|---|---|---|
| P1 *(prompt: Bramwell)* | Bramwell (2, Friend +2) | "You lead. Bramwell. He's louder with company. Two, for now." |
| H1 | Riveter (3) | "Three." |
| P2 *(prompt: Charlotte)* | Charlotte (2, Persist, Friend +1) | "There's the company. Four and three — seven to three. She Persists, too, not that it'll matter if you finish this." |
| H2 | Sabotage → Flip Charlotte | "…Sorry. Habit. She's face-down — Sabotage only reaches three, and she was three. Bramwell's alone again. Two to three." |
| P3 *(prompt: Séance)* | Séance → un-flip Charlotte | "Turn her back over. Everything she was, she is again. Seven to three." |
| H3 | Boiler Hand (3) | "Six. Seven beats six." |
| *match end* | | "Table's yours. Two rounds to one. …That's the first one I've lost in a while, actually. Take the deck. It was always going to be yours." |

**After** — the reward reveal gives the player the starter deck formally (it's the deck they just played) and 10 Checks, then a beer mat: *"The others'll play you now. Mudd's the easy one. Don't tell him I said so."* The pub hub opens.

### 13.3 Hint chips (matches 2–4, dismissible, once each)
- Match 2: the first time a Location is played by either side — "One Location at a time, in the middle, for both of you. A new one replaces it."
- Match 2: the first time the player tries to Flip an Elusive card — "*Elusive.* Can't be flipped. Pick another."
- Match 3: the first Return card leaves the table — "*Return.* Back to hand at the end of the round. Some people never leave."
- Match 3: the first Headline — "A Headline. Happens to everybody. Read it."
- Match 4, at the hub: "You've enough Checks for the Pawnbroker. And you've cards you're not using — the deck builder's the ledger on the bar."

### 13.4 House Rules page
Opens with §1.5, then: the round/match rules in six sentences, one line per keyword with the reminder text, the deck-legality rule, the tournament table, and "how Checks work". Everything on it is derived from this document; Haiku writes it in 2.7.

---

## 14. Gift touches

### 14.1 Dedication screen (first launch only, tap to continue)
A single card face, oversized, gold-leaf frame, no illustration yet — just engraved lettering:

> *The Wheatstone Bridge*
> *Licensed to* **Sara**
> *in every century, the best is yet to come*
>
> *Happy birthday. — B.*

Then Sir Charles: "You're expected. Your chair's by the fire."

### 14.2 Default player name
"Sara", pre-filled and editable, because the licence says so.

### 14.3 The Landlady (card)
Legendary, neutral, the last card in the collection. **4 pts. Persist. Elusive. Every other face-up Friend card on your side gets +1.** Flavour: *Her name is on the licence. Everyone else just drinks here.* Art: a woman in the chair by the fire, face turned toward the cats, seen from the bar — never a portrait, always a presence. Earned by winning the Birthday Invitational (§10). Until then it shows in the collection as a silhouette with "reserved".

### 14.4 The toast
When the Invitational ends (win or lose), the pub goes quiet, Sir Charles plays the concertina — the only time in the game — and every legend raises a glass. Lines, one each, then his: "To the Landlady. Who was always going to be." If she wins, the Landlady card unwraps after the toast.

### 14.5 The cats
§8.2. Also: Hiawatha's card enters play from off-screen with a distant meow and then a pounce, because of course it does (3.3 / 3.4).

### 14.6 The fixed point
The Invitational is date-triggered so it arrives while she's already playing. If she opens the app for the first time *on* October 30 it triggers immediately after the tutorial; the dedication mentions nothing about it, so it's a surprise either way.

---

## 15. Easter-egg register (for `ss-card-author`; use sparingly, never on tutorial cards)

| Source | Where it lives | How |
|---|---|---|
| Dodgeball | Rookery Scheme *The Five D's* (0, R): *Target Character you control gains Elusive until end of round.* Flavour: *Dodge, duck, dip, dive and… dodge.* · Foundry Scheme *Dodge a Spanner* flavour: *If you can dodge a spanner, you can dodge a constable.* | cards |
| Young Frankenstein | Mary Shelley's deck (§9.3): *Abby Normal*, *Put the Candle Back*, *Eye-gor* ("walk this way"); flavour on Shelley's cards: *It's pronounced Frankenstein.* | cards |
| Wayne's World | *The Concertina Works* Location sign reads NO STAIRWAY (art prompt + tooltip) · Salon Scheme *We're Not Worthy* (0, U): *If your opponent has a legendary face-up, Draw 2.* · Headline *PARTY TIME. EXCELLENT.* (0, U): *Each player draws 1.* · Card-zoom gesture label: "Extreme close-up" · Coin-toss result screen: "Game on." | cards, UI |
| Futurama | Headline *GOOD NEWS, EVERYONE!* (0, R): *Each player draws 2, then discards a card at random.* · Pawnbroker buy button *Take my Checks* · Foundry rival flavour: *Wernstrom!* · Salon rare *The Hypnofrog* (2, Elusive, Friend +1): *All glory.* · Séance flavour: *Not sure if the spirits, or the drains.* | cards, UI |
| Doctor Who (allusion only, no names or trademarks) | The blue cellar door; "roomier inside than the frontage suggests"; the birthday as "a fixed point" | copy |
| The Brontës | The cats' names; *The Parsonage Snug* | cards |
| Wheatstone / Christie | Dame Agatha's flavour text; Sir Charles's "it was Christie's bridge" | flavour |

---

## 16. Notes for downstream steps

- **Hexes (Coven, §4):** a hex is a one-shot negative buff (`{ effect: "buff", target: { side: "opponent", ... }, amount: -1 }`) and needs no new effect.
- **1.1 (schema):** needs `faces[]` for two-faced cards (§5.10), `reveal` and `unflip` in the ability DSL, `steal` reserved for Robin Hood, a `neutral` family value, a `foil` flag on collection entries (not on cards), and `tutorialLocked: true` on the §8.3 cards.
- **1.2 (engine):** the rules spec is §5 + §6 verbatim; each `Rules text:` block becomes at least one test. Property test invariants: scores never negative; ≤1 Location; face-down cards contribute 0; Persist cards never survive face-down; a match never exceeds three rounds; leader alternation per §6.2.4.
- **1.3 (AI):** dials per §9.4; Jekyll's per-round dial override; hand sampling from public deck lists (§6.5).
- **1.4 (sim):** report per-card effective-vs-printed lift (§7.4), family average points against §4 curves, starter-vs-Regular win rate (§12.2 target 60%), Legend-vs-starter (~70%).
- **1.5 (cards):** §8 composition, §8.2–8.3 locked, §9 reward and signature cards, §15 easter eggs. Family curves §4. Flavour rules §2.
- **2.3–2.5 (hub, acquisition):** numbers in §11, unlocks in §12.1, daily seeds from the real date.
- **2.7 (tutorial):** §13 verbatim; forced draws are a deck-order override, not special cards.
- **0.3 (style bible):** palette from §4 frames; Sir Charles's reference sheet from §1.3; the cats from §8.2; the Landlady's art rule from §14.3.

**Resolved with Brent (Sept 10, 2026):** pub name is *The Wheatstone Bridge*; dedication wording in §14.1 is final; the Reichenbach Falls and Poirot mechanics are approved as written; cat families and tricks in §8.2 are approved.

---

## 17. Seasonal events

A seasonal event is a date-windowed content layer: visitor opponents, event cards, a tournament and pub dressing that exist only inside a calendar window, then leave the pub again. Hallowe'en at the Bridge (Oct 1 – Oct 31) is the first. The full plan, with the reasoning behind each choice, is `seasonal-events-plan.md`. The code is `src/events/`.

1. **One clock.** Whether an event is live is decided by the phone's *local* calendar day, through `activeEvents(date)` and `isEventLive(id, date)` in `src/events/seasonalEvents.ts`. Nothing else checks a date. A window recurs every year and both ends are inclusive. Anything that gates gameplay on the calendar reads `today()` (`src/events/eventClock.ts`), never `new Date()`.
2. **Visitors.** A visitor is an opponent of tier `"visitor"`. They play the `seasoned` AI dial and pay Seasoned Checks (15 per win). They are not part of the legends-in-town rotation (§12.3) or the win-count unlock ladder (§12.1). A visitor is in Tonight's Patrons from their own arrival date to the end of the window, once the player has the event's `minWins` (3 for Hallowe'en). A first win pays their reward card as usual (§11.2). Below `minWins`, Sir Charles hints instead: *"Odd folk on the cellar stairs this month. Win a few hands first, and I'll introduce you."*
3. **Owned cards are permanent.** Event cards stay in the collection and are legal in any deck all year. Once the window closes they drop out of the Lost & Found and Pawnbroker rolls. A card lost in a Bar Bet still reappears at the Pawnbroker at any time of year (§11: nothing is ever lost for good). A visitor's legendary is earned by beating them (§11.2); Spring-Heeled Jack's is the All Hallows' Wake prize, and he pays no first-win reward of his own.
4. **Event tournaments.** `Tournament.isUnlocked` takes today's date, so a tournament can open only while its event is live. It can also name a `houseLocationId`: a Location placed in the shared slot at the start of every match in it (`createMatch`'s `initialLocation` option). Either player can still replace it. A bracket already in progress can be finished after the window closes; it just can't be entered again.
5. **Pub dressing.** While an event is live the hub swaps in the event's taproom art (falling back to the everyday taproom if that image can't load) and adds the event's lines to Sir Charles's pool, one per day.
6. **Dev clock.** `?now=YYYY-MM-DD` overrides "today" in dev builds. In a deployed build it is honoured only when the URL also has `?preview=1`, so Brent can check any date on his phone and the copy she plays never reads it by accident.

### 17.1 Content packs, hosts, gifts and the edition flag

The monthly content plan (`docs/plans/monthly/00-monthly-content-plan.md`, §4) turns §17 into a framework: each month is data, built once.

1. **Packs.** One file per event under `src/events/packs/<eventId>.ts` exports a `SeasonalEvent`; Hallowe'en is `packs/halloween.ts`. `seasonalEvents.ts` keeps the types, the registry (`SEASONAL_EVENTS`) and the predicates. One event is live at a time: windows never overlap, and `tests/unit/events/packs.test.ts` asserts it for every pack. A test-only pack (`packs/testPack.ts`, Jan 10-12) joins the registry only on `?testpack=1` with the dev-clock gate (§17.6), so the Playwright smoke test can drive the framework without any real month.
2. **Hosts.** A host (`hosts: { id, arrives }[]`) is a non-playing character, not an Opponent: never in Tonight's Patrons, a tournament field or any opponent list. A launch on or after the arrival date meets the host, in the first occurrence of the event that is still running (or yet to run) on the first-launch day, and every year after. `hostsMet` in the save records it. A host is permanent and the window closing never removes one. Features ask `hostMet(id)` (`src/events/arrivals.ts`); the Booth is the first.
3. **Arrival gifts.** `arrivalGifts: { cardIds: {id, qty}[], from?, fromYear?, line }[]` are granted once per event per calendar year, on the first launch on or after `max(window start, from)` while the event is live, and only in years from `fromYear`. The save's `giftsClaimed: { [eventId]: { [year]: string[] } }` makes a second grant impossible and survives relaunch. **Kindness rule:** a gift whose window closed unclaimed is still granted on a launch within 7 days of the window's end (across New Year too), recorded against the event's own year. A `cardPool` entry may be `{ id, fromYear }` and joins the Lost & Found and Pawnbroker pool only from that year. The gift's `line` is slid across as a beer mat on the next hub visit.
4. **Banner.** `banner` is a one-time beer mat on the first hub visit inside the window, once per event per year (`bannersSeen`).
5. **Edition flag.** `src/edition.ts` reads `VITE_EDITION` (default `"gift"`; `"public"` is a future build). `giftOnly?: boolean` on `Card`, `Opponent`, `LineOverride` and a Sir Charles line (`{ text, giftOnly? }`; a plain string still works) is dropped from every registry in a public build: the card catalog and deck builder, Lost & Found, the Pawnbroker, Tonight's Patrons, tournament fields and the line pools. Nothing is tagged yet; the test stubs the edition to `public` and checks the filter. What a public build does about a saved deck holding a gift-only card is decided when that build happens.
6. **The Ledger.** Save version 2 adds `pub.ledger` (counts only, nothing networked): first-launch date, per-card plays, per-opponent W/L/D, Checks earned, the first legendary and its date, tournaments won, plays of the five pub cats, and Booth draws. It sits inside the existing `pub-state` key, as do `hostsMet`, `giftsClaimed` and `bannersSeen`, because the privacy test whitelists `localStorage` keys. A save from before version 2 gets an empty ledger whose first launch is the day it was migrated.
7. **Almanack frame and Heather.** A Headline face may set `frame: "almanack"` (validated: headlines only) and a `glyph` (the Unicode zodiac sign). The frame is an SVG page: parchment margin, brass orrery ring, glyph medallion. Rules are unchanged. Heather (`#6E5A7E`, the Coven's colour) and a Coven frame variant are in the CSS; "coven" is not in `FAMILIES` until the Coven's first cards land.

### 17.2 The Fortune-teller's Booth

A curtained booth in the snug, run by Pamela Colman Smith ("Pixie"), a host in the §17.1 sense: she arrives with the Cunning Folk pack on Nov 13, stays for good, and never plays a match. The code is `src/booth/` (rules) and `src/ui/boothScreen.ts`, `src/ui/tarotAlbumScreen.ts`. Content-plan §5.3 has the full table.

1. **Reachable once she has arrived.** The hub's "Fortune-teller's Booth" tile and the Tarot album link in the deck builder appear only when `hostMet("pamela-colman-smith")`. Before that the hub shows nothing of the Booth.
2. **The deck.** `src/booth/tarot.ts` holds all 22 Major Arcana from November (id `tarot-the-fool` etc., number 0-21, art id equal to the id, omen, Pixie's line, `unlocks`). `unlocks` is the 1st of the arcana's month in the table; the Fool and the Magician unlock on Nov 13.
3. **Unlocking is computed, not stored.** An arcana is unlocked once some year's occurrence of its `unlocks` date falls on or after `ledger.firstLaunch` and on or before today. Once true it stays true. A player whose first launch is after an arcana's date therefore meets it the next time that date comes round, with one fallback: the arcana that unlock on Pixie's arrival (the Fool and the Magician) also count as unlocked for a first launch from Nov 14 to Nov 30 of the same year, since the player has met her that launch.
4. **One reading a day.** Tapping the curtain draws one unlocked arcana, seeded from the date plus a per-save salt (`pub.booth.salt`), never yesterday's card when more than one is unlocked. It is appended to `ledger.boothDraws`. The first reading ever also hands over Pixie's signature card, `pamela-colman-smith`, once, with the beer mat "I painted one of me. Vanity. Keep it." (skipped without error if the card is not authored yet). Reduce Motion skips the flip. Already drawn: today's card, and "Come back tomorrow, love."
5. **Omens** are always kind and last until local midnight. Today's omen is not stored: it is the arcana of today's `boothDraws` entry, so it lapses with the date. Only one-shot effects keep a per-day flag (`pub.booth.used`). `src/booth/omens.ts` is the closed set; each economy module asks it at the right moment:

| Omen | Where it applies |
|---|---|
| `checksNow(n)` | Paid once, at the draw |
| `firstWinBonus(n)` | The first pickup or tournament win of the day (not Sir Charles, who pays no Checks) |
| `checksPerWin(n)` | Every pickup or tournament win of the day |
| `lostAndFoundUpgrade` | The Lost & Found roll is one rarity better (`lostAndFound.ts`) |
| `lostAndFoundExtra` | A second, different Lost & Found card, once (`lostAndFound.ts`) |
| `pawnbrokerDiscount(pct)` | Window prices, rounded to whole Checks (`pawnbroker.ts`) |
| `tinkerFree` | The fee for the first fusing of the day (`tinkersBench.ts`) |
| `openingHandPlusOne` | The player's first fresh match of the day opens with 5 cards, not 4 (`createMatch`'s `extraOpeningCards`) |
| `barBetInsurance` | The first lost Bar Bet of the day: the stake stays in the collection, with a beer mat, instead of going to the Pawnbroker |
| `wildcard` | Resolves to one of the other omens, seeded by the date |

6. **Hub chip.** While an omen is live the hub shows it as a small chip under the header.
7. **Tarot album.** 22 slots in order, reached from the Booth and from the deck builder. Drawn shows the art, unlocked but undrawn a face-down back, locked a silhouette. Missing art falls back to parchment carrying the arcana's numeral. Tapping a drawn slot shows its name, Pixie's line and the omen.

### 17.3 Advent cabinet and weather

Two generic event features (content plan `docs/plans/monthly/02-december.md` §5, §7). Both are data on a `SeasonalEvent`; the code is `src/events/advent.ts`, `src/events/adventState.ts`, `src/ui/adventScreen.ts`, `src/ui/adventCabinet.ts`.

1. **The data.** `advent?: { opensFrom, lastClaim, doors: { day, reward: { checks?, cardId?, token?, foilOf? }, line? }[] }`. `token` is `"lostAndFoundUncommon"` or `"tinkerFree"`. `lastClaim` earlier in the year than `opensFrom` means the next calendar year (Jan 6 after December); a claim made in January belongs to the December year it opened in.
2. **The rules.** The cabinet is visible from `opensFrom` to `lastClaim` inclusive. Door N opens N-1 days after `opensFrom` (day N of the month when it opens on the 1st) and stays claimable until `lastClaim`; future doors are shut. A claimed door stays open and shows what it held. Claims are in `pub.advent.claims[eventId][year]`, inside the existing `pub-state` key, so a door is never granted twice and the privacy key list is unchanged.
3. **Tokens** wait in `pub.advent.tokens` until used. `lostAndFoundUncommon` makes the next Lost & Found pull at least uncommon (spent by that pull). `tinkerFree` makes a fusing free; when the Booth's `tinkerFree` omen is also live, the omen is spent first (it lapses at midnight, a token does not), never both on one fusing. `foilOf` adds a `foil:<id>` entry, plus the card itself if the player does not own it.
4. **UI.** While the cabinet is live the hub shows a brass cabinet button behind the patron list (art id `advent-cabinet`, drawn as an SVG brass grid until the image loads or if it is missing). It opens a 5x5 grid: 24 numbered doors and a larger 25th. An openable door glints; tapping it swings open (a short cross-fade under Reduce Motion), pays out, plays the card unwrap for any card and shows a beer mat with the door's line.
5. **Weather.** `dressing.weather: "snow"` draws light CSS snow (22 transform-animated flakes) over a fixed strip across the top of the hub, the window area, with `pointer-events: none`. Under Reduce Motion the flakes are hidden and a still frost overlay shows instead.

### 17.4 A Ghost Story for Christmas (December)

The December pack (`src/events/packs/ghostStory.ts`, content plan `docs/plans/monthly/02-december.md`), Dec 1-31. Mr Pockett arrives on the 1st (a giftOnly fan allusion), the Ghost of Christmas Present on the 12th, and the Ghost of Christmas Yet to Come on the 18th, tournament-only. The Fireside Circle (Dec 18-31, after 3 wins) seats the Present, Mr Pockett, Dickens and the Yet to Come, with three random Seasoned. The Advent Cabinet runs Dec 1 to Jan 6 with 25 doors; door 25 (Christmas Day) grants a foil of Bramwell. Arrival gifts: the salt (Dec 1) and Capricorn (Dec 22). `LineOverride.from` gates Holmes's line from Dec 18. In a public build the Fireside Circle is not offered: without Mr Pockett its field has six opponents, one short of the seven seats (`createBracket` needs seven).

### 17.5 Sleeves (card backs) and the public-build fallback

**Sleeves.** A sleeve is a cosmetic card back (`src/cosmetics/sleeves.ts`: `{ id, name, artId, source }`). `sleeve-the-bridge`, "The Bridge", is the default, is always owned, and uses today's card back (art id `card-back`). A save holds `pub.ownedSleeves` (always including the default) and each deck slot holds an optional `sleeveId` (absent means the default); both live inside the existing per-ledger stores, so no new storage key exists, and a save from before sleeves loads as default-only. Save-file export and import carry them (the file version stays 2; absent fields default). The deck builder's editor has a **Sleeve** picker per slot listing the owned sleeves. In a match, the player's face-down cards wear the selected slot's sleeve; the opponent's always wear the default. (The match screen shows no deck or hand backs: the player's hand is face-up and the opponent's hand is a count.) A sleeve whose image is missing falls back to the default art; a `sleeveId` that is unknown or not owned reads as the default.

**Earning.** A `SeasonalEvent` with a `sleeveId` hands that sleeve over once the player has 3 wins (pickup or tournament; not Sir Charles, as with `totalWins`) dated inside that event's window in the same calendar year. The date is recorded when the win is played (`today()`), in `pub.eventWins` (event id, then year, then count); wins from before this shipped carry no date and never count. Ownership is permanent and a sleeve belongs to one event, so it is awarded once, and later years' wins never award it again. The award shows the card unwrap (the back, its name) and Sir Charles's beer mat: "Sir Charles found these in the cellar. They fit your cards. They fit nobody else's." (`src/cosmetics/sleeveAward.ts`.) No registered event has a `sleeveId` until January's content (`sleeve-starfield`, plan `03-january.md`) lands.

**Public-build fallback (general).** A tournament's `giftOnly` boss is dropped by the edition filter (`withEditionFilter`), so the bracket draws that seat from the rest of the eligible pool, a random eligible Seasoned. When the prize card is `giftOnly` and the edition is "public", `resolveFixedPrize` (`src/tournaments/prizes.ts`) pays the event's first visitor's signature card (`visitors[0]`'s `rewardCardId`) with the tournament's Checks if the player does not own it, otherwise 300 Checks in all (`FALLBACK_PRIZE_CHECKS`); the tournament list shows that prize. A fallback card that is itself `giftOnly` also pays 300 Checks. The gift build pays the printed card. Tested with a test-only tournament; the Meridian Cup gets the same test when January's content lands.

### 17.6 Letters from B.

A letter is a short message from Brent, kept in `src/letters/letters.ts` as `{ id, date, title, body, giftOnly: true }`. **Brent writes every letter and chooses every date himself**; the build adds no words, dates or details of its own. The one shipped entry is `valentine`, Feb 14, with the placeholder text `TODO(Brent)` in both fields, and a letter whose title or body contains `TODO(Brent)` is never shown (so nothing appears on the live site until he replaces it). **When:** a letter is waiting from its date each year, on any launch, and can be claimed for 7 days after (the date and the seven days following; a window over New Year belongs to the year it opened), once per year per letter. **Hub:** a sealed envelope sits above Tonight's patrons while one is waiting. Tapping it shows the envelope; tapping its wax seal, marked "B." (CSS and SVG, no art), breaks it and shows the letter on parchment, set in the game's serif italic (no handwriting font is bundled and none is fetched). The seal breaking is what counts as opened: a close before that leaves the letter waiting. Under Reduce Motion the flap does not animate and the sheet appears at once. **Album:** opened letters are listed newest first on a Letters screen, reached from a Letters button on the Your decks screen once one has been opened. **Saves:** `pub.lettersOpened` (letter id to the years opened) lives inside the existing per-ledger pub-state store, so no new storage key exists; a save from before letters loads with none opened, and save-file export and import carry it. **Public edition:** no letters at all (every entry is giftOnly, and the album hides them too). **Release gate:** `LETTERS_STRICT=1 npm test` fails while any shipped letter is still a placeholder (the test is skipped otherwise), and `tools/ship.sh` prints how many still are. **Testing:** `?testletters=1` (dev builds, or `&preview=1`) adds a plain fixture letter dated Feb 10 for the e2e specs; it is not in the shipped list.
