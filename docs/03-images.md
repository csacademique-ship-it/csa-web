# 3. Les images

Chaque formation a **sa propre image**, qui montre ce qu'on y fait : des filons
entre des sondages pour Leapfrog Geo, des phases de fosse pour la
planification, une ellipse de recherche autour d'un bloc pour ISATIS NEO…

Elles ont été construites en trois dimensions pour CSA en décembre 2026, toutes
dans le même style : même lumière, même angle, **fond transparent**. La couleur
derrière l'image est celle de la famille de la formation ; la page s'en charge.

---

## Les trois fichiers d'une formation

| Fichier | Où il sert | Format |
|---|---|---|
| `public/images/formations/<id>.webp` | le haut de la fiche, sur ordinateur | 1200 px de large, moins de 200 Ko |
| `public/images/formations/<id>-carte.webp` | les cartes du catalogue, les téléphones | 720 px de large, moins de 110 Ko |
| `public/images/partage/<id>.jpg` | l'aperçu quand on envoie le lien sur WhatsApp, Facebook ou LinkedIn | 1200 × 630 px, moins de 300 Ko |

`<id>` est l'identifiant de la fiche : `leapfrog-geo`, `acp-rstudio`…

Le **texte de remplacement**, lu par les lecteurs d'écran et par Google, est
dans `content/parcours.json`, clé `images` :

```json
"qgis-pro": "Relief de l'Afrique en trois dimensions, avec une épingle sur le Cameroun"
```

Décrivez ce que l'on voit, pas ce que la formation promet.

### S'il manque un fichier

Rien ne casse :

- sans `-carte`, la grande image sert partout, plus lourde sur téléphone ;
- sans aucune image, un bloc à la couleur de la famille prend sa place, avec le
  nom de la formation ;
- sans image de partage, l'aperçu général `partage/csa.jpg` s'affiche.

Le rapport du build (`npm run build`) dit ce qui manque, formation par
formation. Un test refuse que **deux formations partagent la même image**.

### Remplacer une image

Déposez la nouvelle **sous le même nom**. Le build ajoute à chaque adresse une
empreinte du fichier (`qgis-pro.webp?v=1a2b3c4d`) : les visiteurs voient la
nouvelle image tout de suite, même s'ils avaient l'ancienne en mémoire. Seule la
vignette du formulaire d'inscription peut attendre un jour.

> Les fichiers `.svg` du même dossier sont les anciennes illustrations. Ils ne
> servent plus que de secours, si l'image d'une formation disparaissait.

---

## Donner une image à une nouvelle formation

**Le mieux : une image du même style.** Les outils de fabrication (scènes 3D,
détourage, aperçus de partage) sont dans le dossier `csa-web-2027-atelier`, à
côté de celui du site, avec leur mode d'emploi : `REPRISE.md`. Ils ne sont pas
dans ce dépôt.

**En attendant**, une photo ou une capture nette fait l'affaire. Elle doit
montrer le sujet de *cette* formation : c'est le premier reproche qu'un
visiteur fait à un catalogue. Passez-la par
[squoosh.app](https://squoosh.app), gratuit et sans installation :

- largeur : **1200 px**, puis **720 px** pour la version `-carte`
- format : **WebP**
- qualité : **75**

Beaucoup de visiteurs sont sur un réseau mobile : une page du site pèse
aujourd'hui moins de 400 Ko, images comprises. Gardons-la légère.

---

## Les aperçus de partage

Ils reprennent le titre, la couleur et l'image de la fiche. Après avoir changé
un titre, relancez-les depuis l'atelier : `node partage.mjs <id>` pour une
formation, `node partage.mjs` pour toutes.

WhatsApp et Facebook gardent l'ancien aperçu en mémoire quelque temps : c'est
normal, il se met à jour tout seul.

---

## Les autres images

| Dossier | Contenu |
|---|---|
| `public/images/decor/` | les illustrations des pages : maquette d'accueil, services, courbes de niveau, coupe du pied de page |
| `public/images/galerie/` | les photos de terrain, avec leurs légendes dans `content/galerie.json` |
| `public/images/guides/` | les couvertures des guides pratiques |
| `public/images/brand/` | le logo, l'icône d'onglet, les portraits des formateurs en deux tailles |

Pour les photos, deux règles qui ne changent pas :

- **accord des personnes photographiées** avant publication ;
- **aucun nom d'apprenant lisible**, sur une attestation comme sur un écran.

---

Suite : [4. Déploiement](04-deploiement.md)
