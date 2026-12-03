import { describe, expect, it } from "vitest";
import {
  ajouterDecision,
  creerDecision,
  derniereDecision,
  parserJournal,
  resultatAffiche,
  serialiserJournal,
  type Decision,
  type DemandeDecision,
} from "./journal";

const maintenant = new Date("2026-12-04T01:00:00.000Z");
const demande: DemandeDecision = {
  anomalie: "crisprcas9|2012",
  choix: "acceptee",
  motif: "  CRISPR saisi deux fois  ",
  avant: 13,
  apres: 12,
};

const decision = (surcharge: Partial<Decision> = {}): Decision => ({
  ...demande,
  motif: "motif valable",
  date: maintenant.toISOString(),
  ...surcharge,
});

describe("creerDecision", () => {
  it("horodate la décision et nettoie le motif", () => {
    expect(creerDecision(demande, maintenant)).toEqual({
      ok: true,
      decision: { ...demande, motif: "CRISPR saisi deux fois", date: "2026-12-04T01:00:00.000Z" },
    });
  });

  it("refuse une décision sans motif suffisant", () => {
    expect(creerDecision({ ...demande, motif: "  ok  " }, maintenant)).toEqual({
      ok: false,
      erreur: "Le motif doit contenir au moins 5 caractères.",
    });
  });
});

describe("journal", () => {
  it("ajoute sans modifier le journal d'origine", () => {
    const vide: Decision[] = [];
    const journal = ajouterDecision(vide, decision());
    expect(journal).toHaveLength(1);
    expect(vide).toHaveLength(0);
  });

  it("retient la dernière décision prise sur une anomalie", () => {
    const journal = [decision({ choix: "a_verifier" }), decision({ choix: "acceptee" })];
    expect(derniereDecision(journal, "crisprcas9|2012")?.choix).toBe("acceptee");
    expect(derniereDecision(journal, "autre")).toBeNull();
  });
});

describe("resultatAffiche", () => {
  const anomalies = ["crisprcas9|2012"];

  it("garde la valeur d'origine tant que la correction n'est pas acceptée", () => {
    expect(resultatAffiche([], anomalies, 13, 12)).toEqual({ valeur: 13, fiable: false });
    expect(resultatAffiche([decision({ choix: "a_verifier" })], anomalies, 13, 12)).toEqual({
      valeur: 13,
      fiable: false,
    });
  });

  it("affiche la valeur corrigée une fois la correction acceptée", () => {
    expect(resultatAffiche([decision()], anomalies, 13, 12)).toEqual({ valeur: 12, fiable: true });
  });
});

describe("persistance", () => {
  it("relit ce qui a été sérialisé", () => {
    const journal = [decision(), decision({ choix: "a_verifier" })];
    expect(parserJournal(serialiserJournal(journal))).toEqual(journal);
  });

  it("résiste à un stockage vide, corrompu ou modifié à la main", () => {
    expect(parserJournal(null)).toEqual([]);
    expect(parserJournal("{pas du json")).toEqual([]);
    expect(parserJournal('{"a":1}')).toEqual([]);
    expect(parserJournal(JSON.stringify([decision(), { choix: "pirate" }, null]))).toEqual([
      decision(),
    ]);
  });
});
