# Contribuer

## Le flux, en 6 étapes

1. Partir de `main` à jour : `git switch main && git pull`.
2. Créer une branche courte : `git switch -c feat/scene-salle-realise`.
3. Coder **avec ses tests** (voir « Couverture » ci-dessous).
4. Vérifier en local : `npm run verify`.
5. Committer souvent, petits commits : `git commit -m "feat(scene): ajoute la salle Réalisé"`.
6. Pousser et ouvrir une PR : `gh pr create --fill`. Fusionner seulement quand tout est vert.

On ne pousse jamais directement sur `main` : la branche est protégée.

## Messages de commit

Format [Conventional Commits](https://www.conventionalcommits.org/fr/), vérifié par commitlint :

```
<type>(<portée>): <description>
```

Types : `feat`, `fix`, `test`, `refactor`, `docs`, `style`, `perf`, `ci`, `build`, `chore`.
Portées conseillées : `scene`, `ui`, `copilote`, `domain`, `registre`, `sentinelle`, `content`, `ci`.

## Couverture : ce qui fait passer le Quality Gate

SonarCloud scanne **tout** le code, 3D comprise, et le Quality Gate exige une bonne couverture du **nouveau code**. Donc :

- Mettre la logique (calculs, états, règles, simulation) dans des **fonctions pures** de `src/domain`, testées avec Vitest.
- Garder les composants 3D et d'interface **fins** : ils affichent, ils ne calculent pas.
- Un fichier `x.ts` a son test `x.test.ts` à côté.
- Composants React : `@testing-library/react` (exemple : `src/app/page.test.tsx`).
- Composants 3D : `@react-three/test-renderer`.
- Pour fabriquer une œuvre de test : `oeuvreTest()` de `src/domain/fixtures.ts`.

Ne **jamais** ajouter de `sonar-project.properties` ni d'exclusion SonarCloud : le défi Toyota l'interdit.

## Le contrat partagé

`src/domain/types.ts` (`Salle`, `Oeuvre`, `Visite`) est utilisé par les 3 rôles. Le modifier se décide à trois, et la PR coche la case dédiée.

## Les fiches d'œuvres

`validerOeuvre()` (`src/domain/validation.ts`) applique les règles du brief : champs remplis, texte alternatif, résumé de 60 mots maximum, année dans la période de la salle, source obligatoire pour les faits réels.

### Ajouter l'image d'une œuvre

1. Déposer le fichier dans `public/images/<salle>/<id>.webp` (`<id>` = l'`id` de la fiche), 1024 px au maximum. Format 3:2 conseillé : sinon l'image est recadrée au centre, jamais déformée.
2. **Uniquement** une image du domaine public, sous licence libre (CC0, CC BY, CC BY-SA) ou générée par IA par l'équipe. Jamais de photo de banque d'images (iStock, Getty, Shutterstock…) ni d'image trouvée sur un moteur de recherche.
3. Dans `content/oeuvres.json`, remplir `image.src`, `image.alt`, `image.credit` et `image.licence`.
4. Dans `content/credits-images.json`, ajouter le crédit complet : `lienLicence` et `page` (obligatoires pour CC BY et CC BY-SA), `modifications` (« Redimensionnée et convertie en WebP »), ou `outil` pour une image générée par IA. Le test `creditsImages.test.ts` refuse une image sans fichier, sans texte alternatif ou sans crédit complet.
5. `npm run dev` puis `/visite` : le tableau remplace l'aplat « Image à venir », et sa fiche affiche le crédit. Si le chemin est faux, l'aplat reste affiché : vérifier le nom du fichier.
6. Rien d'autre à mettre à jour : la page `/credits` et son résumé (nombre d'images par source et par licence) se construisent depuis `content/credits-images.json`.

## Secrets

Le dépôt est **public**. Aucune clé dans le code : les clés vont dans `.env` (ignoré par Git) en local, et dans les variables d'environnement de l'hébergeur en production. Trivy cherche les secrets à chaque scan.
