import { describe, expect, it } from "vitest";
import { mettreEnPage, type Mesure } from "./miseEnPage";

const mesurer: Mesure = (t, taille) => t.length * taille * 0.55;
const NEUPULSE = "Neupulse, un bracelet issu de la recherche sur les tics";

describe("mettreEnPage", () => {
  it("garde la taille maximale quand le texte tient", () => {
    expect(
      mettreEnPage("Le premier iPhone", mesurer, {
        largeurMax: 460,
        tailleMax: 34,
        tailleMin: 20,
        maxLignes: 2,
      }),
    ).toEqual({
      taille: 34,
      lignes: ["Le premier iPhone"],
    });
  });

  it("réduit la police pour qu'un long titre tienne en 2 lignes sans perdre un mot", () => {
    const { taille, lignes } = mettreEnPage(NEUPULSE, mesurer, {
      largeurMax: 460,
      tailleMax: 34,
      tailleMin: 20,
      maxLignes: 2,
    });
    expect(taille).toBeLessThan(34);
    expect(lignes).toHaveLength(2);
    expect(lignes.join(" ")).toBe(NEUPULSE);
    for (const l of lignes) expect(mesurer(l, taille)).toBeLessThanOrEqual(460);
  });

  it("termine par « … » en dernier recours, sans dépasser la largeur", () => {
    const { taille, lignes } = mettreEnPage(NEUPULSE, mesurer, {
      largeurMax: 200,
      tailleMax: 30,
      tailleMin: 20,
      maxLignes: 1,
    });
    expect(taille).toBe(20);
    expect(lignes).toHaveLength(1);
    expect(lignes[0].endsWith("…")).toBe(true);
    expect(mesurer(lignes[0], 20)).toBeLessThanOrEqual(200);
  });

  it("supporte un texte vide", () => {
    expect(
      mettreEnPage("", mesurer, { largeurMax: 100, tailleMax: 20, tailleMin: 10, maxLignes: 1 })
        .lignes,
    ).toEqual([]);
  });
});
