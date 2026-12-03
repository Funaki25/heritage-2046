import type { Salle } from "@/domain/types";

/**
 * Carte du musée (Description_du_projet.md, section 2). 1 unité = 1 mètre, Y vers le haut.
 * Le visiteur avance vers les z négatifs. Logique pure, sans Three.js.
 */

export type ZoneId =
  "entree" | "couloir1" | "realise" | "couloir2" | "encours" | "couloir3" | "imagine";

export type Zone = {
  id: ZoneId;
  nom: string;
  salle: Salle | null;
  couloir: boolean;
  xMin: number;
  xMax: number;
  /** Début de la zone (côté entrée) : la plus grande valeur de z. */
  zDebut: number;
  /** Fin de la zone (côté fond) : la plus petite valeur de z. */
  zFin: number;
  hauteur: number;
};

export const EPAISSEUR_MUR = 0.2;
export const PORTE = { largeur: 3, hauteur: 3 } as const;

export const ZONES: readonly Zone[] = [
  {
    id: "entree",
    nom: "Entrée",
    salle: null,
    couloir: false,
    xMin: -4,
    xMax: 4,
    zDebut: 0,
    zFin: -8,
    hauteur: 4,
  },
  {
    id: "couloir1",
    nom: "Couloir",
    salle: null,
    couloir: true,
    xMin: -1.5,
    xMax: 1.5,
    zDebut: -8,
    zFin: -14,
    hauteur: 3,
  },
  {
    id: "realise",
    nom: "Réalisé 2006-2025",
    salle: "realise",
    couloir: false,
    xMin: -6,
    xMax: 6,
    zDebut: -14,
    zFin: -28,
    hauteur: 4,
  },
  {
    id: "couloir2",
    nom: "Couloir",
    salle: null,
    couloir: true,
    xMin: -1.5,
    xMax: 1.5,
    zDebut: -28,
    zFin: -34,
    hauteur: 3,
  },
  {
    id: "encours",
    nom: "En cours 2026",
    salle: "encours",
    couloir: false,
    xMin: -6,
    xMax: 6,
    zDebut: -34,
    zFin: -48,
    hauteur: 4,
  },
  {
    id: "couloir3",
    nom: "Couloir",
    salle: null,
    couloir: true,
    xMin: -1.5,
    xMax: 1.5,
    zDebut: -48,
    zFin: -54,
    hauteur: 3,
  },
  {
    id: "imagine",
    nom: "Imaginé 2027-2046",
    salle: "imagine",
    couloir: false,
    xMin: -6,
    xMax: 6,
    zDebut: -54,
    zFin: -68,
    hauteur: 4,
  },
];

export const DEPART = { x: 0, y: 1.6, z: -1 } as const;

export type Vec3 = [number, number, number];

/** Une boîte : centre et dimensions (largeur x, hauteur y, profondeur z). */
export type Boite = { id: string; zone: ZoneId; centre: Vec3; taille: Vec3 };

export type TypeMur = "plein" | "pan" | "linteau";
export type Mur = Boite & { type: TypeMur };

function murTransversal(zone: Zone, z: number, cote: string, avecPorte: boolean): Mur[] {
  const { xMin, xMax, hauteur } = zone;
  const id = `${zone.id}-${cote}`;
  if (!avecPorte) {
    const largeur = xMax - xMin;
    return [
      {
        id,
        zone: zone.id,
        type: "plein",
        centre: [(xMin + xMax) / 2, hauteur / 2, z],
        taille: [largeur, hauteur, EPAISSEUR_MUR],
      },
    ];
  }
  const demi = PORTE.largeur / 2;
  const largeurPan = (xMax - xMin - PORTE.largeur) / 2;
  const hauteurLinteau = hauteur - PORTE.hauteur;
  const murs: Mur[] = [
    {
      id: `${id}-pan-gauche`,
      zone: zone.id,
      type: "pan",
      centre: [xMin + largeurPan / 2, hauteur / 2, z],
      taille: [largeurPan, hauteur, EPAISSEUR_MUR],
    },
    {
      id: `${id}-pan-droit`,
      zone: zone.id,
      type: "pan",
      centre: [xMax - largeurPan / 2, hauteur / 2, z],
      taille: [largeurPan, hauteur, EPAISSEUR_MUR],
    },
  ];
  if (hauteurLinteau > 0) {
    murs.push({
      id: `${id}-linteau`,
      zone: zone.id,
      type: "linteau",
      centre: [0, PORTE.hauteur + hauteurLinteau / 2, z],
      taille: [demi * 2, hauteurLinteau, EPAISSEUR_MUR],
    });
  }
  return murs;
}

