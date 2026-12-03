"use client";

import { useEffect, useMemo } from "react";
import { genererMurs, genererSolsEtPlafonds, type Boite } from "./layout";
import { creerMateriaux, type JeuMateriaux } from "./materiaux";
import type { Textures } from "./textures";

const MURS = genererMurs();
const { sols: SOLS, plafonds: PLAFONDS } = genererSolsEtPlafonds();

/** Toute la carte construite depuis layout.ts : une géométrie partagée, un matériau par zone et par rôle. */
export function Carte({ textures }: Readonly<{ textures?: Textures }>) {
  const materiaux = useMemo(() => creerMateriaux(textures), [textures]);
  useEffect(() => materiaux.liberer, [materiaux]);

  const boites = (liste: Boite[], role: keyof JeuMateriaux) =>
    liste.map((b) => (
      <mesh
        key={b.id}
        name={b.id}
        geometry={materiaux.boite}
        material={materiaux.parZone[b.zone][role]}
        position={b.centre}
        scale={b.taille}
        // Libérés une seule fois par materiaux.liberer() : r3f ne doit pas les libérer mesh par mesh.
        dispose={null}
      />
    ));

  return (
    <group name="carte">
      {boites(MURS, "mur")}
      {boites(SOLS, "sol")}
      {boites(PLAFONDS, "plafond")}
    </group>
  );
}
