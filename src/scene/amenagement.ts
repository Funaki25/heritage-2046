import { SALLES } from "@/domain/salles";
import { EPOQUES } from "@/ui/palette";
import { ZONES, type Vec3, type Zone, type ZoneId } from "./layout";
import type { OptionsPanneau } from "./panneaux";

/** Matériaux partagés du décor (un seul exemplaire chacun). */
export type MateriauDecor = "creme" | "metal" | "projecteur" | "rubalise" | "lisere";

/** Une boîte de décor : moulure, rail, tube d'échafaudage, liseré lumineux… */
export type Piece = {
  nom: string;
  groupe: string;
  materiau: MateriauDecor;
  position: Vec3;
  taille: Vec3;
};

/** Un panneau texte (titre, couloir, frise, mode d'emploi, « Fiction »). */
export type Enseigne = {
  nom: string;
  groupe: string;
  position: Vec3;
  rotationY: number;
  taille: [number, number];
  panneau: OptionsPanneau;
};

const MUR = 0.1; // demi-épaisseur des murs : leur face intérieure est à ±(6 - 0.1)
const zone = (id: ZoneId): Zone => ZONES.find((z) => z.id === id)!;
const milieu = (z: Zone) => (z.zDebut + z.zFin) / 2;
const longueur = (z: Zone) => z.zDebut - z.zFin;

function parois(
  z: Zone,
  groupe: string,
  nom: string,
  materiau: MateriauDecor,
  y: number,
  [epaisseur, hauteur]: [number, number],
): Piece[] {
  return [-1, 1].map((cote) => ({
    nom,
    groupe,
    materiau,
    position: [cote * (z.xMax - MUR - epaisseur / 2), y, milieu(z)],
    taille: [epaisseur, hauteur, longueur(z)],
  }));
}

/** Passé : plinthes et corniches crème le long des grands murs. */
function decorRealise(): Piece[] {
  const z = zone("realise");
  return [
    ...parois(z, "decor-realise", "plinthe", "creme", 0.09, [0.04, 0.18]),
    ...parois(z, "decor-realise", "corniche", "creme", z.hauteur - 0.1, [0.08, 0.2]),
  ];
}

/** Présent : rails de spots apparents, échafaudage et rubalise de chantier au fond. */
function decorEncours(): Piece[] {
  const z = zone("encours");
  const g = "decor-encours";
  const rails: Piece[] = [-1, 1].flatMap((cote) => [
    {
      nom: "rail",
      groupe: g,
      materiau: "metal",
      position: [cote * 3.8, z.hauteur - 0.3, milieu(z)],
      taille: [0.06, 0.06, longueur(z) - 1],
    },
    ...[2.5, 5.5, 8.5, 11.5].map((d): Piece => ({
      nom: "projecteur",
      groupe: g,
      materiau: "projecteur",
      position: [cote * 3.8, z.hauteur - 0.42, z.zDebut - d],
      taille: [0.14, 0.2, 0.14],
    })),
  ]);
  const zFond = z.zFin + MUR + 0.35;
  const echafaudage: Piece[] = [
    ...[3, 4.2, 5.4].map((x): Piece => ({
      nom: "tube",
      groupe: g,
      materiau: "metal",
      position: [x, 1.8, zFond],
      taille: [0.05, 3.6, 0.05],
    })),
    ...[1.2, 2.4, 3.4].map((y): Piece => ({
      nom: "tube",
      groupe: g,
      materiau: "metal",
      position: [4.2, y, zFond],
      taille: [2.6, 0.05, 0.05],
    })),
  ];
  const rubalise: Piece[] = [0.7, 1.0].map((y) => ({
    nom: "rubalise",
    groupe: g,
    materiau: "rubalise",
    position: [-4.2, y, zFond + 0.6],
    taille: [3, 0.07, 0.005],
  }));
  return [...rails, ...echafaudage, ...rubalise];
}

/** Futur : liserés cyan lumineux au pied et en haut des murs. */
function decorImagine(): Piece[] {
  const z = zone("imagine");
  return [
    ...parois(z, "decor-imagine", "lisere", "lisere", 0.06, [0.02, 0.03]),
    ...parois(z, "decor-imagine", "lisere", "lisere", 1.2, [0.02, 0.015]),
    ...parois(z, "decor-imagine", "lisere", "lisere", z.hauteur - 0.08, [0.02, 0.03]),
  ];
}

