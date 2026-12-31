# 2. Modifier le contenu

**Règle absolue : on ne modifie jamais les fichiers `.html`.** Ils sont
regénérés — et donc écrasés — à chaque build. Tout se passe dans `content/`.

---

## Changer un texte de formation

Ouvrez le fichier de la formation, par exemple
`content/formations/leapfrog-geo.md`. Il a deux parties.

### La partie du haut : les données

Entre les deux lignes `---`, du JSON :

```json
{
  "id": "leapfrog-geo",
  "nom": "Leapfrog Geo — modélisation géologique 3D",
  "nomCourt": "Leapfrog Geo",
  "categorie": "Logiciels miniers",
  "resume": "Construire un modèle géologique 3D implicite…",
  "accroche": "Vos sondages deviennent un gisement en trois dimensions.",
  "phare": true,
  "nouveau": true,
  "prixMin": 20000,
  "prixMax": 65000,
  "statutPrix": "ferme",
  "duree": "à votre rythme"
}
```

C'est du JSON strict : **chaque texte entre guillemets doubles, une virgule
entre chaque ligne, pas de virgule après la dernière.** Si vous vous trompez,
le build s'arrête et vous dit à quelle ligne.

### La partie du bas : les textes

Après le second `---`, du Markdown structuré par des titres :

```markdown
## Problème

Le texte du problème.

## Programme

### Module 1 — Prise en main

**Objectif :** une phrase.

Le contenu de la séance.

**Livrable :** ce que la personne produit.
```

Les titres `##` sont **des étiquettes reconnues par le moteur**. Ne les
renommez pas et n'en supprimez aucun : le build refusera de passer si une
section obligatoire manque.

| Titre `##` | Ce qu'il devient sur la page |
|---|---|
| `## Problème` | Section « Le problème » |
| `## Promesse` | Section « Ce que vous saurez faire en sortant » |
| `## Licence` | Bloc « Le logiciel » (facultatif) |
| `## Public` | Liste « Pour qui » |
| `## Prérequis` | Liste « Ce qu'il faut avoir » |
| `## Acquis` | Liste « Vos acquis, un par un » |
| `## Programme` | Accordéon « Le programme » : un `###` par module |
| `## Fil rouge` | Encadré « Le fil rouge », à côté du programme |
| `## Preuves` | Cartes « Pourquoi nous faire confiance » |
| `## Différenciateurs` | Liste « Ce qui nous distingue » |
| `## FAQ` | Accordéon « Vos questions » : un `###` par question |

### La mise en forme disponible

| Vous écrivez | Résultat |
|---|---|
| `**texte**` | **gras** |
| `*texte*` | *italique* |
| `` `code` `` | `code` |
| `[libellé](https://…)` | un lien |
| `- item` | une puce |
| `> texte` | une citation encadrée |

Les tableaux, les images et le HTML brut **ne sont pas gérés** — c'est
volontaire, pour que le contenu reste simple et que le rendu reste maîtrisé.

---

## Changer un tarif

Dans le front matter :

```json
"prix": 250000,
"statutPrix": "ferme",
```

Le champ `statutPrix` commande tout :

| Valeur | Ce que le site affiche |
|---|---|
| `"ferme"` | Le montant réel, par exemple « 250 000 FCFA » |
| `"propose"` | « Tarif sur demande » — **le montant reste caché** |
| `"aDefinir"` | « Tarif sur demande » |
| `"devis"` | « Sur devis » |

> **C'est le garde-fou tarifaire de CSA.** Tant qu'un tarif est marqué
> `"propose"`, il ne peut pas fuiter, même s'il figure dans le fichier. Un
> contrôle vérifie en plus qu'aucun montant interdit n'apparaît dans le HTML
> publié — voir `npm run check`.

Pour publier un tarif validé par la direction : passez `statutPrix` de
`"propose"` à `"ferme"`, rien d'autre.

### Les formules Classique / Premium

```json
"formules": [
  {
    "nom": "Classique",
    "prix": 20000,
    "prixUsd": 30,
    "resume": "Pour apprendre seul, à son rythme.",
    "inclus": ["Accès aux vidéos", "Données d'exercices"],
    "exclus": ["Accompagnement", "Attestation"]
  },
  {
    "nom": "Premium",
    "prix": 65000,
    "prixUsd": 100,
    "recommande": true,
    "resume": "Pour être suivi et repartir avec une attestation.",
    "inclus": ["Tout le Classique", "Accompagnement", "Attestation"],
    "exclus": []
  }
]
```

