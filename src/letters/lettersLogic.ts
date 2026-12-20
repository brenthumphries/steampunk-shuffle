// The rules for Letters from B. (design.md §17.6): when a letter is waiting,
// how it is opened, and what the album lists. Pure functions over `PubState`;
// every date comes from the caller (`today()`), never from `new Date()`.

import { forEdition } from "../edition.ts";
import type { MonthDay } from "../events/eventClock.ts";
import type { PubState } from "../pub/pubState.ts";
import { LETTERS, PLACEHOLDER_MARK, type Letter } from "./letters.ts";

/** A letter can be claimed on its date and for this many days after. */
export const LETTER_GRACE_DAYS = 7;

/**
 * Test-only letter (never in `LETTERS`): joins the registry only on
 * `?testletters=1` in a dev build or with `&preview=1`, the gate the test
 * pack uses, so e2e specs can exercise the envelope without shipping a
 * real entry. Its text is a plain fixture.
 */
export const TEST_LETTER: Letter = { id: "test-letter", date: { month: 2, day: 10 }, title: "Test letter", body: "Test letter body.", giftOnly: true };

export function testLettersRequested(search: string, allowed: boolean): boolean {
  return allowed && new URLSearchParams(search).get("testletters") === "1";
}

function urlSearch(): string {
  try {
    return typeof location === "undefined" ? "" : location.search;
  } catch {
    return "";
  }
}

/** Every letter the build knows about, before the edition and placeholder filters. */
export function allLetters(): readonly Letter[] {
  const search = urlSearch();
  const allowed = import.meta.env?.DEV || new URLSearchParams(search).get("preview") === "1";
  return testLettersRequested(search, allowed) ? [...LETTERS, TEST_LETTER] : LETTERS;
}

export function isPlaceholder(letter: Pick<Letter, "title" | "body">): boolean {
  return letter.title.includes(PLACEHOLDER_MARK) || letter.body.includes(PLACEHOLDER_MARK);
}

/** How many of `letters` are still placeholders (tools/ship.sh prints this). */
export function placeholderCount(letters: readonly Letter[] = LETTERS): number {
  return letters.filter(isPlaceholder).length;
}

/** Letters that may be shown at all: no placeholders, and none in a public build. */
export function shownLetters(letters: readonly Letter[] = allLetters()): Letter[] {
  return forEdition(letters).filter((l) => !isPlaceholder(l));
}

const MS_PER_DAY = 86_400_000;

function dayNumber(year: number, md: MonthDay): number {
  return Math.floor(Date.UTC(year, md.month - 1, md.day) / MS_PER_DAY);
}

export function openedYears(pub: Pick<PubState, "lettersOpened">, letterId: string): readonly number[] {
  return pub.lettersOpened[letterId] ?? [];
}

export interface WaitingLetter {
  letter: Letter;
  /** The calendar year the letter's date fell in (a window running over New Year belongs to the year it opened). */
  year: number;
}

/** The first shown letter whose claim window holds `date` and which is not yet opened this year, if any. */
export function waitingLetter(pub: Pick<PubState, "lettersOpened">, date: Date, letters: readonly Letter[] = allLetters()): WaitingLetter | null {
  const todayN = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY);
  for (const letter of shownLetters(letters)) {
    for (const year of [date.getFullYear(), date.getFullYear() - 1]) {
      const startN = dayNumber(year, letter.date);
      if (todayN >= startN && todayN <= startN + LETTER_GRACE_DAYS && !openedYears(pub, letter.id).includes(year)) return { letter, year };
    }
  }
  return null;
}

/** Records the letter as opened for `year`. A second open of the same year changes nothing. */
export function markLetterOpened<T extends Pick<PubState, "lettersOpened">>(pub: T, letterId: string, year: number): T {
  if (openedYears(pub, letterId).includes(year)) return pub;
  return { ...pub, lettersOpened: { ...pub.lettersOpened, [letterId]: [...openedYears(pub, letterId), year] } };
}

export interface AlbumEntry {
  letter: Letter;
  year: number;
}

/** Opened letters, newest first. A letter that is no longer shown (placeholder, public build) is not listed. */
export function albumEntries(pub: Pick<PubState, "lettersOpened">, letters: readonly Letter[] = allLetters()): AlbumEntry[] {
  const entries: AlbumEntry[] = [];
  for (const letter of shownLetters(letters)) for (const year of openedYears(pub, letter.id)) entries.push({ letter, year });
  return entries.sort((a, b) => b.year - a.year || b.letter.date.month * 100 + b.letter.date.day - (a.letter.date.month * 100 + a.letter.date.day));
}
