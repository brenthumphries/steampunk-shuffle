import { expect, test } from "@playwright/test";

import { expectNoErrors, noonOn, openWithSave, railTo, readKey, SEASONS_SEEN, START, watchErrors } from "./helpers/game";

// Letters from B. (design.md §17.6). The shipped valentine letter is a placeholder, so the live site
// must never show an envelope; the envelope, seal, parchment and album are exercised with the
// test-only letter (`?testletters=1&preview=1`, dated Feb 10), which is not in the shipped list.

const PUB = { checks: 0, totalWins: 0, opponents: {}, collection: [] as string[], lastDailyBonusDate: null, ...SEASONS_SEEN };
const TEST_URL = `${START}?preview=1&testletters=1`;

async function openHubOn(page: import("@playwright/test").Page, day: [number, number, number], url: string = START): Promise<void> {
  await page.clock.setFixedTime(noonOn(...day));
  await openWithSave(page, { tutorialDone: true, pub: PUB }, url);
  await page.waitForFunction(() => (document.querySelector("#app")?.childElementCount ?? 0) > 0);
  await expect(page.getByRole("heading", { name: "The Wheatstone Bridge" })).toBeVisible();
}

test("the shipped placeholder letter never shows an envelope on Feb 14 2027", async ({ page }) => {
  const log = watchErrors(page);
  await openHubOn(page, [2027, 2, 14]);
  await expect(page.locator(".hub-letter")).toHaveCount(0);
  await page.goto(`${START}?preview=1&now=2027-02-14`);
  await expect(page.getByRole("heading", { name: "The Wheatstone Bridge" })).toBeVisible();
  await expect(page.locator(".hub-letter")).toHaveCount(0);
  // No Letters button on the decks screen either.
  await railTo(page, "Decks");
  await expect(page.getByRole("button", { name: "Letters", exact: true })).toHaveCount(0);
  expectNoErrors(log);
});

test("a letter waits on the bar, its seal breaks, the letter reads on parchment and goes to the album", async ({ page }) => {
  const log = watchErrors(page);
  await openHubOn(page, [2027, 2, 10], TEST_URL);
  const envelope = page.locator(".hub-letter");
  await expect(envelope).toBeVisible();
  const box = await envelope.boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(402);

  await envelope.click();
  await expect(page.locator(".wax-seal-mark")).toHaveText("B.");
  // Backing out before the seal breaks leaves it waiting.
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(envelope).toBeVisible();
  expect(await readKey(page, "pub-state")).not.toHaveProperty("lettersOpened.test-letter");

  await envelope.click();
  await page.getByRole("button", { name: "Break the seal" }).click();
  const parchment = page.locator(".letter-parchment");
  await expect(parchment).toBeVisible();
  await expect(parchment.locator(".letter-title")).toHaveText("Test letter");
  await expect(parchment.locator(".letter-body")).toHaveText("Test letter body.");
  const sheet = await parchment.boundingBox();
  expect(sheet!.x).toBeGreaterThanOrEqual(0);
  expect(sheet!.x + sheet!.width).toBeLessThanOrEqual(402);
  expect(await readKey<{ lettersOpened: Record<string, number[]> }>(page, "pub-state")).toMatchObject({ lettersOpened: { "test-letter": [2027] } });

  await parchment.getByRole("button", { name: "Close" }).click();
  await expect(page.locator(".hub-letter")).toHaveCount(0);
  await page.goto(TEST_URL);
  await expect(page.getByRole("heading", { name: "The Wheatstone Bridge" })).toBeVisible();
  await expect(page.locator(".hub-letter")).toHaveCount(0);

  await railTo(page, "Decks");
  await page.getByRole("button", { name: "Letters", exact: true }).click();
  await expect(page.locator(".letter-album-row")).toHaveCount(1);
  await expect(page.locator(".letter-album-row")).toContainText("2027");
  await page.locator(".letter-album-row").click();
  await expect(page.locator(".letter-body")).toHaveText("Test letter body.");
  await page.locator(".letter-parchment").getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByRole("button", { name: "Letters", exact: true })).toBeVisible();
  expectNoErrors(log);
});

test("the letter is claimable for 7 days after its date and then gone", async ({ page }) => {
  await openHubOn(page, [2027, 2, 17], TEST_URL);
  await expect(page.locator(".hub-letter")).toBeVisible();
  await openHubOn(page, [2027, 2, 18], TEST_URL);
  await expect(page.locator(".hub-letter")).toHaveCount(0);
  await openHubOn(page, [2027, 2, 9], TEST_URL);
  await expect(page.locator(".hub-letter")).toHaveCount(0);
});

test("without preview=1 the test letter is not in the game", async ({ page }) => {
  await openHubOn(page, [2027, 2, 10], `${START}?testletters=1`);
  await expect(page.locator(".hub-letter")).toHaveCount(0);
});
