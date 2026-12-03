import { afterEach, describe, expect, it, vi } from "vitest";
import type { Decision } from "@/domain/registre/journal";
import {
  abonner,
  CLE_JOURNAL,
  enregistrerJournal,
  lireBrut,
  lireBrutServeur,
  lireJournal,
} from "./stockage";

const decision: Decision = {
  anomalie: "crisprcas9|2012",
  choix: "acceptee",
  motif: "doublon confirmé",
  date: "2026-12-04T01:00:00.000Z",
  avant: 13,
  apres: 12,
};

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("stockage du journal", () => {
  it("part d'un journal vide, côté serveur comme navigateur", () => {
    expect(lireBrutServeur()).toBe("[]");
    expect(lireJournal()).toEqual([]);
  });

  it("enregistre, relit et prévient les abonnés", () => {
    const rappel = vi.fn();
    const desabonner = abonner(rappel);
    enregistrerJournal([decision]);
    expect(localStorage.getItem(CLE_JOURNAL)).toContain("doublon confirmé");
    expect(lireJournal()).toEqual([decision]);
    expect(rappel).toHaveBeenCalledTimes(1);

    desabonner();
    enregistrerJournal([]);
    expect(rappel).toHaveBeenCalledTimes(1);
  });

  it("réagit aux changements faits dans un autre onglet", () => {
    const rappel = vi.fn();
    const desabonner = abonner(rappel);
    globalThis.dispatchEvent(new StorageEvent("storage", { key: CLE_JOURNAL }));
    expect(rappel).toHaveBeenCalledTimes(1);
    desabonner();
  });

  it("reste utilisable si le stockage est bloqué (navigation privée stricte)", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqué");
    });
    expect(lireBrut()).toBe("[]");
  });
});
