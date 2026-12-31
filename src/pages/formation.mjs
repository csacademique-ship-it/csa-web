/** Page d'une formation — le tunnel de vente proprement dit. */

import { esc, chaque } from '../lib/html.mjs';
import { bloc, enligne, texteSeul } from '../lib/markdown.mjs';
import { prixAffiche, lienWhatsApp, dateLongue, milliers } from '../lib/format.mjs';
import { familleDe, voisines } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import { visuel } from '../components/image.mjs';
import { icone } from '../components/icones.mjs';
import { sectionDemo, scriptsDemo } from '../components/demo.mjs';
import {
  accordeon, carotte, formules, video, temoignages, filAriane, listeCoches,
  carteFormation, sessionAVenir, strates, ticket, legendePrix, livre, appelFinal,
} from '../components/blocs.mjs';

function schemaJsonLd(f, site) {
  const donnees = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: f.nom,
    description: texteSeul(f.resume, 300),
    inLanguage: 'fr',
    provider: {
      '@type': 'Organization',
      name: site.nomComplet,
      email: site.email,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: /ligne/i.test(f.format) ? 'online' : 'onsite',
      courseWorkload: f.seances,
    },
  };
  if (f.statutPrix === 'ferme' && Number.isFinite(f.prix)) {
    donnees.offers = {
      '@type': 'Offer',
      price: f.prix,
      priceCurrency: 'XAF',
      availability: 'https://schema.org/InStock',
    };
  }
  return `<script type="application/ld+json">${JSON.stringify(donnees)}</script>`;
}

/**
 * « Leapfrog Geo — modelisation geologique 3D » : le nom en grand, la suite
 * en dessous. Un nom sans separateur reste entier, dans un corps adapte.
 */
function titre(f) {
  const m = f.nom.match(/^(.{4,46}?)\s*(?:—|:)\s+(.+)$/);
  const fort = m ? m[1] : f.nom;
  const taille = fort.length > 44 ? ' h1-long' : fort.length > 20 ? ' h1-moyen' : '';
  return `<h1><span class="h1-fort${taille}">${esc(fort)}</span>${m
    ? `<span class="invisible"> — </span><span class="h1-suite">${esc(m[2])}</span>` : ''}</h1>`;
}

/** Le guide pratique du meme logiciel, avec un avis de lecteur. */
function sectionGuide(f, contenu) {
  const g = contenu.guides.find((x) => x.formation === f.id);
  if (!g) return '';
  const avis = contenu.avisGuides.filter((a) => a.guides.includes(g.id)).slice(0, 2);
  return `
  <section class="section">
    <div class="conteneur guide-lie">
      <a class="guide-lie-livre" href="../guides.html#${esc(g.id)}" tabindex="-1" aria-hidden="true">${livre(g, '../')}</a>
      <div>
        <h2 class="section-titre">Vous préférez commencer seul&nbsp;?</h2>
        <p>${enligne(g.accroche)} ${esc(g.nomCourt)}&nbsp;: ${esc(g.pages)} pages en PDF,
          ${esc(g.captures)} captures annotées, pour ${milliers(g.prix)} FCFA.</p>
        ${chaque(avis, (a) => `<blockquote class="avis-court">${enligne(a.texte)}
          <cite>${esc([a.profil, a.pays].filter(Boolean).join(', '))}</cite></blockquote>`)}
        <p class="actions"><a href="../guides.html#${esc(g.id)}" class="btn btn-contour">Voir le guide</a></p>
      </div>
    </div>
  </section>`;
}

