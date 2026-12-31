#!/usr/bin/env node
/**
 * Point d'entree du build.
 *
 *   node src/build.mjs           construit dist/
 *   node src/build.mjs --quiet   sans le detail des fichiers
 *
 * Aucune dependance npm. Node 20 ou superieur.
 */

import { createHash } from 'node:crypto';
import { rmSync, mkdirSync, readFileSync, writeFileSync, cpSync, statSync, readdirSync, existsSync }
  from 'node:fs';
import { join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RACINE, PUBLIC, DIST } from './lib/chemins.mjs';
import { chargerContenu } from './lib/content.mjs';
import { aujourdhui, enLettres } from './lib/format.mjs';
import { imagesManquantes } from './components/image.mjs';
import { DEMOS } from './components/demo.mjs';
import { parcours, familleDe } from './lib/parcours.mjs';
import { pageFormation } from './pages/formation.mjs';
import { pageInscription } from './pages/inscription.mjs';
import { pageGuides } from './pages/guides.mjs';
import { pageAccueil } from './pages/accueil.mjs';
import { pageCatalogue } from './pages/catalogue.mjs';
import { pageFormateurs } from './pages/formateurs.mjs';
import {
  pageServices, pageAPropos, pageMentions, pageMerci, pageIntrouvable,
} from './pages/institutionnelles.mjs';

const silencieux = process.argv.includes('--quiet');
const log = (...a) => { if (!silencieux) console.log(...a); };

/**
 * Ajoute a chaque image l'empreinte de son contenu : « photo.webp?v=1a2b3c4d ».
 *
 * Le navigateur d'un visiteur garde les images un jour (netlify.toml). Sans
 * empreinte, une image remplacee sous le meme nom s'affichait encore dans son
 * ancienne version. Avec elle, l'adresse change en meme temps que le fichier :
 * la nouvelle image apparait aussitot, et le cache reste utile.
 */
export function versionnerImages(html, connues = new Map()) {
  return html.replace(/images\/[\w./-]+\.(?:webp|png|jpe?g|svg)(?![\w?])/g, (image) => {
    if (!connues.has(image)) {
      const source = join(PUBLIC, image);
      connues.set(image, existsSync(source)
        ? `?v=${createHash('sha1').update(readFileSync(source)).digest('hex').slice(0, 8)}`
        : '');
    }
    return image + connues.get(image);
  });
}

function ecrire(fichiers, chemin, contenu) {
  const complet = join(DIST, chemin);
  mkdirSync(dirname(complet), { recursive: true });
  writeFileSync(complet, contenu, 'utf8');
  fichiers.push([chemin, Buffer.byteLength(contenu, 'utf8')]);
}

function sitemap(contenu) {
  const { site, formations } = contenu;
  const base = site.domaine ? `https://${site.domaine}/` : '/';
  const date = aujourdhui();
  const urls = [
    ['index.html', '1.0'],
    ['formations.html', '0.9'],
    ['guides.html', '0.8'],
    ['services.html', '0.7'],
    ['a-propos.html', '0.6'],
    ['formateurs.html', '0.7'],
    ['inscription.html', '0.8'],
    ['mentions.html', '0.2'],
    ...formations.map((f) => [`formations/${f.id}.html`, '0.8']),
  ];
  const corps = urls.map(([u, p]) =>
    `  <url><loc>${base}${u}</loc><lastmod>${date}</lastmod>`
    + `<priority>${p}</priority></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${corps}
</urlset>
`;
}

function robots(site) {
  const base = site.domaine ? `https://${site.domaine}/` : '';
  return `User-agent: *
Allow: /
${base ? `Sitemap: ${base}sitemap.xml` : ''}
`;
}

/** Injecte l'URL du formulaire dans le JS client, sans le dupliquer. */
function configClient(site) {
  return `/* Genere par le build — ne pas modifier a la main. */
window.CSA_CONFIG = ${JSON.stringify({
    urlFormulaire: site.urlFormulaire,
    whatsapp: site.whatsapp,
    whatsappAffiche: site.whatsappAffiche,
  }, null, 2)};
`;
}

export function construire() {
  const debut = Date.now();
  const contenu = chargerContenu();
  const { site, formations } = contenu;

  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });

  // 1. actifs statiques copies tels quels
  cpSync(PUBLIC, DIST, { recursive: true });

  const fichiers = [];
  const images = new Map(); // empreintes deja calculees pendant ce build
  const page = (chemin, html) => ecrire(fichiers, chemin, versionnerImages(html, images));

  // 2. pages institutionnelles
  page('index.html', pageAccueil(contenu));
  page('formations.html', pageCatalogue(contenu));
  page('guides.html', pageGuides(contenu));
  page('services.html', pageServices(contenu));
  page('a-propos.html', pageAPropos(contenu));
  page('formateurs.html', pageFormateurs(contenu));
  page('inscription.html', pageInscription(contenu));
  page('merci.html', pageMerci(contenu));
  page('mentions.html', pageMentions(contenu));
  page('404.html', pageIntrouvable(contenu));

  // 3. une page par formation
  for (const f of formations) {
    page(`formations/${f.id}.html`, pageFormation(f, contenu));
  }

  // 4. fichiers techniques
  ecrire(fichiers, 'sitemap.xml', sitemap(contenu));
  ecrire(fichiers, 'robots.txt', robots(site));
  ecrire(fichiers, 'assets/js/config.js', configClient(site));

  // ── rapport ──────────────────────────────────────────────────────
  const duree = Date.now() - debut;
  log('='.repeat(70));
  log(`  BUILD — ${fichiers.length} fichiers generes en ${duree} ms`);
  log('='.repeat(70));

  if (!silencieux) {
    for (const [nom, taille] of fichiers.sort()) {
      log(`  ${nom.padEnd(50)} ${(taille / 1024).toFixed(1).padStart(7)} Ko`);
    }
  }

  const poids = poidsDossier(DIST);
  log(`\n  Poids total de dist/ : ${(poids / 1024).toFixed(0)} Ko`);

  return { contenu, fichiers, poids, duree };
}

