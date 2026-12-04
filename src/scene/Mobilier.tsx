"use client";

import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import { OEUVRES } from "@/domain/oeuvres";
import type { Salle } from "@/domain/types";
import { EPOQUES } from "@/ui/palette";
import { placerCadres, ZONES, type Zone } from "./layout";

const CADRES = placerCadres(OEUVRES);
const SALLES_3D = ZONES.filter((z): z is Zone & { salle: Salle } => z.salle !== null && !z.couloir);

/** Recul de la ligne au sol par rapport aux murs (« ne pas toucher »). */
export const RECUL_LIGNE = 0.8;
const HALO = { largeur: 2.8, hauteur: 2, montee: 0.45 } as const;

/** Halo de spot : dégradé radial blanc → transparent, teinté par le matériau. */
export function creerTextureHalo(): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 110, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,0.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

type Style = { assise: string; socle: string; ligne: string; lumineux: boolean };

const STYLES: Record<Salle, Style> = {
  realise: { assise: "#4a1018", socle: "#3b2414", ligne: EPOQUES.realise.accent, lumineux: false },
  encours: { assise: "#8f8d88", socle: "#8f8d88", ligne: EPOQUES.encours.accent, lumineux: false },
  imagine: { assise: "#e8f6ff", socle: "#0a0a12", ligne: EPOQUES.imagine.accent, lumineux: true },
};

function creerRessourcesMobilier() {
  const halo = creerTextureHalo();
  const parSalle = Object.fromEntries(
    SALLES_3D.map((z) => {
      const s = STYLES[z.salle];
      const lueur = (couleur: string) => ({
        emissive: s.lumineux ? couleur : "#000000",
        emissiveIntensity: s.lumineux ? 0.8 : 0,
      });
      return [
        z.salle,
        {
          halo: new MeshBasicMaterial({
            map: halo,
            color: EPOQUES[z.salle].lumiere,
            transparent: true,
            opacity: z.salle === "imagine" ? 0.25 : 0.35,
            blending: AdditiveBlending,
            depthWrite: false,
          }),
          assise: new MeshStandardMaterial({
            color: s.assise,
            roughness: 0.95,
            ...lueur(s.assise),
          }),
          socle: new MeshStandardMaterial({ color: s.socle, roughness: 0.7 }),
          ligne: new MeshStandardMaterial({ color: s.ligne, roughness: 0.5, ...lueur(s.ligne) }),
        },
      ];
    }),
  ) as Record<
    Salle,
    Record<"halo" | "assise" | "socle" | "ligne", MeshBasicMaterial | MeshStandardMaterial>
  >;
  const boite = new BoxGeometry(1, 1, 1);
  const plan = new PlaneGeometry(1, 1);
  return {
    boite,
    plan,
    parSalle,
    liberer: () => {
      halo.dispose();
      boite.dispose();
      plan.dispose();
      for (const jeu of Object.values(parSalle)) for (const m of Object.values(jeu)) m.dispose();
    },
  };
}

/** Lumière peinte et mobilier : halo au-dessus de chaque tableau, banquette, ligne au sol. */
export function Mobilier() {
  const r = useMemo(() => creerRessourcesMobilier(), []);
  useEffect(() => r.liberer, [r]);
  return (
    <group name="mobilier">
      {CADRES.map((c) => (
        <mesh
          key={c.oeuvreId}
          name="halo"
          geometry={r.plan}
          material={r.parSalle[c.salle].halo}
          position={[
            c.position[0] - Math.sin(c.rotationY) * 0.045,
            c.position[1] + HALO.montee,
            c.position[2],
          ]}
          rotation={[0, c.rotationY, 0]}
          scale={[HALO.largeur, HALO.hauteur, 1]}
          dispose={null}
        />
      ))}
      {SALLES_3D.map((z) => {
        const m = r.parSalle[z.salle];
        const zMilieu = (z.zDebut + z.zFin) / 2;
        const longueur = z.zDebut - z.zFin - 2 * RECUL_LIGNE;
        return (
          <group key={z.id} name={`mobilier-${z.salle}`}>
            <mesh
              name="banquette"
              geometry={r.boite}
              material={m.assise}
              position={[0, 0.45, zMilieu]}
              scale={[0.6, 0.12, 2.4]}
              dispose={null}
            />
            <mesh
              name="socle"
              geometry={r.boite}
              material={m.socle}
              position={[0, 0.2, zMilieu]}
              scale={[0.45, 0.4, 2]}
              dispose={null}
            />
            {[-1, 1].map((cote) => (
              <mesh
                key={cote}
                name="ligne-sol"
                geometry={r.boite}
                material={m.ligne}
                position={[cote * (z.xMax - RECUL_LIGNE), 0.003, zMilieu]}
                scale={[0.04, 0.006, longueur]}
                dispose={null}
              />
            ))}
          </group>
        );
      })}
    </group>
  );
}
