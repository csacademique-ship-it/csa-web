/**
 * Page d'accueil.
 *
 * L'ouverture est une maquette de mine en trois dimensions qui se joue toute
 * seule, de la carte a la remise en etat : chaque etape renvoie aux
 * formations correspondantes. Sans WebGL ni JavaScript, une image fixe et la
 * liste des six etapes disent la meme chose.
 */

import { esc, chaque } from '../lib/html.mjs';
import { enligne } from '../lib/markdown.mjs';
import { lienWhatsApp, enLettres, prixAffiche } from '../lib/format.mjs';
import { parcours, familleDe } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import {
  carteFormation, carteGuide, temoignages, strates, appelFinal,
} from '../components/blocs.mjs';
import { mosaique, photoMarque } from '../components/galerie.mjs';
import { imageDouble, visuel } from '../components/image.mjs';
import { icone } from '../components/icones.mjs';
import { cadreDemo } from '../components/demo.mjs';

/**
 * Fiche d'identite de CSA pour les moteurs de recherche.
 *
 * Les champs absolus (url, logo, image) n'apparaissent que si `domaine` est
 * renseigne dans content/site.json : une URL relative dans un JSON-LD est
 * ignoree par Google, autant ne rien ecrire.
 */
function schemaOrganisation(site, nbFormations) {
  const base = site.domaine ? `https://${site.domaine}/` : '';
  const donnees = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: site.nomComplet,
    alternateName: site.nom,
    slogan: site.slogan,
    description: 'Institut africain de formation, conseil, recherche et '
      + 'innovation en geosciences, mines, environnement et donnees. '
      + `${nbFormations} formations en francais, sur des cas africains.`,
    email: site.email,
    telephone: `+${site.whatsapp}`,
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'CM',
      addressRegion: site.pays,
    },
    areaServed: { '@type': 'Place', name: 'Afrique francophone' },
    knowsLanguage: 'fr',
  };
  if (base) {
    donnees.url = base;
    donnees.logo = `${base}images/brand/logo-csa.png`;
    donnees.image = `${base}images/partage/csa.jpg`;
  }
  return `<script type="application/ld+json">${JSON.stringify(donnees)}</script>`;
}

/** Ouverture : le titre, puis la maquette et ses six etapes. */
function ouverture(contenu) {
  const { site, formations } = contenu;
  const etapes = chaque(parcours.etapes, (e, i) => {
    const liens = chaque(e.formations, (id) => {
      const f = formations.find((x) => x.id === id);
      return f ? `<a href="formations/${id}.html" data-f="${familleDe(id).id}">${esc(f.nomCourt)}</a>` : '';
    });
    return `
          <li class="etape${i === 0 ? ' active' : ''}">
            <button type="button" class="etape-bouton" data-etape="${i}" aria-pressed="${i === 0}">
              <span class="etape-no">${i + 1}</span>${esc(e.titre)}<i class="etape-jauge"></i></button>
            <div class="etape-texte"><p>${esc(e.texte)}</p><p class="etape-liens">${liens}</p></div>
          </li>`;
  });

  return `
  <section class="hero hero-accueil">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur hero-accueil-grille">
      <div class="hero-accueil-texte">
        <h1><span class="h1-geant">De la carte à&nbsp;la&nbsp;mine.</span>
          <span class="h1-suite">Formez-vous aux géosciences numériques, en&nbsp;français, sur des cas africains.</span></h1>
        <p class="hero-accroche">${enLettres(formations.length, true)} formations aux méthodes et aux
          logiciels que votre métier exige, avec des données qui ressemblent aux vôtres.</p>
        <div class="actions">
          <a href="#metiers" class="btn btn-jaune btn-large">Trouver ma formation</a>
          <a href="${lienWhatsApp(site.whatsapp, 'Bonjour CSA, je cherche une formation.')}"
             class="btn btn-verre btn-large" target="_blank" rel="noopener">${icone('whatsapp')} Parler à un formateur</a>
        </div>
      </div>
      <div class="mine" id="mine">
        <div class="mine-scene">
          ${imageDouble('decor/ensemble', '', {
            classe: 'mine-image', priorite: true, sizes: '(min-width: 1000px) 700px, 100vw',
            alt: 'Maquette de mine : relief boisé, bâtiments, fosse en gradins et sondages dans les couches du sous-sol',
          })}
          <p class="mine-astuce" hidden>${icone('main')} Faites tourner la maquette</p>
          <button type="button" class="mine-lecture" hidden aria-label="Mettre la maquette en pause">${icone('pause')}</button>
        </div>
      </div>
      <ol class="etapes" aria-label="Les étapes d'une mine">${etapes}
      </ol>
    </div>
  </section>`;
}

