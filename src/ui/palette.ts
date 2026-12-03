import type { Salle } from "@/domain/types";

/**
 * Palette unique du musée : lue par le CSS (variables de globals.css, mêmes valeurs)
 * et par la 3D (materiaux.ts, Lumieres.tsx). Une couleur d'accent par époque.
 * Le rouge est réservé à l'alerte.
 */
export type Epoque = {
  accent: string;
  accentDoux: string;
  mur: string;
  sol: string;
  plafond: string;
  lumiere: string;
};

export const EPOQUES: Record<Salle, Epoque> = {
  realise: {
    accent: "#c8925a",
    accentDoux: "#6b1f2a",
    mur: "#6b1f2a",
    sol: "#8a5a33",
    plafond: "#e9dfc8",
    lumiere: "#ffb46b",
  },
  encours: {
    accent: "#f2c230",
    accentDoux: "#5c5a55",
    mur: "#ece9e2",
    sol: "#b9b8b4",
    plafond: "#f2f2f0",
    lumiere: "#fff1e0",
  },
  imagine: {
    accent: "#4fd8ff",
    accentDoux: "#141c3a",
    mur: "#141c3a",
    sol: "#0a0a12",
    plafond: "#0c1026",
    lumiere: "#bcd6ff",
  },
};

export const THEME = {
  fond: "#0f0e0d",
  panneau: "#1b1917",
  texte: "#f3efe7",
  texteDoux: "#bdb5a6",
  bordure: "#3a352f",
  alerte: "#f0595e",
} as const;

function canaux(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminance(hex: string): number {
  const [r, g, b] = canaux(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Rapport de contraste WCAG entre deux couleurs « #rrggbb » (1 à 21). */
export function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

/** Teinte HSL en degrés (0-360). */
export function teinte(hex: string): number {
  const [r, g, b] = canaux(hex).map((c) => c / 255);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
