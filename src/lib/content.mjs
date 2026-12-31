/**
 * Chargement et validation du contenu.
 *
 * Une seule fonction publique, `chargerContenu()`, qui renvoie un objet
 * entierement valide ou leve une erreur explicite. Le build ne demarre
 * jamais sur du contenu douteux : mieux vaut echouer ici, avec le nom du
 * fichier et la cle fautive, que produire une page silencieusement fausse.
 */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { separer, sections, sousSections, puces } from './frontmatter.mjs';
import { RACINE, PUBLIC } from './chemins.mjs';
import { dateLongue } from './format.mjs';

const CONTENU = join(RACINE, 'content');

const STATUTS_PRIX = new Set(['ferme', 'propose', 'aDefinir', 'devis']);

/** Sections obligatoires dans chaque fiche formation. */
const SECTIONS_REQUISES = [
  'Problème', 'Promesse', 'Public', 'Prérequis', 'Acquis',
  'Programme', 'Fil rouge', 'Preuves', 'Différenciateurs', 'FAQ',
];

const CHAMPS_REQUIS = [
  'id', 'nom', 'nomCourt', 'categorie', 'resume', 'accroche',
  'statutPrix', 'duree', 'seances', 'format',
];

function lireJson(nom) {
  const chemin = join(CONTENU, nom);
  if (!existsSync(chemin)) throw new Error(`Fichier manquant : content/${nom}`);
  try {
    return JSON.parse(readFileSync(chemin, 'utf8'));
  } catch (e) {
    throw new Error(`content/${nom} : JSON invalide — ${e.message}`);
  }
}

/**
 * Lit un JSON facultatif. Renvoie `secours` si le fichier n'existe pas —
 * mais signale quand meme une erreur si le fichier existe et qu'il est
 * invalide : un fichier absent est un choix, un fichier casse est un bug.
 */
function lireJsonFacultatif(nom, secours) {
  if (!existsSync(join(CONTENU, nom))) return secours;
  return lireJson(nom);
}

function validerFormation(f, chemin) {
  const erreurs = [];

  for (const champ of CHAMPS_REQUIS) {
    if (f[champ] === undefined || f[champ] === '') {
      erreurs.push(`champ requis manquant : « ${champ} »`);
    }
  }

  if (f.statutPrix && !STATUTS_PRIX.has(f.statutPrix)) {
    erreurs.push(
      `statutPrix « ${f.statutPrix} » inconnu — valeurs admises : ` +
      `${[...STATUTS_PRIX].join(', ')}`,
    );
  }

  if (f.statutPrix === 'ferme') {
    const simple = Number.isFinite(f.prix);
    const fourchette = Number.isFinite(f.prixMin) && Number.isFinite(f.prixMax);
    const formules = Array.isArray(f.formules) && f.formules.length > 0;
    if (!simple && !fourchette && !formules) {
      erreurs.push(
        'statutPrix « ferme » mais aucun montant : renseigner « prix », ' +
        'ou « prixMin » et « prixMax », ou « formules »',
      );
    }
  }

  if (f.formules) {
    if (!Array.isArray(f.formules) || f.formules.length < 2) {
      erreurs.push('« formules » doit contenir au moins deux entrees');
    } else {
      f.formules.forEach((k, i) => {
        if (!k.nom) erreurs.push(`formules[${i}] : « nom » manquant`);
        if (!Number.isFinite(k.prix)) {
          erreurs.push(`formules[${i}] : « prix » doit etre un nombre`);
        }
      });
    }
  }

  if (f.prochaineSession !== undefined && !dateLongue(f.prochaineSession)) {
    erreurs.push(
      `prochaineSession « ${f.prochaineSession} » invalide : ` +
      'une date existante au format AAAA-MM-JJ est attendue',
    );
  }

  for (const s of SECTIONS_REQUISES) {
    if (!f.sections.has(s)) erreurs.push(`section « ## ${s} » absente`);
  }

  if (f.programme.length === 0) {
    erreurs.push('la section « ## Programme » ne contient aucun « ### Module »');
  }
  if (f.faq.length === 0) {
    erreurs.push('la section « ## FAQ » ne contient aucune question');
  }
  if (f.acquis.length === 0) {
    erreurs.push('la section « ## Acquis » ne contient aucune puce');
  }

  if (erreurs.length) {
    throw new Error(
      `${chemin} :\n${erreurs.map((e) => `    - ${e}`).join('\n')}`,
    );
  }
}

function chargerFormation(fichier) {
  const chemin = join(CONTENU, 'formations', fichier);
  const { donnees, corps } = separer(readFileSync(chemin, 'utf8'),
                                     `content/formations/${fichier}`);

  const sec = sections(corps);
  const f = {
    ...donnees,
    sections: sec,
    probleme: sec.get('Problème') || '',
    promesse: sec.get('Promesse') || '',
    licence: sec.get('Licence') || '',
    public: puces(sec.get('Public')),
    prerequis: puces(sec.get('Prérequis')),
    acquis: puces(sec.get('Acquis')),
    programme: sousSections(sec.get('Programme')),
    filRouge: sec.get('Fil rouge') || '',
    preuves: sousSections(sec.get('Preuves')),
    differenciateurs: puces(sec.get('Différenciateurs')),
    faq: sousSections(sec.get('FAQ')),
    fichier: `content/formations/${fichier}`,
  };

  const attendu = fichier.replace(/\.md$/, '');
  if (f.id !== attendu) {
    throw new Error(
      `content/formations/${fichier} : l'identifiant « ${f.id} » ne ` +
      `correspond pas au nom du fichier (« ${attendu} » attendu).`,
    );
  }

  validerFormation(f, `content/formations/${fichier}`);
  return f;
}

