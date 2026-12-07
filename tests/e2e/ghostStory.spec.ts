import { expect, test, type Page } from "@playwright/test";

// A Ghost Story for Christmas on the real December pack (docs/plans/monthly/
// 02-december.md §5, §7): the Advent Cabinet and snow on Dec 3, door 25 on
// Christmas Day, and Mr Pockett in Tonight's Patrons. The dev clock is
// `?now=YYYY-MM-DD&preview=1`, never a fixed-time override.

const START = "/steampunk-shuffle/";
const URL_DEC_3 = `${START}?now=2026-12-03&preview=1`;
const URL_DEC_25 = `${START}?now=2026-12-25&preview=1`;

async function seedReturningPlayer(page: Page, totalWins = 3): Promise<void> {
  await page.goto(START);
  await page.waitForFunction(() => (document.querySelector("#app")?.childElementCount ?? 0) > 0);
  await page.evaluate((wins) => {
    const L = (n: string): string => {
      let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
      if (!r) {
        r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
        localStorage.setItem("ws:ledgers", JSON.stringify(r));
      }
      return `ws:${r.activeId}:${n}`;
    };
    localStorage.clear();
    localStorage.setItem(L("tutorial-state"), JSON.stringify({ completed: true, matchesPlayed: 5, shownHints: ["hub"] }));
    localStorage.setItem(L("player"), JSON.stringify({ name: "Sara", dedicationSeen: true }));
    localStorage.setItem(L("pub-state"),
      JSON.stringify({
        checks: 0,
        totalWins: wins,
        opponents: {},
        collection: [],
        lastDailyBonusDate: null,
        giftsClaimed: {
          "ghost-story": { "2026": ["salt-on-the-step", "almanack-seller"] },
          "cunning-folk": { "2026": ["left-on-the-step", "cunning-woman", "almanack-seller"] },
        },
        bannersSeen: { "ghost-story": [2026] },
      }),
    );
  }, totalWins);
}

test("Dec 3: the cabinet and snow are up; doors 1-3 open, door 4 stays shut", async ({ page }) => {
  await seedReturningPlayer(page);
  await page.goto(URL_DEC_3);
  await expect(page.getByRole("heading", { name: "The Wheatstone Bridge" })).toBeVisible();
  await expect(page.locator(".hub-snowflake").first()).toBeVisible();

  // PT-48: the snow sits in the hub's window area, above the patron list, and takes no taps.
  const snow = page.locator(".hub-snow");
  await expect(snow).toHaveCSS("pointer-events", "none");
  const snowBox = (await snow.boundingBox())!;
  const firstRow = (await page.locator(".patron-row").first().boundingBox())!;
  expect(snowBox.y + snowBox.height).toBeLessThanOrEqual(firstRow.y);
  await expect(page.locator(".pub-hub > .hub-snow")).toHaveCount(1);

  await page.locator(".hub-advent").click();
  await expect(page.getByRole("heading", { name: "The Advent Cabinet" })).toBeVisible();
  for (const door of [1, 2, 3]) await expect(page.locator(`.advent-door[data-door="${door}"]`)).toBeEnabled();
  await expect(page.locator('.advent-door[data-door="4"]')).toBeDisabled();
  await expect(page.locator('.advent-door[data-door="25"]')).toBeDisabled();
});

test("Dec 25: door 25 opens with the foil of Bramwell and its beer mat", async ({ page }) => {
  await seedReturningPlayer(page);
  await page.goto(URL_DEC_25);
  await page.locator(".hub-advent").click();
  await expect(page.locator('.advent-door[data-door="25"]')).toBeEnabled();
  await page.locator('.advent-door[data-door="25"]').click();
  // The foil is a card, so its unwrap comes first; the beer mat follows the Collect.
  // PT-45: the reveal's text sits on a backing panel, and a foil shimmers (it used to look like any card).
  await expect(page.locator(".reveal-card .card-name")).toContainText("(foil)");
  expect(await page.locator(".reveal-card .card-name").evaluate((n) => getComputedStyle(n).backgroundColor)).not.toBe("rgba(0, 0, 0, 0)");
  expect(await page.locator(".reveal-card--foil").evaluate((n) => getComputedStyle(n, "::after").content)).not.toBe("none");
  await page.getByRole("button", { name: "Collect", exact: true }).click();
  // PT-49: no nested brackets around the foil name.
  await expect(page.locator(".beer-mat-text")).toContainText("They didn't wrap it. Bramwell (foil)");
  await expect(page.locator(".beer-mat-text")).not.toContainText("(Bramwell (foil))");
  await page.locator(".beer-mat-dismiss").click();
  await expect(page.locator('.advent-door[data-door="25"]')).toBeDisabled();
});

test("Dec 1 with 3 wins: Mr Pockett is in Tonight's Patrons", async ({ page }) => {
  await seedReturningPlayer(page);
  await page.goto(`${START}?now=2026-12-01&preview=1`);
  await expect(page.getByRole("heading", { name: "The Wheatstone Bridge" })).toBeVisible();
  await expect(page.getByText("Mr Pockett, Toymaker", { exact: true })).toBeVisible();
});
