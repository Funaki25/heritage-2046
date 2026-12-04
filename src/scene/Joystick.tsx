"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { Manette } from "./manette";
import { NEUTRE, vecteurJoystick, type Vecteur } from "./tactile";

const RAYON = 48;

/** Joystick tactile : pousser le pouce pour marcher, plus loin pour aller plus vite. */
export function Joystick({ manette }: Readonly<{ manette: Manette }>) {
  const centre = useRef<{ x: number; y: number } | null>(null);
  const [pouce, setPouce] = useState<Vecteur>(NEUTRE);

  const suivre = (e: PointerEvent<HTMLDivElement>) => {
    if (!centre.current) return;
    const v = vecteurJoystick(e.clientX - centre.current.x, e.clientY - centre.current.y, RAYON);
    setPouce(v);
    manette.regler(v);
  };
  const poser = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    centre.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    suivre(e);
  };
  const lacher = () => {
    centre.current = null;
    setPouce(NEUTRE);
    manette.regler(NEUTRE);
  };

  return (
    <div
      data-testid="joystick"
      aria-hidden="true"
      onPointerDown={poser}
      onPointerMove={suivre}
      onPointerUp={lacher}
      onPointerCancel={lacher}
      className="absolute bottom-16 left-6 z-10 grid size-32 touch-none place-items-center rounded-full border-2 border-white/40 bg-black/40 select-none"
    >
      <div
        className="size-14 rounded-full bg-white/80 shadow-lg"
        style={{ transform: `translate(${pouce.x * RAYON}px, ${-pouce.y * RAYON}px)` }}
      />
    </div>
  );
}
