import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { oeuvreTest } from "./fixtures";
import { chargerOeuvres, OEUVRES, trouverOeuvre } from "./oeuvres";
import { OEUVRES_PAR_SALLE } from "./salles";
import { validerOeuvre } from "./validation";

describe("content/oeuvres.json", () => {
  it("garde le catalogue des œuvres non modifiable", () => {
    expect(Object.isFrozen(OEUVRES)).toBe(true);
  });

  it("contient 24 œuvres, 8 par salle, aux identifiants uniques", () => {
    expect(OEUVRES).toHaveLength(24);
    const parSalle = Object.groupBy(OEUVRES, (o) => o.salle);
    expect(Object.values(parSalle).map((l) => l?.length)).toEqual([
      OEUVRES_PAR_SALLE,
      OEUVRES_PAR_SALLE,
      OEUVRES_PAR_SALLE,
    ]);
    expect(new Set(OEUVRES.map((o) => o.id)).size).toBe(24);
  });

  it("respecte les règles des fiches : textes, résumé court, période de la salle, sources", () => {
    // Les images (fichier, crédit, licence) arrivent plus tard : la scène affiche un aplat en attendant.
    const enAttente = new Set(["image.credit", "image.licence"]);
    const erreurs = OEUVRES.flatMap(validerOeuvre).filter((e) => !enAttente.has(e.champ));
    expect(erreurs).toEqual([]);
  });

  it("range l'image de chaque œuvre dans public/images/<salle>/<id>.webp, fichier présent", () => {
    const manquantes = OEUVRES.filter(
      (o) =>
        o.image.src !== `/images/${o.salle}/${o.id}.webp` ||
        !existsSync(join(process.cwd(), "public", o.image.src)),
    ).map((o) => o.id);
    expect(manquantes).toEqual([]);
  });

  it.todo("a un crédit et une licence pour chaque image (avant le rendu)");
});

describe("chargerOeuvres", () => {
  it("accepte des fiches bien formées", () => {
    expect(chargerOeuvres([oeuvreTest()])).toHaveLength(1);
  });

  it("refuse un fichier mal formé en indiquant la fiche", () => {
    expect(() => chargerOeuvres({})).toThrow("oeuvres.json doit être une liste.");
    expect(() => chargerOeuvres([oeuvreTest(), { ...oeuvreTest(), salle: "cave" }])).toThrow(
      "Fiche 2 de oeuvres.json invalide.",
    );
    expect(() => chargerOeuvres([{ ...oeuvreTest(), image: null }])).toThrow("Fiche 1");
    expect(() => chargerOeuvres([null])).toThrow("Fiche 1");
  });
});

describe("trouverOeuvre", () => {
  it("retrouve une œuvre par son identifiant, ou rien", () => {
    expect(trouverOeuvre("crispr")?.annee).toBe(2012);
    expect(trouverOeuvre("inconnue")).toBeNull();
    expect(trouverOeuvre(null)).toBeNull();
  });
});
