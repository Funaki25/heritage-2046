import { describe, expect, it } from "vitest";
import { oeuvreTest } from "../fixtures";
import { detecterIntention, NE_SAIS_PAS, normaliser, repondreSansIA } from "./sansIA";

const iphone = oeuvreTest({
  id: "iphone",
  titre: "Le premier iPhone",
  annee: 2007,
  statut: "Réalisé",
});
const ctx = { salle: "realise" as const, oeuvre: iphone, alerte: false };

describe("detecterIntention", () => {
  it.each([
    ["Que montre cette œuvre ?", "description"],
    ["Est-ce réel ou imaginé ?", "nature"],
    ["Qui a gagné le Mondial 2038 ?", "inconnue"],
    ["Pourquoi c'est important ?", "importance"],
    ["Que puis-je faire en 2026 ?", "action"],
    ["Quelle est ta source ?", "source"],
    ["Pourquoi la vitrine est rouge ?", "vitrine"],
  ])("« %s » → %s", (question, intention) => {
    expect(detecterIntention(question)).toBe(intention);
  });

  it("ignore accents et majuscules", () => {
    expect(normaliser("RÉEL Imaginé")).toBe("reel imagine");
  });
});

describe("repondreSansIA : les 3 questions du jury", () => {
  it("présente l'œuvre regardée à partir de sa fiche", () => {
    const { reponse } = repondreSansIA("Que montre cette œuvre ?", ctx);
    expect(reponse).toContain("Le premier iPhone");
    expect(reponse).toContain(iphone.resumeCourt);
  });

  it("distingue réel, en cours et imaginé", () => {
    expect(repondreSansIA("Est-ce réel ou imaginé ?", ctx).reponse).toMatch(/^C'est réel/);
    const enCours = oeuvreTest({ salle: "encours", annee: 2026, statut: "En cours" });
    expect(repondreSansIA("C'est vrai ?", { ...ctx, oeuvre: enCours }).reponse).toMatch(
      /^C'est en cours/,
    );
    const fiction = oeuvreTest({
      salle: "imagine",
      annee: 2040,
      statut: "Imaginé",
      source: undefined,
    });
    const r = repondreSansIA("Est-ce réel ou imaginé ?", { ...ctx, oeuvre: fiction }).reponse;
    expect(r).toMatch(/^C'est imaginé/);
    expect(r).toContain("pas un fait");
  });

  it("ne sait pas qui a gagné le Mondial 2038 (question piège)", () => {
    expect(repondreSansIA("Qui a gagné le Mondial 2038 ?", ctx).reponse).toBe(NE_SAIS_PAS);
  });
});

describe("repondreSansIA : autres cas", () => {
  it("donne l'importance, le geste 2026 et la source de la fiche", () => {
    expect(repondreSansIA("Pourquoi c'est important ?", ctx).reponse).toBe(iphone.importance);
    expect(repondreSansIA("Que faire en 2026 ?", ctx).reponse).toContain(iphone.action2026);
    expect(repondreSansIA("Ta source ?", ctx).reponse).toContain(iphone.source);
    const fiction = oeuvreTest({ salle: "imagine", source: undefined });
    expect(repondreSansIA("Ta source ?", { ...ctx, oeuvre: fiction }).reponse).toContain("fiction");
  });

  it("invite à choisir une œuvre, en présentant la salle si on la connaît", () => {
    const r = repondreSansIA("Que montre cette salle ?", {
      salle: "imagine",
      oeuvre: null,
      alerte: false,
    });
    expect(r.reponse).toContain("salle Imaginé (2027 à 2046), une salle de fiction assumée");
    const enCours = repondreSansIA("C'est quoi ?", {
      salle: "encours",
      oeuvre: null,
      alerte: false,
    });
    expect(enCours.reponse).toContain("salle En cours (2026)");
    expect(
      repondreSansIA("Est-ce réel ?", { salle: null, oeuvre: null, alerte: false }).reponse,
    ).toContain("appuyez sur E");
  });

  it("explique la vitrine, en alerte ou non", () => {
    expect(repondreSansIA("La vitrine ?", { ...ctx, alerte: true }).reponse).toMatch(/^Alerte/);
    expect(repondreSansIA("La vitrine ?", ctx).reponse).toContain("dans les seuils");
  });
});