/** Les logiciels, ranges comme les elements d'un tableau periodique. */
function tableauLogiciels() {
  const cases = chaque(parcours.logiciels, (l) => `
        <li><a class="element" data-f="${familleDe(l.formation).id}" href="formations/${l.formation}.html">
          <b>${esc(l.symbole)}</b><span>${esc(l.nom)}</span><small>${esc(l.role)}</small></a></li>`);
  return `
  <section class="section section-elements">
    <div class="conteneur">
      <div class="tete-duo">
        <h2 class="section-titre">Vingt outils, déjà enseignés</h2>
        <p class="section-intro">Comme les éléments d'un minerai, chaque logiciel a son symbole.
          Touchez-en un&nbsp;: sa formation s'ouvre.</p>
      </div>
      <ul class="elements">${cases}
      </ul>
    </div>
  </section>`;
}

function chiffres(site) {
  const photo = photoMarque('hero-accueil.webp');
  const liste = chaque(site.chiffres, (c) => `
          <div>
            <dt>${esc(c.libelle)}</dt>
            <dd data-compte>${esc(c.valeur)}</dd>
            <p>${esc(c.detail)}</p>
          </div>`);
  return `
  <section class="section-photo">
    ${photo ? `<img src="${photo}" width="1600" height="720" loading="lazy" decoding="async"
         alt="Équipe CSA en campagne de prospection sur le terrain">` : ''}
    <div class="conteneur">
      <blockquote class="vision rev">L'avenir de l'Afrique ne dépend pas uniquement de ses ressources
        naturelles. Il dépend surtout de sa capacité à former des femmes et des hommes capables de les
        comprendre, de les valoriser et de les gérer durablement.</blockquote>
      <dl class="chiffres">${liste}
      </dl>
    </div>
    ${strates(2, '#F2F7FC')}
  </section>`;
}

/** Six metiers, six chemins : le visiteur part de son metier, pas du catalogue. */
export function sectionMetiers(contenu, { titre = 'Quel est votre métier\u00a0?', classe = 'section section-pale' } = {}) {
  const { formations } = contenu;
  const onglets = chaque(parcours.metiers, (m, i) => `
          <button type="button" role="tab" id="metier-${m.id}" aria-controls="chemin-${m.id}"
                  aria-selected="${i === 0}" data-f="${m.famille}"${i ? ' tabindex="-1"' : ''}>${esc(m.nom)}</button>`);
  const chemins = chaque(parcours.metiers, (m) => {
    const stations = chaque(m.parcours, (id) => {
      const f = formations.find((x) => x.id === id);
      if (!f) return '';
      return `
              <li data-f="${familleDe(id).id}"><a href="formations/${id}.html">
                <span class="station-image">${visuel(f, '', { alt: '', sizes: '200px' })}</span>
                <span class="station-point" aria-hidden="true"></span>
                <strong>${esc(f.nomCourt)}</strong><small>${esc(prixAffiche(f))}</small></a></li>`;
    });
    return `
          <div class="chemin" role="tabpanel" id="chemin-${m.id}" aria-labelledby="metier-${m.id}" data-f="${m.famille}">
            <h3>${esc(m.nom)}</h3>
            <p>${esc(m.phrase)}</p>
            <ol class="stations">${stations}
            </ol>
          </div>`;
  });
  return `
  <section class="${classe}" id="metiers">
    <div class="conteneur">
      <h2 class="section-titre">${titre}</h2>
      <p class="section-intro">Choisissez-le&nbsp;: le chemin s'affiche, dans l'ordre où nous conseillons
        de le suivre. Vous montez à la station qui correspond à votre niveau.</p>
      <div class="metiers" data-onglets>
        <div class="metiers-liste" role="tablist" aria-label="Métiers">${onglets}
        </div>
        <div class="metiers-chemins">${chemins}
        </div>
      </div>
    </div>
  </section>`;
}

const ICONES_PILIERS = ['formation', 'conseil', 'recherche', 'innovation'];

