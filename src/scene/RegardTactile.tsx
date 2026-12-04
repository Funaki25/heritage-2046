"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Euler, Vector2 } from "three";
import { useVisiteApi } from "@/domain/VisiteProvider";
import { estTap, tourner, versNDC } from "./tactile";
import { oeuvreVisee } from "./viseur";

type Suivi = { id: number; x: number; y: number; x0: number; y0: number; t0: number };

/**
 * Mobile : glisser un doigt sur la scène pour regarder autour, toucher un tableau pour
 * ouvrir sa fiche. Le joystick, en HTML au-dessus, ne transmet pas ses touchers ici.
 */
export function RegardTactile() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const raycaster = useThree((s) => s.raycaster);
  const invalidate = useThree((s) => s.invalidate);
  const api = useVisiteApi();

  useEffect(() => {
    const el = gl.domElement;
    const orientation = new Euler(0, 0, 0, "YXZ");
    let suivi: Suivi | null = null;
    const doigt = (e: PointerEvent) => e.pointerType === "touch" || e.pointerType === "pen";

    const poser = (e: PointerEvent) => {
      if (!doigt(e) || suivi) return;
      const { clientX: x, clientY: y } = e;
      suivi = { id: e.pointerId, x, y, x0: x, y0: y, t0: e.timeStamp };
    };
    const glisser = (e: PointerEvent) => {
      if (suivi?.id !== e.pointerId) return;
      orientation.setFromQuaternion(camera.quaternion);
      const o = tourner(
        { yaw: orientation.y, pitch: orientation.x },
        e.clientX - suivi.x,
        e.clientY - suivi.y,
      );
      orientation.set(o.pitch, o.yaw, 0);
      camera.quaternion.setFromEuler(orientation);
      suivi.x = e.clientX;
      suivi.y = e.clientY;
      invalidate();
    };
    const lever = (e: PointerEvent) => {
      if (suivi?.id !== e.pointerId) return;
      const distance = Math.hypot(e.clientX - suivi.x0, e.clientY - suivi.y0);
      const tap = estTap(distance, e.timeStamp - suivi.t0);
      suivi = null;
      if (!tap) return;
      const ndc = versNDC(e.clientX, e.clientY, el.getBoundingClientRect());
      scene.updateMatrixWorld();
      raycaster.setFromCamera(new Vector2(ndc.x, ndc.y), camera);
      const id = oeuvreVisee(raycaster.intersectObjects(scene.children, true));
      if (id) api.getState().ouvrirOeuvre(id);
    };
    const annuler = () => {
      suivi = null;
    };
    el.addEventListener("pointerdown", poser);
    el.addEventListener("pointermove", glisser);
    el.addEventListener("pointerup", lever);
    el.addEventListener("pointercancel", annuler);
    return () => {
      el.removeEventListener("pointerdown", poser);
      el.removeEventListener("pointermove", glisser);
      el.removeEventListener("pointerup", lever);
      el.removeEventListener("pointercancel", annuler);
    };
  }, [api, camera, gl, invalidate, raycaster, scene]);

  return null;
}