function mursLateraux(zone: Zone): Mur[] {
  const longueur = zone.zDebut - zone.zFin;
  const zCentre = (zone.zDebut + zone.zFin) / 2;
  return [zone.xMin, zone.xMax].map((x, i) => ({
    id: `${zone.id}-${i === 0 ? "gauche" : "droit"}`,
    zone: zone.id,
    type: "plein" as const,
    centre: [x, zone.hauteur / 2, zCentre] as Vec3,
    taille: [EPAISSEUR_MUR, zone.hauteur, longueur] as Vec3,
  }));
}

/** Tous les murs : côtés de chaque zone, murs avec porte entre salle et couloir, murs pleins aux extrémités. */
export function genererMurs(zones: readonly Zone[] = ZONES): Mur[] {
  const premiere = zones[0];
  const derniere = zones.at(-1)!;
  return zones.flatMap((zone) => {
    const murs = mursLateraux(zone);
    if (!zone.couloir) {
      murs.push(
        ...murTransversal(zone, zone.zDebut, "avant", zone !== premiere),
        ...murTransversal(zone, zone.zFin, "fond", zone !== derniere),
      );
    }
    return murs;
  });
}

/** Sol (y = 0) et plafond (y = hauteur) de chaque zone, en dalles fines. */
export function genererSolsEtPlafonds(zones: readonly Zone[] = ZONES): {
  sols: Boite[];
  plafonds: Boite[];
} {
  const dalle = (zone: Zone, y: number, suffixe: string): Boite => ({
    id: `${zone.id}-${suffixe}`,
    zone: zone.id,
    centre: [(zone.xMin + zone.xMax) / 2, y, (zone.zDebut + zone.zFin) / 2],
    taille: [zone.xMax - zone.xMin, EPAISSEUR_MUR / 2, zone.zDebut - zone.zFin],
  });
  return {
    sols: zones.map((z) => dalle(z, -EPAISSEUR_MUR / 4, "sol")),
    plafonds: zones.map((z) => dalle(z, z.hauteur + EPAISSEUR_MUR / 4, "plafond")),
  };
}

export type OeuvreAPlacer = { id: string; salle: Salle; annee: number };
export type Cadre = { oeuvreId: string; salle: Salle; position: Vec3; rotationY: number };

export const CADRE = { largeur: 1.8, hauteur: 1.2, yCentre: 1.7 } as const;

/** Accrochage en ligne : par salle, triées par année, gauche puis droite, 4 par mur. */
export function placerCadres(
  oeuvres: readonly OeuvreAPlacer[],
  zones: readonly Zone[] = ZONES,
): Cadre[] {
  return zones
    .filter((zone) => zone.salle !== null && !zone.couloir)
    .flatMap((zone) =>
      oeuvres
        .filter((o) => o.salle === zone.salle)
        .toSorted((a, b) => a.annee - b.annee)
        .map((oeuvre, i) => {
          const gauche = i % 2 === 0;
          return {
            oeuvreId: oeuvre.id,
            salle: oeuvre.salle,
            position: [
              gauche ? -5.85 : 5.85,
              CADRE.yCentre,
              zone.zDebut - (2.5 + Math.floor(i / 2) * 3),
            ] as Vec3,
            rotationY: gauche ? Math.PI / 2 : -Math.PI / 2,
          };
        }),
    );
}