export function pageFormation(f, contenu) {
  const { site, formations } = contenu;
  const avis = contenu.temoignages.filter((t) => t.formation === f.id);
  const fam = familleDe(f.id);
  const prix = prixAffiche(f);
  const note = legendePrix(f);
  const session = sessionAVenir(f);
  const inscrire = `../inscription.html?f=${esc(f.id)}`;
  const message = `Bonjour CSA, je souhaite des informations sur la formation « ${f.nomCourt} ».`;
  const wa = lienWhatsApp(site.whatsapp, message);

  const faits = [
    ['horloge', 'Durée', f.duree],
    ['volume', 'Volume', f.seances],
    ['ecran', 'Format', f.format],
  ];

  const preuves = chaque(f.preuves, (p) => `
          <article class="preuve rev">
            <h3>${enligne(p.titre)}</h3>
            ${bloc(p.corps)}
          </article>`);

  const suite = voisines(f, formations);

  const corps = `
  <section class="hero hero-fiche" data-f="${fam.id}">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      ${filAriane([['Accueil', '../index.html'], ['Formations', '../formations.html'], [f.nomCourt]])}
      <div class="hero-fiche-grille">
        <div class="hero-fiche-texte">
          ${titre(f)}
          <p class="hero-accroche">${enligne(f.accroche)}</p>
          <div class="actions">
            <a href="${inscrire}" class="btn btn-jaune btn-large">Je m'inscris</a>
            <a href="${wa}" class="btn btn-verre btn-large" target="_blank" rel="noopener">${icone('whatsapp')} Poser une question</a>
          </div>
        </div>
        <div class="hero-fiche-image" data-parallaxe>
          ${visuel(f, '../', { priorite: true, classe: 'rendu', sizes: '(min-width: 1000px) 640px, 94vw' })}
          ${ticket(f)}
        </div>
      </div>
    </div>
    ${strates(f.id.length, '#fff')}
  </section>

  <div class="conteneur bande-faits">
    <dl class="faits">${chaque(faits, ([ico, nom, v]) => `
      <div>${icone(ico)}<dt>${nom}</dt><dd>${esc(v)}</dd></div>`)}${session ? `
      <div data-jusqua="${session}">${icone('calendrier')}<dt>Prochaine session</dt><dd>${esc(dateLongue(session))}</dd></div>` : ''}
    </dl>
  </div>

  <section class="section">
    <div class="conteneur duo-probleme">
      <div class="probleme rev">
        <h2 class="section-titre">Le problème</h2>
        ${bloc(f.probleme)}
      </div>
      <div class="promesse rev">
        <h2 class="section-titre">Ce que vous saurez faire en sortant</h2>
        ${bloc(f.promesse)}
      </div>
    </div>
  </section>

  ${sectionDemo(f)}

  <section class="section">
    <div class="conteneur">
      <h2 class="section-titre">Vos acquis, un par un</h2>
      ${listeCoches(f.acquis, 'acquis')}
    </div>
  </section>

  <section class="section section-pale" id="programme">
    <div class="conteneur">
      <h2 class="section-titre">Le programme</h2>
      <p class="section-intro">Il se lit comme une carotte de sondage, passe après passe.
        Touchez-en une pour l'ouvrir.</p>
      <div class="programme">
        ${carotte(f.programme)}
        <aside class="fil-rouge rev">
          <h3>Le fil rouge</h3>
          ${bloc(f.filRouge)}
        </aside>
      </div>
    </div>
  </section>

  ${formules(f)}

  <section class="section section-nuit">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      <h2 class="section-titre">Pourquoi nous faire confiance</h2>
      <div class="preuves">${preuves}
      </div>
    </div>
  </section>

  ${video(f)}

  <section class="section">
    <div class="conteneur trio">
      <div>
        <h2 class="titre-3">Pour qui</h2>
        ${listeCoches(f.public)}
      </div>
      <div>
        <h2 class="titre-3">Ce qu'il faut avoir</h2>
        ${listeCoches(f.prerequis)}
        ${f.outils ? `<p class="note-outils"><strong>Outils&nbsp;:</strong> ${enligne(f.outils)}</p>` : ''}
      </div>
      <div>
        <h2 class="titre-3">Ce qui nous distingue</h2>
        ${listeCoches(f.differenciateurs)}
      </div>
      ${f.licence ? `<aside class="note-licence" id="licence">
        <h2 class="titre-3">Le logiciel</h2>
        ${bloc(f.licence)}
      </aside>` : ''}
    </div>
  </section>

  ${temoignages(avis, avis.length > 1 ? 'Ils ont suivi cette formation' : 'Un apprenant en parle')}
  ${sectionGuide(f, contenu)}

  <section class="section section-pale">
    <div class="conteneur conteneur-moyen">
      <h2 class="section-titre">Vos questions</h2>
      ${accordeon(f.faq, 'faq')}
    </div>
  </section>

  <section class="section">
    <div class="conteneur">
      <h2 class="section-titre">Continuez le chemin</h2>
      <div class="fiches fiches-3">${chaque(suite, (x) => carteFormation(x, '../'))}
      </div>
    </div>
  </section>

${appelFinal({
    titre: enligne(f.accroche),
    texte: `${esc(f.nomCourt)}&nbsp;: <strong>${esc(prix)}</strong>${note ? `, ${esc(note)}` : ''}.${session
      ? ` <span data-jusqua="${session}">Prochaine session&nbsp;: ${esc(dateLongue(session))}.</span>` : ''}`,
    actions: `<a href="${inscrire}" class="btn btn-jaune btn-large">Je m'inscris</a>
          <a href="${wa}" class="btn btn-wa btn-large" target="_blank" rel="noopener">${icone('whatsapp')} J'ai une question</a>`,
    image: `
      <div class="appel-image">${visuel(f, '../', { alt: '', sizes: '(min-width: 1000px) 480px, 80vw' })}</div>`,
  })}

  <div class="barre-fiche" id="barre-fiche" aria-hidden="true">
    <div class="conteneur">
      <p><strong>${esc(f.nomCourt)}</strong> <span>${esc(prix)}</span></p>
      <a href="${inscrire}" class="btn btn-jaune" tabindex="-1">Je m'inscris</a>
    </div>
  </div>`;

  return page({
    titre: `${f.nom} — ${site.nom}`,
    description: f.resume,
    corps,
    actif: 'formations',
    prefixe: '../',
    chemin: `formations/${f.id}.html`,
    schema: schemaJsonLd(f, site),
    partage: `images/partage/${f.id}.jpg`,
    scripts: scriptsDemo(f),
    famille: fam.id,
    classe: 'page-fiche',
    message,
    contenu,
  });
}
