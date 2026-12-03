"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { EPOQUES } from "@/ui/palette";
import { ZONES, type ZoneId } from "./layout";

/** Température de lumière par zone (direction artistique) : chaude, neutre, froide. */
const TEINTES: Partial<Record<ZoneId, string>> = {
  entree: "#ffe2c4",
  realise: EPOQUES.realise.lumiere,
  encours: EPOQUES.encours.lumiere,
  imagine: EPOQUES.imagine.lumiere,
};

/** Intensité par zone : le futur, aux murs sombres, reçoit plus de lumière. */
const INTENSITES: Partial<Record<ZoneId, number>> = {
  entree: 8,
  realise: 12,
  encours: 10,
  imagine: 16,
};

/** Deux points lumineux par salle, à mi-hauteur : pas de tache brûlée au plafond. */
export const POINTS_LUMIERE = ZONES.filter((z) => !z.couloir).flatMap((zone) =>
  (zone.id === "entree" ? [0.5] : [0.3, 0.7]).map((t) => ({
    zone: zone.id,
    position: [0, 2.7, zone.zDebut - t * (zone.zDebut - zone.zFin)] as [number, number, number],
    couleur: TEINTES[zone.id]!,
    intensite: INTENSITES[zone.id]!,
  })),
);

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
      {POINTS_LUMIERE.map((p) => (
        <pointLight
          key={p.position.join()}
          position={p.position}
          color={p.couleur}
          intensity={p.intensite}
          distance={14}
          decay={1.5}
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