Un test vérifie que Premium coûte plus cher, inclut davantage, et porte
`"recommande": true`.

---

## Annoncer la prochaine session

Dans le front matter :

```json
"prochaineSession": "2026-11-15",
```

La date s'écrit `AAAA-MM-JJ`. Le site calcule le jour de la semaine et affiche
« dimanche 15 novembre 2026 » en haut et en bas de la fiche, ainsi que sur sa
carte dans le catalogue. Une date impossible arrête le build.

> **Une date passée ne s'affiche plus :** le site la retire de lui-même, même
> sans nouvelle mise en ligne. Pensez tout de même à écrire la suivante.

---

## Ajouter une formation

```bash
npm run nouvelle-formation -- estimation-souterraine
```

Cela crée `content/formations/estimation-souterraine.md` avec toutes les
sections et des indications de rédaction. Remplissez-le, puis :

```bash
npm run build
```

Le rapport du build vous dira ce qui manque encore. Pensez ensuite à :

1. **La ranger dans une famille** : `content/parcours.json`, clé `familles`.
   C'est la famille qui donne sa couleur à la fiche, et sa place au catalogue.
2. **Déposer son image** : `public/images/formations/estimation-souterraine.webp`
   et la décrire dans `content/parcours.json`, clé `images`
   (voir [3. Images](03-images.md))
3. **Mettre à jour le compteur** dans `content/site.json` :
   ```json
   { "valeur": "22", "libelle": "formations au catalogue", "detail": "…" }
   ```
   Si vous l'oubliez, le build vous prévient : il recompte à chaque fois.
4. **Lui donner une démonstration**, si le sujet s'y prête : voir
   [5. Architecture](05-architecture.md). Sans démonstration, la section
   « À vous de jouer » n'apparaît pas, et la fiche reste complète.

### La pastille « Nouveau »

`"nouveau": true` marque une formation récente. La pastille ne s'affiche que
si **moins d'un tiers du catalogue** la porte : au-delà, elle ne dit plus rien
et disparaît partout. Pour la faire revenir, passez `"nouveau"` à `false` sur
les formations les plus anciennes.

---

## Changer les familles, les parcours par métier, les logiciels

Tout est dans `content/parcours.json` :

| Clé | Ce qu'elle commande |
|---|---|
| `familles` | les six familles, leurs formations et l'ordre du catalogue |
| `metiers` | « Quel est votre métier ? » : le chemin conseillé à chaque profil |
| `etapes` | les six étapes de la maquette de mine, sur l'accueil |
| `logiciels` | le tableau des outils enseignés |
| `images` | la description de chaque image de formation |

On n'y écrit que des identifiants de formation (`leapfrog-geo`). Un identifiant
mal recopié fait échouer les tests, avec le nom fautif.

---

## Modifier les chiffres, les contacts, les piliers

Tout est dans `content/site.json` : le numéro WhatsApp, l'e-mail, le nom de
domaine, les quatre piliers, le bandeau de chiffres, la liste des pays et des
profils du formulaire.

---

## Modifier ou ajouter un formateur

Les profils sont dans `content/formateur.json`, un bloc par personne. Chacun
s'affiche deux fois : en entier sur la page `formateurs.html`, et en carte
courte sur l'accueil et la page À propos.

| Clé | Ce qu'on y met |
|---|---|
| `id` | l'adresse du profil : `ngueyap-ambani` donne `formateurs.html#ngueyap-ambani` |
| `photo` | le portrait, sans extension : `brand/formateur` |
| `famille` | la couleur du profil, parmi celles de `parcours.json` |
| `resume` | la phrase de la carte courte |
| `presentation` | les paragraphes du profil ; le premier s'affiche en grand |
| `parcours` | postes et diplômes, **du plus récent au plus ancien** ; facultatif si `domaines` est rempli |
| `domaines` | ce que la personne sait faire, avec une icône de `src/components/icones.mjs` ; facultatif |
| `travaux` | livres, mémoires, guides et conférences (`genre` : `livre`, `recherche` ou `conference`) |
| `certificats`, `logiciels` | des listes simples ; une liste vide masque les certificats |
| `enseigne` | les identifiants des formations données |

