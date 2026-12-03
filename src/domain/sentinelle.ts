/**
 * La Veilleuse (2040) : capteur de lumière et d'humidité d'une vitrine de musée.
 * Jumeau numérique : simulation pure et reproductible (défi Ctrl+Alt+Lab).
 */

export type Mesure = { t: number; lumiere: number; humidite: number };

export type EtatVeilleuse = {
  t: number;
  graine: number;
  mesures: Mesure[];
  /** Fin du dépassement simulé (en secondes), ou null. */
  depassementJusqua: number | null;
};

export type Evaluation = { alerte: boolean; raisons: string[] };

/** Seuils de conservation préventive pour des œuvres fragiles. */
export const SEUILS = { lumiereMax: 150, humiditeMin: 40, humiditeMax: 60 } as const;

export const HISTORIQUE_MAX = 60;
export const DUREE_DEPASSEMENT = 8;

const LUMIERE = { base: 90, amplitude: 35, periode: 120, inertie: 0.25, bruit: 2 };
const HUMIDITE = { base: 50, amplitude: 4, periode: 300, inertie: 0.1, bruit: 0.3 };
const PIC = { probabilite: 0.02, hauteur: 45 };
const DEPASSEMENT = { lumiere: 190, humidite: 66 };

/** Générateur pseudo-aléatoire mulberry32 : renvoie [valeur dans [0, 1[, graine suivante]. */
export function tirage(graine: number): [number, number] {
  const suivante = (graine + 0x6d2b79f5) | 0;
  let x = Math.imul(suivante ^ (suivante >>> 15), 1 | suivante);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return [((x ^ (x >>> 14)) >>> 0) / 4294967296, suivante];
}

const borner = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const arrondir = (v: number) => Math.round(v * 10) / 10;
const cycle = (t: number, periode: number) => Math.sin((2 * Math.PI * t) / periode);

function cibles(t: number, depassement: boolean) {
  if (depassement) return DEPASSEMENT;
  return {
    lumiere: LUMIERE.base + LUMIERE.amplitude * cycle(t, LUMIERE.periode),
    humidite: HUMIDITE.base + HUMIDITE.amplitude * cycle(t, HUMIDITE.periode),
  };
}

export function etatInitialVeilleuse(graine: number): EtatVeilleuse {
  const premiere = { t: 0, ...cibles(0, false) };
  return { t: 0, graine, mesures: [premiere], depassementJusqua: null };
}

/** Une seconde de simulation : la mesure tend vers la cible (inertie), avec bruit et pics rares. */
export function avancer(etat: EtatVeilleuse): EtatVeilleuse {
  const t = etat.t + 1;
  const precedente = etat.mesures.at(-1)!;
  const enDepassement = etat.depassementJusqua !== null && t <= etat.depassementJusqua;
  const cible = cibles(t, enDepassement);

  const [a, g1] = tirage(etat.graine);
  const [b, g2] = tirage(g1);
  const [c, graine] = tirage(g2);

  const inertieLumiere = enDepassement ? 1 : LUMIERE.inertie;
  const pic = !enDepassement && c < PIC.probabilite ? PIC.hauteur : 0;
  const lumiere =
    precedente.lumiere +
    inertieLumiere * (cible.lumiere - precedente.lumiere) +
    (a - 0.5) * 2 * LUMIERE.bruit;
  const humidite =
    precedente.humidite +
    (enDepassement ? 1 : HUMIDITE.inertie) * (cible.humidite - precedente.humidite) +
    (b - 0.5) * 2 * HUMIDITE.bruit;

  const mesure: Mesure = {
    t,
    lumiere: arrondir(Math.max(0, lumiere + pic)),
    humidite: arrondir(borner(humidite, 0, 100)),
  };
  return {
    t,
    graine,
    mesures: [...etat.mesures, mesure].slice(-HISTORIQUE_MAX),
    depassementJusqua: enDepassement ? etat.depassementJusqua : null,
  };
}

/** Bouton « Simuler un dépassement » : effet immédiat, pendant DUREE_DEPASSEMENT secondes. */
export function declencherDepassement(etat: EtatVeilleuse): EtatVeilleuse {
  return avancer({ ...etat, depassementJusqua: etat.t + DUREE_DEPASSEMENT });
}

export function evaluer({ lumiere, humidite }: Mesure): Evaluation {
  const raisons: string[] = [];
  if (lumiere > SEUILS.lumiereMax) {
    raisons.push(`Lumière trop forte : ${Math.round(lumiere)} lux (maximum ${SEUILS.lumiereMax})`);
  }
  if (humidite < SEUILS.humiditeMin) {
    raisons.push(`Air trop sec : ${Math.round(humidite)} % (minimum ${SEUILS.humiditeMin})`);
  }
  if (humidite > SEUILS.humiditeMax) {
    raisons.push(`Air trop humide : ${Math.round(humidite)} % (maximum ${SEUILS.humiditeMax})`);
  }
  return { alerte: raisons.length > 0, raisons };
}
