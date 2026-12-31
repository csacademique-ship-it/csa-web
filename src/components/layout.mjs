/** Enveloppe commune a toutes les pages : head, en-tete, pied, scripts. */

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { esc, chaque } from '../lib/html.mjs';
import { texteSeul } from '../lib/markdown.mjs';
import { lienWhatsApp } from '../lib/format.mjs';
import { typographie } from '../lib/typo.mjs';
import { parcours } from '../lib/parcours.mjs';
import { PUBLIC } from '../lib/chemins.mjs';
import { icone } from './icones.mjs';

const NAV = [
  ['index.html', 'Accueil', 'accueil'],
  ['formations.html', 'Formations', 'formations'],
  ['guides.html', 'Guides', 'guides'],
  ['services.html', 'Services', 'services'],
  ['a-propos.html', 'À propos', 'a-propos'],
  ['inscription.html', "Je m'inscris", 'inscription'],
];

function entete(actif, prefixe, site) {
  const liens = chaque(NAV, ([url, libelle, cle]) => {
    const classe = cle === 'inscription'
      ? 'nav-lien nav-cta'
      : `nav-lien${cle === actif ? ' actif' : ''}`;
    const ici = cle === actif ? ' aria-current="page"' : '';
    return `<li><a class="${classe}" href="${prefixe}${url}"${ici}>${esc(libelle)}</a></li>`;
  });

  return `
  <header class="entete" id="entete">
    <div class="conteneur entete-interne">
      <a class="logo" href="${prefixe}index.html">
        <img src="${prefixe}images/brand/logo-csa.png" alt="" width="46" height="46">
        <span class="logo-texte">
          <strong>${esc(site.nom)}</strong>
          <small>${esc(site.slogan)}</small>
        </span>
      </a>
      <button class="burger" type="button" aria-expanded="false" aria-controls="nav-principale"
              aria-label="Ouvrir le menu"><span></span><span></span><span></span></button>
      <nav class="nav" id="nav-principale" aria-label="Navigation principale">
        <ul>${liens}</ul>
      </nav>
    </div>
  </header>`;
}

function pied(prefixe, site) {
  const familles = chaque(parcours.familles, (x) => `
            <li><a href="${prefixe}formations.html?famille=${x.id}">${esc(x.nom)}</a></li>`);

  return `
  <footer class="pied">
    <div class="sol" aria-hidden="true"></div>
    <div class="conteneur">
      <div class="pied-grille">
        <div class="pied-marque">
          <p class="pied-devise">${esc(site.slogan)}</p>
          <p>${esc(site.nomComplet)}<br>${esc(site.sousTitre)}</p>
          <a class="btn btn-wa" target="_blank" rel="noopener"
             href="${lienWhatsApp(site.whatsapp, 'Bonjour CSA, je souhaite des informations.')}">
            ${icone('whatsapp')} ${esc(site.whatsappAffiche)}</a>
        </div>
        <div>
          <p class="pied-titre">Nos formations</p>
          <ul>${familles}
            <li><a href="${prefixe}formations.html">Tout le catalogue</a></li>
          </ul>
        </div>
        <div>
          <p class="pied-titre">Le site</p>
          <ul>
            <li><a href="${prefixe}guides.html">Guides pratiques en PDF</a></li>
            <li><a href="${prefixe}services.html">Nos services</a></li>
            <li><a href="${prefixe}a-propos.html">Qui sommes-nous</a></li>
            <li><a href="${prefixe}formateurs.html">Nos formateurs</a></li>
            <li><a href="${prefixe}inscription.html">Formulaire d'inscription</a></li>
            <li><a href="${prefixe}mentions.html">Mentions légales</a></li>
          </ul>
        </div>
        <div>
          <p class="pied-titre">Nous écrire</p>
          <ul>
            <li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
            <li>Réponse sous 48 heures</li>
            <li>Yaoundé, ${esc(site.pays)}</li>
          </ul>
        </div>
      </div>
      <p class="pied-bas">© ${new Date().getFullYear()} ${esc(site.nomComplet)}. Tous droits réservés.</p>
    </div>
  </footer>`;
}

/**
 * Construit une page complete.
 * @param {object} o
 * @param {string} o.titre        titre de l'onglet
 * @param {string} o.description  meta description
 * @param {string} o.corps        HTML du contenu
 * @param {string} o.actif        cle de navigation active
 * @param {string} o.prefixe      '' a la racine, '../' dans un sous-dossier
 * @param {string} o.chemin       chemin relatif du fichier, pour l'URL canonique
 * @param {string} o.schema       bloc JSON-LD facultatif
 * @param {string} o.partage      image de partage (1200 x 630), chemin sous public/
 * @param {string[]} o.scripts    scripts propres a la page, dans assets/js/
 * @param {string} o.classe       classe du <body>
 * @param {string} o.famille      famille de couleurs de la page
 * @param {string} o.message      message WhatsApp du bouton flottant
 * @param {object} o.contenu      contenu global du site
 */
export function page(o) {
  const { site } = o.contenu;
  const prefixe = o.prefixe ?? '';
  const desc = texteSeul(o.description, 158);
  const base = site.domaine ? `https://${site.domaine}/` : '';
  const partage = o.partage && existsSync(join(PUBLIC, o.partage))
    ? o.partage : 'images/partage/csa.jpg';
  const scripts = chaque(o.scripts, (s) => `
<script src="${prefixe}assets/js/${s}" defer></script>`);
  const message = o.message || 'Bonjour CSA, je souhaite des informations sur vos formations.';

  return typographie(`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.titre)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="author" content="${esc(site.nomComplet)}">
<meta name="theme-color" content="#0D2B6B">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(o.titre)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="${esc(site.nomComplet)}">
<meta name="twitter:card" content="summary_large_image">
${base && o.chemin ? `<meta property="og:url" content="${base}${o.chemin}">` : ''}
${base ? `<meta property="og:image" content="${base}${partage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(o.titre)}">` : ''}
${base && o.chemin ? `<link rel="canonical" href="${base}${o.chemin}">` : ''}
<link rel="preload" href="${prefixe}fonts/csa-titres.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefixe}fonts/csa-texte.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefixe}assets/css/csa.css">
<link rel="icon" href="${prefixe}images/brand/favicon.png">
<script>document.documentElement.classList.add('js')</script>
${o.schema || ''}
</head>
<body class="${o.classe || 'page'}"${o.famille ? ` data-f="${o.famille}"` : ''}>
<a class="saut-contenu" href="#contenu">Aller au contenu</a>
${entete(o.actif, prefixe, site)}
<main id="contenu">
${o.corps}
</main>
${pied(prefixe, site)}
<a class="wa-flottant" href="${lienWhatsApp(site.whatsapp, message)}"
   target="_blank" rel="noopener" aria-label="Nous écrire sur WhatsApp">${icone('whatsapp')}</a>
<script src="${prefixe}assets/js/config.js"></script>
<script src="${prefixe}assets/js/csa.js" defer onerror="document.documentElement.classList.remove('js')"></script>${scripts}
</body>
</html>
`);
}
