# GreenSkill : `/greenskill-analyser`

Le skill est dans [`.claude/skills/greenskill-analyser/`](.claude/skills/greenskill-analyser/SKILL.md) : Claude Code le charge automatiquement dans ce dépôt.

- **Se déclenche** sur « réduis la consommation de … », sur `/greenskill-analyser`, ou avant de fusionner du code qui tourne en boucle (rendu, minuteur, réseau, IA).
- [`SKILL.md`](.claude/skills/greenskill-analyser/SKILL.md) : la méthode en 7 étapes et le format du rapport.
- [`catalogue.md`](.claude/skills/greenskill-analyser/catalogue.md) : 27 structures gourmandes (3D, React, réseau et IA, données, fichiers servis), chacune avec sa recherche, sa correction et sa mesure.
- [`mesurer.md`](.claude/skills/greenskill-analyser/mesurer.md) : comment obtenir un chiffre avant/après qu'un test peut fixer, et comment estimer le coût en jetons.

**Principe :** le gaspillage se trouve là où le code se répète. On multiplie le coût unitaire par la fréquence, et on ne corrige que ce qui compte, mesure à l'appui.

## Application à Héritage 2046 (dépôt public)

Portion analysée : `src/` (scène 3D, interface, copilote).

| #   | Fichier                                  | Structure détectée                                                       | Ressource   | Fréquence                   | Avant                                             | Après                        | Gain                                                   | Corrigé ?    |
| --- | ---------------------------------------- | ------------------------------------------------------------------------ | ----------- | --------------------------- | ------------------------------------------------- | ---------------------------- | ------------------------------------------------------ | ------------ |
| 1   | `src/ui/sentinelle/Veilleuse.tsx`        | Minuteur qui tourne onglet caché                                         | CPU         | 1 fois par seconde          | 60 mesures et rendus / min                        | 0 / min onglet caché         | 100 % du travail en arrière-plan                       | Oui          |
| 2   | `src/scene/Cadre3D.tsx` → `Montures.tsx` | Mêmes pièces dessinées une par une (88 moulures, passe-partout, liserés) | CPU, GPU    | à chaque image en mouvement | 255 appels de dessin / image                      | 171 appels de dessin / image | −84 appels par image (−33 %), soit ~5 000 / s à 60 i/s | Oui          |
| 3   | `src/scene/Deplacement.tsx`              | 2 petits objets créés par image dans `useFrame`                          | Mémoire     | à chaque image en mouvement | 2 allocations / image                             | —                            | négligeable                                            | Non (écarté) |
| 4   | `src/scene/Musee.tsx`                    | Rendu continu                                                            | GPU         | —                           | déjà `frameloop="demand"`                         | —                            | 0 image calculée à l'arrêt                             | Déjà sobre   |
| 5   | `src/scene/*`                            | Géométries et matériaux par objet, ressources non libérées               | Mémoire GPU | au montage                  | 7 géométries partagées, toutes libérées           | —                            | —                                                      | Déjà sobre   |
| 6   | `src/server/copilote/service.ts`         | Appel IA sans cache, contexte trop gros, sortie non bornée               | Jetons IA   | à chaque question           | cache 1 h, 1 fiche, 300 jetons max, repli sans IA | —                            | 0 appel pour une question répétée                      | Déjà sobre   |

Les chiffres 1 et 2 sont fixés par des tests :

- `Veilleuse.test.tsx` : « se met en pause quand l'onglet est caché, puis reprend » ;
- `Accrochage.test.tsx` : « dessine les montures des 24 cadres en 4 appels au lieu de 88 » ;
- `Mobilier.test.tsx` : « au plus 175 appels de dessin pour tout le musée (255 avant GreenSkill) ».

**Écarté :** la trouvaille 3 coûte moins qu'elle ne rapporterait. Deux objets de 2 nombres par image sont recyclés par le ramasse-miettes sans saccade mesurable, et la correction rendrait `contraindre()` moins lisible.

## Coût de l'analyse en jetons, face au gain

Méthode de [`mesurer.md`](.claude/skills/greenskill-analyser/mesurer.md) : caractères ÷ 4.

- **Lu :** le skill (11,5 k caractères) et les fichiers qui sont ressortis des recherches (18 k caractères), soit **environ 7 500 jetons**. Grâce aux recherches ciblées, l'analyse n'a pas lu tout `src/`.
- **Écrit :** correctifs et tests (6,4 k caractères) et ce rapport, soit **environ 3 000 jetons**.
- **Limite honnête :** un agent relit son contexte à chaque étape, donc la consommation réelle de la session est plusieurs fois supérieure à ces ~10 500 jetons. La commande `/cost` de Claude Code donne le chiffre exact d'une session.

**Bilan :** c'est un coût **unique**, de l'ordre de quelques dizaines de milliers de jetons. Le gain, lui, se répète :

- 84 appels de dessin en moins à chaque image, pour chaque visiteur qui se déplace ;
- 60 calculs et rendus par minute en moins pour chaque onglet laissé ouvert en arrière-plan.

Dès les premières minutes de visite, le gain cumulé dépasse le travail que l'analyse a coûté.
