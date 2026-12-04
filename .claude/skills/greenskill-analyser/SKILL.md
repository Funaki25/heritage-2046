---
name: greenskill-analyser
description: Use when asked to reduce the consumption, energy, CPU, memory, network or AI-token cost of code ("réduis la consommation de…", "/greenskill-analyser", "c'est lent", "ça chauffe", "ça vide la batterie"), or before merging code that runs in a loop, a render loop, a timer, a network call or an AI call.
---

# GreenSkill : analyser et réduire la consommation du code

Trouver les structures de code qui consomment pour rien (CPU, GPU, mémoire, réseau, jetons IA), les corriger **avec une mesure avant/après**, et dire ce que l'analyse a coûté en jetons face au gain obtenu.

**Principe :** une ressource se gaspille surtout là où le code se **répète** : à chaque image, à chaque seconde, à chaque élément d'une liste, à chaque requête. On cherche d'abord les répétitions, on multiplie le coût unitaire par la fréquence, et on ne corrige que ce qui compte.

## Méthode (dans cet ordre)

1. **Délimiter la portion.** Celle que la personne nomme, sinon tout `src/`. Lister les fichiers lus : leur taille sert au coût en jetons (étape 7).
2. **Repérer les boucles chaudes** avec les recherches de [catalogue.md](catalogue.md) : boucle de rendu, minuteurs, boucles sur des listes, appels réseau et IA, chargement d'images.
3. **Évaluer chaque trouvaille :** `coût unitaire × fréquence × durée`. Une allocation par image à 60 i/s pèse plus qu'un tri lent exécuté une fois au chargement. Écarter ce qui ne se répète pas.
4. **Mesurer avant** avec un chiffre reproductible ([mesurer.md](mesurer.md)) : appels de dessin, rendus par minute, octets transférés, appels IA par usage, temps d'exécution.
5. **Corriger** la cause, sans changer le comportement visible. Écrire d'abord le test qui fixe le chiffre attendu (il échoue), puis corriger (il passe), puis lancer toute la suite.
6. **Mesurer après**, avec la même méthode et les mêmes conditions.
7. **Rendre le rapport** (format ci-dessous), avec le coût de l'analyse en jetons.

## Format du rapport

Pour chaque trouvaille, une ligne :

| #   | Fichier:ligne | Structure détectée | Ressource | Fréquence | Avant | Après | Gain | Corrigé ? |
| --- | ------------- | ------------------ | --------- | --------- | ----- | ----- | ---- | --------- |

Puis :

- **Coût de l'analyse :** jetons lus (taille des fichiers lus ÷ 4, plus le skill) + jetons écrits (correctifs et rapport). Indiquer la méthode d'estimation.
- **Bilan :** gain par usage × nombre d'usages attendus, comparé au coût unique de l'analyse. Dire franchement quand le gain ne vaut pas la correction.
- **Non corrigé :** les trouvailles écartées, et pourquoi (gain trop faible, risque trop grand).

## Erreurs courantes

| Erreur                                               | À faire                                                                                                 |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Optimiser du code exécuté une seule fois             | Multiplier par la fréquence d'abord ; s'il ne se répète pas, l'écarter.                                 |
| Annoncer un gain sans mesure                         | Pas de chiffre avant/après reproductible = pas de gain annoncé.                                         |
| « Optimiser » en changeant ce que voit l'utilisateur | Le comportement visible ne change pas ; les tests existants restent verts.                              |
| Lire tout le dépôt « pour être sûr »                 | Rechercher d'abord (`grep`), puis lire seulement les fichiers qui ressortent : c'est le coût en jetons. |
| Oublier le coût de l'IA elle-même                    | Un appel IA évité (cache, réponse sans IA) est souvent le plus gros gain.                               |
