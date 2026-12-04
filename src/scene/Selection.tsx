"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import { Vector2 } from "three";
import { useVisiteApi } from "@/domain/VisiteProvider";
import { estChampDeSaisie } from "./controles";
import { oeuvreVisee } from "./viseur";

export type VerrouSelection = { isLocked: boolean; unlock: () => void };

const CENTRE = new Vector2(0, 0);

/**
 * Clic ou touche E pendant la visite : ouvre l'œuvre visée au centre de l'écran,
 * puis libère la souris pour lire la fiche et discuter avec le copilote.
 * Un seul lancer de rayon par clic, rien à chaque image.
 */
export function Selection({
  controles,
}: Readonly<{ controles: RefObject<VerrouSelection | null> }>) {
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const raycaster = useThree((s) => s.raycaster);
  const api = useVisiteApi();

  useEffect(() => {
    const viser = () => {
      const verrou = controles.current;
      if (!verrou?.isLocked) return;
      // Positions à jour même si aucune image n'a été calculée depuis le dernier changement.
      scene.updateMatrixWorld();
      raycaster.setFromCamera(CENTRE, camera);
      const id = oeuvreVisee(raycaster.intersectObjects(scene.children, true));
      if (!id) return;
      api.getState().ouvrirOeuvre(id);
      verrou.unlock();
    };
    const touche = (e: KeyboardEvent) => {
      if (e.code === "KeyE" && !estChampDeSaisie(e.target)) viser();
    };
    document.addEventListener("click", viser);
    document.addEventListener("keydown", touche);
    return () => {
      document.removeEventListener("click", viser);
      document.removeEventListener("keydown", touche);
    };
  }, [api, camera, controles, raycaster, scene]);

  return null;
}
