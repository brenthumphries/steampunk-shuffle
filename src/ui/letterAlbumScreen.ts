// The Letters album (design.md §17.6): every letter the player has opened,
// newest first, off the collection screen. Tapping one reads it again.

import { albumEntries } from "../letters/lettersLogic.ts";
import { loadPubState } from "../pub/pubState.ts";
import { buildLetterOverlay } from "./letterOverlay.ts";
import { buildScreenHeader } from "./screenHeader.ts";

export interface LetterAlbumOptions {
  onBack: () => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function mountLetterAlbumScreen(root: HTMLElement, options: LetterAlbumOptions): () => void {
  const entries = albumEntries(loadPubState());
  let selected: number | null = null;
  let torn = false;

  function render(): void {
    if (torn) return;
    root.replaceChildren();
    const screen = el("div", "booth-screen letter-album");
    screen.appendChild(buildScreenHeader({ back: { place: "Back", name: "Back", onClick: options.onBack }, title: "Letters", titleClass: "backroom-title" }));
    screen.appendChild(el("p", "booth-note", `${entries.length} opened`));
    const list = el("div", "letter-album-list");
    entries.forEach((entry, i) => {
      const row = el("button", "letter-album-row");
      row.type = "button";
      row.dataset.letterId = entry.letter.id;
      row.appendChild(el("span", "letter-album-title", entry.letter.title));
      row.appendChild(el("span", "letter-album-year", String(entry.year)));
      row.addEventListener("click", () => {
        selected = i;
        render();
      });
      list.appendChild(row);
    });
    screen.appendChild(list);
    root.appendChild(screen);
    const open = selected === null ? undefined : entries[selected];
    if (open) {
      root.appendChild(
        buildLetterOverlay(open.letter, {
          opened: true,
          onClose: () => {
            selected = null;
            render();
          },
        }),
      );
    }
  }

  render();
  return () => {
    torn = true;
    root.replaceChildren();
  };
}
