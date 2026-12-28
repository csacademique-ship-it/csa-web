/** Pages services, a propos, mentions, merci et page introuvable. */

import { esc, chaque } from '../lib/html.mjs';
import { lienWhatsApp } from '../lib/format.mjs';
import { parcours } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import { filAriane, strates, appelFinal, listeCoches } from '../components/blocs.mjs';
import { sectionGalerie, photoMarque } from '../components/galerie.mjs';
import { imageDouble } from '../components/image.mjs';
import { icone } from '../components/icones.mjs';

/** Ouverture commune aux pages interieures. */
function ouverture({ fil, titre, texte = '', image = '', bas = '#fff', graine = 4 }) {
  return `
  <section class="hero hero-page${image ? ' hero-image' : ''}">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      ${filAriane([['Accueil', 'index.html'], [fil]])}
      <div class="hero-page-grille">
        <div>
          <h1>${titre}</h1>
          ${texte ? `<p class="hero-accroche">${texte}</p>` : ''}
        </div>${image ? `
        <div class="hero-page-visuel" data-parallaxe>${image}</div>` : ''}
      </div>
    </div>
    ${strates(graine, bas)}
  </section>`;
}

/* ══════════════════════════════════════════════════════════════════
   SERVICES
   ══════════════════════════════════════════════════════════════════ */

const MISSION = [
  ['Vous nous écrivez', "Par WhatsApp ou par e-mail : le besoin, le site, les données que vous avez, l'échéance."],
  ['Nous cadrons', 'Un échange, puis des termes de référence : objectifs, méthode, livrables, limites.'],
  ['Vous décidez', 'Un devis par prestation, avec sa référence. Rien ne commence sans votre accord.'],
  ['Nous réalisons', "Sur le terrain ou au bureau, avec des points d'étape et des résultats partagés."],
  ['Nous contrôlons', 'Données, calculs et cartes sont relus avant de vous parvenir.'],
  ['Nous restituons', 'Rapport, cartes, fichiers sources et une séance pour répondre à vos questions.'],
];

