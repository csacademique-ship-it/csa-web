/**
 * Demonstrations interactives.
 *
 * Chaque formation a la sienne : une petite experience, liee a ce qu'on y
 * apprend, a manipuler dans la page. Le HTML ne contient que le cadre ; la
 * scene et les reglages sont construits par `public/assets/js/demos/<nom>.js`
 * quand le cadre approche de l'ecran. Toutes les donnees sont simulees, et
 * le cadre le dit.
 */

import { esc } from '../lib/html.mjs';

/** Demonstration de chaque formation : script, titre, texte et note. */
export const DEMOS = {
  'aeromagnetisme-oasis-montaj': {
    nom: 'aeromag',
    titre: 'Une même zone, six lectures',
    texte: 'Faites glisser la limite, puis changez la carte de droite. Chaque traitement répond à une question différente sur le sous-sol.',
    note: 'Levé simulé. Les cartes sont calculées dans votre navigateur, avec les filtres que la formation apprend à régler sous Oasis montaj.',
  },
  'qgis-pro': {
    nom: 'classes',
    titre: 'Mêmes données, trois cartes',
    texte: "Une carte dépend autant des classes choisies que des mesures. Changez la méthode, puis le nombre de classes, et regardez l'histogramme.",
  },
  'arcgis-10': {
    nom: 'couches',
    titre: 'Posez une question à la carte',
    texte: "Affichez les couches, puis élargissez la zone autour des rivières : la carte compte les sondages concernés.",
  },
  'google-earth-engine': {
    nom: 'temps',
    titre: 'Remontez le temps',
    texte: "Faites défiler les années. Le script change avec vous : c'est lui que l'on écrit pendant la formation.",
    note: 'Images simulées. En formation, vous travaillez sur les archives Landsat et Sentinel.',
  },
  'cartographie-predictive': {
    nom: 'predictive',
    titre: 'Pesez les indices, obtenez la carte',
    texte: 'Donnez plus ou moins de poids à chaque couche. La carte de probabilité se recalcule, et sa qualité se mesure sur les indices connus.',
  },
  'leapfrog-geo': {
    nom: 'implicite',
    titre: 'Ajoutez un sondage, le modèle se met à jour',
    texte: 'Touchez la surface pour forer. Le contact entre les roches se redessine aussitôt : c\'est tout l\'intérêt de la modélisation implicite.',
  },
  'leapfrog-geo-edge': {
    nom: 'classement',
    titre: 'Du sondage à la ressource classée',
    texte: "Suivez la chaîne étape par étape, puis resserrez ou élargissez la maille des sondages : la confiance change avec la distance.",
    note: "Données simulées. En pratique, la classification s'appuie aussi sur la qualité des données, la continuité et le jugement d'une personne compétente.",
  },
  'datamine-rm': {
    nom: 'domaines',
    titre: 'Avec ou sans domaines',
    texte: 'Deux minerais se touchent. Estimez-les ensemble, puis séparément, et regardez ce qui se passe au contact.',
  },
  'geovia-surpac': {
    nom: 'coupure',
    titre: 'Changez la teneur de coupure',
    texte: 'Déplacez la coupure : les blocs retenus, le tonnage et la teneur moyenne bougent ensemble, dans des sens opposés.',
    note: 'Gisement simulé. Tonnage et teneur sont exprimés en indices.',
  },
  'maptek-vulcan': {
    nom: 'coupes',
    titre: 'Des coupes au volume',
    texte: 'Faites avancer le plan de coupe le long du gisement. Les contours s\'enchaînent, le volume s\'additionne.',
  },
  'isatis-neo': {
    nom: 'variogramme',
    titre: 'Ajustez le variogramme, la carte suit',
    texte: "Réglez l'effet de pépite, la portée et la direction. Visez la courbe des points, puis voyez ce que chaque choix change dans la carte krigée.",
  },
  'planification-miniere': {
    nom: 'fosse',
    titre: 'Faites varier le prix du métal',
    texte: "La fosse optimale se recalcule à chaque mouvement, avec l'algorithme de Lerchs et Grossmann appliqué à cette coupe.",
    note: 'Coupe simulée, valeurs en indices : aucun prix réel.',
  },
  'isatis-pollution': {
    nom: 'seuil',
    titre: 'Où faut-il dépolluer\u00a0?',
    texte: 'Fixez la limite à ne pas dépasser, puis le risque que vous acceptez. La surface à traiter change du tout au tout.',
  },
  'sig-teledetection-pollution': {
    nom: 'riviere',
    titre: 'Avant, après, puis en chiffres',
    texte: "Faites glisser la limite entre deux dates, puis passez à l'indice : ce que l'œil devine, l'image le mesure.",
    note: 'Images simulées, inspirées des effets de l\'orpaillage sur un cours d\'eau.',
  },
  rockworks: {
    nom: 'logs',
    titre: 'Du log de forage à la coupe',
    texte: "Retirez un forage, remettez-le : la coupe se redessine. On voit vite lequel de vos forages compte vraiment.",
  },
  'geostatistique-ia-hydrogeologie': {
    nom: 'pompage',
    titre: 'Pompez, et regardez la nappe descendre',
    texte: 'Réglez le débit et la durée. Le cône de rabattement se creuse selon la formule de Theis, jusqu\'au puits du voisin.',
    note: 'Nappe simulée : transmissivité et emmagasinement choisis pour la démonstration.',
  },
  'geostatistique-r-python': {
    nom: 'gisement',
    titre: 'Huit sondages pour trouver le gisement',
    texte: "Touchez la carte pour forer. Le krigeage recalcule la teneur partout ailleurs, et le script s'écrit en même temps.",
    options: { code: true },
  },
  'acp-rstudio': {
    nom: 'acp',
    titre: "Trouvez l'axe qui résume tout",
    texte: "Tournez l'axe jusqu'à capter le plus de variance possible. C'est exactement ce que fait une analyse en composantes principales.",
  },
  'sql-bases-geologiques': {
    nom: 'sql',
    titre: 'Interrogez la base',
    texte: 'Changez les conditions : la requête se réécrit et les lignes répondent.',
  },
  'ia-generative': {
    nom: 'consigne',
    titre: 'De la consigne vague à la consigne utile',
    texte: "Ajoutez une à une les précisions d'une bonne consigne, et regardez l'affiche se corriger.",
    note: "Exemple préparé par CSA pour un établissement fictif. Aucun outil d'IA n'est interrogé dans cette page.",
  },
  'excel-gestion-scolaire': {
    nom: 'bulletin',
    titre: 'Un bulletin qui se calcule tout seul',
    texte: 'Changez une note ou un coefficient. Moyenne, rang et mention suivent, sans recopie.',
    note: 'Élèves fictifs.',
  },
};

