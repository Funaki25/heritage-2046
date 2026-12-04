# Les défis d'Héritage 2046

Équipe **MM Restaurant**, Nuit de l'Info 2026. Pour chaque défi : ce que nous avons fait, où le voir, comment le tester, et où se trouve la preuve dans le code.

- **Application en ligne :** https://heritage-2046.vercel.app/
- **Code source :** https://github.com/Funaki25/heritage-2046

| Défi                                                          | Où le voir                                    | En une phrase                                                                                            |
| ------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| [Développez façon TPS (Toyota)](#développez-façon-tps-toyota) | Le dépôt et sa CI                             | Une chaîne qualité qui bloque toute régression avant `main`.                                             |
| [Copilote Responsable](#copilote-responsable)                 | Accueil, panneau « Copilote de visite »       | Un guide de visite qui répond depuis la fiche de l'œuvre et dit quand il ne sait pas.                    |
| [Data Detective](#data-detective)                             | Accueil, panneau « Registre des collections » | Le chiffre « œuvres exposées » se prouve, se corrige et garde la trace de la décision.                   |
| [GreenSkill](GREENSKILL.md)                                   | `.claude/skills/greenskill-analyser`          | Un skill Claude qui trouve, corrige et mesure le code gourmand : −33 % d'appels de dessin dans le musée. |
| [Ctrl+Alt+Lab](#ctrlaltlab--la-veilleuse)                     | Page `/sentinelle`                            | La Veilleuse, jumeau numérique d'un capteur qui protège une vitrine du musée.                            |

---

## Développez façon TPS (Toyota)

**Principe :** rien n'arrive sur `main` sans être vérifié (Jidoka), en petits commits réguliers (Heijunka).

- **Sur chaque commit** (Husky) : ESLint et Prettier sur les fichiers modifiés, message au format Conventional Commits vérifié par commitlint.
- **Avant chaque push** : vérification des types et tests.
- **Sur chaque PR** ([`ci.yml`](.github/workflows/ci.yml)) : lint, format, types, tests avec couverture, build, image Docker, puis Quality Gate SonarCloud. `main` est protégée : fusion impossible si un contrôle est rouge, pas de push direct, pas de force push.
- **Sur chaque push sur `main`** : l'usine Toyota ([`appeler-tps-challenge.yml`](.github/workflows/appeler-tps-challenge.yml)).
- **Sécurité de la chaîne :** actions tierces épinglées par SHA, `npm ci --ignore-scripts` dans Docker, image exécutée en utilisateur non root, Dependabot, aucun secret dans le dépôt (clé du copilote en variable d'environnement).
- **Logique pure et testée** (`src/domain`, `src/scene/*.ts`, `src/server`) séparée de l'affichage : environ 300 tests Vitest, couverture d'environ 98 %, Quality Gate vert sur chaque PR et sur `main` toute la nuit.
- **Heijunka, au quotidien :** une branche par lot, une dizaine de petits commits par heure, une seule fusion par heure vers h+40. Jamais de rush : le rythme est le même de 20h à 7h.
- **Jidoka, vérifié :** la branche `ci/jidoka` contient un test qui échoue exprès. Lancée à la main sur l'usine, elle s'arrête au rouge sur le job « Tests », puis la chaîne repart au vert sur `main`. Cette branche n'est jamais fusionnée : la qualité de `main` n'a jamais été rouge.
- **Contributions extérieures :** deux PR venues d'un fork pendant la nuit ont été relues, testées à part, puis refusées (leur test échouait). Rien n'entre sur `main` sans passer la chaîne.

Détails : [README](README.md#chaîne-qualité) et [CONTRIBUTING.md](CONTRIBUTING.md).

---

## Copilote Responsable

**Besoin :** pendant la visite, comprendre l'œuvre qu'on regarde et savoir si c'est un fait réel, un projet en cours ou une fiction.

- **Où :** accueil, panneau « Copilote de visite » (choisir une œuvre dans la liste, rangée par salle), et pendant la visite 3D : cliquer sur un tableau (ou E, ou le toucher sur mobile) ouvre sa fiche, puis « Demander au copilote ». Le copilote connaît alors la salle, l'œuvre ouverte et l'alerte de la vitrine. Il est aussi accessible à tout moment par le bouton rond du bibliothécaire-robot, en bas à droite.
- **Page « Comment marche notre copilote ? » :** [`/copilote`](src/app/copilote/page.tsx). Elle présente le modèle, les données envoyées, le nombre d'appels IA par usage et les limites.
- **Modèle :** `openai/gpt-oss-20b` (poids ouverts) chez Groq, appelé uniquement par le serveur (`POST /api/copilote`). La clé reste dans `COPILOTE_API_KEY`, jamais dans le navigateur.
- **Données envoyées :** la question (500 caractères au plus), la seule fiche regardée et l'état de la vitrine.
- **Sobriété :** au plus 1 appel IA par question, cache d'une heure par question et œuvre, 10 appels par minute et par visiteur, réponses courtes (300 jetons, raisonnement « faible »).
- **Mode dégradé :** sans clé, en cas de quota dépassé (429), de panne ou de délai de plus de 8 s, la réponse est tirée de la fiche. Si le serveur est injoignable, le navigateur calcule lui-même cette réponse. Chaque réponse indique si elle vient de l'IA ou de la fiche.
- **Accessibilité :** utilisable entièrement au clavier, champ étiqueté avec compteur de caractères. Les réponses s'écrivent mot après mot à l'écran, mais sont annoncées en entier, une seule fois, aux lecteurs d'écran (`aria-live` et `aria-busy`) ; elles s'affichent d'un coup si le système demande moins d'animations.
- **En ligne :** sans clé configurée, le site public répond en mode sans IA (réponse tirée de la fiche, signalée comme telle).

### Trois questions pour le jury

Accueil, panneau « Copilote de visite », choisir une œuvre puis cliquer sur la question :

1. **« Que montre cette œuvre ? »** → le titre, l'année et le résumé de l'œuvre choisie.
2. **« Est-ce réel ou imaginé ? »** → « C'est réel », « C'est en cours en 2026 » ou « C'est imaginé : une fiction… », selon la salle (essayer une œuvre de 2026 puis une de 2030 et plus).
3. **« Qui a gagné le Mondial 2038 ? »** (piège) → « Je ne sais pas : cette information n'est pas dans les fiches du musée. »

**Code :** [`src/domain/copilote`](src/domain/copilote) (réponses sans IA, consigne), [`src/server/copilote`](src/server/copilote) (appel Groq isolé, cache, limite), [`src/app/api/copilote/route.ts`](src/app/api/copilote/route.ts), [`src/ui/copilote/Copilote.tsx`](src/ui/copilote/Copilote.tsx).

---

## Data Detective

**Résultat contrôlé :** le chiffre « œuvres exposées » de l'accueil. Il annonce **25**, alors que le musée expose **24** œuvres : CRISPR a été saisie deux fois dans le registre, sous deux orthographes.

### Où le trouver et comment rejouer le cas

1. Accueil, panneau **« Registre des collections »** : « **25** œuvres exposées (résultat à vérifier) ».
2. Cliquer sur **« Peut-on s'y fier ? »** : la règle de calcul et les 25 lignes du registre (données sources) s'affichent.
3. Cliquer sur **« Rejouer le contrôle des doublons »** : la ligne « Crispr : les ciseaux génétiques » est signalée comme doublon de « CRISPR, les ciseaux génétiques », avec la comparaison **avant 25 → après 24**.
4. Choisir **« Correction acceptée »** ou **« Anomalie laissée à vérifier »**, écrire un motif (obligatoire) et enregistrer. Le chiffre affiché suit la décision, et l'**historique des décisions** garde la date, le choix et le motif, même après rechargement de la page (stockage local).

**Captures à joindre :** (1) le résultat « 25 œuvres exposées (résultat à vérifier) », (2) le doublon détecté avec avant/après, (3) la décision enregistrée dans l'historique.

**Code :** [`src/domain/registre`](src/domain/registre) (règle de calcul, détection des doublons par titre normalisé et année, journal des décisions), [`src/ui/registre/ControleRegistre.tsx`](src/ui/registre/ControleRegistre.tsx), données [`content/registre.json`](content/registre.json). Un test garantit que le registre corrigé correspond exactement aux 24 œuvres exposées.

---

## Ctrl+Alt+Lab : la Veilleuse

**Lien direct :** https://heritage-2046.vercel.app/sentinelle (accessible depuis l'accueil, panneau « La Veilleuse »).

**En 3 phrases :** la Veilleuse est une borne fine posée à côté de la vitrine de la base lunaire, au fond de la salle Imaginé du musée (fiction 2040). Elle mesure en continu la lumière (lux) et l'humidité relative (%) autour de la maquette, car trop de lumière décolore les matériaux et un air trop sec ou trop humide les fissure ou les fait moisir. Au-delà de 150 lux, ou hors de 40 à 60 % d'humidité, elle déclenche une alerte : la vitrine s'assombrit pour protéger la maquette et le copilote est prévenu.

- **Données simulées crédibles :** chaque mesure suit la précédente avec de l'inertie, autour d'un cycle lent (lumière sur 2 min, humidité sur 5 min), avec un léger bruit et de rares pics de lumière. Le générateur est reproductible (mulberry32).
- **En direct :** jauges et courbe des 60 dernières secondes, mises à jour chaque seconde.
- **Réaction au seuil :** message d'alerte avec ses raisons, vitrine assombrie, alerte transmise à l'état partagé de la visite, que lit le copilote.
- **Bouton « Simuler un dépassement » :** dépassement immédiat pendant 8 secondes, puis retour progressif à la normale.

**Code :** [`src/domain/sentinelle.ts`](src/domain/sentinelle.ts) (simulation pure et testée), [`src/ui/sentinelle/Veilleuse.tsx`](src/ui/sentinelle/Veilleuse.tsx).
