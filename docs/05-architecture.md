# 5. Architecture

Pour qui veut modifier le moteur, pas seulement le contenu.

---

## Le principe

Un générateur de site statique écrit à la main, en JavaScript natif, **sans
aucune dépendance**.

```
content/*.md + content/*.json
        │
        ├── src/lib/frontmatter.mjs   sépare JSON / Markdown, découpe en sections
        ├── src/lib/content.mjs       charge, valide, trie, regroupe
        ├── src/lib/markdown.mjs      rend le Markdown en HTML
        ├── src/lib/format.mjs        applique les règles de tarif
        ├── src/lib/parcours.mjs      familles, métiers, formations voisines
        ├── src/lib/typo.mjs          espaces insécables et guillemets français
        │
        ├── src/components/*.mjs      fragments réutilisables
        ├── src/pages/*.mjs           une fonction par type de page
        │
        └── src/build.mjs             orchestre, écrit dist/, contrôle
                 │
              dist/  →  Netlify
```

## Pourquoi zéro dépendance

Un site de 31 pages qui change quelques fois par an n'a pas besoin d'un
écosystème de 300 paquets. Les conséquences concrètes :

- **`git clone` puis `npm run build` fonctionne**, sans `npm install`
- Aucune alerte de sécurité npm à traiter
- Aucune version de framework à migrer dans deux ans
- Le build prend moins d'une seconde
- Le code entier tient en un après-midi de lecture

