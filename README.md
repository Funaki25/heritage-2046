# Héritage 2046

Le musée des réussites de l'Humanité, de 2006 à 2046. Nuit de l'Info 2026.

Un musée 3D en 3 salles (Réalisé 2006-2025, En cours 2026, Imaginé 2027-2046), jouable à la souris, au clavier et au doigt, avec un copilote de visite, un contrôle de fiabilité du registre et une sentinelle des vitrines.

## Visiter

En ligne : https://heritage-2046.vercel.app/

|                  | Ordinateur                                                                | Téléphone ou tablette         |
| ---------------- | ------------------------------------------------------------------------- | ----------------------------- |
| Entrer           | « Entrer dans le musée » capture la souris                                | « Entrer dans le musée »      |
| Regarder         | bouger la souris                                                          | glisser le doigt sur la scène |
| Marcher          | Z Q S D (W A S D en QWERTY) ou flèches                                    | joystick en bas à gauche      |
| Ouvrir une œuvre | viser et cliquer, ou E                                                    | toucher le tableau            |
| Copilote         | « Demander au copilote » dans la fiche, ou le bouton rond en bas à droite | pareil, en panneau du bas     |
| Sortir           | Échap                                                                     | « Mode d'emploi »             |

## Défis

Ce que nous avons réalisé pour chaque défi, où le voir et comment le tester : [DEFIS.md](DEFIS.md).

## Démarrer

```bash
nvm use            # Node 22, la version de l'usine Toyota
npm ci
npm run dev        # http://localhost:3000
```

Avec Docker :

```bash
docker compose up --build   # http://localhost:3000
```

## Commandes

| Commande                | Rôle                                                   |
| ----------------------- | ------------------------------------------------------ |
| `npm run verify`        | Tout ce que vérifie la CI : lint, format, types, tests |
| `npm test`              | Tests Vitest                                           |
| `npm run test:watch`    | Tests en continu pendant le développement              |
| `npm run test:coverage` | Tests + couverture (`coverage/index.html`)             |
| `npm run lint:fix`      | Corrige ce qu'ESLint peut corriger                     |
| `npm run format`        | Formate avec Prettier                                  |

## Arborescence

| Dossier      | Rôle                                                    |
| ------------ | ------------------------------------------------------- |
| `src/domain` | Contrat partagé (`types.ts`) et logique pure testée (B) |
| `src/scene`  | Scène 3D react-three-fiber (A)                          |
| `src/ui`     | Interface : fiche, copilote, registre, Veilleuse        |
| `src/app`    | Pages Next.js et route `/api/copilote`                  |
| `src/server` | Code serveur du copilote : appel IA, cache, limite      |
| `content`    | Fiches des œuvres en JSON (C)                           |
| `.github`    | CI, Dependabot, modèle de PR (B)                        |

## Images et licences

Les images des œuvres **ne relèvent pas de la licence du code**. Chacune garde sa propre licence, listée dans [`content/credits-images.json`](content/credits-images.json) affichée dans la fiche de l'œuvre (auteur, licence avec son lien, modifications, fichier original), et rassemblée sur la page [Crédits des images](https://heritage-2046.vercel.app/credits).

- **11 images de Wikimedia Commons** : 6 dans le domaine public ou sous CC0, 5 sous CC BY ou CC BY-SA. Elles ont été redimensionnées et converties en WebP ; les images CC BY-SA modifiées restent sous CC BY-SA.
- **13 illustrations générées par IA** (Canva, ChatGPT, Gemini), signalées comme telles dans leur crédit et soumises aux conditions de leur outil.

## Chaîne qualité

Voir [CONTRIBUTING.md](CONTRIBUTING.md).

- **Sur chaque commit** (Husky) : ESLint + Prettier sur les fichiers modifiés, message au format Conventional Commits.
- **Avant chaque push** : types et tests.
- **Sur chaque PR** (`ci.yml`) : lint, format, types, tests avec couverture, build, image Docker, puis Quality Gate SonarCloud. La fusion dans `main` est bloquée si un contrôle est rouge.
- **Sur chaque push sur `main`** : l'usine du défi Toyota (`appeler-tps-challenge.yml`) scanne qualité, sécurité, couverture et dépendances.
