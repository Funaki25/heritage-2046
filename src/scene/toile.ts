import {
  BoxGeometry,
  CanvasTexture,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type Texture,
} from "three";
import type { Oeuvre, Salle } from "@/domain/types";
import { EPOQUES } from "@/ui/palette";
import { replierTexte, STYLES_CADRE } from "./cadrage";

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

/**
 * Toile de remplacement tant que l'image n'est pas là (ou si elle ne se charge pas) :
 * couleurs de la salle, année, titre replié. 1024 × 683 px (3:2).
 */
export function creerAplat(oeuvre: Oeuvre): CanvasTexture {
  const { c, ctx } = canvas(1024, 683);
  if (ctx) {
    const e = EPOQUES[oeuvre.salle];
    const degrade = ctx.createLinearGradient(0, 0, 1024, 683);
    degrade.addColorStop(0, e.accentDoux);
    degrade.addColorStop(1, "#0b0b0e");
    ctx.fillStyle = degrade;
    ctx.fillRect(0, 0, 1024, 683);
    ctx.fillStyle = e.accent;
    ctx.font = `700 120px ${POLICE}`;
    ctx.fillText(String(oeuvre.annee), 72, 190);
    ctx.fillStyle = "#f3efe7";
    ctx.font = `600 58px ${POLICE}`;
    replierTexte(oeuvre.titre, 26)
      .slice(0, 4)
      .forEach((ligne, i) => ctx.fillText(ligne, 72, 300 + i * 72));
    ctx.fillStyle = "#bdb5a6";
    ctx.font = `400 30px ${POLICE}`;
    ctx.fillText("Image à venir", 72, 630);
  }
  return texture(c);
}

/** Cartel à 1,1 m : titre et année, comme au Louvre. 512 × 160 px. */
export function creerCartel(oeuvre: Oeuvre): CanvasTexture {
  const { c, ctx } = canvas(512, 160);
  if (ctx) {
    const laiton = oeuvre.salle === "realise";
    ctx.fillStyle = laiton ? "#c8a463" : "#f2f0ea";
    if (oeuvre.salle === "imagine") ctx.fillStyle = "#0c1026";
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = oeuvre.salle === "imagine" ? "#4fd8ff" : "#1b1917";
    ctx.font = `600 34px ${POLICE}`;
    replierTexte(oeuvre.titre, 26)
      .slice(0, 2)
      .forEach((ligne, i) => ctx.fillText(ligne, 24, 52 + i * 40));
    ctx.font = `400 28px ${POLICE}`;
    ctx.fillText(String(oeuvre.annee), 24, 140);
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

export type { Texture };
