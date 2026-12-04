import { describe, expect, it } from "vitest";
import { oeuvreTest } from "../fixtures";
import { construireMessages } from "./consigne";

describe("construireMessages", () => {
  it("n'envoie que la fiche regardée, l'état de la vitrine et la question", () => {
    const o = oeuvreTest();
    const [systeme, utilisateur] = construireMessages("Que montre cette œuvre ?", {
      salle: "realise",
      oeuvre: o,
      alerte: true,
    });
    expect(systeme.role).toBe("system");
    expect(systeme.content).toContain("Je ne sais pas");
    expect(utilisateur.content).toContain(o.titre);
    expect(utilisateur.content).toContain(o.resume);
    expect(utilisateur.content).toContain("C'est réel");
    expect(utilisateur.content).toContain("en alerte");
    expect(utilisateur.content).toMatch(/QUESTION\nQue montre cette œuvre \?$/);
  });

  it("décrit la salle ou l'entrée quand aucune œuvre n'est regardée", () => {
    expect(
      construireMessages("?", { salle: "imagine", oeuvre: null, alerte: false })[1].content,
    ).toContain("Salle : Imaginé (2027-2046), fiction");
    expect(
      construireMessages("?", { salle: null, oeuvre: null, alerte: false })[1].content,
    ).toContain("l'entrée");
    expect(
      construireMessages("?", {
        salle: null,
        oeuvre: oeuvreTest({ source: undefined }),
        alerte: false,
      })[1].content,
    ).toContain("aucune (fiction)");
  });
});