export function pageServices(contenu) {
  const { site } = contenu;

  const services = chaque(parcours.services, (s) => `
        <article class="service rev" data-f="${s.famille}" id="${s.id}">
          <div class="service-tete">
            <div class="service-image">${imageDouble(s.image, '', { alt: '', sizes: '(min-width: 1000px) 360px, 80vw' })}</div>
            <h2>${esc(s.nom)}</h2>
          </div>
          <div class="service-corps">
            <p>${esc(s.phrase)}</p>
            <h3>Vous recevez</h3>
            ${listeCoches(s.recu)}
          </div>
        </article>`);

  const choix = chaque(parcours.services, (s, i) => `
            <label data-f="${s.famille}"><input type="radio" name="service" value="${esc(s.nom)}"${i === 0 ? ' checked' : ''}>
              <span>${esc(s.nom)}</span></label>`);

  const corps = `
${ouverture({
    fil: 'Services',
    titre: 'Neuf services, du premier relevé au rapport final',
    texte: `Pour les entreprises, les administrations, les bureaux d'études et les chercheurs.
            Un seul service, ou plusieurs qui s'enchaînent sur le même projet.`,
    image: imageDouble('decor/ensemble', '', { alt: 'Maquette de mine : relief, bâtiments, fosse et sous-sol', priorite: true, sizes: '(min-width: 1000px) 620px, 94vw' }),
    bas: '#F2F7FC',
  })}

  <section class="section section-pale">
    <div class="conteneur">
      <div class="services">${services}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="conteneur">
      <h2 class="section-titre">Une mission, six étapes</h2>
      <p class="section-intro">Pour une mission de terrain, le devis porte sur nos honoraires. Transport,
        séjour, analyses et autorisations restent à votre charge&nbsp;: nous les chiffrons ensemble dès le départ.</p>
      <ol class="mission">${chaque(MISSION, ([t, x]) => `
        <li class="rev"><h3>${esc(t)}</h3><p>${esc(x)}</p></li>`)}
      </ol>
    </div>
  </section>

  <section class="section section-nuit" id="demande">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      <h2 class="section-titre">Décrivez votre besoin en trois touches</h2>
      <p class="section-intro">Le message s'écrit tout seul. Vous le relisez, vous l'envoyez sur WhatsApp.</p>
      <form class="demande" id="demande-form" data-numero="${esc(site.whatsapp)}">
        <fieldset class="demande-services">
          <legend>1. Le service</legend>
          <div>${choix}
          </div>
        </fieldset>
        <fieldset>
          <legend>2. Vous êtes</legend>
          <label class="invisible" for="demande-qui">Votre profil</label>
          <select id="demande-qui">
            <option value="Je vous écris pour une entreprise.">une entreprise</option>
            <option value="Je vous écris pour une compagnie minière.">une compagnie minière</option>
            <option value="Je vous écris pour un bureau d'études.">un bureau d'études</option>
            <option value="Je vous écris pour une administration.">une administration</option>
            <option value="Je vous écris pour une association.">une ONG ou une association</option>
            <option value="Je vous écris pour un établissement d'enseignement.">un établissement d'enseignement</option>
            <option value="Je fais de la recherche.">un chercheur ou un étudiant</option>
          </select>
        </fieldset>
        <fieldset>
          <legend>3. Votre échéance</legend>
          <label class="invisible" for="demande-quand">Votre échéance</label>
          <select id="demande-quand">
            <option>ce mois-ci</option><option selected>dans les trois mois</option>
            <option>dans l'année</option><option>pas encore fixée</option>
          </select>
        </fieldset>
        <div class="demande-message">
          <p id="demande-texte">Bonjour CSA, je souhaite parler d'une mission de conseil.</p>
          <a class="btn btn-wa btn-large" id="demande-lien" target="_blank" rel="noopener"
             href="${lienWhatsApp(site.whatsapp, "Bonjour CSA, je souhaite parler d'une mission de conseil.")}">${icone('whatsapp')} Envoyer sur WhatsApp</a>
          <p class="demande-mail">Vous préférez l'e-mail&nbsp;? <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>
        </div>
      </form>
    </div>
  </section>`;

  return page({
    titre: `Conseil, recherche et innovation — ${site.nom}`,
    description: 'Neuf services en géosciences : cartographie, drone, prospection, '
      + 'géophysique, ressources, planification minière, environnement, données et IA.',
    corps,
    actif: 'services',
    chemin: 'services.html',
    contenu,
  });
}

/* ══════════════════════════════════════════════════════════════════
   À PROPOS
   ══════════════════════════════════════════════════════════════════ */

export function pageAPropos(contenu) {
  const { site, formateur, references, galerie } = contenu;
  const portrait = photoMarque('formateur.webp');

  const clients = chaque(references, (r) => {
    const nom = r.accord ? r.nom : 'Groupe scolaire (nom communiqué sur accord)';
    return `
        <article class="reference rev">
          <p class="reference-volume">${esc(r.volume)}</p>
          <h3>${esc(nom)}</h3>
          <p class="reference-lieu">${icone('epingle')} ${esc(r.lieu)}</p>
          <p>${esc(r.mission)}. ${esc(r.detail)}</p>
        </article>`;
  });

  const corps = `
