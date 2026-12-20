// A letter from B. (design.md §17.6): a sealed envelope whose wax seal, marked
// "B.", breaks on a tap to show the letter on parchment. The opened state
// (the album) skips the seal. All CSS/SVG, no art; the letter's own words
// are the only text it shows.

import type { Letter } from "../letters/letters.ts";

export interface LetterOverlayOptions {
  /** True from the album: the seal is already broken. */
  opened: boolean;
  /** Called once, the moment the seal breaks. */
  onBreak?: () => void;
  onClose: () => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** The wax seal: a red blob with a pressed ring and a "B." in the middle. */
export function buildWaxSeal(broken: boolean): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 100 100");
  svg.setAttribute("class", `wax-seal${broken ? " wax-seal--broken" : ""}`);
  svg.setAttribute("aria-hidden", "true");
  const blob = document.createElementNS(SVG_NS, "path");
  blob.setAttribute("d", "M50 6 C68 4 90 18 93 40 C97 62 82 92 56 94 C32 97 8 82 7 56 C5 30 28 8 50 6 Z");
  blob.setAttribute("class", "wax-seal-blob");
  const ring = document.createElementNS(SVG_NS, "circle");
  ring.setAttribute("cx", "50");
  ring.setAttribute("cy", "50");
  ring.setAttribute("r", "30");
  ring.setAttribute("class", "wax-seal-ring");
  const mark = document.createElementNS(SVG_NS, "text");
  mark.setAttribute("x", "50");
  mark.setAttribute("y", "63");
  mark.setAttribute("text-anchor", "middle");
  mark.setAttribute("class", "wax-seal-mark");
  mark.textContent = "B.";
  svg.append(blob, ring, mark);
  return svg;
}

function buildParchment(letter: Letter, onClose: () => void): HTMLElement {
  const sheet = el("div", "letter-parchment");
  sheet.dataset.letterId = letter.id;
  sheet.appendChild(el("h2", "letter-title", letter.title));
  sheet.appendChild(el("p", "letter-body", letter.body));
  const close = el("button", "action-button", "Close");
  close.type = "button";
  close.addEventListener("click", onClose);
  sheet.appendChild(close);
  return sheet;
}

export function buildLetterOverlay(letter: Letter, options: LetterOverlayOptions): HTMLElement {
  const overlay = el("div", "overlay letter-overlay");
  overlay.dataset.letterId = letter.id;

  const showLetter = () => overlay.replaceChildren(buildParchment(letter, options.onClose));
  if (options.opened) {
    showLetter();
    return overlay;
  }

  const envelope = el("div", "letter-envelope");
  const flap = el("div", "letter-envelope-flap");
  const sealButton = el("button", "letter-seal-button");
  sealButton.type = "button";
  sealButton.setAttribute("aria-label", "Break the seal");
  sealButton.appendChild(buildWaxSeal(false));
  sealButton.addEventListener("click", () => {
    sealButton.disabled = true;
    envelope.classList.add("letter-envelope--open");
    sealButton.replaceChildren(buildWaxSeal(true));
    options.onBreak?.();
    // The seal cracks and the flap lifts before the sheet comes up; under Reduce Motion the CSS makes that instant.
    setTimeout(showLetter, window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 450);
  });
  envelope.append(flap, sealButton);
  const hint = el("p", "letter-hint", "Tap the seal.");
  const later = el("button", "action-button action-button--secondary", "Not now");
  later.type = "button";
  later.addEventListener("click", options.onClose);
  overlay.append(envelope, hint, later);
  return overlay;
}