/* ── Guides pratiques et avis de leurs lecteurs ─────────────────── */

const CHAMPS_GUIDE = [
  'id', 'court', 'nom', 'nomCourt', 'logiciel', 'accroche', 'auteur', 'lien',
  'couverture',
];

/**
 * Seuls ces champs sont admis dans un avis. Le depot est public : un champ
 * « nom », « email » ou « telephone » ferait echouer le build plutot que
 * d'exposer un lecteur.
 */
const CHAMPS_AVIS = new Set([
  'texte', 'guides', 'pays', 'codePays', 'profil', 'date', 'source',
]);
const SOURCES_AVIS = new Set(['e-mail', 'boutique', 'whatsapp']);

function validerGuides(donnees) {
  const erreurs = [];
  const ids = new Set();

  (donnees.guides || []).forEach((g, i) => {
    const ref = `guides[${i}]${g.id ? ` (${g.id})` : ''}`;
    for (const champ of CHAMPS_GUIDE) {
      if (!g[champ]) erreurs.push(`${ref} : champ requis manquant « ${champ} »`);
    }
    if (g.id && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(g.id)) {
      erreurs.push(`${ref} : identifiant mal forme`);
    }
    if (ids.has(g.id)) erreurs.push(`${ref} : identifiant en double`);
    ids.add(g.id);
    if (!Number.isFinite(g.prix) || g.prix <= 0) {
      erreurs.push(`${ref} : « prix » doit etre le montant de la boutique, en nombre`);
    }
    if (!Number.isFinite(g.pages)) erreurs.push(`${ref} : « pages » doit etre un nombre`);
    if (g.lien && !/^https:\/\//.test(g.lien)) {
      erreurs.push(`${ref} : « lien » doit commencer par https://`);
    }
    if (g.couverture && !existsSync(join(PUBLIC, 'images', 'guides', g.couverture))) {
      erreurs.push(`${ref} : couverture introuvable — public/images/guides/${g.couverture}`);
    }
    if (!Array.isArray(g.contenu) || g.contenu.length < 2) {
      erreurs.push(`${ref} : « contenu » doit lister au moins deux points`);
    }
  });

  (donnees.avis || []).forEach((a, i) => {
    const ref = `avis[${i}]`;
    for (const cle of Object.keys(a)) {
      if (!CHAMPS_AVIS.has(cle)) {
        erreurs.push(`${ref} : champ « ${cle} » interdit — pays et profil seulement`);
      }
    }
    if (!a.texte) erreurs.push(`${ref} : « texte » manquant`);
    if (!a.pays) erreurs.push(`${ref} : « pays » manquant`);
    if (!/^[A-Z]{2}$/.test(a.codePays || '')) {
      erreurs.push(`${ref} : « codePays » attendu sur deux lettres (CM, GN…)`);
    }
    if (!Array.isArray(a.guides) || a.guides.length === 0) {
      erreurs.push(`${ref} : « guides » doit citer au moins un guide`);
    } else {
      for (const id of a.guides) {
        if (!ids.has(id)) erreurs.push(`${ref} : guide inconnu « ${id} »`);
      }
    }
    if (!dateLongue(a.date || '')) erreurs.push(`${ref} : « date » invalide (AAAA-MM-JJ)`);
    if (!SOURCES_AVIS.has(a.source)) {
      erreurs.push(`${ref} : « source » attendue parmi ${[...SOURCES_AVIS].join(', ')}`);
    }
  });

  if (erreurs.length) {
    throw new Error(
      `content/guides.json :\n${erreurs.map((e) => `    - ${e}`).join('\n')}`,
    );
  }
}

/**
 * Un temoignage d'apprenant suit la regle des avis de guide : jamais de nom,
 * le depot est public. Le pays en tient lieu ; tant qu'il n'est pas connu,
 * le site ecrit « Un apprenant ».
 */
const CHAMPS_TEMOIGNAGE = new Set([
  'texte', 'formation', 'pays', 'codePays', 'profil', 'date', 'source',
]);
const SOURCES_TEMOIGNAGE = new Set(['e-mail', 'whatsapp', 'formulaire', 'message']);

