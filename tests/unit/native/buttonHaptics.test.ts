import { describe, expect, it, vi } from "vitest";
import { installButtonHaptics } from "../../../src/native/haptics.ts";

function press(target: Element): void {
  target.dispatchEvent(new Event("pointerdown", { bubbles: true }));
}

describe("installButtonHaptics", () => {
  it("taps once for a button or role=button, and not for anything else", () => {
    const root = document.createElement("div");
    root.innerHTML = `<button><span id="inner">Go</span></button><div role="button" id="row">Row</div><p id="text">Text</p>`;
    const tap = vi.fn();
    installButtonHaptics(root, tap);
    press(root.querySelector("#inner")!);
    press(root.querySelector("#row")!);
    press(root.querySelector("#text")!);
    expect(tap).toHaveBeenCalledTimes(2);
  });

  it("stays quiet for a disabled button, and after teardown", () => {
    const root = document.createElement("div");
    root.innerHTML = `<button disabled>No</button><button id="ok">Yes</button>`;
    const tap = vi.fn();
    const teardown = installButtonHaptics(root, tap);
    press(root.querySelector("button[disabled]")!);
    expect(tap).not.toHaveBeenCalled();
    teardown();
    press(root.querySelector("#ok")!);
    expect(tap).not.toHaveBeenCalled();
  });
});
