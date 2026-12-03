"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import {
  creerStoreVisite,
  ETAT_INITIAL,
  type EtatVisite,
  type StoreVisite,
  type StoreVisiteApi,
} from "./store";

/** Modèle du guide officiel Zustand pour le App Router de Next.js. */
const VisiteContext = createContext<StoreVisiteApi | undefined>(undefined);

type Props = Readonly<{ children: ReactNode; etatInitial?: EtatVisite }>;

export function VisiteProvider({ children, etatInitial = ETAT_INITIAL }: Props) {
  // Initialiseur de useState : le store n'est créé qu'une fois par visiteur.
  const [store] = useState(() => creerStoreVisite(etatInitial));
  return <VisiteContext.Provider value={store}>{children}</VisiteContext.Provider>;
}

/** Accès direct au store, sans re-rendu : pour la boucle 3D (getState, subscribe). */
export function useVisiteApi(): StoreVisiteApi {
  const store = useContext(VisiteContext);
  if (!store) {
    throw new Error("useVisite et useVisiteApi doivent être utilisés dans <VisiteProvider>.");
  }
  return store;
}

/** Lecture réactive d'une partie de la visite : le composant se met à jour quand elle change. */
export function useVisite<T>(selecteur: (etat: StoreVisite) => T): T {
  return useStore(useVisiteApi(), selecteur);
}
