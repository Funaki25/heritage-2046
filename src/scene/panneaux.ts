import { CanvasTexture, SRGBColorSpace } from "three";

const POLICE = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export type Ligne = { texte: string; couleur: string; taille: number; poids?: number };

export type OptionsPanneau = {
  largeur: number;
  hauteur: number;
  fond: string;
  lignes: Ligne[];
  /** Bandes de couleur côte à côte (frise des époques), dessinées avant le texte. */
  bandes?: string[];
  centre?: boolean;
};

/** Signalétique du musée dessinée dans un canvas : titres, panneaux de couloir, frise. */
export function creerPanneau(o: OptionsPanneau): CanvasTexture {
  const c = document.createElement("canvas");
  c.width = o.largeur;
  c.height = o.hauteur;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = o.fond;
    ctx.fillRect(0, 0, o.largeur, o.hauteur);
    o.bandes?.forEach((couleur, i, toutes) => {
      const l = o.largeur / toutes.length;
      ctx.fillStyle = couleur;
      ctx.fillRect(i * l, 0, l, o.hauteur * 0.08);
    });
    ctx.textAlign = o.centre ? "center" : "left";
    ctx.textBaseline = "middle";
    const x = o.centre ? o.largeur / 2 : o.hauteur * 0.15;
    const total = o.lignes.reduce((s, l) => s + l.taille * 1.3, 0);
    let y = (o.hauteur - total) / 2;
    for (const l of o.lignes) {
      y += (l.taille * 1.3) / 2;
      ctx.fillStyle = l.couleur;
      ctx.font = `${l.poids ?? 600} ${l.taille}px ${POLICE}`;
      ctx.fillText(l.texte, x, y);
      y += (l.taille * 1.3) / 2;
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}
