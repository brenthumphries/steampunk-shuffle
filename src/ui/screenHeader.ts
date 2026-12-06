// One header for every screen off the hub (UX baseline, 2026-12-06): back
// always top-left as a chevron and a one-word place, the title in the
// middle, and Checks (or a screen's own extra control) on the right.
//
// The visible word is always contained in the accessible name ("Bar" in
// "Back to the bar"), so the label-in-name rule holds and e2e specs keep
// finding the button by the name they always used.

export interface BackTarget {
  /** The one word shown after the chevron: "Bar", "Decks", "Chalkboard", "Back". */
  place: string;
  /** The full accessible name, e.g. "Back to the bar". Must contain `place`. */
  name: string;
  onClick: () => void;
}

export interface ScreenHeaderOptions {
  /** Omitted on the four rail screens, where the bottom rail is the way out. */
  back?: BackTarget;
  /** Omitted where the screen sets its own title further down (the Advent Cabinet). */
  title?: string;
  /** The h1's class, kept per screen so existing styles and tests still find it. */
  titleClass?: string;
  /** Shown as the Checks badge on the right wherever Checks can be spent. */
  checks?: number;
  /** Anything else for the right-hand slot (a Tarot album button, say). */
  trailing?: HTMLElement[];
}

export function buildBackButton(back: BackTarget): HTMLButtonElement {
  if (!back.name.toLowerCase().includes(back.place.toLowerCase())) {
    throw new Error(`back button "${back.name}" must contain its visible word "${back.place}"`);
  }
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-button";
  btn.setAttribute("aria-label", back.name);
  const chevron = document.createElement("span");
  chevron.className = "back-button-chevron";
  chevron.setAttribute("aria-hidden", "true");
  chevron.textContent = "‹";
  btn.appendChild(chevron);
  const word = document.createElement("span");
  word.className = "back-button-place";
  word.textContent = back.place;
  btn.appendChild(word);
  btn.addEventListener("click", back.onClick);
  return btn;
}

export function buildChecksBadge(checks: number): HTMLElement {
  const badge = document.createElement("div");
  badge.className = "checks-badge";
  const value = document.createElement("span");
  value.className = "checks-badge-value";
  value.textContent = String(checks);
  const label = document.createElement("span");
  label.className = "checks-badge-label";
  label.textContent = "Checks";
  badge.append(value, label);
  return badge;
}

export function buildScreenHeader(options: ScreenHeaderOptions): HTMLElement {
  const header = document.createElement("div");
  header.className = "screen-header";
  if (options.back) header.appendChild(buildBackButton(options.back));
  else header.appendChild(Object.assign(document.createElement("span"), { className: "screen-header-spacer" }));

  const middle = document.createElement("div");
  middle.className = "screen-header-title";
  if (options.title !== undefined) {
    const h1 = document.createElement("h1");
    if (options.titleClass) h1.className = options.titleClass;
    h1.textContent = options.title;
    middle.appendChild(h1);
  }
  header.appendChild(middle);

  const trailing = document.createElement("div");
  trailing.className = "screen-header-trailing";
  for (const node of options.trailing ?? []) trailing.appendChild(node);
  if (options.checks !== undefined) trailing.appendChild(buildChecksBadge(options.checks));
  header.appendChild(trailing);
  return header;
}