function preparerTemoignages(liste, formations) {
  const erreurs = [];
  const prets = liste.map((t, i) => {
    const ref = `temoignage ${i + 1}`;
    const f = formations.find((x) => x.id === t.formation);
    for (const cle of Object.keys(t)) {
      if (!CHAMPS_TEMOIGNAGE.has(cle)) {
        erreurs.push(`${ref} : champ « ${cle} » interdit — formation, pays et profil seulement`);
      }
    }
    if (!t.texte) erreurs.push(`${ref} : « texte » manquant`);
    if (!f) erreurs.push(`${ref} : formation inconnue « ${t.formation} »`);
    if (Boolean(t.pays) !== /^[A-Z]{2}$/.test(t.codePays || '')) {
      erreurs.push(`${ref} : « pays » va avec « codePays », sur deux lettres (CM, GN…)`);
    }
    if (!dateLongue(t.date || '')) erreurs.push(`${ref} : « date » invalide (AAAA-MM-JJ)`);
    if (!SOURCES_TEMOIGNAGE.has(t.source)) {
      erreurs.push(`${ref} : « source » attendue parmi ${[...SOURCES_TEMOIGNAGE].join(', ')}`);
    }
    return {
      ...t,
      auteur: t.pays || 'Un apprenant',
      role: [t.profil, `Formation ${f?.nomCourt}`].filter(Boolean).join(' · '),
      initiales: t.codePays || '',
    };
  });

  if (erreurs.length) {
    throw new Error(
      `content/temoignages.json :\n${erreurs.map((e) => `    - ${e}`).join('\n')}`,
    );
  }
  return prets;
}

/** « Guide Datamine » ou « Guides Datamine et Leapfrog ». */
function libelleGuides(ids, guides) {
  const noms = ids.map((id) => guides.find((g) => g.id === id).court);
  const liste = noms.length > 1
    ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`
    : noms[0];
  return `${noms.length > 1 ? 'Guides' : 'Guide'} ${liste}`;
}

/**
 * Charge tout le contenu du site.
 * @returns {{site, formations, categories, references, temoignages, formateurs,
 *            galerie, guides, avisGuides}}
 */
export function chargerContenu() {
  const site = lireJson('site.json');
  const references = lireJson('references.json');
  const { formateurs } = lireJson('formateur.json');
  const galerie = lireJsonFacultatif('galerie.json', { photos: [] });

  const donneesGuides = lireJsonFacultatif('guides.json', { guides: [], avis: [] });
  validerGuides(donneesGuides);
  const guides = donneesGuides.guides || [];
  // Un avis s'affiche avec le composant des temoignages : le pays tient lieu
  // de nom, le code du pays de pastille. Jamais d'initiales de personne.
  const avisGuides = (donneesGuides.avis || []).map((a) => ({
    ...a,
    auteur: a.pays,
    role: [a.profil, libelleGuides(a.guides, guides)].filter(Boolean).join(' · '),
    initiales: a.codePays,
  }));

  const dossier = join(CONTENU, 'formations');
  const fichiers = readdirSync(dossier)
    .filter((f) => f.endsWith('.md'))
    .sort();

  if (fichiers.length === 0) {
    throw new Error('Aucune formation dans content/formations/');
  }

  const formations = fichiers.map(chargerFormation);

  const vus = new Set();
  for (const f of formations) {
    if (vus.has(f.id)) throw new Error(`Identifiant en double : « ${f.id} »`);
    vus.add(f.id);
  }

  const temoignages = preparerTemoignages(lireJson('temoignages.json'), formations);

  for (const g of guides) {
    if (g.formation && !vus.has(g.formation)) {
      throw new Error(
        `content/guides.json : le guide « ${g.id} » renvoie a la formation `
        + `« ${g.formation} », absente de content/formations/.`,
      );
    }
  }

  for (const p of formateurs) {
    const perdue = p.enseigne.find((id) => !vus.has(id));
    const guide = (p.travaux ?? []).find((t) => t.guide && !guides.some((g) => g.id === t.guide));
    if (perdue || guide) {
      throw new Error(
        `content/formateur.json : le profil « ${p.id} » renvoie a `
        + `« ${perdue || guide.guide} », qui n'existe pas.`,
      );
    }
  }

  // Ordre d'affichage : les formations phares d'abord, puis les nouveautes,
  // puis l'ordre alphabetique du nom court. Deterministe, donc un build
  // rejoue produit exactement le meme HTML.
  const rang = (f) => (f.phare ? 0 : 2) + (f.nouveau ? -1 : 0);
  formations.sort(
    (a, b) => rang(a) - rang(b) || a.nomCourt.localeCompare(b.nomCourt, 'fr'),
  );

  // La pastille « Nouveau » n'informe que si elle reste rare : quand plus d'un
  // tiers du catalogue est marque nouveau, elle ne s'affiche nulle part.
  const rare = formations.filter((f) => f.nouveau).length * 3 <= formations.length;
  for (const f of formations) f.pastilleNouveau = Boolean(f.nouveau && rare);

  // Regroupement par categorie, dans l'ordre d'apparition
  const categories = [];
  for (const f of formations) {
    let c = categories.find((x) => x.nom === f.categorie);
    if (!c) {
      c = { nom: f.categorie, formations: [] };
      categories.push(c);
    }
    c.formations.push(f);
  }

  return {
    site, formations, categories, references, temoignages, formateurs, galerie,
    guides, avisGuides,
  };
}
