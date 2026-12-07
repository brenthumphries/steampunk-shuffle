import { expect, test } from "@playwright/test";
import { QUIET_PRE_BIRTHDAY, sitDownWith } from "./helpers/game";

// Plan step 2.3's exit check: "win a pickup game vs an opponent → receive
// their reward card → it appears in collection." Actually playing to a win
// isn't scripted here — matches are random-shuffled and AI-paced, same
// reasoning as tests/e2e/match.spec.ts — that flow (and the "unwrap" reveal)
// was manually verified in the browser instead. These smoke tests cover the
// hub's own structure: who's in tonight, the Checks badge, and starting a
// pickup game against a chosen patron.

test.describe("pub hub (plan step 2.3)", () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.setFixedTime(QUIET_PRE_BIRTHDAY);
    await page.goto("/steampunk-shuffle/");
    await page.evaluate(() => {
      const L = (n: string): string => {
        let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
        if (!r) {
          r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
          localStorage.setItem("ws:ledgers", JSON.stringify(r));
        }
        return `ws:${r.activeId}:${n}`;
      };
      localStorage.clear();
      localStorage.setItem(L("tutorial-state"), JSON.stringify({ completed: true, matchesPlayed: 0, shownHints: [] }));
      localStorage.setItem(L("player"), JSON.stringify({ name: "Sara", dedicationSeen: true }));
    });
    await page.reload();
  });

  test("shows Sir Charles and the four Regulars for a new player, with 0 Checks", async ({ page }) => {
    await expect(page.getByText("0", { exact: true })).toBeVisible();
    await expect(page.getByText("Checks")).toBeVisible();

    for (const name of ["Sir Charles", "Constable Tobias Mudd", "Old Nell Ashby", '"Dodgy" Reg Farrow', "Miss Prudence Hollis"]) {
      await expect(page.getByText(name, { exact: true })).toBeVisible();
    }
    await expect(page.getByText("Inspector Bucket")).toHaveCount(0);
  });

  test("tapping a patron opens their sheet, and Sit down starts a pickup match", async ({ page }) => {
    await page.getByRole("button", { name: "Constable Tobias Mudd", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Constable Tobias Mudd" })).toBeVisible();
    await expect(page.getByText("Round 1 of 3")).toHaveCount(0);
    await page.getByRole("button", { name: "Sit down with Constable Tobias Mudd" }).click();
    await expect(page.getByText("Round 1 of 3")).toBeVisible();
    await expect(page.locator(".side-name").first()).toHaveText("Constable Tobias Mudd");
  });

  test("Seasoned and Legend opponents appear once win thresholds are met", async ({ page }) => {
    await page.evaluate(() => {
      const L = (n: string): string => {
        let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
        if (!r) {
          r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
          localStorage.setItem("ws:ledgers", JSON.stringify(r));
        }
        return `ws:${r.activeId}:${n}`;
      };
      localStorage.setItem(L("pub-state"), JSON.stringify({ checks: 0, totalWins: 10, opponents: {}, collection: [], lastDailyBonusDate: null }));
    });
    await page.reload();

    await expect(page.getByText("Inspector Bucket")).toBeVisible();
    await expect(page.getByText("Ada Lovelace")).toBeVisible();

    const legendNames = ["Sherlock Holmes", "Professor Moriarty", "Agatha Christie", "Hercule Poirot", "Dr Jekyll / Mr Hyde", "Mary Shelley"];
    let shownCount = 0;
    for (const name of legendNames) {
      if (await page.getByText(name, { exact: true }).count()) shownCount++;
    }
    expect(shownCount).toBe(2);
  });

  // Bar Bet (plan step 2.5, design.md §11.5): unlocked at 3 wins, and only
  // offered once there's something in the collection to stake.
  test("PT-21: an eligible patron is marked for bar bets, and the sheet's Bar bet names what's on offer", async ({ page }) => {
    await page.evaluate(() => {
      const L = (n: string): string => {
        let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
        if (!r) {
          r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
          localStorage.setItem("ws:ledgers", JSON.stringify(r));
        }
        return `ws:${r.activeId}:${n}`;
      };
      localStorage.setItem(L("pub-state"),
        JSON.stringify({ checks: 0, totalWins: 3, opponents: {}, collection: ["charlotte"], lastDailyBonusDate: null, lastLostAndFoundDate: null, pawnedCards: [] }),
      );
    });
    await page.reload();

    // The row carries a Bar bet marker; the sheet it opens holds the button.
    const muddRow = page.locator(".patron-row").filter({ hasText: "Constable Tobias Mudd" });
    await expect(muddRow.getByText("Bar bet")).toBeVisible();

    await muddRow.click();
    await page.getByRole("button", { name: "Bar bet" }).click();
    await expect(page.getByText("Stake a card against Constable Tobias Mudd?")).toBeVisible();
    // Names the opponent's actual stakes, not "one of theirs" unnamed (Mudd's betPool includes Telegraph Boy).
    await expect(page.getByText(/Telegraph Boy/)).toBeVisible();

    await page.getByRole("button", { name: "Play without staking" }).click();
    await expect(page.getByText("Round 1 of 3")).toBeVisible();
  });

  test("PT-21: Sit down starts the match, without interposing a Bar Bet prompt", async ({ page }) => {
    await page.evaluate(() => {
      const L = (n: string): string => {
        let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
        if (!r) {
          r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
          localStorage.setItem("ws:ledgers", JSON.stringify(r));
        }
        return `ws:${r.activeId}:${n}`;
      };
      localStorage.setItem(L("pub-state"),
        JSON.stringify({ checks: 0, totalWins: 3, opponents: {}, collection: ["charlotte"], lastDailyBonusDate: null, lastLostAndFoundDate: null, pawnedCards: [] }),
      );
    });
    await page.reload();

    await sitDownWith(page, "Constable Tobias Mudd");
    await expect(page.getByText("Round 1 of 3")).toBeVisible();
  });

  // Bugfix cluster A (notes #1, #2): a stakeable card used to stake itself
  // the instant it was tapped, showing only its bare name — no stats, no
  // confirm, no way to back out. Now it's select → preview (full card
  // detail) → a separate confirm action.
  test("cluster A: staking a card requires selecting it for preview, then a separate confirm", async ({ page }) => {
    await page.evaluate(() => {
      const L = (n: string): string => {
        let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
        if (!r) {
          r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
          localStorage.setItem("ws:ledgers", JSON.stringify(r));
        }
        return `ws:${r.activeId}:${n}`;
      };
      localStorage.setItem(L("pub-state"),
        JSON.stringify({ checks: 0, totalWins: 3, opponents: {}, collection: ["charlotte"], lastDailyBonusDate: null, lastLostAndFoundDate: null, pawnedCards: [] }),
      );
    });
    await page.reload();

    const muddRow = page.locator(".patron-row").filter({ hasText: "Constable Tobias Mudd" });
    await muddRow.click();
    await page.getByRole("button", { name: "Bar bet" }).click();

    // Before selecting a card, there's nothing to confirm yet.
    await expect(page.getByRole("button", { name: "Stake Charlotte" })).toHaveCount(0);

    // Selecting only previews it — full stats are now visible before any commitment.
    await page.getByRole("button", { name: "Charlotte", exact: true }).click();
    await expect(page.getByText("What you're staking:")).toBeVisible();
    await expect(page.getByText("Persist")).toBeVisible();
    await expect(page.getByRole("button", { name: "Stake Charlotte" })).toBeVisible();

    // "Choose a different card" clears the preview without staking anything.
    await page.getByRole("button", { name: "Choose a different card" }).click();
    await expect(page.getByRole("button", { name: "Stake Charlotte" })).toHaveCount(0);
    await expect(page.getByText("Round 1 of 3")).toHaveCount(0);

    // Selecting again and confirming is what actually starts the staked match.
    await page.getByRole("button", { name: "Charlotte", exact: true }).click();
    await page.getByRole("button", { name: "Stake Charlotte" }).click();
    await expect(page.getByText("Round 1 of 3")).toBeVisible();
  });

  test("cluster A: canceling the stake prompt returns to the hub with no bet placed", async ({ page }) => {
    await page.evaluate(() => {
      const L = (n: string): string => {
        let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
        if (!r) {
          r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
          localStorage.setItem("ws:ledgers", JSON.stringify(r));
        }
        return `ws:${r.activeId}:${n}`;
      };
      localStorage.setItem(L("pub-state"),
        JSON.stringify({ checks: 0, totalWins: 3, opponents: {}, collection: ["charlotte"], lastDailyBonusDate: null, lastLostAndFoundDate: null, pawnedCards: [] }),
      );
    });
    await page.reload();

    const muddRow = page.locator(".patron-row").filter({ hasText: "Constable Tobias Mudd" });
    await muddRow.click();
    await page.getByRole("button", { name: "Bar bet" }).click();
    await page.getByRole("button", { name: "Charlotte", exact: true }).click();
    await expect(page.getByRole("button", { name: "Stake Charlotte" })).toBeVisible();

    await page.getByRole("button", { name: "Never mind" }).click();
    await expect(page.getByText("Stake a card against Constable Tobias Mudd?")).toHaveCount(0);
    await expect(page.getByText("Round 1 of 3")).toHaveCount(0);

    // Reopening starts from a clean preview state, not the previous selection.
    await muddRow.click();
    await page.getByRole("button", { name: "Bar bet" }).click();
    await expect(page.getByRole("button", { name: "Stake Charlotte" })).toHaveCount(0);
  });
});