/** Cadre d'une demonstration. Vide tant que le script n'est pas la. */
export function cadreDemo(nom, options = null, note = 'Données simulées pour la démonstration.') {
  const reglages = options ? ` data-options="${esc(JSON.stringify(options))}"` : '';
  return `
      <div class="demo" data-demo="${nom}"${reglages}>
        <div class="demo-scene"></div>
        <div class="demo-reglages"></div>
        <noscript><p>Cette démonstration a besoin de JavaScript pour fonctionner.</p></noscript>
        <p class="demo-note">${esc(note)}</p>
      </div>`;
}

/** Section « a vous de jouer » d'une fiche, ou rien si la formation n'a pas de demo. */
export function sectionDemo(f) {
  const d = DEMOS[f.id];
  if (!d) return '';
  return `
  <section class="section section-demo" id="essai">
    <div class="conteneur">
      <p class="jeton">À vous de jouer</p>
      <h2 class="section-titre">${esc(d.titre)}</h2>
      <p class="section-intro">${esc(d.texte)}</p>
      ${cadreDemo(d.nom, d.options, d.note)}
    </div>
  </section>`;
}

/** Scripts a charger sur la fiche d'une formation. */
export function scriptsDemo(f) {
  const d = DEMOS[f.id];
  return d ? ['demo.js', `demos/${d.nom}.js`] : [];
}
