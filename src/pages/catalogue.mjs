/**
 * Catalogue : recherche, familles, budget. Sans JavaScript, la barre de tri
 * disparait et toutes les formations restent affichees.
 *
 * Adresse utile : formations.html?famille=envi ouvre directement une famille.
 */

import { esc, chaque } from '../lib/html.mjs';
import { lienWhatsApp, enLettres } from '../lib/format.mjs';
import { parcours, parFamille, familleDe } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import { carteFormation, filAriane, strates, appelFinal } from '../components/blocs.mjs';
import { imageDouble } from '../components/image.mjs';
import { icone } from '../components/icones.mjs';
import { sectionMetiers } from './accueil.mjs';

export function pageCatalogue(contenu) {
  const { site, formations } = contenu;
  const n = formations.length;
  const nombre = (id) => formations.filter((f) => familleDe(f.id).id === id).length;

  const familles = chaque(parcours.familles, (x) => `
            <button type="button" data-famille="${x.id}" data-f="${x.id}" aria-pressed="false">${esc(x.nom)}
              <b>${nombre(x.id)}</b></button>`);

  const corps = `
  <section class="hero hero-page hero-catalogue">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      ${filAriane([['Accueil', 'index.html'], ['Formations']])}
      <h1>${enLettres(n, true)} formations, un seul objectif</h1>
      <p class="hero-accroche">Vous rendre autonome sur les méthodes et les logiciels que votre
        métier exige, avec des données qui ressemblent aux vôtres.</p>
      <form class="tri" id="tri" role="search" aria-label="Chercher une formation">
        <label class="tri-mot">${icone('loupe')}<span class="invisible">Rechercher</span>
          <input type="search" id="tri-mot" placeholder="Logiciel, méthode, métier…" autocomplete="off"></label>
        <label class="tri-budget"><span class="invisible">Budget</span>
          <select id="tri-budget">
            <option value="">Tous les budgets</option>
            <option value="30000">30 000 FCFA ou moins</option>
            <option value="100000">100 000 FCFA ou moins</option>
            <option value="150000">150 000 FCFA ou moins</option>
            <option value="200000">200 000 FCFA ou moins</option>
          </select></label>
        <div class="tri-familles" role="group" aria-label="Familles">
            <button type="button" data-famille="" aria-pressed="true">Toutes <b>${n}</b></button>${familles}
        </div>
      </form>
    </div>
    ${strates(6, '#F2F7FC')}
  </section>

  <section class="section section-pale section-fiches">
    <div class="conteneur">
      <p class="tri-resultat" id="tri-resultat" role="status" aria-live="polite"></p>
      <h2 class="invisible">Toutes les formations</h2>
      <div class="fiches" id="fiches">${chaque(parFamille(formations), (f) => carteFormation(f))}
      </div>
      <div class="tri-vide" id="tri-vide" hidden>
        <p>Aucune formation ne répond à cette recherche.</p>
        <p class="actions"><button type="button" class="btn btn-contour" id="tri-effacer">Tout afficher</button>
          <a href="${lienWhatsApp(site.whatsapp, 'Bonjour CSA, je cherche une formation que je ne trouve pas sur votre site : ')}"
             class="btn btn-wa" target="_blank" rel="noopener">${icone('whatsapp')} Nous la demander</a></p>
      </div>
    </div>
  </section>

${sectionMetiers(contenu, { titre: 'Ou partez de votre métier', classe: 'section' })}

${appelFinal({
    titre: 'Vous hésitez entre deux formations&nbsp;?',
    texte: `Dites-nous ce que vous faites aujourd'hui et ce que vous voulez savoir faire.
          Nous vous orientons honnêtement.`,
    actions: `<a href="${lienWhatsApp(site.whatsapp, "Bonjour CSA, j'hésite entre plusieurs formations.")}"
             class="btn btn-wa btn-large" target="_blank" rel="noopener">${icone('whatsapp')} Demander conseil</a>`,
    image: `
      <div class="appel-image">${imageDouble('decor/nuage', '', { alt: '', sizes: '(min-width: 1000px) 480px, 80vw' })}</div>`,
  })}`;

  return page({
    titre: `Catalogue des formations — ${site.nom}`,
    description: `Les ${enLettres(n)} formations CSA en géostatistique, `
      + 'logiciels miniers, SIG, télédétection, géophysique, environnement, '
      + 'données et IA.',
    corps,
    actif: 'formations',
    classe: 'page-catalogue',
    chemin: 'formations.html',
    contenu,
  });
}
