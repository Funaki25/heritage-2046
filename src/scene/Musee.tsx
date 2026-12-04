"use client";

import { AdaptiveDpr, PointerLockControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useRef, type ComponentRef } from "react";
import { Deplacement } from "./Deplacement";
import { Interieur } from "./Interieur";
import { DEPART } from "./layout";
import { Lumieres } from "./Lumieres";
import { Selection } from "./Selection";

export type MuseeProps = Readonly<{
  /** Sélecteur CSS de l'élément dont le clic capture la souris (bouton « Entrer dans le musée »). */
  declencheur: string;
  onEntrer?: () => void;
  onSortir?: () => void;
}>;

/**
 * Le musée 3D. Rendu à la demande (frameloop="demand") : aucune image n'est calculée
 * quand le visiteur ne bouge pas. Chargé sans rendu serveur (voir VisiteClient).
 */
export default function Musee({ declencheur, onEntrer, onSortir }: MuseeProps) {
  const controles = useRef<ComponentRef<typeof PointerLockControls>>(null);
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 60, near: 0.1, far: 100, position: [DEPART.x, DEPART.y, DEPART.z] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <color attach="background" args={["#08080c"]} />
      <AdaptiveDpr />
      <Lumieres />
      <Interieur />
      <PointerLockControls
        ref={controles}
        selector={declencheur}
        onLock={onEntrer}
        onUnlock={onSortir}
      />
      <Deplacement controles={controles} />
      <Selection controles={controles} />
    </Canvas>
  );
}
