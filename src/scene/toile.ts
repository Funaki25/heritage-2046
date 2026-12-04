import {
  BoxGeometry,
  CanvasTexture,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
} from "three";
import type { Oeuvre, Salle } from "@/domain/types";
import { EPOQUES } from "@/ui/palette";
import { STYLES_CADRE } from "./cadrage";
import { mettreEnPage, type Mesure } from "./miseEnPage";

const POLICE = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

function canvas(largeur: number, hauteur: number) {
  const c = document.createElement("canvas");
  c.width = largeur;
  c.height = hauteur;
  return { c, ctx: c.getContext("2d") };
}

function texture(c: HTMLCanvasElement): CanvasTexture {
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Mesure réelle du texte dans le canvas, à la police du musée. */
function mesureur(ctx: CanvasRenderingContext2D, poids: number): Mesure {
  return (texte, taille) => {
    ctx.font = `${poids} ${taille}px ${POLICE}`;
    return ctx.measureText(texte).width;
  };
}

const APLAT = { largeur: 512, hauteur: 341, marge: 36 } as const;

/**
 * Toile de remplacement tant que l'image n'est pas là (ou si elle ne se charge pas) :
 * couleurs de la salle, année, titre complet. 512 × 341 px (3:2) : 24 toiles légères en mémoire.
 */
export function creerAplat(oeuvre: Oeuvre): CanvasTexture {
  const { largeur, hauteur, marge } = APLAT;
  const { c, ctx } = canvas(largeur, hauteur);
  if (ctx) {
    const e = EPOQUES[oeuvre.salle];
    const degrade = ctx.createLinearGradient(0, 0, largeur, hauteur);
    degrade.addColorStop(0, e.accentDoux);
    degrade.addColorStop(1, "#0b0b0e");
    ctx.fillStyle = degrade;
    ctx.fillRect(0, 0, largeur, hauteur);
    ctx.fillStyle = e.accent;
    ctx.font = `700 60px ${POLICE}`;
    ctx.fillText(String(oeuvre.annee), marge, 95);
    const { taille, lignes } = mettreEnPage(oeuvre.titre, mesureur(ctx, 600), {
      largeurMax: largeur - 2 * marge,
      tailleMax: 29,
      tailleMin: 18,
      maxLignes: 4,
    });
    ctx.fillStyle = "#f3efe7";
    ctx.font = `600 ${taille}px ${POLICE}`;
    lignes.forEach((ligne, i) => ctx.fillText(ligne, marge, 150 + i * taille * 1.25));
    ctx.fillStyle = "#bdb5a6";
    ctx.font = `400 15px ${POLICE}`;
    ctx.fillText("Image à venir", marge, 315);
  }
  return texture(c);
}

const CARTEL = { largeur: 512, hauteur: 160, marge: 24 } as const;

/** Cartel à 1,1 m : titre complet (police réduite si besoin) et année, comme au Louvre. */
export function creerCartel(oeuvre: Oeuvre): CanvasTexture {
  const { largeur, hauteur, marge } = CARTEL;
  const { c, ctx } = canvas(largeur, hauteur);
  if (ctx) {
    const fonds: Record<Oeuvre["salle"], string> = {
      realise: "#c8a463",
      encours: "#f2f0ea",
      imagine: "#0c1026",
    };
    ctx.fillStyle = fonds[oeuvre.salle];
    ctx.fillRect(0, 0, largeur, hauteur);
    ctx.fillStyle = oeuvre.salle === "imagine" ? "#4fd8ff" : "#1b1917";
    const { taille, lignes } = mettreEnPage(oeuvre.titre, mesureur(ctx, 600), {
      largeurMax: largeur - 2 * marge,
      tailleMax: 34,
      tailleMin: 20,
      maxLignes: 2,
    });
    ctx.font = `600 ${taille}px ${POLICE}`;
    lignes.forEach((ligne, i) => ctx.fillText(ligne, marge, 48 + i * taille * 1.2));
    ctx.font = `400 28px ${POLICE}`;
    ctx.fillText(String(oeuvre.annee), marge, 140);
  }
  return texture(c);
}

/** Géométries et matériaux partagés par les 24 cadres (un jeu par époque). */
export type RessourcesCadres = {
  boite: BoxGeometry;
  plan: PlaneGeometry;
  moulures: Record<Salle, MeshStandardMaterial>;
  passePartout: MeshStandardMaterial;
  lisere: MeshStandardMaterial;
  liberer: () => void;
};

export function creerRessourcesCadres(): RessourcesCadres {
  const moulures = Object.fromEntries(
    Object.entries(STYLES_CADRE).map(([salle, s]) => [
      salle,
      new MeshStandardMaterial({
        color: s.couleur,
        emissive: s.couleur,
        emissiveIntensity: s.emissif,
        metalness: salle === "realise" ? 0.7 : 0.1,
        roughness: salle === "realise" ? 0.35 : 0.6,
      }),
    ]),
  ) as Record<Salle, MeshStandardMaterial>;
  const ressources = {
    boite: new BoxGeometry(1, 1, 1),
    plan: new PlaneGeometry(1, 1),
    moulures,
    passePartout: new MeshStandardMaterial({ color: "#f4efe4", roughness: 0.95 }),
    lisere: new MeshStandardMaterial({
      color: EPOQUES.imagine.accent,
      emissive: EPOQUES.imagine.accent,
      emissiveIntensity: STYLES_CADRE.imagine.emissif,
    }),
  };
  return {
    ...ressources,
    liberer: () => {
      ressources.boite.dispose();
      ressources.plan.dispose();
      ressources.passePartout.dispose();
      ressources.lisere.dispose();
      for (const m of Object.values(moulures)) m.dispose();
    },
  };
}
