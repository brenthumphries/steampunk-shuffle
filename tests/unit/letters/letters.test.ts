// Letters from B. (design.md §17.6). Fixtures are plainly synthetic; no real letter text lives in tests.

import { afterEach, describe, expect, it, vi } from "vitest";

import { defaultPubState } from "../../../src/pub/pubState.ts";
import { LETTERS, PLACEHOLDER_MARK, type Letter } from "../../../src/letters/letters.ts";
import {
  LETTER_GRACE_DAYS,
  TEST_LETTER,
  albumEntries,
  isPlaceholder,
  markLetterOpened,
  placeholderCount,
  shownLetters,
  testLettersRequested,
  waitingLetter,
} from "../../../src/letters/lettersLogic.ts";

const fixture: Letter = { id: "fixture", date: { month: 2, day: 14 }, title: "fixture title", body: "fixture body", giftOnly: true };
const dec: Letter = { id: "fixture-dec", date: { month: 12, day: 28 }, title: "fixture title", body: "fixture body", giftOnly: true };
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

afterEach(() => vi.unstubAllEnvs());

describe("when a letter is waiting", () => {
  const pub = defaultPubState();

  it("not before its date", () => {
    expect(waitingLetter(pub, day(2027, 2, 13), [fixture])).toBeNull();
  });

  it("on the date, and through the 7-day grace", () => {
    expect(waitingLetter(pub, day(2027, 2, 14), [fixture])?.letter.id).toBe("fixture");
    expect(waitingLetter(pub, day(2027, 2, 14 + LETTER_GRACE_DAYS), [fixture])?.letter.id).toBe("fixture");
  });

  it("not after the grace", () => {
    expect(waitingLetter(pub, day(2027, 2, 14 + LETTER_GRACE_DAYS + 1), [fixture])).toBeNull();
  });

  it("a window that runs over New Year belongs to the year it opened", () => {
    expect(waitingLetter(pub, day(2027, 1, 2), [dec])).toEqual({ letter: dec, year: 2026 });
    expect(waitingLetter(pub, day(2027, 1, 5), [dec])).toBeNull();
  });

  it("once per year per letter: opened this year it is gone, next year it returns", () => {
    const opened = markLetterOpened(pub, "fixture", 2027);
    expect(waitingLetter(opened, day(2027, 2, 15), [fixture])).toBeNull();
    expect(waitingLetter(opened, day(2028, 2, 14), [fixture])?.year).toBe(2028);
  });

  it("opening twice in a year records it once", () => {
    const once = markLetterOpened(pub, "fixture", 2027);
    expect(markLetterOpened(once, "fixture", 2027)).toBe(once);
    expect(once.lettersOpened).toEqual({ fixture: [2027] });
  });
});

describe("what is never shown", () => {
  it("a letter with TODO text in the title or the body", () => {
    const pub = defaultPubState();
    const noTitle = { ...fixture, title: PLACEHOLDER_MARK };
    const noBody = { ...fixture, body: `fixture ${PLACEHOLDER_MARK}` };
    expect(isPlaceholder(noTitle)).toBe(true);
    expect(isPlaceholder(noBody)).toBe(true);
    expect(waitingLetter(pub, day(2027, 2, 14), [noTitle, noBody])).toBeNull();
    expect(albumEntries({ lettersOpened: { fixture: [2027] } }, [noTitle])).toEqual([]);
    expect(placeholderCount([noTitle, fixture])).toBe(1);
  });

  it("the shipped valentine letter is a placeholder, so nothing shows on Feb 14", () => {
    expect(LETTERS.map((l) => l.id)).toEqual(["valentine"]);
    expect(LETTERS[0]).toMatchObject({ date: { month: 2, day: 14 }, title: PLACEHOLDER_MARK, body: PLACEHOLDER_MARK, giftOnly: true });
    expect(waitingLetter(defaultPubState(), day(2027, 2, 14), LETTERS)).toBeNull();
    expect(waitingLetter(defaultPubState(), day(2027, 2, 14))).toBeNull();
  });

  it("any letter in a public build", () => {
    vi.stubEnv("VITE_EDITION", "public");
    expect(shownLetters([fixture])).toEqual([]);
    expect(waitingLetter(defaultPubState(), day(2027, 2, 14), [fixture])).toBeNull();
    expect(albumEntries({ lettersOpened: { fixture: [2027] } }, [fixture])).toEqual([]);
  });

  it("is shown in the gift build", () => {
    expect(shownLetters([fixture])).toEqual([fixture]);
  });
});

describe("the album", () => {
  it("lists opened letters, newest first", () => {
    const other: Letter = { ...fixture, id: "other", date: { month: 3, day: 1 } };
    const entries = albumEntries({ lettersOpened: { fixture: [2027, 2028], other: [2028] } }, [fixture, other]);
    expect(entries.map((e) => [e.letter.id, e.year])).toEqual([["other", 2028], ["fixture", 2028], ["fixture", 2027]]);
  });
});

describe("the test letter", () => {
  it("joins only when the URL asks and the dev gate allows", () => {
    expect(testLettersRequested("?testletters=1", true)).toBe(true);
    expect(testLettersRequested("?testletters=1", false)).toBe(false);
    expect(testLettersRequested("", true)).toBe(false);
    expect(isPlaceholder(TEST_LETTER)).toBe(false);
  });
});

// Release gate (runbook §9): `LETTERS_STRICT=1 npm test` fails the build while any shipped letter is unfinished.
describe.skipIf(process.env.LETTERS_STRICT !== "1")("strict: no shipped letter is a placeholder", () => {
  it.each(LETTERS.map((l) => [l.id, l] as const))("%s has no TODO text", (_id, letter) => {
    expect(letter.title).not.toContain(PLACEHOLDER_MARK);
    expect(letter.body).not.toContain(PLACEHOLDER_MARK);
  });
});
