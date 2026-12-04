/** Mesure la largeur en pixels d'un texte à une taille de police donnée. */
export type Mesure = (texte: string, taille: number) => number;

export type MiseEnPage = { taille: number; lignes: string[] };

function replier(mots: string[], mesurer: Mesure, taille: number, largeurMax: number): string[] {
  const lignes: string[] = [];
  let ligne = "";
  for (const mot of mots) {
    const essai = ligne ? `${ligne} ${mot}` : mot;
    if (ligne && mesurer(essai, taille) > largeurMax) {
      lignes.push(ligne);
      ligne = mot;
    } else {
      ligne = essai;
    }
  }
  if (ligne) lignes.push(ligne);
  return lignes;
}

/**
 * Met un texte en page dans une largeur en pixels : on replie aux espaces et on réduit la police
 * (jusqu'à tailleMin) tant que le texte dépasse maxLignes ou la largeur. En dernier recours,
 * la dernière ligne finit par « … » : le texte ne sort jamais du panneau.
 */
export function mettreEnPage(
  texte: string,
  mesurer: Mesure,
  {
    largeurMax,
    tailleMax,
    tailleMin,
    maxLignes,
  }: { largeurMax: number; tailleMax: number; tailleMin: number; maxLignes: number },
): MiseEnPage {
  const mots = texte.split(/\s+/).filter(Boolean);
  const tient = (lignes: string[], taille: number) =>
    lignes.length <= maxLignes && lignes.every((l) => mesurer(l, taille) <= largeurMax);
  for (let taille = tailleMax; taille >= tailleMin; taille -= 2) {
    const lignes = replier(mots, mesurer, taille, largeurMax);
    if (tient(lignes, taille)) return { taille, lignes };
  }
  const lignes = replier(mots, mesurer, tailleMin, largeurMax).slice(0, maxLignes);
  const derniere = lignes.length - 1;
  let fin = `${lignes[derniere] ?? ""}…`;
  while (fin.length > 1 && mesurer(fin, tailleMin) > largeurMax) fin = `${fin.slice(0, -2)}…`;
  if (derniere >= 0) lignes[derniere] = fin;
  return { taille: tailleMin, lignes };
}