${ouverture({
    fil: 'À propos',
    titre: 'Des compétences africaines pour les ressources africaines',
    texte: `${esc(site.nomComplet)} est un institut de formation, de conseil, de recherche appliquée et de
            solutions numériques pour les géosciences, les mines et l'environnement. Il est installé à
            Yaoundé, au Cameroun.`,
    image: imageDouble('formations/qgis-pro', '', { alt: "Relief de l'Afrique, avec une épingle sur le Cameroun", priorite: true, sizes: '(min-width: 1000px) 560px, 90vw' }),
    graine: 9,
  })}

  <section class="section">
    <div class="conteneur pourquoi">
      <h2 class="section-titre">Pourquoi CSA existe</h2>
      <div>
        <p class="grand-texte">Entre ce qu'on apprend à l'université et ce qu'un employeur attend d'un
          géologue le premier jour, il y a un écart que personne ne comble.</p>
        <p>Les logiciels du métier ne s'enseignent presque nulle part en Afrique francophone. Les
          formations officielles se donnent en Europe, en anglais, à plusieurs milliers d'euros.</p>
        <p>CSA existe pour combler cet écart, en français, avec des données africaines, à des tarifs
          qui restent accessibles.</p>
      </div>
    </div>
  </section>

  <section class="section section-nuit">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      <h2 class="section-titre">De l'école à la mine</h2>
      <p class="section-intro">Former est notre premier métier. Ce n'est pas notre dernier horizon&nbsp;: CSA
        veut donner naissance à une société minière africaine.</p>
      <ol class="horizons">${chaque(parcours.horizons, (h) => `
        <li class="rev"><h3>${esc(h.nom)}</h3><p>${esc(h.texte)}</p></li>`)}
      </ol>
      <p class="section-suite">C'est un cap, pas une annonce&nbsp;: chaque formation et chaque mission nous en rapproche.</p>
    </div>
  </section>

  <section class="section" id="formateur">
    <div class="conteneur formateur">
      ${portrait ? `<img class="formateur-portrait rev" src="${portrait}" width="640" height="800"
           alt="${esc(formateur.nom)}, ${esc(formateur.titre)}" loading="lazy" decoding="async">` : ''}
      <div class="rev">
        <h2 class="section-titre">Le formateur</h2>
        <p class="formateur-nom">${esc(formateur.nom)}</p>
        <p class="formateur-titre">${esc(formateur.titre)}</p>
        <p>${esc(formateur.formation)}.</p>
        ${formateur.these ? `<p>${esc(formateur.these)}.</p>` : ''}
        <p>${esc(formateur.experience)}.</p>
        <ul class="puces-logiciels" aria-label="Logiciels maîtrisés">${chaque(formateur.logiciels || [], (l) => `<li>${esc(l)}</li>`)}</ul>
        ${formateur.certifications?.length ? listeCoches(formateur.certifications) : ''}
      </div>
    </div>
  </section>

  ${sectionGalerie(galerie, '', { classeSection: 'section section-pale' })}

  <section class="section">
    <div class="conteneur">
      <h2 class="section-titre">Ils nous ont fait confiance</h2>
      <div class="references">${clients}
      </div>
    </div>
  </section>

${appelFinal({
    titre: 'Une question&nbsp;?',
    texte: `WhatsApp ${esc(site.whatsappAffiche)}, réponse sous 48 heures.`,
    actions: `<a href="${lienWhatsApp(site.whatsapp, 'Bonjour CSA.')}" class="btn btn-wa btn-large"
             target="_blank" rel="noopener">${icone('whatsapp')} Nous écrire</a>
          <a href="formations.html" class="btn btn-verre btn-large">Voir les formations</a>`,
    image: `
      <div class="appel-image">${imageDouble('decor/mindoura', '', { alt: '', sizes: '(min-width: 1000px) 480px, 80vw' })}</div>`,
  })}`;

  return page({
    titre: `À propos — ${site.nomComplet}`,
    description: 'CSA forme les professionnels des géosciences d\'Afrique '
      + 'francophone. Notre raison d\'être, notre formateur, nos références.',
    corps,
    actif: 'a-propos',
    chemin: 'a-propos.html',
    contenu,
  });
}

/* ══════════════════════════════════════════════════════════════════
   MENTIONS LÉGALES
   ══════════════════════════════════════════════════════════════════ */

export function pageMentions(contenu) {
  const { site } = contenu;

  const corps = `
