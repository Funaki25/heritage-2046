"use client";

import { useEffect, useMemo } from "react";
import { OEUVRES } from "@/domain/oeuvres";
import { Cadre3D } from "./Cadre3D";
import { placerCadres } from "./layout";
import { creerRessourcesCadres } from "./toile";

const CADRES = placerCadres(OEUVRES);
const PAR_ID = new Map(OEUVRES.map((o) => [o.id, o]));

/** Les 24 œuvres accrochées comme dans une galerie : 4 par mur, dans l'ordre chronologique. */
export function Accrochage() {
  const ressources = useMemo(() => creerRessourcesCadres(), []);
  useEffect(() => ressources.liberer, [ressources]);
  return (
    <group name="accrochage">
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
