import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CREDITS_IMAGES, creditImage, estGenereeParIA, exigeAttribution } from "./creditsImages";
import { OEUVRES } from "./oeuvres";

describe("images des œuvres et leurs licences", () => {
  it("donne à chacune des 24 œuvres une image présente, décrite et créditée", () => {
    expect(OEUVRES).toHaveLength(24);
    for (const o of OEUVRES) {
      const fichier = join(process.cwd(), "public", o.image.src);
      expect(existsSync(fichier), o.image.src).toBe(true);
      expect(statSync(fichier).size, o.id).toBeLessThan(300 * 1024);
      expect(o.image.alt, o.id).not.toBe("");
      expect(o.image.credit, o.id).not.toBe("");
      expect(o.image.licence, o.id).not.toBe("");
    }
  });

  it("n'utilise plus aucune photo de banque d'images sous droits", () => {
    for (const o of OEUVRES) expect(o.image.credit, o.id).not.toMatch(/iStock|Getty|Shutterstock/i);
  });

  it("garde un crédit détaillé par œuvre, cohérent avec la fiche", () => {
    expect(CREDITS_IMAGES.map((c) => c.id).sort()).toEqual(OEUVRES.map((o) => o.id).sort());
    for (const o of OEUVRES) {
      const c = creditImage(o.id)!;
      expect(c).toMatchObject({
        src: o.image.src,
        credit: o.image.credit,
        licence: o.image.licence,
      });
    }
    expect(creditImage("inconnue")).toBeNull();
  });

  it("donne pour chaque image CC BY ou CC BY-SA le lien de licence, la source et les modifications", () => {
    const attribuees = CREDITS_IMAGES.filter(exigeAttribution);
    expect(attribuees.length).toBeGreaterThan(0);
    for (const c of attribuees) {
      expect(c.lienLicence, c.id).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(c.page, c.id).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      expect(c.modifications, c.id).toBeTruthy();
    }
  });

  it("signale les images générées par IA et l'outil utilisé", () => {
    for (const c of CREDITS_IMAGES.filter(estGenereeParIA)) {
      expect(c.credit, c.id).toMatch(/générée par IA/);
      expect(c.outil, c.id).not.toBe("");
    }
  });
});
