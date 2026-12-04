"use client";

import { useEffect, useMemo } from "react";
import { OEUVRES } from "@/domain/oeuvres";
import { Cadre3D } from "./Cadre3D";
import { placerCadres } from "./layout";
import { Montures } from "./Montures";
import { creerRessourcesCadres } from "./toile";

const CADRES = placerCadres(OEUVRES);
const PAR_ID = new Map(OEUVRES.map((o) => [o.id, o]));

/** Les 24 œuvres accrochées comme dans une galerie : 4 par mur, dans l'ordre chronologique.
 * Les montures sont dessinées par lots (Montures), chaque cadre ne garde que sa toile et son cartel. */
export function Accrochage() {
  const ressources = useMemo(() => creerRessourcesCadres(), []);
  useEffect(() => ressources.liberer, [ressources]);
  return (
    <group name="accrochage">
      <Montures cadres={CADRES} ressources={ressources} />
      {CADRES.map((cadre) => (
        <Cadre3D
          key={cadre.oeuvreId}
          cadre={cadre}
          oeuvre={PAR_ID.get(cadre.oeuvreId)!}
          ressources={ressources}
        />
      ))}
    </group>
  );
}
