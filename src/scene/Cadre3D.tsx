"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { SRGBColorSpace, TextureLoader, type Texture } from "three";
import type { Oeuvre } from "@/domain/types";
import { recadrer, STYLES_CADRE } from "./cadrage";
import { CADRE, type Cadre } from "./layout";
import { creerAplat, creerCartel, type RessourcesCadres } from "./toile";

const PASSE_PARTOUT = 0.12;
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

/** Un tableau accroché : moulure, passe-partout, toile, liseré (futur) et cartel. */
export function Cadre3D({ cadre, oeuvre, ressources }: Props) {
  const toile = useToile(oeuvre);
  const cartel = useMemo(() => creerCartel(oeuvre), [oeuvre]);
  useEffect(() => () => cartel.dispose(), [cartel]);

  const style = STYLES_CADRE[oeuvre.salle];
  const { largeur: L, hauteur: H } = CADRE;
  const flottant = style.lisere;
  const p = flottant ? 0 : PASSE_PARTOUT;
  const m = style.moulure;
  const zToile = flottant ? 0.09 : 0.025;
  const exterieur = { l: L + 2 * p, h: H + 2 * p };

  const moulures =
    m > 0
      ? ([
          [0, exterieur.h / 2 + m / 2, exterieur.l + 2 * m, m],
          [0, -exterieur.h / 2 - m / 2, exterieur.l + 2 * m, m],
          [-exterieur.l / 2 - m / 2, 0, m, exterieur.h],
          [exterieur.l / 2 + m / 2, 0, m, exterieur.h],
        ] as const)
      : [];

  return (
    <group name={`cadre-${oeuvre.id}`} position={cadre.position} rotation={[0, cadre.rotationY, 0]}>
      {moulures.map(([x, y, l, h]) => (
        <mesh
          key={`${x}-${y}`}
          name="moulure"
          geometry={ressources.boite}
          material={ressources.moulures[oeuvre.salle]}
          position={[x, y, m * 0.4]}
          scale={[l, h, m * 0.8]}
          dispose={null}
        />
      ))}
      {!flottant && (
        <mesh
          name="passe-partout"
          geometry={ressources.boite}
          material={ressources.passePartout}
          position={[0, 0, 0.01]}
          scale={[exterieur.l, exterieur.h, 0.02]}
          dispose={null}
        />
      )}
      {flottant && (
        <mesh
          name="lisere"
          geometry={ressources.boite}
          material={ressources.lisere}
          position={[0, 0, zToile - 0.012]}
          scale={[L + 0.05, H + 0.05, 0.01]}
          dispose={null}
        />
      )}
      <mesh name="toile" geometry={ressources.plan} position={[0, 0, zToile]} scale={[L, H, 1]}>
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
