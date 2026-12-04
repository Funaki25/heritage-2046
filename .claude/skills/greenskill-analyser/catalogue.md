# Catalogue des surconsommations (JavaScript, TypeScript, React, Three.js, Next.js)

Chaque entrée : **recherche** pour la repérer, **pourquoi** elle coûte, **correction**, **mesure**.

## 1. Boucle de rendu 3D

| Structure                             | Recherche                                                                    | Pourquoi                                                         | Correction                                                                   | Mesure                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Rendu continu d'une scène immobile    | `grep -rn "<Canvas" src` sans `frameloop="demand"`                           | 60 images/s calculées même quand rien ne bouge : GPU et batterie | `frameloop="demand"` + `invalidate()` quand quelque chose change             | images calculées par minute à l'arrêt                      |
| Allocation dans `useFrame`            | `grep -rn -A15 "useFrame" src \| grep "new \|\.clone()\|\[\.\.\.\|{ \.\.\."` | objets créés à chaque image : ramasse-miettes, saccades          | objet réutilisé (`useMemo`, `useRef`) et modifié en place                    | allocations par image                                      |
| `setState` dans `useFrame`            | `grep -rn -A15 "useFrame" src \| grep "set[A-Z]"`                            | un rendu React complet à chaque image                            | modifier l'objet Three.js directement (`ref.current.position`)               | rendus React par seconde                                   |
| Géométrie ou matériau créé par objet  | `<boxGeometry`, `<meshStandardMaterial` dans un `.map(`                      | autant de copies en mémoire GPU que d'objets                     | une ressource partagée (`useMemo`) passée en `geometry=` / `material=`       | nombre de géométries et matériaux (`renderer.info.memory`) |
| Ressource jamais libérée              | `new .*Geometry\|Material\|Texture\|CanvasTexture` sans `.dispose()` associé | fuite de mémoire GPU à chaque montage                            | `useEffect(() => () => r.dispose(), [r])`                                    | `renderer.info.memory` après montage/démontage             |
| Mêmes objets dessinés un par un       | `.map(` qui rend des dizaines de `<mesh>` identiques                         | un appel de dessin par objet                                     | `InstancedMesh` (`<instancedMesh>`) ou fusion des géométries                 | `renderer.info.render.calls`                               |
| Texture plus grande que son affichage | images > 1024 px, canvas > 512 px pour un petit panneau                      | mémoire GPU = largeur × hauteur × 4 × 1,33                       | taille adaptée à la taille affichée à l'écran                                | octets GPU estimés                                         |
| Lumières dynamiques nombreuses        | `pointLight`, `spotLight`, `castShadow`                                      | coût par pixel × nombre de lumières                              | lumière peinte dans les textures, moins de lumières, pas d'ombres temps réel | temps par image                                            |

## 2. React et navigateur

| Structure                        | Recherche                                                          | Pourquoi                                                           | Correction                                                        | Mesure                           |
| -------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------- | -------------------------------- |
| Minuteur qui tourne onglet caché | `setInterval`, `setTimeout` récursif, sans `visibilitychange`      | calcul et rendu chaque seconde pour un écran que personne ne voit  | suspendre sur `document.hidden`, reprendre sur `visibilitychange` | ticks par minute onglet caché    |
| Minuteur jamais arrêté           | `setInterval` sans `clearInterval` dans le retour de `useEffect`   | fuite : le minuteur survit à la page                               | nettoyage dans le retour de l'effet                               | minuteurs actifs après démontage |
| Sélecteur de store instable      | `useStore((s) => ({ ... }))`, `.filter(` dans un sélecteur         | nouvel objet à chaque lecture : rendu à chaque changement du store | sélectionner des valeurs simples, ou `useShallow`                 | rendus par action                |
| Calcul lourd dans le rendu       | `.sort(`, `.filter(`, `JSON.parse(` dans le corps d'un composant   | refait à chaque rendu                                              | `useMemo` avec les bonnes dépendances, ou calcul au chargement    | temps par rendu                  |
| Écouteur ajouté à chaque rendu   | `addEventListener` hors `useEffect`, ou sans `removeEventListener` | écouteurs empilés                                                  | `useEffect` avec nettoyage                                        | écouteurs actifs                 |

## 3. Réseau et IA

| Structure                                | Recherche                                                            | Pourquoi                                     | Correction                                                      | Mesure                               |
| ---------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------- | ------------------------------------ |
| Appel dans une boucle (N+1)              | `fetch(` ou `await` dans `for`, `.map(`                              | N allers-retours au lieu d'un                | une requête groupée, ou `Promise.all` si inévitable             | requêtes par action                  |
| Appel IA sans cache                      | `fetch(.*chat/completions\|messages` sans clé de cache               | même question = même calcul payé deux fois   | cache par question normalisée et contexte                       | appels IA pour 10 questions répétées |
| Contexte IA trop gros                    | tout le contenu envoyé dans le prompt                                | jetons d'entrée payés à chaque appel         | n'envoyer que la fiche utile                                    | jetons d'entrée par appel            |
| Réponse IA non bornée                    | pas de `max_tokens` / `max_completion_tokens`, raisonnement « high » | jetons de sortie inutiles                    | limite de sortie, raisonnement bas, consigne « 3 phrases »      | jetons de sortie par appel           |
| IA appelée pour une réponse déterministe | question dont la réponse est dans les données                        | un modèle pour lire un champ                 | réponse sans IA depuis les données, IA en complément            | part des questions servies sans IA   |
| Pas de délai maximal                     | `fetch(` sans `AbortSignal.timeout`                                  | connexion qui pend et retient des ressources | délai + repli                                                   | durée maximale d'une requête         |
| Interrogation périodique                 | `setInterval(` + `fetch(`                                            | requêtes même sans changement                | intervalle plus long, pause onglet caché, ou événements serveur | requêtes par heure                   |

## 4. Données et chaînes

| Structure                          | Recherche                                                | Pourquoi                         | Correction                                        | Mesure                     |
| ---------------------------------- | -------------------------------------------------------- | -------------------------------- | ------------------------------------------------- | -------------------------- |
| Concaténation dans une boucle      | `+=` sur une chaîne dans `for`                           | copie de la chaîne à chaque tour | tableau + `join("")`                              | temps pour 10 000 éléments |
| Recherche linéaire dans une boucle | `.includes(`, `.find(`, `.indexOf(` dans `for` / `.map(` | O(n²)                            | `Set` ou `Map` construit une fois                 | temps pour n = 10 000      |
| Expression régulière recompilée    | `new RegExp(` dans une boucle                            | compilation à chaque tour        | la sortir de la boucle                            | temps par appel            |
| Copie de tableau à chaque ajout    | `[...liste, x]` dans une boucle                          | O(n²) en mémoire                 | `push` sur un tableau local, puis une seule copie | allocations                |

## 5. Fichiers servis

| Structure                                 | Recherche                                          | Pourquoi                          | Correction                  | Mesure                            |
| ----------------------------------------- | -------------------------------------------------- | --------------------------------- | --------------------------- | --------------------------------- |
| Images lourdes                            | `find public -size +300k`                          | octets transférés à chaque visite | WebP/AVIF, largeur adaptée  | Ko par page                       |
| Bibliothèque entière importée             | `import \* as`, gros paquet pour une fonction      | JavaScript téléchargé et analysé  | import ciblé ou code maison | Ko de JS (sortie de `next build`) |
| Page dynamique qui pourrait être statique | route rendue à chaque requête sans donnée variable | calcul serveur à chaque visite    | rendu statique              | `○` / `ƒ` dans `next build`       |
