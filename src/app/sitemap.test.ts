import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";

describe("plan du site", () => {
  it("liste les 5 pages publiques, l'accueil en priorité", () => {
    expect(sitemap()).toEqual([
      { url: "https://heritage-2046.vercel.app", priority: 1 },
      { url: "https://heritage-2046.vercel.app/visite", priority: 0.8 },
      { url: "https://heritage-2046.vercel.app/copilote", priority: 0.8 },
      { url: "https://heritage-2046.vercel.app/sentinelle", priority: 0.8 },
      { url: "https://heritage-2046.vercel.app/credits", priority: 0.8 },
    ]);
  });
});
