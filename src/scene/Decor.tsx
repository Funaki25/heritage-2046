"use client";

import { useEffect, useMemo } from "react";
import { BoxGeometry, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from "three";
import { EPOQUES } from "@/ui/palette";
import { enseignes, piecesDecor, type MateriauDecor } from "./amenagement";
import { creerPanneau } from "./panneaux";
import type { Textures } from "./textures";

const PIECES = piecesDecor();
const ENSEIGNES = enseignes();
const GROUPES = [...new Set([...PIECES, ...ENSEIGNES].map((p) => p.groupe))];

function creerRessourcesDecor(textures?: Textures) {
  const rubalise = textures?.rubalise.clone() ?? null;
  // Bande de 3 × 0,07 m et motif 256 × 32 px (8:1) : 5 répétitions gardent les rayures droites.
  rubalise?.repeat.set(5, 1);
  const materiaux: Record<MateriauDecor, MeshStandardMaterial> = {
    creme: new MeshStandardMaterial({ color: "#efe6d2", roughness: 0.7 }),
    metal: new MeshStandardMaterial({ color: "#6f7378", metalness: 0.7, roughness: 0.35 }),
    projecteur: new MeshStandardMaterial({
      color: "#1a1a1a",
      emissive: "#fff1e0",
      emissiveIntensity: 0.15,
    }),
    rubalise: new MeshStandardMaterial({ color: "#ffffff", map: rubalise, roughness: 0.6 }),
    lisere: new MeshStandardMaterial({
      color: EPOQUES.imagine.accent,
      emissive: EPOQUES.imagine.accent,
      emissiveIntensity: 1.5,
    }),
  };
  const panneaux = ENSEIGNES.map(
    (e) => new MeshBasicMaterial({ map: creerPanneau(e.panneau), toneMapped: false }),
  );
  const boite = new BoxGeometry(1, 1, 1);
  const plan = new PlaneGeometry(1, 1);
  return {
    boite,
    plan,
    materiaux,
    panneaux,
    liberer: () => {
      boite.dispose();
      plan.dispose();
      rubalise?.dispose();
      for (const m of Object.values(materiaux)) m.dispose();
      for (const m of panneaux) {
        m.map?.dispose();
        m.dispose();
      }
    },
  };
}

/** Le décor qui raconte le temps : moulures, chantier, liserés, signalétique. */
export function Decor({ textures }: Readonly<{ textures?: Textures }>) {
  const r = useMemo(() => creerRessourcesDecor(textures), [textures]);
  useEffect(() => r.liberer, [r]);
  return (
    <group name="decor">
      {GROUPES.map((groupe) => (
        <group key={groupe} name={groupe}>
          {PIECES.map((p) =>
            p.groupe === groupe ? (
              <mesh
                key={`${p.nom}-${p.position.join()}`}
                name={p.nom}
                geometry={r.boite}
                material={r.materiaux[p.materiau]}
                position={p.position}
                scale={p.taille}
                dispose={null}
              />
            ) : null,
          )}
          {ENSEIGNES.map((e, i) =>
            e.groupe === groupe ? (
              <mesh
                key={`${e.nom}-${e.position.join()}`}
                name={e.nom}
                geometry={r.plan}
                material={r.panneaux[i]}
                position={e.position}
                rotation={[0, e.rotationY, 0]}
                scale={[e.taille[0], e.taille[1], 1]}
                dispose={null}
              />
            ) : null,
          )}
        </group>
      ))}
    </group>
  );
}
