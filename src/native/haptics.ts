// iOS has no navigator.vibrate (CLAUDE.md, iOS conventions), so haptics go
// through the Capacitor plugin and do nothing in a browser.

import { Capacitor } from "@capacitor/core";

export function hapticTap(): void {
  if (!Capacitor.isNativePlatform()) return;
  void import("@capacitor/haptics")
    .then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light }))
    .catch(() => {});
}

/**
 * UX baseline (2026-12-06): one light tap on every button press, so the
 * game answers a finger the way an iOS app does. Delegated from `root`,
 * so screens that rebuild their DOM need nothing of their own.
 */
export function installButtonHaptics(root: HTMLElement, tap: () => void = hapticTap): () => void {
  const onPointerDown = (event: PointerEvent): void => {
    const target = event.target instanceof Element ? event.target.closest("button, [role='button']") : null;
    if (!target || (target instanceof HTMLButtonElement && target.disabled) || target.getAttribute("aria-disabled") === "true") return;
    tap();
  };
  root.addEventListener("pointerdown", onPointerDown);
  return () => root.removeEventListener("pointerdown", onPointerDown);
}