function poidsDossier(dossier) {
  let total = 0;
  for (const e of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    total += e.isDirectory() ? poidsDossier(chemin) : statSync(chemin).size;
  }
  return total;
}

/** Controles metier affiches apres chaque build. */
export function controles(contenu) {
  const { site, formations, references, temoignages, guides, avisGuides } = contenu;
  const alertes = [];
  const ok = [];

  if (guides.length) {
    ok.push(`${guides.length} guides pratiques en vente, `
      + `${avisGuides.length} avis de lecteurs (pays et profil seulement)`);
  }

  const proposes = formations.filter((f) => f.statutPrix !== 'ferme');
  if (proposes.length) {
    ok.push(`${proposes.length} tarif(s) non fermes masques « sur demande » :\n`
      + proposes.map((f) => `        - ${f.nomCourt} (${f.statutPrix})`).join('\n'));
  }

  const sansAccord = references.filter((r) => !r.accord);
  if (sansAccord.length) {
    alertes.push(`${sansAccord.length} reference(s) SANS accord ecrit — `
      + `anonymisee(s) :\n`
      + sansAccord.map((r) => `        - ${r.nom}`).join('\n'));
  }

  if (temoignages.length) {
    ok.push(`${temoignages.length} temoignage(s) d'apprenant, sans nom`);
  } else {
    alertes.push('AUCUN temoignage collecte -> section masquee');
  }

  if (!site.urlFormulaire || site.urlFormulaire.startsWith('REMPLACER')) {
    alertes.push('URL du formulaire NON configuree -> repli WhatsApp');
  }

  const annonce = site.chiffres.find((c) => /formation/i.test(c.libelle));
  if (!annonce) {
    alertes.push("content/site.json : aucun chiffre « formations au catalogue »");
  } else if (String(annonce.valeur) !== String(formations.length)) {
    alertes.push(`INCOHERENCE : le bandeau annonce ${annonce.valeur} formations, `
      + `le catalogue en contient ${formations.length}`);
  } else {
    ok.push(`bandeau de confiance coherent : ${formations.length} formations `
      + `(${enLettres(formations.length)})`);
  }

  const sansImage = imagesManquantes(formations);
  if (sansImage.length) {
    alertes.push(`${sansImage.length} visuel(s) manquant(s) sur ${formations.length} `
      + `-> bloc de remplacement affiche.\n`
      + `        Deposez les images dans public/images/formations/ :\n`
      + sansImage.map((id) => `        - ${id}.webp`).join('\n')
      + `\n        Mode d'emploi : docs/03-images.md`);
  } else {
    ok.push(`${formations.length} visuels presents`);
  }

  // ce qui rend une fiche complete ; rien de cela n'empeche de publier
  const nouveautes = formations.filter((f) => f.nouveau).length;
  if (nouveautes * 3 > formations.length) {
    ok.push(`pastille « Nouveau » masquee : ${nouveautes} formations sur `
      + `${formations.length} la portent (retirez "nouveau" des plus anciennes)`);
  }
  const oublis = formations.flatMap((f) => [
    familleDe(f.id).formations.includes(f.id) ? '' : 'famille (content/parcours.json)',
    parcours.images?.[f.id] ? '' : 'description de l\'image (content/parcours.json)',
    existsSync(join(PUBLIC, 'images', 'formations', `${f.id}-carte.webp`)) ? '' : 'petite image -carte.webp',
    existsSync(join(PUBLIC, 'images', 'partage', `${f.id}.jpg`)) ? '' : 'image de partage',
    DEMOS[f.id] ? '' : 'demonstration (src/components/demo.mjs)',
  ].filter(Boolean).map((quoi) => `        - ${f.id} : ${quoi}`));
  if (oublis.length) {
    alertes.push(`${oublis.length} element(s) a completer :\n${oublis.join('\n')}`);
  } else {
    ok.push('chaque formation a sa famille, son image, son apercu de partage et sa demonstration');
  }

  return { ok, alertes };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { contenu } = construire();
    const { ok, alertes } = controles(contenu);
    console.log(`\n${'='.repeat(70)}`);
    console.log('  CONTROLES');
    console.log('='.repeat(70));
    for (const m of ok) console.log(`  OK  ${m}`);
    for (const m of alertes) console.log(`  !!  ${m}`);
    console.log('');
  } catch (e) {
    console.error(`\nBUILD INTERROMPU\n\n${e.message}\n`);
    process.exit(1);
  }
}
