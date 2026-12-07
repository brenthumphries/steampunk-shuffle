import { describe, expect, it } from "vitest";
import { buildGalvanometer, galvanometerLabel, GALVO_FULL_SCALE, GALVO_MAX_DEG, needleAngle } from "../../../src/ui/galvanometer";
import { pawnTicketNumber } from "../../../src/ui/acquisitionScreen";

describe("needleAngle", () => {
  it("is centred when the scores are level", () => {
    expect(needleAngle(7, 7)).toBe(0);
  });

  it("swings right when you lead and left when the opponent does", () => {
    expect(needleAngle(10, 5)).toBeGreaterThan(0);
    expect(needleAngle(5, 10)).toBeLessThan(0);
    expect(needleAngle(10, 5)).toBe(-needleAngle(5, 10));
  });

  it("pins at full scale", () => {
    expect(needleAngle(GALVO_FULL_SCALE, 0)).toBe(GALVO_MAX_DEG);
    expect(needleAngle(GALVO_FULL_SCALE + 20, 0)).toBe(GALVO_MAX_DEG);
    expect(needleAngle(0, GALVO_FULL_SCALE + 20)).toBe(-GALVO_MAX_DEG);
  });
});

describe("buildGalvanometer", () => {
  it("names the lead for assistive tech", () => {
    expect(galvanometerLabel(4, 4, "Mudd")).toBe("Scores level at 4");
    expect(galvanometerLabel(9, 4, "Mudd")).toBe("You lead by 5");
    expect(galvanometerLabel(2, 4, "Mudd")).toBe("Mudd leads by 2");
    const { el } = buildGalvanometer({ human: 9, ai: 4, aiName: "Mudd" });
    expect(el.getAttribute("role")).toBe("img");
    expect(el.getAttribute("aria-label")).toBe("You lead by 5");
  });

  it("draws the needle where it ends when motion is off", () => {
    const { el, deg } = buildGalvanometer({ human: 9, ai: 4, aiName: "Mudd", fromDeg: 0, animate: false });
    expect(deg).toBe(needleAngle(9, 4));
    expect((el.querySelector(".galvo-needle") as SVGElement).style.transform).toBe(`rotate(${deg}deg)`);
  });

  it("starts from the last position when it will swing", () => {
    const { el } = buildGalvanometer({ human: 9, ai: 4, aiName: "Mudd", fromDeg: -12, animate: true });
    expect((el.querySelector(".galvo-needle") as SVGElement).style.transform).toBe("rotate(-12deg)");
  });
});

describe("pawnTicketNumber", () => {
  it("is four digits and stable per card", () => {
    expect(pawnTicketNumber("police-whistle")).toMatch(/^\d{4}$/);
    expect(pawnTicketNumber("police-whistle")).toBe(pawnTicketNumber("police-whistle"));
    expect(pawnTicketNumber("police-whistle")).not.toBe(pawnTicketNumber("cracksman"));
  });
});
