"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { ZONES } from "./layout";

/** Température de lumière par salle (direction artistique) : chaude, neutre, froide. */
const TEINTES: Partial<Record<string, string>> = {
  entree: "#ffe2c4",
  realise: "#ffb46b",
  encours: "#fff1e0",
  imagine: "#bcd6ff",
};

/**
 * Éclairage sans ombres dynamiques : une ambiance douce, une lumière par salle,
 * et des reflets réalistes calculés une seule fois (Environment frames=1) à partir de
 * panneaux lumineux générés (Lightformer) : aucun fichier HDR à télécharger.
 */
export function Lumieres() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#fff8ef", "#20202a", 0.4]} />
      {ZONES.filter((z) => !z.couloir).map((zone) => (
        <pointLight
          key={zone.id}
          position={[0, zone.hauteur - 0.4, (zone.zDebut + zone.zFin) / 2]}
          color={TEINTES[zone.id]}
          intensity={zone.id === "entree" ? 12 : 30}
          distance={20}
          decay={1.6}
        />
      ))}
      <Environment frames={1} resolution={256}>
        <Lightformer
          form="rect"
          intensity={2}
          position={[0, 5, -30]}
          scale={[10, 60, 1]}
          rotation-x={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          position={[-8, 2, -30]}
          scale={[60, 2, 1]}
          rotation-y={Math.PI / 2}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          position={[8, 2, -30]}
          scale={[60, 2, 1]}
          rotation-y={-Math.PI / 2}
        />
      </Environment>
    </>
  );
}
