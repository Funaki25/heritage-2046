"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";
import type { Oeuvre } from "@/domain/types";
import { recadrer } from "./cadrage";
import { CADRE, type Cadre } from "./layout";
import { zToile } from "./montures";
import { creerAplat, creerCartel, type RessourcesCadres } from "./toile";

const CARTEL = { largeur: 0.42, hauteur: 0.13, y: 1.1 - CADRE.yCentre } as const;

/**
 * Texture de la toile : l'aplat d'attente, remplacé par l'image dès qu'elle est chargée
 * (recadrée en 3:2). Si l'image manque ou échoue, l'aplat reste : la scène ne casse jamais.
 */
export function useToile(oeuvre: Oeuvre): Texture {
  const invalidate = useThree((s) => s.invalidate);
  const aplat = useMemo(() => creerAplat(oeuvre), [oeuvre]);
  const [image, setImage] = useState<Texture | null>(null);

  useEffect(() => () => aplat.dispose(), [aplat]);

  useEffect(() => {
    if (!oeuvre.image.src) return;
    let actif = true;
    let chargee: Texture | null = null;
    new TextureLoader().load(
      oeuvre.image.src,
      (t) => {
        chargee = t;
        if (!actif) {
          t.dispose();
          return;
        }
        const { repeat, offset } = recadrer(t.image.width, t.image.height);
        t.repeat.set(...repeat);
        t.offset.set(...offset);
        t.colorSpace = SRGBColorSpace;
        setImage(t);
        invalidate();
      },
      undefined,
      () => {
        // Image introuvable : on garde l'aplat.
      },
    );
    return () => {
      actif = false;
      chargee?.dispose();
    };
  }, [oeuvre, invalidate]);

  return image ?? aplat;
}

type Props = Readonly<{ cadre: Cadre; oeuvre: Oeuvre; ressources: RessourcesCadres }>;

/** Un tableau accroché : toile et cartel (la monture est dessinée par lots dans Montures). */
export function Cadre3D({ cadre, oeuvre, ressources }: Props) {
  const toile = useToile(oeuvre);
  const cartel = useMemo(() => creerCartel(oeuvre), [oeuvre]);
  useEffect(() => () => cartel.dispose(), [cartel]);

  const z = zToile(oeuvre.salle);
  const { largeur: L, hauteur: H } = CADRE;

  return (
    <group
      name={`cadre-${oeuvre.id}`}
      userData={{ oeuvreId: oeuvre.id }}
      position={cadre.position}
      rotation={[0, cadre.rotationY, 0]}
    >
      <mesh name="toile" geometry={ressources.plan} position={[0, 0, z]} scale={[L, H, 1]}>
        <meshStandardMaterial map={toile} roughness={0.9} />
      </mesh>
      <mesh
        name="cartel"
        geometry={ressources.plan}
        position={[0, CARTEL.y, 0.02]}
        scale={[CARTEL.largeur, CARTEL.hauteur, 1]}
      >
        <meshStandardMaterial map={cartel} roughness={0.6} />
      </mesh>
    </group>
  );
}
