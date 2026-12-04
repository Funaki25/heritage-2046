import { useSyncExternalStore } from "react";

const REQUETE = "(pointer: coarse)";

function requete(): MediaQueryList | null {
  return typeof globalThis.matchMedia === "function" ? globalThis.matchMedia(REQUETE) : null;
}

function abonner(rappel: () => void) {
  const mq = requete();
  mq?.addEventListener?.("change", rappel);
  return () => mq?.removeEventListener?.("change", rappel);
}

/** Écran tactile (doigt plutôt que souris) : pas de capture de souris, joystick à la place. */
export function useEcranTactile(): boolean {
  return useSyncExternalStore(
    abonner,
    () => requete()?.matches ?? false,
    () => false,
  );
}
