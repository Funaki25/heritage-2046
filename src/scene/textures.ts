import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { tirage } from "@/domain/sentinelle";

/** Contexte 2D minimal utilisé par les dessins (testable avec un contexte factice). */
export type Pinceau = Pick<
  CanvasRenderingContext2D,
  "fillRect" | "beginPath" | "arc" | "fill" | "save" | "restore" | "translate" | "rotate"
> & { fillStyle: CanvasRenderingContext2D["fillStyle"] };

/** Suite pseudo-aléatoire reproductible (même rendu à chaque visite). */
function hasard(graine: number) {
  let g = graine;
  return () => {
    const [v, suivante] = tirage(g);
    g = suivante;
    return v;
  };
}

const TEINTES_CHENE = ["#8a5a33", "#7d5130", "#966338", "#83552f", "#a06a3c"];

/** Parquet de chêne en point de Hongrie : lames inclinées à 45° en chevrons. */
export function dessinerParquet(ctx: Pinceau, taille: number): number {
  const alea = hasard(7);
  const lame = { long: taille / 4, large: taille / 16 };
  ctx.fillStyle = "#5c3a1e";
  ctx.fillRect(0, 0, taille, taille);
  let lames = 0;
  for (let rang = -2; rang < 6; rang++) {
    for (let i = -2; i < 18; i++) {
      for (const sens of [1, -1]) {
        ctx.save();
        ctx.translate(
          rang * lame.long * 0.71 * 2 + (sens === 1 ? 0 : lame.long * 0.71),
          i * lame.large * 1.42,
        );
        ctx.rotate((sens * Math.PI) / 4);
        ctx.fillStyle = TEINTES_CHENE[Math.floor(alea() * TEINTES_CHENE.length)];
        ctx.fillRect(1, 1, lame.long - 2, lame.large - 2);
        ctx.restore();
        lames++;
      }
    }
  }
  return lames;
}

/** Béton ciré : fond gris clair moucheté de taches plus sombres et plus claires. */
export function dessinerBeton(ctx: Pinceau, taille: number): void {
  const alea = hasard(11);
  ctx.fillStyle = "#b9b8b4";
  ctx.fillRect(0, 0, taille, taille);
  for (let i = 0; i < 1500; i++) {
    const v = Math.floor(160 + alea() * 50);
    ctx.fillStyle = `rgba(${v},${v},${v - 4},0.35)`;
    const r = 1 + alea() * 6;
    ctx.fillRect(alea() * taille, alea() * taille, r, r);
  }
}

/** Grille lumineuse fine sur sol noir (salle Imaginé), à utiliser en carte émissive. */
export function dessinerGrille(ctx: Pinceau, taille: number, pas = taille / 8): void {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, taille, taille);
  ctx.fillStyle = "#ffffff";
  for (let p = 0; p < taille; p += pas) {
    ctx.fillRect(p, 0, 2, taille);
    ctx.fillRect(0, p, taille, 2);
  }
}

/** Ciel étoilé (plafond Imaginé), à utiliser en carte émissive. */
export function dessinerEtoiles(ctx: Pinceau, taille: number, nombre = 260): void {
  const alea = hasard(23);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, taille, taille);
  for (let i = 0; i < nombre; i++) {
    const v = Math.floor(150 + alea() * 105);
    ctx.fillStyle = `rgb(${v},${v},255)`;
    ctx.beginPath();
    ctx.arc(alea() * taille, alea() * taille, alea() < 0.92 ? 1 : 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Rubalise de chantier : bandes jaunes et noires en diagonale. */
export function dessinerRubalise(ctx: Pinceau, largeur: number, hauteur: number): void {
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, largeur, hauteur);
  ctx.fillStyle = "#f2c230";
  for (let x = -hauteur; x < largeur; x += hauteur * 2) {
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(-Math.PI / 4);
    ctx.fillRect(0, 0, hauteur * 0.7, hauteur * 3);
    ctx.restore();
  }
}

export const TAILLE_TEXTURE = 512;

function fabriquer(
  largeur: number,
  hauteur: number,
  dessin: (ctx: Pinceau) => void,
): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = largeur;
  c.height = hauteur;
  const ctx = c.getContext("2d");
  if (ctx) dessin(ctx);
  const t = new CanvasTexture(c);
  t.wrapS = RepeatWrapping;
  t.wrapT = RepeatWrapping;
  t.colorSpace = SRGBColorSpace;
  return t;
}

export type Textures = {
  parquet: CanvasTexture;
  beton: CanvasTexture;
  grille: CanvasTexture;
  etoiles: CanvasTexture;
  rubalise: CanvasTexture;
  liberer: () => void;
};

/** Les textures procédurales partagées (512 px, répétées) : aucun fichier à télécharger. */
export function creerTextures(): Textures {
  const T = TAILLE_TEXTURE;
  const textures = {
    parquet: fabriquer(T, T, (ctx) => dessinerParquet(ctx, T)),
    beton: fabriquer(T, T, (ctx) => dessinerBeton(ctx, T)),
    grille: fabriquer(T, T, (ctx) => dessinerGrille(ctx, T)),
    etoiles: fabriquer(1024, 1024, (ctx) => dessinerEtoiles(ctx, 1024)),
    rubalise: fabriquer(256, 32, (ctx) => dessinerRubalise(ctx, 256, 32)),
  };
  return {
    ...textures,
    liberer: () => {
      for (const t of Object.values(textures)) t.dispose();
    },
  };
}
