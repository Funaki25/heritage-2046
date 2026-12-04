import { Matrix4, Quaternion, Vector3 } from "three";
import type { Salle } from "@/domain/types";
import { STYLES_CADRE } from "./cadrage";
import { CADRE, type Cadre, type Vec3 } from "./layout";

export const PASSE_PARTOUT = 0.12;

/** Lot d'instances : une même géométrie et un même matériau pour toutes les pièces du lot. */
export type CleMonture = "moulure-realise" | "moulure-encours" | "passe-partout" | "lisere";
export const CLES_MONTURE: readonly CleMonture[] = [
  "moulure-realise",
  "moulure-encours",
  "passe-partout",
  "lisere",
];

export type PieceMonture = { cle: CleMonture; position: Vec3; echelle: Vec3 };

/** Profondeur de la toile : collée au passe-partout, ou flottante devant le mur (futur). */
export const zToile = (salle: Salle) => (STYLES_CADRE[salle].lisere ? 0.09 : 0.025);

/** Pièces de la monture d'un cadre, dans le repère du cadre (centre de la toile). */
export function piecesMonture(salle: Salle): PieceMonture[] {
  const style = STYLES_CADRE[salle];
  const { largeur: L, hauteur: H } = CADRE;
  if (style.lisere) {
    return [
      {
        cle: "lisere",
        position: [0, 0, zToile(salle) - 0.012],
        echelle: [L + 0.05, H + 0.05, 0.01],
      },
    ];
  }
  const l = L + 2 * PASSE_PARTOUT;
  const h = H + 2 * PASSE_PARTOUT;
  const m = style.moulure;
  const cle: CleMonture = salle === "realise" ? "moulure-realise" : "moulure-encours";
  const moulures: PieceMonture[] = (
    [
      [0, h / 2 + m / 2, l + 2 * m, m],
      [0, -h / 2 - m / 2, l + 2 * m, m],
      [-l / 2 - m / 2, 0, m, h],
      [l / 2 + m / 2, 0, m, h],
    ] as const
  ).map(([x, y, largeur, hauteur]) => ({
    cle,
    position: [x, y, m * 0.4],
    echelle: [largeur, hauteur, m * 0.8],
  }));
  return [...moulures, { cle: "passe-partout", position: [0, 0, 0.01], echelle: [l, h, 0.02] }];
}

/**
 * GreenSkill : les pièces identiques des 24 cadres regroupées par lot, pour être dessinées en
 * une seule fois (InstancedMesh) au lieu d'un appel de dessin par pièce.
 */
export function matricesMontures(cadres: readonly Cadre[]): Record<CleMonture, Matrix4[]> {
  const lots = Object.fromEntries(CLES_MONTURE.map((c) => [c, [] as Matrix4[]])) as Record<
    CleMonture,
    Matrix4[]
  >;
  const sansRotation = new Quaternion();
  for (const cadre of cadres) {
    const repere = new Matrix4().makeRotationY(cadre.rotationY).setPosition(...cadre.position);
    for (const piece of piecesMonture(cadre.salle)) {
      const locale = new Matrix4().compose(
        new Vector3(...piece.position),
        sansRotation,
        new Vector3(...piece.echelle),
      );
      lots[piece.cle].push(repere.clone().multiply(locale));
    }
  }
  return lots;
}
