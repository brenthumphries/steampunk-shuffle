import { describe, expect, it, vi } from "vitest";
import { buildBackButton, buildScreenHeader } from "../../../src/ui/screenHeader.ts";

describe("screen header", () => {
  it("shows a chevron and one word, with the full name as the accessible name", () => {
    const onClick = vi.fn();
    const btn = buildBackButton({ place: "Bar", name: "Back to the bar", onClick });
    expect(btn.getAttribute("aria-label")).toBe("Back to the bar");
    expect(btn.querySelector(".back-button-place")?.textContent).toBe("Bar");
    expect(btn.querySelector(".back-button-chevron")?.getAttribute("aria-hidden")).toBe("true");
    btn.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("refuses a visible word the accessible name doesn't contain", () => {
    expect(() => buildBackButton({ place: "Decks", name: "Done", onClick: () => {} })).toThrow(/must contain/);
  });

  it("puts back first, the title in the middle and Checks last", () => {
    const header = buildScreenHeader({ back: { place: "Bar", name: "Back to the bar", onClick: () => {} }, title: "The Chalkboard", titleClass: "tournaments-title", checks: 87 });
    const [back, middle, trailing] = Array.from(header.children);
    expect(back?.classList.contains("back-button")).toBe(true);
    expect(middle?.querySelector("h1.tournaments-title")?.textContent).toBe("The Chalkboard");
    expect(trailing?.querySelector(".checks-badge-value")?.textContent).toBe("87");
  });

  it("leaves the title slot empty and shows no Checks when neither is given", () => {
    const header = buildScreenHeader({ back: { place: "Back", name: "Back", onClick: () => {} } });
    expect(header.querySelector("h1")).toBeNull();
    expect(header.querySelector(".checks-badge")).toBeNull();
  });
});

describe("screen header on a rail screen", () => {
  it("keeps the three-slot layout with a spacer where back would be", () => {
    const header = buildScreenHeader({ title: "The Chalkboard", checks: 5 });
    expect(header.children).toHaveLength(3);
    expect(header.querySelector(".back-button")).toBeNull();
    expect(header.children[0]?.className).toBe("screen-header-spacer");
  });
});
