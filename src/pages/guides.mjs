/**
 * Page des guides pratiques : couverture, contenu, prix et lien d'achat de
 * chaque guide, puis les avis des lecteurs.
 *
 * Les guides se vendent sur la boutique CSA SkillStore (Chariow) : le site
 * presente, la boutique encaisse et livre le PDF. Le contenu vient de
 * content/guides.json.
 */

import { esc, chaque } from '../lib/html.mjs';
import { enligne } from '../lib/markdown.mjs';
import { milliers, lienWhatsApp } from '../lib/format.mjs';
import { familleDe } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import { temoignages, filAriane, listeCoches, livre, strates, appelFinal } from '../components/blocs.mjs';
import { icone } from '../components/icones.mjs';

/** Un livre numerique par guide, avec son offre, pour les moteurs de recherche. */
function schemaGuides(guides, site) {
  const base = site.domaine ? `https://${site.domaine}/` : '';
  const livres = guides.map((g) => {
    const donnees = {
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: g.nom,
      author: { '@type': 'Person', name: g.auteur.replace(/^Ing\.\s*/, '') },
      publisher: { '@type': 'Organization', name: site.nomComplet },
      inLanguage: 'fr',
      bookFormat: 'https://schema.org/EBook',
      numberOfPages: g.pages,
      offers: {
        '@type': 'Offer',
        price: g.prix,
        priceCurrency: 'XAF',
        url: g.lien,
        availability: 'https://schema.org/InStock',
      },
    };
    if (base) donnees.image = `${base}images/guides/${g.couverture}`;
    return donnees;
  });
  return `<script type="application/ld+json">${JSON.stringify(livres)}</script>`;
}

function ficheGuide(g, contenu) {
  const { site, formations } = contenu;
  const formation = formations.find((f) => f.id === g.formation);

  const donnees = g.donnees ? `
          <aside class="guide-donnees">
            <h3>Les données d'exercice</h3>
            <p>${enligne(g.donnees)}</p>${g.messageDonnees ? `
            <p><a href="${lienWhatsApp(site.whatsapp, g.messageDonnees)}"
                  target="_blank" rel="noopener">Demander les données sur WhatsApp</a></p>` : ''}
          </aside>` : '';

  const suite = formation ? `
          <p class="guide-suite">Vous préférez être accompagné par un formateur&nbsp;?
            <a href="formations/${esc(formation.id)}.html">Découvrir la formation
            ${esc(formation.nomCourt)}</a></p>` : '';

  return `
  <section class="guide" id="${esc(g.id)}" data-f="${formation ? familleDe(formation.id).id : 'model'}">
    <div class="conteneur guide-grille">
      <a class="guide-couverture" href="${esc(g.lien)}" target="_blank" rel="noopener"
         aria-label="${esc(g.nomCourt)} sur la boutique CSA SkillStore">${livre(g, '', `Couverture du ${g.nom}`)}</a>
      <div class="guide-corps">
        <h2>${esc(g.nomCourt)}</h2>
        <p class="guide-accroche">${enligne(g.accroche)}</p>
        <dl class="guide-chiffres">
          <div><dt>pages</dt><dd data-compte>${esc(g.pages)}</dd></div>
          <div><dt>modules</dt><dd data-compte>${esc(g.modules)}</dd></div>
          <div><dt>captures annotées</dt><dd data-compte>${esc(g.captures)}</dd></div>
        </dl>
        ${listeCoches(g.contenu)}
        <p class="guide-meta">${esc(g.logiciel)}. ${esc(g.projet)} Auteur&nbsp;: ${esc(g.auteur)}.</p>
        <div class="guide-achat">
          <p class="ticket"><strong>${milliers(g.prix)} FCFA</strong><span>paiement unique, PDF reçu juste après</span></p>
          <a href="${esc(g.lien)}" class="btn btn-jaune btn-large" target="_blank" rel="noopener">Acheter le guide</a>
        </div>
        <p class="guide-apercu">Sur la boutique, les premières pages se feuillettent gratuitement avant l'achat.</p>
        ${donnees}
        ${suite}
      </div>
    </div>
  </section>`;
}

