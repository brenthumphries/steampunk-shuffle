import { describe, expect, it, vi } from "vitest";
import { buildBottomRail, type RailNav } from "../../../src/ui/bottomRail.ts";

function nav(overrides: Partial<RailNav> = {}): RailNav {
  return { active: "taproom", go: vi.fn(), onHouseRules: vi.fn(), onSaveData: vi.fn(), onLedgers: vi.fn(), ...overrides };
}

function stop(rail: HTMLElement, label: string): HTMLButtonElement {
  return [...rail.querySelectorAll<HTMLButtonElement>(".bottom-rail-stop")].find((b) => b.textContent === label)!;
}

describe("bottom rail", () => {
  it("has five stops and marks the current one", () => {
    const rail = buildBottomRail(nav({ active: "chalkboard" }));
    expect([...rail.querySelectorAll(".bottom-rail-stop")].map((b) => b.textContent)).toEqual(["Taproom", "Chalkboard", "Back room", "Decks", "Ledger"]);
    expect(stop(rail, "Chalkboard").getAttribute("aria-current")).toBe("page");
    expect(stop(rail, "Taproom").hasAttribute("aria-current")).toBe(false);
  });

  it("goes to another stop, and does nothing for the current one", () => {
    const n = nav({ active: "decks" });
    const rail = buildBottomRail(n);
    stop(rail, "Decks").click();
    expect(n.go).not.toHaveBeenCalled();
    stop(rail, "Back room").click();
    expect(n.go).toHaveBeenCalledWith("backroom");
  });

  it("opens the Ledger sheet once, with House Rules, Save & data and Ledgers, and closes it", () => {
    const n = nav();
    const host = document.createElement("div");
    const rail = buildBottomRail(n);
    host.appendChild(rail);
    stop(rail, "Ledger").click();
    stop(rail, "Ledger").click();
    expect(host.querySelectorAll(".ledger-sheet")).toHaveLength(1);
    const labels = [...host.querySelectorAll<HTMLButtonElement>(".ledger-sheet button")].map((b) => b.textContent);
    expect(labels).toEqual(["House Rules", "Save & data", "Ledgers", "Close"]);
    host.querySelector<HTMLButtonElement>(".ledger-sheet .action-button")!.click();
    expect(n.onHouseRules).toHaveBeenCalledOnce();
    [...host.querySelectorAll<HTMLButtonElement>(".ledger-sheet button")].find((b) => b.textContent === "Close")!.click();
    expect(host.querySelector(".ledger-sheet")).toBeNull();
  });

  it("leaves Ledgers out when there is no shelf to open", () => {
    const host = document.createElement("div");
    const rail = buildBottomRail(nav({ onLedgers: undefined }));
    host.appendChild(rail);
    stop(rail, "Ledger").click();
    expect(host.querySelector(".ledger-sheet")!.textContent).not.toContain("Ledgers");
  });
});
