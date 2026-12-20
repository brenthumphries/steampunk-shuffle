// Letters from B. (design.md §17.6). Brent writes every letter and picks every
// date himself, in this file. The one shipped entry is a placeholder: a letter
// whose title or body still holds the mark below is never shown, so it stays
// hidden until he replaces it.

import type { MonthDay } from "../events/eventClock.ts";

export interface Letter {
  id: string;
  /** The first day the letter can be claimed, each year. */
  date: MonthDay;
  title: string;
  body: string;
  giftOnly: true;
}

/** A letter containing this text is unfinished and never shown. */
export const PLACEHOLDER_MARK = "TODO(Brent)";

export const LETTERS: readonly Letter[] = [
  { id: "valentine", date: { month: 2, day: 14 }, title: PLACEHOLDER_MARK, body: PLACEHOLDER_MARK, giftOnly: true },
];