export function pageGuides(contenu) {
  const { site, guides, avisGuides } = contenu;
  const waQuestion = lienWhatsApp(
    site.whatsapp, "Bonjour CSA, j'ai une question sur vos guides pratiques.");
  const waAide = lienWhatsApp(
    site.whatsapp,
    "PAIEMENT - Bonjour CSA, je n'arrive pas à acheter ou à télécharger un guide pratique.");

  const noms = guides.map((g) => g.court);
  const listeNoms = noms.length > 1
    ? `${noms.slice(0, -1).join(', ')} et ${noms[noms.length - 1]}` : noms.join('');

  const avis = avisGuides.length ? temoignages(
    avisGuides,
    "Ce qu'en disent nos lecteurs",
    {
      id: 'avis',
      intro: 'Avis reçus par e-mail et sur notre boutique en novembre 2026, '
        + 'recopiés mot pour mot, fautes de frappe comprises. Par discrétion, '
        + 'nous ne publions ni le nom ni les coordonnées de nos lecteurs&nbsp;: '
        + 'seulement leur pays et, quand nous le connaissons, leur profil.',
    },
  ) : '';

  const corps = `
  <section class="hero hero-page hero-guides">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      ${filAriane([['Accueil', 'index.html'], ['Guides pratiques']])}
      <div class="hero-page-grille">
        <div>
          <h1>Le logiciel d'un côté, le guide de l'autre</h1>
          <p class="hero-accroche">Nos formations, écran par écran, en PDF&nbsp;: chaque fenêtre, chaque
            paramètre, chaque contrôle. Pour apprendre seul, ou garder un aide-mémoire sous la main.</p>
        </div>
        <div class="etagere" data-parallaxe>${chaque(guides, (g) => `<a href="#${esc(g.id)}" aria-label="${esc(g.nomCourt)}">${livre(g)}</a>`)}</div>
      </div>
    </div>
    <div data-f="${familleDe(guides[0]?.formation).id}">${strates(8, 'var(--cp)')}</div>
  </section>

  ${chaque(guides, (g) => ficheGuide(g, contenu))}

  ${avis}

  <section class="section">
    <div class="conteneur">
      <h2 class="section-titre">Comment recevoir votre guide</h2>
      <ol class="mission mission-3">
        <li class="rev"><h3>Achetez sur la boutique</h3>
          <p>Le bouton « Acheter le guide » ouvre CSA SkillStore, notre boutique en ligne. Vous payez une seule fois.</p></li>
        <li class="rev"><h3>Recevez le PDF</h3>
          <p>Le lien de téléchargement arrive par e-mail juste après le paiement. Si le fichier demande un
            mot de passe, c'est le numéro de commande indiqué dans cet e-mail. Vos achats restent aussi sur
            <a href="https://portal.chariow.com" target="_blank" rel="noopener">portal.chariow.com</a>.</p></li>
        <li class="rev"><h3>Un souci&nbsp;? Écrivez-nous</h3>
          <p>Paiement refusé, e-mail introuvable, fichier qui ne s'ouvre pas&nbsp;:
            <a href="${waAide}" target="_blank" rel="noopener">écrivez-nous sur WhatsApp</a>, nous trouvons
            une solution ensemble.</p></li>
      </ol>
    </div>
  </section>

${appelFinal({
    titre: "Une question avant d'acheter&nbsp;?",
    texte: `Dites-nous ce que vous voulez faire avec le logiciel. Nous vous dirons si le guide suffit, ou si
          une formation accompagnée vous conviendra mieux.`,
    actions: `<a href="${waQuestion}" class="btn btn-wa btn-large" target="_blank" rel="noopener">${icone('whatsapp')} Poser ma question</a>
          <a href="formations.html" class="btn btn-verre btn-large">Voir les formations</a>`,
  })}`;

  return page({
    titre: `Guides pratiques ${listeNoms} en PDF — ${site.nom}`,
    description: `Les guides pratiques CSA en PDF : ${listeNoms}. Chaque `
      + 'fenêtre, chaque paramètre, chaque contrôle, sur un projet complet, '
      + 'avec les avis de nos lecteurs.',
    corps,
    schema: schemaGuides(guides, site),
    actif: 'guides',
    classe: 'page-guides',
    chemin: 'guides.html',
    contenu,
  });
}
