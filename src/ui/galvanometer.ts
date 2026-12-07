// The galvanometer (UX refit phase 5, docs/plans/ux-refit.md): a brass needle
// gauge for the score race in a match. Centre is level; the needle swings
// right as you pull ahead and left as the opponent does, pinning at full scale.

/** Score lead at which the needle pins. A display range, not a game rule. */
export const GALVO_FULL_SCALE = 15;
/** Needle swing either side of centre, in degrees. */
export const GALVO_MAX_DEG = 60;

const SVG_NS = "http://www.w3.org/2000/svg";
const PIVOT_X = 44;
const PIVOT_Y = 46;
const RADIUS = 36;

/** Needle angle for a score pair: positive toward you (right), clamped at ±GALVO_MAX_DEG. */
export function needleAngle(human: number, ai: number): number {
  const lead = Math.max(-GALVO_FULL_SCALE, Math.min(GALVO_FULL_SCALE, human - ai));
  return (lead / GALVO_FULL_SCALE) * GALVO_MAX_DEG;
}

export function galvanometerLabel(human: number, ai: number, aiName: string): string {
  if (human === ai) return `Scores level at ${human}`;
  return human > ai ? `You lead by ${human - ai}` : `${aiName} leads by ${ai - human}`;
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  return node;
}

function polar(deg: number, r: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180;
  return { x: PIVOT_X + r * Math.sin(rad), y: PIVOT_Y - r * Math.cos(rad) };
}

export interface GalvanometerOptions {
  human: number;
  ai: number;
  aiName: string;
  /** Where the needle stood at the last render; it swings from here. */
  fromDeg?: number;
  /** False under prefers-reduced-motion: the needle is drawn where it ends. */
  animate?: boolean;
}

export function buildGalvanometer(opts: GalvanometerOptions): { el: HTMLElement; deg: number } {
  const deg = needleAngle(opts.human, opts.ai);
  const wrap = document.createElement("div");
  wrap.className = "galvanometer";
  wrap.setAttribute("role", "img");
  wrap.setAttribute("aria-label", galvanometerLabel(opts.human, opts.ai, opts.aiName));

  const root = svg("svg", { viewBox: "0 0 88 56", width: 88, height: 56, "aria-hidden": "true", focusable: "false" });
  root.appendChild(svg("rect", { class: "galvo-case", x: 1, y: 1, width: 86, height: 54, rx: 9 }));
  const start = polar(-GALVO_MAX_DEG, RADIUS);
  const end = polar(GALVO_MAX_DEG, RADIUS);
  root.appendChild(svg("path", { class: "galvo-arc", d: `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}` }));
  for (let i = -4; i <= 4; i++) {
    const a = (i / 4) * GALVO_MAX_DEG;
    const outer = polar(a, RADIUS);
    const inner = polar(a, i === 0 ? RADIUS - 8 : i % 2 === 0 ? RADIUS - 6 : RADIUS - 4);
    root.appendChild(svg("line", { class: i === 0 ? "galvo-tick galvo-tick--zero" : "galvo-tick", x1: inner.x, y1: inner.y, x2: outer.x, y2: outer.y }));
  }
  const them = svg("text", { class: "galvo-legend", x: 12, y: 52 });
  them.textContent = "THEM";
  const you = svg("text", { class: "galvo-legend", x: 76, y: 52, "text-anchor": "end" });
  you.textContent = "YOU";
  root.append(them, you);

  const needle = svg("g", { class: "galvo-needle" });
  const tip = polar(0, RADIUS - 2);
  needle.appendChild(svg("line", { x1: PIVOT_X, y1: PIVOT_Y + 4, x2: tip.x, y2: tip.y }));
  root.appendChild(needle);
  root.appendChild(svg("circle", { class: "galvo-pivot", cx: PIVOT_X, cy: PIVOT_Y, r: 3.5 }));
  wrap.appendChild(root);

  const from = opts.fromDeg ?? deg;
  const swing = opts.animate !== false && from !== deg;
  needle.style.transform = `rotate(${swing ? from : deg}deg)`;
  if (swing) {
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        needle.classList.add("galvo-needle--swing");
        needle.style.transform = `rotate(${deg}deg)`;
      }),
    );
  }
  return { el: wrap, deg };
}
