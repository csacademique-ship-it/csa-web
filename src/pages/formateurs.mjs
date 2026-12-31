/**
 * Les formateurs, en detail.
 *
 * Chaque parcours se lit comme une carotte de sondage, avec le meme dessin
 * que le programme d'une formation : le plus ancien est au fond, le plus
 * recent en surface. Un profil peut aussi dire ses domaines de competence.
 * Le contenu vient de content/formateur.json.
 */

import { esc, chaque } from '../lib/html.mjs';
import { lienWhatsApp } from '../lib/format.mjs';
import { familleDe } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import {
  filAriane, strates, listeCoches, appelFinal,
} from '../components/blocs.mjs';
import { imageDouble } from '../components/image.mjs';
import { portrait, adresseProfil } from '../components/formateurs.mjs';
import { icone } from '../components/icones.mjs';

const ICONES_TRAVAUX = { livre: 'livre', recherche: 'recherche', conference: 'ecran' };

/** Fiches d'identite pour les moteurs de recherche. */
function schemaPersonnes(formateurs, site) {
  const base = site.domaine ? `https://${site.domaine}/` : '';
  const donnees = {
    '@context': 'https://schema.org',
    '@graph': formateurs.map((p) => ({
      '@type': 'Person',
      name: p.nom.replace(/^Ing\.\s+/, ''),
      jobTitle: p.titre,
      worksFor: { '@type': 'EducationalOrganization', name: site.nomComplet },
      knowsAbout: p.logiciels,
      ...(base ? { url: base + adresseProfil(p), image: `${base}images/${p.photo}.webp` } : {}),
    })),
  };
  return `<script type="application/ld+json">${JSON.stringify(donnees)}</script>`;
}

function parcoursEnCarotte(p) {
  return `<ol class="carotte parcours-carotte">${chaque(p.parcours, (e) => `
          <li class="passe">
            <span class="passe-roche" aria-hidden="true"></span>
            <div class="passe-texte">
              <p class="passe-quand">${esc(e.quand)}</p>
              <h4>${esc(e.quoi)}</h4>
              <p>${esc(e.detail)}</p>
            </div>
          </li>`)}
        </ol>`;
}

function travaux(p) {
  return `<ul class="travaux">${chaque(p.travaux, (t) => `
          <li>${icone(ICONES_TRAVAUX[t.genre] || 'livre')}
            <div><h4>${esc(t.titre)}</h4>
              <p>${esc(t.texte)}${t.guide ? ` <a href="guides.html#${esc(t.guide)}">Voir le guide</a>` : ''}</p></div>
          </li>`)}
        </ul>`;
}

function domaines(p) {
  return `<ul class="travaux">${chaque(p.domaines, (d) => `
          <li>${icone(d.icone)}
            <div><h4>${esc(d.titre)}</h4>
              <p>${esc(d.texte)}</p></div>
          </li>`)}
        </ul>`;
}

/** Une partie du profil : rien du tout quand il n'y a rien a dire. */
const partie = (liste, titre, contenu) => (liste?.length ? `
        <h3 class="titre-3">${titre}</h3>
        ${contenu()}` : '');

function profil(p, contenu, i) {
  const formations = p.enseigne.map((id) => contenu.formations.find((f) => f.id === id));
  const [premier, ...suite] = p.presentation;
  return `
  <section class="section${i % 2 ? ' section-pale' : ''}" id="${p.id}" data-f="${p.famille}">
    <div class="conteneur profil${i % 2 ? ' profil-inverse' : ''}">
      <div class="profil-portrait">${portrait(p, '', {
    priorite: i === 0, sizes: '(min-width: 1000px) 400px, 92vw',
  })}</div>
      <div class="profil-texte">
        <h2 class="section-titre">${esc(p.nom)}</h2>
        <p class="formateur-titre">${esc(p.titre)}</p>
        <p class="grand-texte">${esc(premier)}</p>
        ${chaque(suite, (x) => `<p>${esc(x)}</p>`)}

        <h3 class="titre-3">Formations enseignées</h3>
        <p class="profil-formations">${chaque(formations, (f) => `<a href="formations/${f.id}.html" data-f="${familleDe(f.id).id}">${esc(f.nomCourt)}</a>`)}</p>
${partie(p.domaines, 'Domaines de compétence', () => domaines(p))}
${partie(p.parcours, 'Parcours', () => parcoursEnCarotte(p))}
${partie(p.travaux, 'Travaux et publications', () => travaux(p))}
${partie(p.certificats, 'Certificats', () => listeCoches(p.certificats))}
${partie(p.logiciels, 'Logiciels et outils', () => `<ul class="puces-logiciels">${chaque(p.logiciels, (l) => `<li>${esc(l)}</li>`)}</ul>`)}
      </div>
    </div>
  </section>`;
}

/** « A, B et C ». */
const enumeration = (noms) => (noms.length < 2 ? noms.join('')
  : `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}`);

export function pageFormateurs(contenu) {
  const { site, formateurs } = contenu;

  const acces = chaque(formateurs, (p) => `
            <li data-f="${p.famille}"><a href="#${p.id}">${portrait(p, '', { alt: '', priorite: true, sizes: '92px' })}
              <span><strong>${esc(p.nom)}</strong><small>${esc(p.titre)}</small></span></a></li>`);

  const corps = `
  <section class="hero hero-page hero-image">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      ${filAriane([['Accueil', 'index.html'], ['À propos', 'a-propos.html'], ['Formateurs']])}
      <div class="hero-page-grille">
        <div>
          <h1>Ceux qui vous forment</h1>
          <p class="hero-accroche">Des ingénieurs en géologie et en mines, qui enseignent ce qu'ils
            pratiquent&nbsp;: le terrain, la géophysique, l'estimation des ressources, l'intelligence
            artificielle. Choisissez un nom pour lire son profil.</p>
          <ul class="profil-acces">${acces}
          </ul>
        </div>
        <div class="hero-page-visuel" data-parallaxe>${imageDouble('decor/carottes', '', {
    alt: 'Caisses de carottes de sondage rangées par profondeur', priorite: true, sizes: '(min-width: 1000px) 560px, 90vw',
  })}</div>
      </div>
    </div>
    ${strates(6, '#fff')}
  </section>
${chaque(formateurs, (p, i) => profil(p, contenu, i))}

${appelFinal({
    titre: 'Une question pour un formateur&nbsp;?',
    texte: `Écrivez-la sur WhatsApp, au ${esc(site.whatsappAffiche)}, en précisant à qui elle s'adresse.
          Réponse sous 48 heures.`,
    actions: `<a href="${lienWhatsApp(site.whatsapp, "Bonjour CSA, j'ai une question pour un formateur.")}"
             class="btn btn-wa btn-large" target="_blank" rel="noopener">${icone('whatsapp')} Poser ma question</a>
          <a href="formations.html" class="btn btn-verre btn-large">Voir les formations</a>`,
    image: `
      <div class="appel-image">${imageDouble('decor/portable', '', { alt: '', sizes: '(min-width: 1000px) 480px, 80vw' })}</div>`,
  })}`;

  return page({
    titre: `Nos formateurs — ${site.nomComplet}`,
    description: `${enumeration(formateurs.map((p) => p.nom))} : parcours, travaux `
      + 'et formations enseignées.',
    corps,
    schema: schemaPersonnes(formateurs, site),
    actif: 'a-propos',
    chemin: 'formateurs.html',
    partage: 'images/partage/formateurs.jpg',
    message: "Bonjour CSA, j'ai une question pour un formateur.",
    contenu,
  });
}
