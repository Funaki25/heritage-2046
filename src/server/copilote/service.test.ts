import { describe, expect, it, vi } from "vitest";
import { OEUVRES } from "@/domain/oeuvres";
import { creerCopilote, QUESTION_MAX, validerEntree, type Entree } from "./service";

const oeuvre = OEUVRES[0];
const entree: Entree = {
  question: "Que montre cette œuvre ?",
  salle: oeuvre.salle,
  oeuvreId: oeuvre.id,
  alerte: false,
};

describe("validerEntree", () => {
  it("accepte une question et nettoie salle et œuvre inconnues", () => {
    expect(
      validerEntree({
        question: "  Bonjour ? ",
        salle: "cave",
        oeuvreId: "inconnue",
        alerte: "oui",
      }),
    ).toEqual({
      ok: true,
      entree: { question: "Bonjour ?", salle: null, oeuvreId: null, alerte: false },
    });
    expect(validerEntree({ ...entree, alerte: true })).toEqual({
      ok: true,
      entree: { ...entree, alerte: true },
    });
  });

  it("refuse un corps absent, une question vide ou trop longue (500 caractères)", () => {
    expect(validerEntree(null)).toEqual({ ok: false, erreur: "Corps JSON attendu." });
    expect(validerEntree({ question: "   " })).toMatchObject({ ok: false });
    expect(validerEntree({ question: 42 })).toMatchObject({ ok: false });
    expect(validerEntree({ question: "a".repeat(QUESTION_MAX) })).toMatchObject({ ok: true });
    expect(validerEntree({ question: "a".repeat(QUESTION_MAX + 1) })).toMatchObject({ ok: false });
  });
});

describe("creerCopilote", () => {
  it("répond sans IA quand aucune clé n'est configurée (aucun appel)", async () => {
    const appeler = vi.fn();
    const c = creerCopilote({ cle: () => undefined, appeler });
    const r = await c.repondre(entree, "ip");
    expect(r).toEqual({ mode: "sans-ia", reponse: expect.stringContaining(oeuvre.titre) });
    expect(appeler).not.toHaveBeenCalled();
  });

  it("répond avec l'IA, en ne lui envoyant que la fiche regardée", async () => {
    const appeler = vi.fn().mockResolvedValue("Réponse IA");
    const c = creerCopilote({ cle: () => "k", appeler });
    expect(await c.repondre(entree, "ip")).toEqual({ reponse: "Réponse IA", mode: "ia" });
    const [messages, cle] = appeler.mock.calls[0];
    expect(cle).toBe("k");
    expect(messages[1].content).toContain(oeuvre.titre);
    expect(messages[1].content).not.toContain(OEUVRES[1].titre);
  });

  it("se replie sur la fiche si l'IA échoue (quota 429, panne)", async () => {
    const c = creerCopilote({
      cle: () => "k",
      appeler: vi.fn().mockRejectedValue(new Error("429")),
    });
    expect((await c.repondre(entree, "ip")).mode).toBe("sans-ia");
  });

  it("met en cache par question et œuvre : une question répétée ne rappelle pas l'IA", async () => {
    let t = 0;
    const appeler = vi.fn().mockResolvedValue("R");
    const c = creerCopilote({ cle: () => "k", appeler, maintenant: () => t, dureeCacheMs: 1000 });
    await c.repondre(entree, "a");
    await c.repondre({ ...entree, question: "QUE MONTRE cette œuvre ?" }, "b");
    expect(appeler).toHaveBeenCalledTimes(1);
    await c.repondre({ ...entree, oeuvreId: OEUVRES[1].id }, "a");
    expect(appeler).toHaveBeenCalledTimes(2);
    t = 2000;
    await c.repondre(entree, "a");
    expect(appeler).toHaveBeenCalledTimes(3);
  });

  it("garde un cache de taille bornée", async () => {
    const appeler = vi.fn().mockResolvedValue("R");
    const c = creerCopilote({ cle: () => "k", appeler, tailleCache: 1, limite: 99 });
    await c.repondre(entree, "a");
    await c.repondre({ ...entree, question: "Autre ?" }, "a");
    await c.repondre(entree, "a");
    expect(appeler).toHaveBeenCalledTimes(3);
  });

  it("limite les appels IA par visiteur et par minute, puis répond sans IA", async () => {
    let t = 0;
    const appeler = vi.fn().mockResolvedValue("R");
    const c = creerCopilote({
      cle: () => "k",
      appeler,
      maintenant: () => t,
      limite: 2,
      dureeCacheMs: 0,
    });
    const q = (n: number) => ({ ...entree, question: `Question ${n} ?` });
    expect((await c.repondre(q(1), "ip")).mode).toBe("ia");
    expect((await c.repondre(q(2), "ip")).mode).toBe("ia");
    expect((await c.repondre(q(3), "ip")).mode).toBe("sans-ia");
    expect((await c.repondre(q(4), "autre")).mode).toBe("ia");
    t = 60_001;
    expect((await c.repondre(q(5), "ip")).mode).toBe("ia");
  });
});