**Un nouveau portrait** : deux fichiers dans `public/images/brand/`,
`nom.webp` (640 × 800 px) et `nom-carte.webp` (400 × 500 px).

> **Le dépôt est public.** Ni téléphone, ni e-mail personnel, ni date de
> naissance dans ce fichier : un test le vérifie. Les diplômes et les certificats
> se recopient du CV, sans les embellir : un mémoire de Master n'est pas une
> thèse, un stage n'est pas un poste.

---

## Ajouter un témoignage

Les messages d'apprenants sont dans `content/temoignages.json`. Chacun paraît
sur l'accueil, avant les avis des lecteurs de guides, et sur la page de la
formation suivie, nulle part ailleurs. Une liste vide n'affiche rien.

Un message se recopie mot pour mot : on peut le couper (la formule de
politesse, par exemple), jamais le reformuler.

```json
[
  {
    "texte": "…",
    "formation": "isatis-neo",
    "pays": "Côte d'Ivoire",
    "codePays": "CI",
    "profil": "Géologue d'exploration",
    "date": "2026-12-31",
    "source": "whatsapp"
  }
]
```

- `formation` : l'identifiant de la formation, comme dans `content/formations/` ;
- `pays`, `codePays` et `profil` sont facultatifs : sans eux, le site écrit
  « Un apprenant » ;
- `date` : le jour où CSA a reçu ou transmis le message ;
- `source` : `e-mail`, `whatsapp`, `formulaire` ou `message` (canal inconnu).

> **Règle de confidentialité CSA :** jamais le nom d'un apprenant, ni ses
> initiales, son e-mail ou son numéro. Le dépôt est public : tout autre champ
> fait échouer la construction du site. Qui a écrit quel message : dans le
> dossier interne `Strategie_Marketing/Temoignages_Formations.md`.

---

## Ajouter un guide pratique ou un avis de lecteur

Les guides pratiques vendus sur la boutique Chariow, et les avis de leurs
lecteurs, sont dans `content/guides.json`. Ils s'affichent sur la page
`guides.html` et dans la section « Guides pratiques » de l'accueil. Ce ne
sont pas des témoignages de formation : ils ne vont pas dans
`temoignages.json`, sinon ils apparaîtraient sur les pages des formations.

**Un avis de lecteur** se recopie mot pour mot, fautes de frappe comprises :
on peut le couper, jamais le reformuler.

```json
{
  "texte": "C'est un très bon document",
  "guides": ["datamine"],
  "pays": "Guinée",
  "codePays": "GN",
  "profil": "Géologue",
  "date": "2026-11-23",
  "source": "e-mail"
}
```

- `guides` : le ou les guides cités (`datamine`, `leapfrog`, `oasis-montaj`) ;
- `codePays` : deux lettres majuscules, affichées dans la pastille ;
- `profil` : `""` quand on ne le connaît pas ;
- `source` : `e-mail`, `boutique` ou `whatsapp`.

> **Le dépôt est public.** Aucun nom, aucune adresse e-mail, aucun numéro de
> lecteur dans ce fichier : le build refuse tout autre champ, et un test
> vérifie qu'aucun texte ne contient d'adresse ni de numéro. Qui a écrit quel
> avis se note dans le dossier interne de CSA.

**Un nouveau guide** : copier une entrée existante de `guides`, déposer sa
couverture dans `public/images/guides/` (`.webp`, 600 × 848 px), et
renseigner en particulier :

- `prix` : le montant de la boutique, en nombre (`1999`). À changer ici le
  jour où il change sur Chariow ;
- `lien` : l'adresse du produit (`https://yazrojes.mychariow.shop/prd_…`) ;
- `formation` : l'identifiant de la formation accompagnée qui lui répond.

---

## Nommer un client institutionnel

`content/references.json` :

```json
{
  "nom": "Complexe Bilingue École Pépite d'Or",
  "accord": true
}
```

Tant que `"accord": false`, le site affiche « Groupe scolaire (nom communiqué
sur accord) » à la place du nom. C'est automatique.

---

Suite : [3. Images](03-images.md)
