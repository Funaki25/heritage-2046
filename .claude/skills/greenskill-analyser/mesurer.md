# Mesurer avant/après

Toujours la même méthode avant et après, et un chiffre qu'un test peut fixer.

## Scène Three.js / react-three-fiber

- **Appels de dessin et mémoire GPU** dans le navigateur : `const gl = useThree((s) => s.gl)` puis `gl.info.render.calls`, `gl.info.memory.geometries`, `gl.info.memory.textures` (une image calculée, scène immobile).
- **En test** (`@react-three/test-renderer`) : un `Mesh` = un appel de dessin. Compter `rendu.scene.findAllByType("Mesh").length` ; un `InstancedMesh` compte pour 1. Compter les géométries et matériaux distincts avec un `Set`.
- **Images calculées** : compter les appels d'un `useFrame` espion pendant N secondes sans interaction.

## React et minuteurs

- **Ticks par minute** : `vi.useFakeTimers()`, avancer de 60 000 ms, compter les mises à jour.
- **Onglet caché** : `Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true })` puis `document.dispatchEvent(new Event("visibilitychange"))`.
- **Rendus** : un compteur incrémenté dans le corps du composant testé.

## Réseau et IA

- **Appels** : `fetch` simulé (`vi.fn`), compter les appels pour un scénario fixe (par exemple 10 questions dont 5 répétées).
- **Jetons d'un appel** : champ `usage` de la réponse de l'API ; sans API, longueur du texte ÷ 4.

## Temps d'exécution

- `vitest bench`, ou `performance.now()` autour de 1 000 répétitions, médiane de 5 essais.

## Coût en jetons de l'analyse

```bash
# Jetons lus ≈ caractères des fichiers lus ÷ 4 (approximation courante pour le code)
cat .claude/skills/greenskill-analyser/*.md FICHIERS_LUS | wc -c | awk '{print int($1/4), "jetons lus (estimation)"}'
```

Ajouter les jetons écrits (correctifs + rapport, même règle). Si l'outil affiche la consommation réelle de la session (`/cost` dans Claude Code), la donner en plus.
