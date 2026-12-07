// The bar rail (docs/plans/ux-refit.md phase 4): a brass foot rail along the
// bottom of the four top-level screens, so places are always found at the
// bottom and in thumb reach. Each screen appends it after its own content on
// every render; it is never shown in a match, the tutorial or the dedication.
// The fifth stop, Ledger, opens a sheet of the things that aren't places:
// House Rules, Save & data and the Ledger Shelf.

export type RailStop = "taproom" | "chalkboard" | "backroom" | "decks";

export interface RailNav {
  active: RailStop;
  go: (stop: RailStop) => void;
  onHouseRules: () => void;
  onSaveData: () => void;
  onLedgers?: () => void;
}

const SVG_NS = "http://www.w3.org/2000/svg";

/** Engraved line drawings on a 24×24 grid, stroked in the current colour. */
const ICONS: Record<RailStop | "ledger", string[]> = {
  taproom: ["M7 3h10l-1 15a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2L7 3z", "M7.5 8h9"],
  chalkboard: ["M3 4h18v12H3z", "M8 20l2-4", "M16 20l-2-4", "M7 9h6", "M7 12h9"],
  backroom: ["M4 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0", "M12 12h9", "M17 12v3", "M20 12v2"],
  decks: ["M5.5 5h7A1.5 1.5 0 0 1 14 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 17.5v-11A1.5 1.5 0 0 1 5.5 5z", "M10 3.5l7.5 1.6a1.5 1.5 0 0 1 1.1 1.8L16 19"],
  ledger: ["M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z", "M5 17a3 3 0 0 1 3-3h11", "M9 8h6"],
};

const STOPS: { stop: RailStop; label: string }[] = [
  { stop: "taproom", label: "Taproom" },
  { stop: "chalkboard", label: "Chalkboard" },
  { stop: "backroom", label: "Back room" },
  { stop: "decks", label: "Decks" },
];

function icon(paths: string[]): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("bottom-rail-icon");
  for (const d of paths) {
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
  }
  return svg;
}

function stopButton(label: string, paths: string[], onClick: () => void): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "bottom-rail-stop";
  btn.appendChild(icon(paths));
  const text = document.createElement("span");
  text.textContent = label;
  btn.appendChild(text);
  btn.addEventListener("click", onClick);
  return btn;
}

function sheetButton(label: string, onClick: () => void): HTMLButtonElement {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "action-button action-button--secondary";
  btn.textContent = label;
  btn.addEventListener("click", onClick);
  return btn;
}

/** The Ledger sheet: rises over the screen it was opened from, closed by Close, Escape or a tap outside. */
export function buildLedgerSheet(nav: RailNav, onClose: () => void): HTMLElement {
  const scrim = document.createElement("div");
  scrim.className = "sheet-scrim";
  scrim.addEventListener("click", (event) => {
    if (event.target === scrim) onClose();
  });
  const sheet = document.createElement("div");
  sheet.className = "patron-sheet ledger-sheet";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-modal", "true");
  sheet.setAttribute("aria-label", "The ledger");
  sheet.addEventListener("keydown", (event) => {
    if (event.key === "Escape") onClose();
  });
  const title = document.createElement("h2");
  title.className = "patron-sheet-name";
  title.textContent = "The ledger";
  sheet.appendChild(title);

  const list = document.createElement("div");
  list.className = "ledger-sheet-list";
  const first = sheetButton("House Rules", nav.onHouseRules);
  list.appendChild(first);
  list.appendChild(sheetButton("Save & data", nav.onSaveData));
  if (nav.onLedgers) list.appendChild(sheetButton("Ledgers", nav.onLedgers));
  sheet.appendChild(list);

  const close = document.createElement("button");
  close.type = "button";
  close.className = "text-button";
  close.textContent = "Close";
  close.addEventListener("click", onClose);
  sheet.appendChild(close);

  scrim.appendChild(sheet);
  queueMicrotask(() => first.focus({ preventScroll: true }));
  return scrim;
}

export function buildBottomRail(nav: RailNav): HTMLElement {
  const rail = document.createElement("nav");
  rail.className = "bottom-rail";
  rail.setAttribute("aria-label", "The pub");
  for (const { stop, label } of STOPS) {
    const btn = stopButton(label, ICONS[stop], () => {
      if (stop !== nav.active) nav.go(stop);
    });
    if (stop === nav.active) btn.setAttribute("aria-current", "page");
    rail.appendChild(btn);
  }
  let sheet: HTMLElement | null = null;
  const closeSheet = (): void => {
    sheet?.remove();
    sheet = null;
  };
  rail.appendChild(
    stopButton("Ledger", ICONS.ledger, () => {
      if (sheet) return;
      sheet = buildLedgerSheet(nav, closeSheet);
      (rail.parentElement ?? document.body).appendChild(sheet);
    }),
  );
  return rail;
}