export function pageAccueil(contenu) {
  const {
    site, formations, temoignages: avis, guides, avisGuides, galerie, formateur,
  } = contenu;
  const n = formations.length;

  const phares = chaque(formations.filter((f) => f.phare), (f) => carteFormation(f));

  const piliers = chaque(site.piliers, (p, i) => `
        <a class="pilier pilier-${i + 1} rev" href="${i === 0 ? 'formations.html' : 'services.html'}">
          ${icone(ICONES_PILIERS[i])}
          <h3>${esc(p.titre)}</h3>
          <p>${enligne(p.texte)}</p>
        </a>`);

  const sectionGuides = guides.length ? `
  <section class="section section-nuit section-guides">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      <div class="tete-duo">
        <h2 class="section-titre">Apprendre seul, à son rythme</h2>
        <p class="section-intro">Nos guides pratiques en PDF montrent chaque fenêtre, chaque paramètre
          et chaque contrôle, sur un projet complet.</p>
      </div>
      <div class="cartes-guides">${chaque(guides, (g) => carteGuide(g))}
      </div>
      <p class="section-suite"><a href="guides.html" class="lien-fort">Voir les guides en détail ${icone('fleche')}</a></p>
    </div>
  </section>` : '';

  // Tant qu'aucun apprenant n'a donne de temoignage sur une formation, la
  // place revient aux avis des lecteurs des guides, presentes comme tels.
  const sectionAvis = (!avis.length && avisGuides.length)
    ? temoignages(avisGuides, 'Les lecteurs de nos guides en parlent', {
      classe: 'section',
      intro: 'Avis reçus en novembre 2026, recopiés mot pour mot. Nous ne publions '
        + 'jamais le nom de nos lecteurs, seulement leur pays et leur profil.',
    })
    : temoignages(avis, "Ils l'ont suivie", { classe: 'section' });

  const portrait = photoMarque('formateur.webp');

  const corps = `${ouverture(contenu)}
${tableauLogiciels()}
${sectionMetiers(contenu)}

  <section class="section">
    <div class="conteneur">
      <div class="tete-duo">
        <h2 class="section-titre">À la une du catalogue</h2>
        <p class="section-suite"><a href="formations.html" class="lien-fort">Voir les ${enLettres(n)} formations ${icone('fleche')}</a></p>
      </div>
    </div>
    <div class="rail" data-rail>
      <div class="rail-piste" tabindex="0" role="region" aria-label="Formations à la une">${phares}
      </div>
    </div>
  </section>

${chiffres(site)}

  <section class="section section-pale section-jeu" data-f="model">
    <div class="conteneur">
      <h2 class="section-titre">Huit sondages pour trouver le gisement</h2>
      <p class="section-intro">C'est le quotidien d'un géologue des ressources&nbsp;: forer coûte cher, il
        faut choisir où. Touchez la carte pour forer. À chaque sondage, le krigeage recalcule la teneur
        partout ailleurs et dit où il doute.</p>
      ${cadreDemo('gisement')}
    </div>
  </section>

  <section class="section section-methode">
    <div class="conteneur">
      <h2 class="section-titre">Comment nous enseignons</h2>
      <div class="methode">
        <article class="rev"><h3>Un seul gisement, du début à la fin</h3>
          <p>Pas d'exercices déconnectés. Chaque formation suit un jeu de données unique, du fichier
            brut au livrable que vous devrez produire en entreprise.</p></article>
        <article class="rev"><h3>Les erreurs font partie du cours</h3>
          <p>Un compositage qui ignore les contacts, un krigeage qui lisse trop, une classification trop
            optimiste&nbsp;: nous montrons ce qui fausse un résultat sans prévenir.</p></article>
        <article class="rev"><h3>Des données africaines</h3>
          <p>Latérites nickélifères, or birimien, orpaillage, nappes tropicales. Les cas d'étude viennent
            du continent où vous travaillez.</p></article>
        <article class="rev"><h3>On vous dit quand ne pas payer</h3>
          <p>Si une autre formation vous convient mieux, ou si aucune ne vous convient, nous vous le
            disons avant l'inscription. Nous préférons perdre une vente que votre confiance.</p></article>
      </div>
    </div>
  </section>

  <section class="piliers" aria-label="Nos quatre métiers">${piliers}
  </section>

${mosaique(galerie, '', 6)}
${sectionGuides}
${sectionAvis}

  <section class="section section-pale">
    <div class="conteneur formateur">
      ${portrait ? `<img class="formateur-portrait rev" src="${portrait}" width="640" height="800" loading="lazy" decoding="async"
           alt="${esc(formateur.nom)}, ${esc(formateur.titre)}">` : ''}
      <div class="rev">
        <h2 class="section-titre">Celui qui vous forme</h2>
        <p class="formateur-nom">${esc(formateur.nom)}</p>
        <p class="formateur-titre">${esc(formateur.titre)}</p>
        <p>${esc(formateur.formation)}.</p>
        <p>${esc(formateur.these)}.</p>
        <p><a href="a-propos.html" class="lien-fort">Qui sommes-nous ${icone('fleche')}</a></p>
      </div>
    </div>
  </section>

${appelFinal({
    titre: 'Vous ne savez pas par où commencer&nbsp;?',
    texte: `Dites-nous ce que vous faites aujourd'hui et ce que vous voulez savoir faire. Nous vous
          orientons, y compris vers la formation la moins chère si c'est celle qu'il vous faut.`,
    actions: `<a href="${lienWhatsApp(site.whatsapp, "Bonjour CSA, je souhaite un conseil sur le choix d'une formation.")}"
             class="btn btn-wa btn-large" target="_blank" rel="noopener">${icone('whatsapp')} Demander conseil</a>
          <a href="formations.html" class="btn btn-verre btn-large">Parcourir le catalogue</a>`,
    image: `
      <div class="appel-image">${imageDouble('decor/kimbassa', '', { alt: '', sizes: '(min-width: 1000px) 520px, 90vw' })}</div>`,
  })}`;

  return page({
    titre: `${site.nomComplet} — formations en géosciences numériques`,
    description: 'Formations certifiantes en géostatistique, logiciels miniers, '
      + 'SIG, télédétection et données, pour les professionnels des géosciences '
      + "d'Afrique francophone.",
    corps,
    schema: schemaOrganisation(site, n),
    actif: 'accueil',
    classe: 'page-accueil',
    chemin: 'index.html',
    scripts: ['mine.js', 'demo.js', 'demos/gisement.js'],
    contenu,
  });
}