export function piecesDecor(): Piece[] {
  return [...decorRealise(), ...decorEncours(), ...decorImagine()];
}

const FOND_PANNEAU = "#101014";
const TEXTE = "#f3efe7";

/** Panneau lumineux au milieu de chaque couloir : la salle suivante et sa période. */
function enseignesCouloirs(): Enseigne[] {
  return ZONES.filter((z) => z.couloir).map((couloir, i) => {
    const salle = SALLES[i];
    const periode = salle.debut === salle.fin ? `${salle.debut}` : `${salle.debut} – ${salle.fin}`;
    return {
      nom: "panneau-couloir",
      groupe: "decor-couloirs",
      position: [0, 2.5, milieu(couloir)],
      rotationY: 0,
      taille: [2.4, 0.5],
      panneau: {
        largeur: 1024,
        hauteur: 214,
        fond: FOND_PANNEAU,
        centre: true,
        lignes: [
          { texte: `Salle ${i + 1} · ${salle.nom}`, couleur: TEXTE, taille: 72 },
          {
            texte: `${periode}${salle.fiction ? " · fiction" : ""}  →`,
            couleur: EPOQUES[salle.id].accent,
            taille: 52,
            poids: 500,
          },
        ],
      },
    };
  });
}

function enseignesEntree(): Enseigne[] {
  const e = zone("entree");
  return [
    {
      nom: "titre",
      groupe: "decor-entree",
      position: [0, 3.45, e.zFin + MUR + 0.02],
      rotationY: 0,
      taille: [6, 0.8],
      panneau: {
        largeur: 1024,
        hauteur: 136,
        fond: "#2a2a30",
        centre: true,
        lignes: [{ texte: "H É R I T A G E   2 0 4 6", couleur: "#e9dfc8", taille: 78 }],
      },
    },
    {
      nom: "frise",
      groupe: "decor-entree",
      position: [e.xMax - MUR - 0.02, 1.8, milieu(e)],
      rotationY: -Math.PI / 2,
      taille: [5.6, 1.2],
      panneau: {
        largeur: 1024,
        hauteur: 220,
        fond: FOND_PANNEAU,
        bandes: SALLES.map((s) => EPOQUES[s.id].accent),
        lignes: [
          { texte: "Le parcours", couleur: "#bdb5a6", taille: 34, poids: 500 },
          {
            texte: "Réalisé 2006-2025   →   En cours 2026   →   Imaginé 2027-2046",
            couleur: TEXTE,
            taille: 34,
          },
        ],
      },
    },
    {
      nom: "mode-emploi",
      groupe: "decor-entree",
      position: [0, 1.7, e.zDebut - MUR - 0.02],
      rotationY: Math.PI,
      taille: [3.2, 1.8],
      panneau: {
        largeur: 1024,
        hauteur: 576,
        fond: FOND_PANNEAU,
        lignes: [
          { texte: "Comment visiter", couleur: TEXTE, taille: 64 },
          { texte: "Bougez la souris pour regarder.", couleur: "#bdb5a6", taille: 40, poids: 400 },
          {
            texte: "ZQSD (WASD en QWERTY) ou flèches pour marcher.",
            couleur: "#bdb5a6",
            taille: 40,
            poids: 400,
          },
          { texte: "Échap pour libérer la souris.", couleur: "#bdb5a6", taille: 40, poids: 400 },
        ],
      },
    },
  ];
}

function enseigneFiction(): Enseigne {
  const z = zone("imagine");
  return {
    nom: "fiction",
    groupe: "decor-imagine",
    position: [0, 3.4, z.zFin + MUR + 0.02],
    rotationY: 0,
    taille: [6, 0.6],
    panneau: {
      largeur: 1024,
      hauteur: 102,
      fond: "#05060f",
      centre: true,
      lignes: [
        {
          texte: "F I C T I O N   ·   2 0 2 7 – 2 0 4 6",
          couleur: EPOQUES.imagine.accent,
          taille: 56,
        },
      ],
    },
  };
}

export function enseignes(): Enseigne[] {
  return [...enseignesCouloirs(), ...enseignesEntree(), enseigneFiction()];
}
