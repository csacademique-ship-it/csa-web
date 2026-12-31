---
{
  "id": "aeromagnetisme-oasis-montaj",
  "nom": "Traitement et interprétation des données aéromagnétiques sous Oasis Montaj",
  "nomCourt": "Aéromagnétisme — Oasis Montaj",
  "categorie": "Géophysique",
  "resume": "Un levé aéromagnétique complet traité dans Oasis montaj, en 12 modules : de la grille brute au modèle géologique.",
  "accroche": "De la grille brute au modèle géologique.",
  "phare": false,
  "nouveau": true,
  "image": "magnetique",
  "prix": 175000,
  "statutPrix": "ferme",
  "paiement": "paiement en deux fois possible : 60 % avant le démarrage, 40 % à mi-parcours",
  "prochaineSession": "2026-11-15",
  "duree": "5 semaines",
  "seances": "15 séances",
  "format": "100 % en ligne, séances en direct et vidéos des séances",
  "outils": "Oasis montaj (Seequent) · ArcGIS pour les linéaments"
}
---

## Problème

Une carte d'anomalies magnétiques n'est pas une carte géologique. Entre les deux, il y a une chaîne de traitements dont **chaque étape peut créer des structures qui n'existent pas**. Le risque réel : un linéament bien net qui n'est qu'un artefact, interprété comme une faille, et sur lequel on implante une campagne de sondage.

## Promesse

Traiter un levé aéromagnétique complet, **de la grille brute au modèle géologique**, et savoir ce que chaque filtre fait vraiment au signal — donc quand il ne faut pas s'y fier.

## Licence

Oasis Montaj est un logiciel propriétaire de Seequent et **CSA ne fournit pas de licence**. Le cas le plus fréquent et le plus simple : vous suivez sur le poste de votre employeur. Il existe aussi des licences académiques. La version Viewer gratuite ne permet pas les traitements — dans ce cas, nous vous le disons franchement, la formation ne vous apporterait qu'une valeur partielle. **Parlons-en avant tout paiement.**

## Public

- Géophysiciens d'exploration
- Géologues chargés de l'interprétation régionale
- **Services géologiques nationaux**
- Compagnies minières et juniors d'exploration
- Bureaux d'études et consultants
- Étudiants de master et doctorants en géosciences

## Prérequis

- Notions de géologie structurale : failles, plis, socle, couverture
- Notions de base sur les méthodes potentielles — les fondamentaux sont repris
- Aisance générale sous Windows — aucune programmation requise
- Ordinateur sous **Windows** (Oasis Montaj n'existe ni sous macOS ni sous Linux), 8 Go de RAM

## Acquis

- Importer un levé, choisir le bon système de coordonnées et mettre les données en grille
- Calculer le champ de référence IGRF et le champ d'anomalie, sans les deux erreurs de réglage classiques
- Habiller une carte prête à diffuser : cadre, coordonnées, échelle, légende
- Appliquer la réduction à l'équateur magnétique et savoir pourquoi, à basse latitude
- Séparer régional et résiduel par prolongement vers le haut, en justifiant le niveau retenu
- Comparer dérivées, gradient horizontal total, signal analytique et dérivée de tilt
- Extraire les linéaments et les confronter à la carte géologique sous SIG
- Estimer la profondeur des sources par déconvolution d'Euler et par SPI
- Croiser toutes les cartes pour construire un schéma géologique et retenir des zones cibles

## Programme

### Partie 1 — Les données et la grille (modules 01 à 04)

**01** Préparer et importer les données de vol · **02** Coordonnées (WGS 84, UTM) et mise en grille par courbure minimale · **03** Correction IGRF et champ d'anomalie · **04** Habiller et mettre en page une carte.

### Partie 2 — Transformer le champ (modules 05 à 07)

**05** Réduction à l'équateur magnétique — pourquoi pas la réduction au pôle à basse latitude · **06** Prolongement vers le haut, de 1 000 à 4 000 m, et comment vérifier qu'un filtre a bien agi · **07** Séparation régional / résiduel.

### Partie 3 — Détecter les contacts (modules 08 et 09)

**08** Dérivées horizontales et verticale, gradient horizontal total · **09** Amplitude du signal analytique et dérivée de tilt.

### Partie 4 — Structures et profondeurs (modules 10 et 11)

**10** Extraction des linéaments : export GeoTIFF, numérisation sous ArcGIS, superposition à la carte géologique · **11** Profondeur des sources : déconvolution d'Euler 3D (indice structural, fenêtre) et Source Parameter Imaging.

### Partie 5 — Interpréter (module 12)

**12** Lire et croiser toutes les cartes, construire le schéma géologique, retenir les zones cibles.

## Fil rouge

Un **levé d'école de 20 541 mesures sur 30 × 30 km**, construit sur le secteur de Nanga-Eboko avec les paramètres du levé national de 1970 (lignes de vol espacées de 750 m, vol à 235 m). Il est traité du début à la fin, jusqu'à la carte des zones cibles. Les apprenants disposant des données de leur propre zone sont encouragés à les utiliser.

## Preuves

### Une compétence rare, sur une donnée déjà disponible

Les levés aéromagnétiques nationaux existent dans la plupart des pays d'Afrique de l'Ouest et centrale. Ils sont souvent sous-exploités faute de compétences internes. C'est un gisement de valeur qui ne demande aucun nouvel investissement de terrain.

### Un levé à vérité connue

Le levé d'école est simulé : la position et la profondeur de chaque source magnétique sont connues. Vous interprétez, puis vous comparez à la réponse — ce qu'aucun levé réel ne permet.

### La formation insiste sur les artefacts

Réduction à basse latitude, choix du niveau de séparation, lecture critique des solutions d'Euler : ce sont les endroits où l'on fabrique des structures imaginaires. Ils sont traités comme tels.

### Votre formateur

Ing. BEKONO MVINDI Ronald Wilfried, ingénieur géologue des mines diplômé de l'EGEM. Son mémoire de Master recherche porte sur la prospection aéromagnétique des formations ferrifères du Sud-Ouest d'Ebolowa. [Lire son profil](../formateurs.html#bekono-mvindi)

## Différenciateurs

- **Vérité connue** — vous savez si votre interprétation est juste
- **Une chaîne complète** — un seul levé, de la grille brute au modèle géologique
- **En français** — la documentation Oasis Montaj est anglophone
- **Format intra-institution** possible pour les services géologiques

## FAQ

### Je n'ai pas de licence Oasis Montaj. Puis-je suivre ?

Parlons-en avant l'inscription. Si vous n'avez aucun accès au logiciel, nous vous le dirons franchement : la formation ne vous apporterait qu'une valeur partielle. Nous préférons perdre une inscription plutôt que vous laisser payer pour quelque chose que vous ne pourrez pas pratiquer.

### Puis-je payer en deux fois ?

Oui : 60 % avant le démarrage, 40 % à mi-parcours, au tarif de 175 000 FCFA.

### Faut-il être géophysicien ?

Non. Des notions de géologie structurale et de méthodes potentielles suffisent — les fondamentaux sont repris.

### Peut-on organiser une session pour notre service ?

Oui, et c'est le format que nous recommandons pour les services géologiques. Session dédiée pour un groupe de 6 à 12 personnes, tarif de groupe sur devis.
