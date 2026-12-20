// Devoted (design.md §5.18): a faint gold thread between a face-up Devoted
// card and its face-up partner on the same board row.

import type { BoardCard } from "../engine/matchTypes.ts";

export interface Bond {
  devotedId: string;
  partnerId: string;
}

/** One bond per face-up Devoted card whose partner (another face-up card with the named id) is on the same board. */
export function bondsOnBoard(board: readonly BoardCard[]): Bond[] {
  const bonds: Bond[] = [];
  for (const bc of board) {
    if (!bc.faceUp) continue;
    const devoted = bc.card.faces[bc.faceIndex]?.keywords?.devoted;
    if (!devoted) continue;
    const partner = board.find((other) => other.faceUp && other.instanceId !== bc.instanceId && other.card.id === devoted.partner);
    if (partner) bonds.push({ devotedId: bc.instanceId, partnerId: partner.instanceId });
  }
  return bonds;
}

/** Appends a thread element per bond to `row` once it is laid out. The animation is CSS-only and switched off under Reduce Motion. */
export function drawBondThreads(row: HTMLElement, board: readonly BoardCard[]): void {
  const bonds = bondsOnBoard(board);
  if (bonds.length === 0) return;
  const draw = () => {
    if (!row.isConnected) return;
    row.querySelectorAll(".bond-thread").forEach((n) => n.remove());
    for (const bond of bonds) {
      const a = row.querySelector<HTMLElement>(`[data-instance-id="${bond.devotedId}"]`);
      const b = row.querySelector<HTMLElement>(`[data-instance-id="${bond.partnerId}"]`);
      if (!a || !b) continue;
      const ax = a.offsetLeft + a.offsetWidth / 2;
      const bx = b.offsetLeft + b.offsetWidth / 2;
      const thread = document.createElement("div");
      thread.className = "bond-thread";
      thread.style.left = `${Math.min(ax, bx)}px`;
      thread.style.width = `${Math.abs(bx - ax)}px`;
      thread.style.top = `${a.offsetTop + a.offsetHeight / 2}px`;
      row.appendChild(thread);
    }
  };
  requestAnimationFrame(draw);
}
