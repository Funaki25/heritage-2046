# Héritage 2046

Le musée des réussites de l'Humanité, de 2006 à 2046. Nuit de l'Info 2026.

Un musée 3D en 3 salles (Réalisé 2006-2025, En cours 2026, Imaginé 2027-2046), avec une liste 2D accessible, un copilote de visite et une sentinelle des vitrines.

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
| `src/ui`     | Composants d'interface : cartel, liste 2D, chat (C)     |
| `src/app`    | Pages Next.js et route `/api/copilote`                  |
| `src/server` | Code serveur du copilote : appel IA, cache, limite      |
| `content`    | Fiches des œuvres en JSON (C)                           |
| `.github`    | CI, Dependabot, modèle de PR (B)                        |

## Chaîne qualité

Voir [CONTRIBUTING.md](CONTRIBUTING.md).

- **Sur chaque commit** (Husky) : ESLint + Prettier sur les fichiers modifiés, message au format Conventional Commits.
- **Avant chaque push** : types et tests.
- **Sur chaque PR** (`ci.yml`) : lint, format, types, tests avec couverture, build, image Docker, puis Quality Gate SonarCloud. La fusion dans `main` est bloquée si un contrôle est rouge.
- **Sur chaque push sur `main`** : l'usine du défi Toyota (`appeler-tps-challenge.yml`) scanne qualité, sécurité, couverture et dépendances.