test("PT-43: the mute toggle sits inside the 402px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 874 });
  await page.clock.setFixedTime(QUIET_PRE_BIRTHDAY);
  await page.goto("/steampunk-shuffle/");
  await page.evaluate(() => {
    const L = (n: string): string => {
      let r = JSON.parse(localStorage.getItem("ws:ledgers") ?? "null");
      if (!r) {
        r = { activeId: "0e2e0000-0000-4000-8000-000000000001", ledgers: [{ id: "0e2e0000-0000-4000-8000-000000000001", name: "Sara", createdAt: "2026-11-06T00:00:00.000Z", lastPlayedAt: "2026-11-06T00:00:00.000Z", summary: { title: "Newcomer", wins: 0, collectionCount: 0 } }] };
        localStorage.setItem("ws:ledgers", JSON.stringify(r));
      }
      return `ws:${r.activeId}:${n}`;
    };
    localStorage.clear();
    localStorage.setItem(L("tutorial-state"), JSON.stringify({ completed: true, matchesPlayed: 0, shownHints: [] }));
    localStorage.setItem(L("player"), JSON.stringify({ name: "Sara", dedicationSeen: true }));
  });
  await page.reload();
  const toggle = page.locator(".pub-hub-header .mute-toggle");
  await expect(toggle).toBeVisible();
  const box = await toggle.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(402);
});
