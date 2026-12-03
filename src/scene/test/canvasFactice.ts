import { vi } from "vitest";

/**
 * jsdom ne dessine pas : un contexte 2D factice qui enregistre les appels.
 * `null` simule un navigateur sans canvas 2D.
 */
export function installerCanvasFactice(contexte: "factice" | null = "factice") {
  const appels: { methode: string; args: unknown[] }[] = [];
  const ctx = new Proxy(
    {},
    {
      get:
        (_, methode) =>
        (...args: unknown[]) => {
          appels.push({ methode: String(methode), args });
          return { addColorStop: () => undefined };
        },
      set: () => true,
    },
  );
  const espion = vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockImplementation(() => (contexte ? ctx : null) as never);
  return { appels, espion };
}
