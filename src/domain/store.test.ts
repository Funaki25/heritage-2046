import { describe, expect, it, vi } from "vitest";
import { oeuvreTest } from "./fixtures";
import { creerStoreVisite, ETAT_INITIAL } from "./store";

describe("store de la visite", () => {
  it("démarre dans l'entrée, sans œuvre ouverte, sans alerte, effets actifs", () => {
    const etat = creerStoreVisite().getState();
    expect(etat).toMatchObject({
      salle: null,
      oeuvreId: null,
      alerte: false,
      visitees: [],
      effetsActifs: true,
    });
  });

  it("suit la salle où se trouve le visiteur, et l'entrée (null)", () => {
    const store = creerStoreVisite();
    store.getState().changerSalle("realise");
    expect(store.getState().salle).toBe("realise");
    store.getState().changerSalle(null);
    expect(store.getState().salle).toBeNull();
  });

  it("ne prévient personne si la salle ne change pas (appelé à chaque image)", () => {
    const store = creerStoreVisite();
    store.getState().changerSalle("realise");
    const abonne = vi.fn();
    store.subscribe(abonne);
    store.getState().changerSalle("realise");
    expect(abonne).not.toHaveBeenCalled();
  });

  it("ouvre une œuvre et la compte une seule fois comme visitée", () => {
    const store = creerStoreVisite();
    store.getState().ouvrirOeuvre("crispr");
    store.getState().fermerOeuvre();
    store.getState().ouvrirOeuvre("crispr");
    store.getState().ouvrirOeuvre("arnm");
    expect(store.getState().oeuvreId).toBe("arnm");
    expect(store.getState().visitees).toEqual(["crispr", "arnm"]);
  });

  it("choisit une œuvre depuis la liste : salle, œuvre ouverte et visitée une seule fois", () => {
    const store = creerStoreVisite();
    store.getState().choisirOeuvre(oeuvreTest({ id: "neupulse", salle: "encours" }));
    store.getState().choisirOeuvre(oeuvreTest({ id: "neupulse", salle: "encours" }));
    expect(store.getState()).toMatchObject({
      salle: "encours",
      oeuvreId: "neupulse",
      visitees: ["neupulse"],
    });
  });

  it("ferme l'œuvre sans oublier les œuvres visitées", () => {
    const store = creerStoreVisite();
    store.getState().ouvrirOeuvre("crispr");
    store.getState().fermerOeuvre();
    expect(store.getState().oeuvreId).toBeNull();
    expect(store.getState().visitees).toEqual(["crispr"]);
  });

  it("reçoit l'alerte de la Veilleuse et ne prévient que si elle change", () => {
    const store = creerStoreVisite();
    const abonne = vi.fn();
    store.subscribe(abonne);
    store.getState().signalerAlerte(true);
    store.getState().signalerAlerte(true);
    expect(store.getState().alerte).toBe(true);
    expect(abonne).toHaveBeenCalledTimes(1);
    store.getState().signalerAlerte(false);
    expect(store.getState().alerte).toBe(false);
  });

  it("active et désactive l'effet « souvenirs qui s'effacent »", () => {
    const store = creerStoreVisite();
    store.getState().basculerEffets();
    expect(store.getState().effetsActifs).toBe(false);
    store.getState().basculerEffets();
    expect(store.getState().effetsActifs).toBe(true);
  });

  it("crée des stores indépendants (un par visiteur côté serveur)", () => {
    const a = creerStoreVisite();
    const b = creerStoreVisite();
    a.getState().ouvrirOeuvre("crispr");
    expect(b.getState().visitees).toEqual([]);
    expect(ETAT_INITIAL.visitees).toEqual([]);
  });

  it("peut démarrer d'un état donné (tests, reprise de visite)", () => {
    const store = creerStoreVisite({ ...ETAT_INITIAL, salle: "imagine", alerte: true });
    expect(store.getState()).toMatchObject({ salle: "imagine", alerte: true });
  });
});