Le prix à payer : le rendu Markdown est volontairement limité (pas de
tableaux, pas d'images dans le corps). C'est un arbitrage assumé.

---

## Le format de contenu

Chaque formation est un fichier Markdown avec **front matter JSON** :

```markdown
---
{ "id": "leapfrog-geo", "nom": "…", "statutPrix": "ferme" }
---

## Problème
…
```

**Pourquoi du JSON et pas du YAML ?** Le YAML a une grammaire pleine de cas
particuliers ; l'analyser correctement demande une bibliothèque. Le JSON a
une grammaire sans ambiguïté, `JSON.parse` est intégré à Node, et il indique
la ligne exacte d'une erreur. Hugo accepte d'ailleurs officiellement le front
matter JSON.

Le corps est découpé par convention :

- `##` → une section (`Problème`, `Programme`, `FAQ`…)
- `###` à l'intérieur de `Programme` ou `FAQ` → un module, une question
- `-` à l'intérieur de `Acquis`, `Public`… → un item de liste

`src/lib/frontmatter.mjs` fait ce découpage ; `src/lib/content.mjs` vérifie
que toutes les sections obligatoires sont là et **refuse de construire** si
l'une manque.

---

## Les règles métier, et où elles vivent

| Règle | Fichier | Test qui la protège |
|---|---|---|
| Un tarif non ferme n'est jamais publié | `src/lib/format.mjs` → `prixAffiche` | `tests/lib.test.mjs`, `tests/contenu.test.mjs`, `scripts/check.mjs` |
| Une référence sans accord écrit reste anonyme | `src/pages/institutionnelles.mjs` | `tests/contenu.test.mjs` |
| Le nombre de formations est recompté | `src/build.mjs` → `controles` | `tests/contenu.test.mjs` |
| Un logiciel propriétaire déclare l'absence de licence | contenu | `tests/contenu.test.mjs` |
| Aucun témoignage fabriqué, aucun nom d'apprenant | `src/lib/content.mjs` refuse tout champ de personne | `tests/contenu.test.mjs` |
| Une date de session passée ne s'affiche plus | `src/components/blocs.mjs` → `sessionAVenir` | `assets/js/csa.js` la retire aussi dans le navigateur |
| Chaque formation a une famille et une image à elle | `content/parcours.json` | `tests/parcours.test.mjs` |

Ces règles sont vérifiées à trois endroits — au build, au contrôle, et par
les tests. C'est délibéré : une seule barrière finit toujours par céder.

---

## L'ordre d'affichage des formations

Le **catalogue** suit `content/parcours.json` : famille par famille, dans
l'ordre où les formations y sont écrites.

Ailleurs (accueil, formulaire), `src/lib/content.mjs` trie ainsi :

1. les formations **phares et nouvelles**
2. les formations **phares**
3. les **nouvelles**
4. le reste

puis par ordre alphabétique du nom court, en français. Le tri est
**déterministe** : deux builds successifs produisent exactement le même HTML,
ce qui rend les différences Git lisibles.

Le regroupement par catégorie suit l'ordre d'apparition dans cette liste
triée — pas un ordre codé en dur.

---

## Les images

`src/components/image.mjs` cherche, au moment du build,
`public/images/formations/<id>.<ext>` parmi les extensions acceptées. S'il ne
trouve rien, il rend un bloc `.visuel-attente` — jamais une balise `<img>`
cassée.

Conséquence : **ajouter une image ne demande aucune modification de code.**
On dépose le fichier, on reconstruit.

La largeur et la hauteur sont lues dans l'en-tête du fichier WebP et écrites
dans la page : le texte ne saute pas pendant le chargement. Quand la version
`-carte` existe, `srcset` laisse le téléphone ne charger que la petite.

---

## Le CSS

Un seul fichier, `public/assets/css/csa.css`, organisé en 13 sections
numérotées et commentées. Variables CSS en tête pour la palette et les
espacements. Pas de préprocesseur, pas de build CSS : ce qu'on lit est ce qui
part en production.

**Une couleur par famille.** L'attribut `data-f` posé sur une page, une carte
ou une section change ses variables `--c`, `--cf`, `--cp`… (section 2 du
fichier). Pour une nouvelle famille : une ligne `[data-f=…]` ici, une entrée
dans `content/parcours.json`.

**Deux polices**, hébergées avec le site dans `public/fonts/` : aucune requête
vers un tiers. Elles sont allégées aux caractères du français ; si un signe
rare s'affiche dans une autre police, c'est qu'il n'y figure pas.

La palette vient de `CSA_Charte_Couleurs.html`, dérivée des logos officiels.

> **Décidé le 12 octobre 2026 : plus d'orange chez CSA.** Navy #0D2B6B, bleu
> #2B91D4, vert WhatsApp #25D366. Le site y ajoute un jaune minerai #FFDF12
> pour les actions et les prix, et une couleur par famille. Un test refuse
> tout orange dans la feuille de style.

---

## Le JavaScript client

Aucun framework, aucune bibliothèque. Chaque page ne charge que ce qui lui
sert :

| Fichier | Rôle | Où |
|---|---|---|
| `assets/js/csa.js` | menu, accordéons, filtres du catalogue, galerie, préselection `?f=leapfrog-geo`, envoi du formulaire | partout |
| `assets/js/mine.js` | la maquette de mine en 3D (WebGL) | accueil |
| `assets/js/demo.js` | les outils communs des démonstrations | accueil et fiches |
| `assets/js/demos/<nom>.js` | une démonstration | la fiche concernée |

**Sans JavaScript, tout reste lisible** : les textes, les images, les tarifs et
les liens sont dans le HTML. Sans WebGL, une image fixe remplace la maquette.
Si le visiteur a demandé moins de mouvement dans son système, rien ne bouge
tout seul.

La configuration (URL du formulaire, numéro WhatsApp) est injectée par le
build dans `assets/js/config.js`, chargé avant. Ainsi, **aucune donnée n'est
dupliquée** entre `content/site.json` et le JavaScript.

---

## Les démonstrations

Chaque formation a la sienne : une petite expérience à manipuler, liée à ce
qu'on y apprend. Toutes les données sont **simulées, et le cadre le dit**.

- `src/components/demo.mjs` : la liste. Pour chaque formation, le script, le
  titre, le texte et la note ;
- `public/assets/js/demos/<nom>.js` : le script, qui appelle
  `CSADemo.ajouter('<nom>', (A) => { … })`. `A` donne la toile (`A.toile`), les
  réglages (`A.curseur`, `A.bascules`, `A.choix`), les mesures (`A.mesures`) et
  la phrase qui commente le résultat (`A.phrase`).

Pour en écrire une nouvelle, partez de `coupure.js`, l'une des plus courtes.
Trois règles : pas de donnée réelle, une phrase qui explique ce que l'on vient
de changer, et tout doit pouvoir se faire au clavier.

---

## Ajouter un type de page

1. Écrivez une fonction dans `src/pages/`, qui reçoit `contenu` et retourne
   du HTML via `page({...})` de `src/components/layout.mjs`
2. Appelez-la depuis `src/build.mjs` avec `ecrire(fichiers, 'ma-page.html', …)`
3. Ajoutez-la au tableau `urls` de la fonction `sitemap`
4. Si elle doit figurer dans le menu, complétez `NAV` dans `layout.mjs`

---

## Les contrôles de `npm run check`

`scripts/check.mjs` lit `dist/` et vérifie :

1. l'équilibrage des balises (pile d'ouverture/fermeture, balises vides gérées)
2. les liens internes — en retirant `?requête` et `#ancre`
3. les ancres internes (`#id` existant réellement)
4. `lang`, `<title>`, meta description, un seul `<h1>`
5. `alt` sur toutes les images, `rel="noopener"` sur tout `target="_blank"`
6. qu'aucun montant marqué non ferme n'apparaît dans le HTML

Il sort en code 1 dès la première anomalie, pour que la CI échoue.

---

## Historique

Ce projet remplace un générateur Python (`Site_Web_Tunnel_Vente/`) où contenu
et code vivaient dans le même fichier. Le script
`scripts/migrate-from-legacy.py` a produit les fichiers de `content/` et est
conservé comme trace de la conversion.