${ouverture({ fil: 'Mentions légales', titre: 'Mentions légales', graine: 11 })}
  <section class="section">
    <div class="conteneur conteneur-texte texte-long">
      <h2>Éditeur</h2>
      <p>${esc(site.nomComplet)}<br>
        ${esc(site.pays)}<br>
        E-mail : <a href="mailto:${esc(site.email)}">${esc(site.email)}</a><br>
        WhatsApp : ${esc(site.whatsappAffiche)}</p>

      <h2>Hébergement</h2>
      <p>Ce site est un site statique hébergé sur une plateforme de
        distribution de contenu. Aucune base de données n'est exploitée
        côté serveur.</p>

      <h2>Données personnelles</h2>
      <p>Les informations transmises via le formulaire d'inscription
        (nom, téléphone, e-mail, pays, profil, organisation, message) sont
        utilisées exclusivement pour traiter votre demande de formation.
        Elles ne sont ni vendues, ni cédées, ni transmises à des tiers à
        des fins commerciales.</p>
      <p>Vous pouvez demander à consulter, corriger ou supprimer vos
        données en écrivant à
        <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.</p>

      <h2>Cookies</h2>
      <p>Ce site ne dépose aucun cookie de mesure d'audience ni de
        publicité. Les vidéos éventuellement intégrées sont servies par
        <code>youtube-nocookie.com</code>&nbsp;: aucun cookie publicitaire
        n'est déposé tant que vous ne lancez pas la lecture.</p>

      <h2>Démonstrations et illustrations</h2>
      <p>Les démonstrations interactives calculent dans votre navigateur, sur
        des données simulées&nbsp;: rien n'est envoyé, rien n'est enregistré.
        Les images en trois dimensions sont des illustrations de CSA.</p>

      <h2>Propriété intellectuelle</h2>
      <p>Les contenus pédagogiques, supports, jeux de données et visuels
        présentés sur ce site sont la propriété de ${esc(site.nom)}. Les
        noms de logiciels cités (ISATIS, Surpac, Vulcan, Datamine,
        Leapfrog, ArcGIS, ERDAS, ENVI, Oasis Montaj, Whittle, MineSched)
        sont des marques de leurs éditeurs respectifs. CSA n'est affilié à
        aucun d'entre eux et ne fournit aucune licence.</p>
      <p>Polices de caractères&nbsp;: versions allégées de League Gothic et de
        Source Sans Pro, sous licence libre SIL Open Font License 1.1.</p>
    </div>
  </section>`;

  return page({
    titre: `Mentions légales — ${site.nom}`,
    description: 'Mentions légales, traitement des données personnelles et '
      + 'propriété intellectuelle.',
    corps,
    actif: '',
    chemin: 'mentions.html',
    contenu,
  });
}

/* ══════════════════════════════════════════════════════════════════
   MERCI ET PAGE INTROUVABLE
   ══════════════════════════════════════════════════════════════════ */

export function pageMerci(contenu) {
  const { site } = contenu;

  const corps = `
  <section class="hero hero-page hero-message">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      <div class="message-image">${imageDouble('decor/portable', '', { alt: '', priorite: true, sizes: '320px' })}</div>
      <h1>Votre demande est bien arrivée</h1>
      <p class="hero-accroche">Un membre de l'équipe CSA vous répond sous 48 heures avec le programme
        détaillé, les dates et les modalités d'inscription.</p>
      <p>Vous devriez recevoir un accusé de réception par e-mail dans les prochaines minutes. Pensez à
        regarder vos courriers indésirables.</p>
      <div class="actions">
        <a href="${lienWhatsApp(site.whatsapp, "Bonjour CSA, je viens d'envoyer le formulaire d'inscription.")}"
           class="btn btn-wa btn-large" target="_blank" rel="noopener">${icone('whatsapp')} C'est urgent, j'écris</a>
        <a href="formations.html" class="btn btn-verre btn-large">Retour au catalogue</a>
      </div>
    </div>
  </section>`;

  return page({
    titre: `Merci — ${site.nom}`,
    description: 'Votre demande d\'inscription a bien été enregistrée.',
    corps,
    actif: '',
    classe: 'page-message',
    chemin: 'merci.html',
    contenu,
  });
}

/** Netlify sert ce fichier pour toute adresse inconnue : liens depuis la racine. */
export function pageIntrouvable(contenu) {
  const { site } = contenu;

  const corps = `
  <section class="hero hero-page hero-message">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      <div class="message-image">${imageDouble('decor/carottes', '/', { alt: '', priorite: true, sizes: '320px' })}</div>
      <h1>Ce sondage est stérile</h1>
      <p class="hero-accroche">Cette adresse ne mène à aucune page. Elle a peut-être changé de place.</p>
      <div class="actions">
        <a href="/formations.html" class="btn btn-jaune btn-large">Voir les formations</a>
        <a href="/index.html" class="btn btn-verre btn-large">Retour à l'accueil</a>
      </div>
    </div>
  </section>`;

  return page({
    titre: `Page introuvable — ${site.nom}`,
    description: "Cette adresse ne mène à aucune page du site de CSA. Retrouvez les formations depuis le catalogue.",
    corps,
    actif: '',
    classe: 'page-message',
    prefixe: '/',
    chemin: '',
    contenu,
  });
}
