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
import { page } from '../components/layout.mjs';
import { temoignages, filAriane, listeCoches } from '../components/blocs.mjs';

/** Un livre numerique par guide, avec son offre, pour les moteurs de recherche. */
function schemaGuides(guides, site) {
  const base = site.domaine ? `https://${site.domaine}/` : '';
  const livres = guides.map((g) => {
    const livre = {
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
    if (base) livre.image = `${base}images/guides/${g.couverture}`;
    return livre;
  });
  return `<script type="application/ld+json">${JSON.stringify(livres)}</script>`;
}

function ficheGuide(g, contenu) {
  const { site, formations } = contenu;
  const formation = formations.find((f) => f.id === g.formation);

  const donnees = g.donnees ? `
          <aside class="encadre guide-donnees">
            <p class="encadre-titre">Les données d'exercice</p>
            <p>${enligne(g.donnees)}</p>${g.messageDonnees ? `
            <p><a href="${lienWhatsApp(site.whatsapp, g.messageDonnees)}"
                  target="_blank" rel="noopener">Demander les données sur WhatsApp</a></p>` : ''}
          </aside>` : '';

  const suite = formation ? `
          <p class="guide-suite">Vous préférez être accompagné par un formateur&nbsp;?
            <a href="formations/${esc(formation.id)}.html">Découvrir la formation
            ${esc(formation.nomCourt)}</a></p>` : '';

  return `
      <article class="guide" id="${esc(g.id)}">
        <a class="guide-couverture" href="${esc(g.lien)}" target="_blank" rel="noopener"
           aria-label="${esc(g.nomCourt)} sur la boutique CSA SkillStore">
          <img src="images/guides/${esc(g.couverture)}" alt="Couverture du ${esc(g.nom)}"
               width="600" height="848" loading="lazy" decoding="async">
        </a>
        <div class="guide-corps">
          <p class="surtitre">${esc(g.logiciel)}</p>
          <h2>${esc(g.nomCourt)}</h2>
          <p class="guide-titre-long">${esc(g.nom)}</p>
          <p class="guide-accroche">${enligne(g.accroche)}</p>
          ${listeCoches(g.contenu)}
          <p class="guide-meta">${esc(g.pages)} pages · PDF en français ·
            auteur&nbsp;: ${esc(g.auteur)}<br>${esc(g.projet)}</p>
          <div class="guide-achat">
            <p class="guide-prix">${milliers(g.prix)} FCFA
              <small>paiement unique · PDF reçu juste après le paiement</small></p>
            <a href="${esc(g.lien)}" class="btn btn-primaire btn-large"
               target="_blank" rel="noopener">Acheter le guide</a>
          </div>
          <p class="guide-apercu">Sur la boutique, les premières pages se
            feuillettent gratuitement avant l'achat.</p>
          ${donnees}
          ${suite}
        </div>
      </article>`;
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
  <section class="hero">
    <div class="conteneur">
      <h1>Guides pratiques</h1>
      <p class="hero-accroche">Nos formations, écran par écran, en PDF&nbsp;:
        chaque fenêtre, chaque paramètre, chaque contrôle. Pour apprendre seul,
        à votre rythme, ou garder un aide-mémoire à côté du logiciel.</p>
    </div>
  </section>

  <div class="conteneur">
    ${filAriane([['Accueil', 'index.html'], ['Guides pratiques']])}
  </div>

  <section class="section">
    <div class="conteneur">
      <div class="guides-liste">${chaque(guides, (g) => ficheGuide(g, contenu))}
      </div>
    </div>
  </section>

  ${avis}

  <section class="section">
    <div class="conteneur">
      <p class="surtitre">Mode d'emploi</p>
      <h2 class="section-titre">Comment recevoir votre guide</h2>
      <div class="grille grille-3">
        <article class="carte">
          <h3>1. Achetez sur la boutique</h3>
          <p>Le bouton « Acheter le guide » ouvre CSA SkillStore, notre
            boutique en ligne. Vous payez une seule fois.</p>
        </article>
        <article class="carte">
          <h3>2. Recevez le PDF</h3>
          <p>Le lien de téléchargement arrive par e-mail juste après le
            paiement. Si le fichier demande un mot de passe, c'est le numéro
            de commande indiqué dans cet e-mail. Vos achats restent aussi sur
            <a href="https://portal.chariow.com" target="_blank" rel="noopener">portal.chariow.com</a>.</p>
        </article>
        <article class="carte">
          <h3>3. Un souci&nbsp;? Écrivez-nous</h3>
          <p>Paiement refusé, e-mail introuvable, fichier qui ne s'ouvre pas&nbsp;:
            <a href="${waAide}" target="_blank" rel="noopener">écrivez-nous sur
            WhatsApp</a>, nous trouvons une solution ensemble.</p>
        </article>
      </div>
    </div>
  </section>

  <section class="cta-final">
    <div class="conteneur">
      <h2>Une question avant d'acheter&nbsp;?</h2>
      <p>Dites-nous ce que vous voulez faire avec le logiciel. Nous vous dirons
        si le guide suffit, ou si une formation accompagnée vous conviendra
        mieux.</p>
      <div class="cta-actions">
        <a href="${waQuestion}" class="btn btn-primaire btn-large"
           target="_blank" rel="noopener">Poser ma question sur WhatsApp</a>
        <a href="formations.html" class="btn btn-secondaire btn-large">
          Voir les formations</a>
      </div>
    </div>
  </section>`;

  return page({
    titre: `Guides pratiques ${listeNoms} en PDF — ${site.nom}`,
    description: `Les guides pratiques CSA en PDF : ${listeNoms}. Chaque `
      + 'fenêtre, chaque paramètre, chaque contrôle, sur un projet complet, '
      + 'avec les avis de nos lecteurs.',
    corps,
    schema: schemaGuides(guides, site),
    actif: 'guides',
    chemin: 'guides.html',
    contenu,
  });
}
