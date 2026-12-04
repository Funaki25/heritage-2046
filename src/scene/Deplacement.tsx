"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Euler } from "three";
import { useVisiteApi } from "@/domain/VisiteProvider";
import { contraindre, zoneCourante } from "./collisions";
import {
  actionDeTouche,
  AUCUNE_TOUCHE,
  deplacement,
  enMouvement,
  estChampDeSaisie,
  type Touches,
} from "./controles";
import type { Manette } from "./manette";
import { actif, deplacementManette, NEUTRE } from "./tactile";

export type Verrou = { isLocked: boolean };

/**
 * Marche au clavier (souris capturée) ou au joystick tactile (mobile). Mutation directe de la caméra
 * dans useFrame (pas de setState), et une nouvelle image demandée tant qu'on bouge.
 */
export function Deplacement({
  controles,
  manette,
}: Readonly<{ controles: RefObject<Verrou | null>; manette?: Manette }>) {
  const touches = useRef<Touches>({ ...AUCUNE_TOUCHE });
  const invalidate = useThree((s) => s.invalidate);
  const api = useVisiteApi();
  const orientation = useMemo(() => new Euler(0, 0, 0, "YXZ"), []);

  useEffect(() => {
    const changer = (appuyee: boolean) => (e: KeyboardEvent) => {
      if (estChampDeSaisie(e.target)) return;
      const action = actionDeTouche(e.code);
      if (!action) return;
      touches.current = { ...touches.current, [action]: appuyee };
      invalidate();
    };
    const appui = changer(true);
    const relache = changer(false);
    const toutRelacher = () => {
      touches.current = { ...AUCUNE_TOUCHE };
    };
    globalThis.addEventListener("keydown", appui);
    globalThis.addEventListener("keyup", relache);
    globalThis.addEventListener("blur", toutRelacher);
    return () => {
      globalThis.removeEventListener("keydown", appui);
      globalThis.removeEventListener("keyup", relache);
      globalThis.removeEventListener("blur", toutRelacher);
    };
  }, [invalidate]);

  // Joystick tactile : chaque mouvement du pouce relance le rendu à la demande.
  useEffect(() => manette?.abonner(invalidate), [manette, invalidate]);

  useFrame((state, delta) => {
    const auClavier = controles.current?.isLocked === true && enMouvement(touches.current);
    const pouce = manette?.lire() ?? NEUTRE;
    if (!auClavier && !actif(pouce)) return;
    const camera = state.camera;
    orientation.setFromQuaternion(camera.quaternion);
    const { dx, dz } = auClavier
      ? deplacement(touches.current, orientation.y, delta)
      : deplacementManette(pouce, orientation.y, delta);
    const position = contraindre(
      { x: camera.position.x, z: camera.position.z },
      { x: camera.position.x + dx, z: camera.position.z + dz },
    );
    camera.position.x = position.x;
    camera.position.z = position.z;
    api.getState().changerSalle(zoneCourante(position.z).salle);
    state.invalidate();
  });

  return null;
}
