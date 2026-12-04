import { createStore } from "zustand/vanilla";
import type { Oeuvre, Salle, Visite } from "./types";

/** État partagé de la visite (Description_du_projet.md, section 4). */
export type EtatVisite = Visite & {
  visitees: string[];
  effetsActifs: boolean;
};

export type ActionsVisite = {
  /** Scène (A) : zone où se trouve le visiteur. Appelable à chaque image. */
  changerSalle: (salle: Salle | null) => void;
  /** Scène (A) : touche E sur une œuvre. */
  ouvrirOeuvre: (oeuvreId: string) => void;
  /** Liste 2D : choisit une œuvre sans s'y déplacer (salle comprise). */
  choisirOeuvre: (oeuvre: Oeuvre) => void;
  /** Cartel (C) : fermeture du cartel. */
  fermerOeuvre: () => void;
  /** Veilleuse (B) : seuil dépassé ou revenu à la normale. */
  signalerAlerte: (alerte: boolean) => void;
  /** Interface (C) : active ou coupe l'effet « souvenirs qui s'effacent ». */
  basculerEffets: () => void;
};

export type StoreVisite = EtatVisite & ActionsVisite;

export const ETAT_INITIAL: EtatVisite = {
  salle: null,
  oeuvreId: null,
  alerte: false,
  visitees: [],
  effetsActifs: true,
};

/**
 * Fabrique un store par visiteur : jamais de store global, il serait partagé
 * entre les requêtes du serveur (guide officiel Zustand pour Next.js).
 */
export const creerStoreVisite = (etatInitial: EtatVisite = ETAT_INITIAL) =>
  createStore<StoreVisite>()((set, get) => ({
    ...etatInitial,
    changerSalle: (salle) => {
      if (get().salle !== salle) set({ salle });
    },
    ouvrirOeuvre: (oeuvreId) =>
      set(({ visitees }) => ({
        oeuvreId,
        visitees: visitees.includes(oeuvreId) ? visitees : [...visitees, oeuvreId],
      })),
    choisirOeuvre: ({ id, salle }) => {
      get().changerSalle(salle);
      get().ouvrirOeuvre(id);
    },
    fermerOeuvre: () => set({ oeuvreId: null }),
    signalerAlerte: (alerte) => {
      if (get().alerte !== alerte) set({ alerte });
    },
    basculerEffets: () => set(({ effetsActifs }) => ({ effetsActifs: !effetsActifs })),
  }));

export type StoreVisiteApi = ReturnType<typeof creerStoreVisite>;
