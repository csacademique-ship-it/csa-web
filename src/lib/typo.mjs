/**
 * Typographie francaise, appliquee a la page entiere juste avant l'ecriture.
 *
 * Espaces insecables devant : ; ? ! et a l'interieur des guillemets, entre un
 * nombre et son unite. Sans elles, un telephone renvoie volontiers un « : »
 * seul en debut de ligne. Seul le texte est touche : jamais une balise, un
 * attribut, un script ou un extrait de code.
 */

const NB = '\u00a0';
const UNITES = '(?:%|FCFA|km|m|mm|cm|g|kg|t|Mt|ppm|ppb|h|heures?|jours?|semaines?|mois|ans?|pages?|modules?|séances?|formations?)';

function texte(t) {
  return t
    .replace(/ ([:;?!»])/g, `${NB}$1`)
    .replace(/« /g, `«${NB}`)
    .replace(new RegExp(`(\\d) (?=${UNITES}(?![\\wÀ-ÿ]))`, 'g'), `$1${NB}`)
    .replace(/(\+237) (\d{3}) (\d{3}) (\d{3})/g, `$1${NB}$2${NB}$3${NB}$4`)
    .replace(/ (—) /g, `${NB}$1 `);
}

export function typographie(html) {
  return html.replace(
    /(<(script|style|code|pre|textarea)\b[\s\S]*?<\/\2>|<!--[\s\S]*?-->|<[^>]+>)|([^<]+)/g,
    (m, balise, _nom, brut) => (balise ? balise : texte(brut)),
  );
}
