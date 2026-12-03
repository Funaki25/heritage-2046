"use client";

import { useEffect, useMemo } from "react";
import { Accrochage } from "./Accrochage";
import { Carte } from "./Carte";
import { Decor } from "./Decor";
import { Mobilier } from "./Mobilier";
import { creerTextures } from "./textures";

/** Tout ce qui se voit dans le musée, avec un seul jeu de textures procédurales partagé. */
export function Interieur() {
  const textures = useMemo(() => creerTextures(), []);
  useEffect(() => textures.liberer, [textures]);
  return (
    <>
      <Carte textures={textures} />
      <Decor textures={textures} />
      <Accrochage />
      <Mobilier />
    </>
  );
}
