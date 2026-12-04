"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import type { InstancedMesh, Material } from "three";
import type { Cadre } from "./layout";
import { CLES_MONTURE, matricesMontures, type CleMonture } from "./montures";
import type { RessourcesCadres } from "./toile";

type Props = Readonly<{ cadres: readonly Cadre[]; ressources: RessourcesCadres }>;

function materiau(cle: CleMonture, r: RessourcesCadres): Material {
  if (cle === "passe-partout") return r.passePartout;
  if (cle === "lisere") return r.lisere;
  return cle === "moulure-realise" ? r.moulures.realise : r.moulures.encours;
}

/**
 * Moulures, passe-partout et liserés de tous les cadres : un InstancedMesh par lot,
 * soit 4 appels de dessin au lieu d'un par pièce (GreenSkill).
 */
export function Montures({ cadres, ressources }: Props) {
  const lots = useMemo(() => matricesMontures(cadres), [cadres]);
  return (
    <group name="montures">
      {CLES_MONTURE.filter((cle) => lots[cle].length > 0).map((cle) => (
        <Lot key={cle} cle={cle} matrices={lots[cle]} ressources={ressources} />
      ))}
    </group>
  );
}

function Lot({
  cle,
  matrices,
  ressources,
}: Readonly<{
  cle: CleMonture;
  matrices: ReturnType<typeof matricesMontures>[CleMonture];
  ressources: RessourcesCadres;
}>) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const lot = ref.current!;
    matrices.forEach((m, i) => lot.setMatrixAt(i, m));
    lot.instanceMatrix.needsUpdate = true;
    // Sans sphère englobante calculée, Three ne saurait pas écarter le lot hors du champ.
    lot.computeBoundingSphere();
  }, [matrices]);
  return (
    <instancedMesh
      ref={ref}
      name={cle}
      args={[ressources.boite, materiau(cle, ressources), matrices.length]}
      dispose={null}
    />
  );
}
