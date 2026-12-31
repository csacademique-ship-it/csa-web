---
{
  "id": "geostatistique-ia-hydrogeologie",
  "nom": "Géostatistique et intelligence artificielle sous R, appliquées à l'hydrogéologie",
  "nomCourt": "Géostatistique & IA — Hydrogéologie",
  "categorie": "Hydrogéologie",
  "resume": "Cartographier une nappe, estimer une contamination et quantifier le risque — avec des méthodes que vous pourrez défendre.",
  "accroche": "Entre deux forages, que vaut vraiment votre carte de la nappe ?",
  "phare": false,
  "nouveau": true,
  "image": "hydrogeologie",
  "prix": 150000,
  "statutPrix": "ferme",
  "paiement": "à régler selon les modalités convenues à l'inscription",
  "duree": "1 mois",
  "seances": "3 séances par semaine",
  "format": "100 % en ligne (Zoom / Google Meet / WhatsApp)",
  "outils": "R, RStudio, gstat, automap, sf, tidyverse, QGIS — **tous gratuits**"
}
---

## Problème

Un réseau de suivi compte quelques dizaines de piézomètres. Entre eux, il n'y a aucune mesure — et c'est pourtant là qu'on vous demande de dire où passe la nappe, où la teneur en nitrates dépasse la norme, et quelle zone d'un aquifère risque d'être contaminée. Une carte tracée à la main ou par une interpolation par défaut ne dit rien de sa propre fiabilité.

## Promesse

Produire des cartes hydrogéologiques **assorties de leur incertitude**, et utiliser l'intelligence artificielle là où elle améliore réellement l'estimation — pas comme un habillage.

## Public

- Hydrogéologues et géologues
- Ingénieurs en environnement et en génie de l'eau
- Bureaux d'études, ONG et services techniques de l'hydraulique
- Chercheurs et doctorants en sciences de l'eau
- Data analysts travaillant sur des données environnementales

## Prérequis

- Bases de statistiques : moyenne, écart-type, corrélation
- Notions d'hydrogéologie : nappe, piézométrie, qualité de l'eau
- Aucune expérience de R requise — le logiciel est enseigné dès le premier module
- Un ordinateur et une connexion internet stable pendant les séances

## Acquis

- Préparer et contrôler une base de données piézométriques sous R
- Détecter et traiter les valeurs aberrantes
- Visualiser les tendances spatiales et temporelles d'un réseau de forages
- Calculer, ajuster et interpréter un variogramme, y compris son anisotropie
- Cartographier par krigeage ordinaire, universel et co-krigeage
- Valider une estimation par validation croisée et mesurer son incertitude
- Produire des cartes d'isopièzes et de concentration sous R et QGIS
- Simuler plusieurs réalisations pour quantifier le risque
- Appliquer Random Forest, SVM et réseaux de neurones à la qualité de l'eau
- Automatiser un rapport complet avec R Markdown

## Programme

### Module 1 — Géostatistique, IA et prise en main de R

**Objectif :** installer son environnement et préparer ses données.

Principes de la géostatistique et de la data science environnementale · RStudio et packages essentiels (sp, sf, gstat, raster, tidyverse) · apprentissage supervisé et non supervisé · import et préparation des données hydrogéologiques.

**Cas pratique :** préparation et visualisation d'une base de données piézométriques.

### Module 2 — Analyse exploratoire et visualisation

**Objectif :** comprendre les données avant de modéliser.

Statistiques descriptives, histogrammes, boîtes à moustaches, corrélations · valeurs aberrantes · tendances spatiales et temporelles (ggplot2, leaflet, sf) · clustering et détection automatique d'anomalies.

**Cas pratique :** exploration d'un réseau de forages régionaux.

### Module 3 — Variabilité spatiale

**Objectif :** mesurer comment une variable hydrogéologique change avec la distance.

Théorie du variogramme · calcul et ajustement automatique avec gstat et automap · analyse directionnelle, anisotropie et portée · apprentissage du modèle variographique à partir de données historiques.

**Cas pratique :** variabilité spatiale des niveaux d'eau.

### Module 4 — Estimation et cartographie

**Objectif :** produire une carte et savoir ce qu'elle vaut.

Krigeage ordinaire, universel, co-krigeage et krigeage assisté par machine learning · validation croisée et mesure d'incertitude · cartes d'isopièzes et de concentration sous R et QGIS · interprétation hydrogéologique.

**Cas pratique :** estimation des nitrates par krigeage et IA.

### Module 5 — Simulation et évaluation du risque

**Objectif :** passer d'une carte unique à une mesure du risque.

Simulation gaussienne séquentielle et simulation indicatrice · réalisations multiples et incertitude · prévision de la qualité de l'eau · évaluation du risque par Random Forest, SVM et réseaux de neurones.

**Cas pratique :** risque de contamination d'un aquifère.

### Module 6 — Projet final intégrateur

**Objectif :** mener une étude complète, seul, de bout en bout.

Nettoyage et préparation · analyse exploratoire et modélisation · estimation, simulation et interprétation · rapport automatisé sous R Markdown · soutenance en ligne avec discussion technique.

## Fil rouge

Chaque module s'appuie sur le précédent : la base piézométrique préparée au module 1 est explorée au module 2, modélisée au module 3, cartographiée au module 4 et soumise à l'analyse de risque au module 5. Le projet final reprend toute la chaîne sur un cas complet, et c'est sa soutenance qui ouvre droit à l'attestation.

## Preuves

### Déjà dispensée

Une première session s'est tenue en septembre 2026 avec deux professionnels tchadiens, en suivi personnalisé.

### Un formateur géostatisticien

Ing. NGUEYAP AMBANI Augustin Serge, diplômé de l'EGEM en géostatistique appliquée. Son mémoire de Master recherche, soutenu en 2025 et noté A+, porte sur la modélisation géostatistique des éléments traces métalliques et l'impact des distributions non gaussiennes. [Lire son profil](../formateurs.html#ngueyap-ambani)

## Différenciateurs

- **L'incertitude fait partie du livrable**, pas une note de bas de page
- **IA et géostatistique confrontées**, pour savoir quand l'une surpasse l'autre
- **Outils entièrement gratuits** — aucune licence à acheter
- **Petits effectifs** et suivi personnalisé
- **Attestation sur projet soutenu**, pas sur présence

## FAQ

### Je n'ai jamais utilisé R. Puis-je suivre ?

Oui. Le module 1 part de l'installation et des premières lignes de code. Il suffit d'être à l'aise avec un ordinateur et d'avoir des bases de statistiques.

### Faut-il acheter un logiciel ?

Non. R, RStudio, les packages utilisés et QGIS sont gratuits et légaux. Vous gardez tout à la fin de la formation.

### Quelle différence avec le parcours Data Analyse & Géostatistique R/Python ?

Le parcours R/Python est un programme long, construit sur un gisement minier et l'estimation des ressources. Celui-ci est plus court, entièrement consacré à **l'eau souterraine** — niveaux de nappe, qualité, contamination — et travaille uniquement sous R.

### Quel lien avec la formation RockWorks ?

RockWorks sert à modéliser et représenter la géologie et la nappe. Cette formation apprend à **estimer et prévoir** entre les points de mesure. Les deux se complètent.
