/** Composants reutilises par plusieurs pages. */

import { esc, chaque, slug } from '../lib/html.mjs';
import { bloc, enligne, texteSeul } from '../lib/markdown.mjs';
import {
  prixAffiche, prixNote, milliers, dateLongue, aujourdhui,
} from '../lib/format.mjs';
import { familleDe } from '../lib/parcours.mjs';
import { visuel } from './image.mjs';
import { icone } from './icones.mjs';

/* ── dates ─────────────────────────────────────────────────────── */

/**
 * Prochaine session, seulement si elle est encore a venir. Une date passee
 * ne s'affiche jamais : le build l'ecarte, et le script du site retire celles
 * qui expirent entre deux mises en ligne (attribut data-jusqua).
 */
export function sessionAVenir(f) {
  return f.prochaineSession && f.prochaineSession >= aujourdhui()
    ? f.prochaineSession : '';
}

/* ── separateurs ───────────────────────────────────────────────── */

const onde = (g, i, x) => Math.sin(x * 0.0044 + g * 1.7 + i * 0.6) * 9
  + Math.sin(x * 0.0117 + g * 3.1 + i * 1.3) * 5;

/**
 * Bas de section en couches geologiques. `bas` est la couleur de la section
 * suivante. Purement decoratif.
 */
export function strates(graine = 1, bas = '#fff', bandes = ['#B5443A', '#EBDCB0', '#7CC0EA']) {
  const L = 1440, H = 74, pas = 120;
  const couche = (i, y0, couleur) => {
    const p = [];
    for (let x = 0; x <= L; x += pas) p.push([x, y0 + onde(graine, i, x)]);
    let d = `M0 ${H}V${p[0][1].toFixed(1)}`;
    for (let k = 1; k < p.length; k++) {
      const [x, y] = p[k], [xa, ya] = p[k - 1];
      d += `C${xa + pas / 2} ${ya.toFixed(1)} ${x - pas / 2} ${y.toFixed(1)} ${x} ${y.toFixed(1)}`;
    }
    return `<path fill="${couleur}" d="${d}V${H}Z"/>`;
  };
  return `<svg class="strates" viewBox="0 0 ${L} ${H}" preserveAspectRatio="none" aria-hidden="true">${
    bandes.map((c, i) => couche(i, 18 + i * 9, c)).join('')}${couche(bandes.length, 18 + bandes.length * 9, bas)}</svg>`;
}

/* ── formations ────────────────────────────────────────────────── */

/** Reperes courts d'une formation : nouveaute, lieu. */
export function etiquettes(f) {
  const e = [];
  if (f.pastilleNouveau) e.push('<span class="etiquette etiquette-neuve">Nouveau</span>');
  if (/présentiel/i.test(f.format) && !/ligne/i.test(f.format)) {
    e.push('<span class="etiquette">Présentiel</span>');
  } else if (/présentiel/i.test(f.format)) {
    e.push('<span class="etiquette">En ligne ou présentiel</span>');
  } else if (/ligne/i.test(f.format)) {
    e.push('<span class="etiquette">En ligne</span>');
  }
  return e.join('');
}

/** Plus petit tarif publie, ou rien si le tarif n'est pas ferme. */
function prixMini(f) {
  if (f.statutPrix !== 'ferme') return '';
  return Number.isFinite(f.prix) ? f.prix : (f.prixMin ?? '');
}

const sansAccent = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Carte de formation : accueil, catalogue, formations voisines. */
export function carteFormation(f, prefixe = '') {
  const fam = familleDe(f.id);
  const url = `${prefixe}formations/${f.id}.html`;
  const session = sessionAVenir(f);
  const mots = sansAccent(texteSeul([f.nom, f.nomCourt, f.categorie, fam.nom,
    f.accroche, f.resume, f.outils].filter(Boolean).join(' ')));
  return `
      <article class="fiche" data-f="${fam.id}" data-id="${f.id}" data-prix="${prixMini(f)}"
               data-mots="${esc(mots)}">
        <div class="fiche-visuel">${visuel(f, prefixe, { alt: '', sizes: '(min-width: 1100px) 380px, (min-width: 700px) 46vw, 92vw' })}</div>
        <div class="fiche-corps">
          <p class="fiche-famille">${esc(fam.nom)}</p>
          <h3><a href="${url}">${esc(f.nomCourt)}</a></h3>
          <p class="fiche-accroche">${enligne(f.accroche)}</p>
          <p class="fiche-infos">${etiquettes(f)}<span class="etiquette">${esc(f.duree)}</span></p>${session ? `
          <p class="fiche-session" data-jusqua="${session}">Prochaine session&nbsp;: ${esc(dateLongue(session))}</p>` : ''}
        </div>
        <p class="fiche-prix"><span>${esc(prixAffiche(f))}</span>${icone('fleche')}</p>
      </article>`;
}

/** La legende du tarif, sauf quand elle ne fait que repeter « sur demande ». */
export const legendePrix = (f) => (f.statutPrix === 'propose' ? '' : prixNote(f));

/** Etiquette de prix, decoupee comme un billet. */
export function ticket(f) {
  const note = legendePrix(f);
  return `<p class="ticket"><strong>${esc(prixAffiche(f))}</strong>${note
    ? `<span>${esc(note)}</span>` : ''}</p>`;
}

/** Accordeon accessible. `items` = [{titre, corps}] */
export function accordeon(items, prefixeId) {
  const html = chaque(items, (item, i) => {
    const id = `${prefixeId}-${i}`;
    return `
        <div class="acc-item">
          <h3 class="acc-tete-conteneur">
            <button class="acc-tete" type="button" aria-expanded="false"
                    aria-controls="${id}" id="${id}-bouton">
              <span>${enligne(item.titre)}</span>
              <span class="chevron" aria-hidden="true"></span>
            </button>
          </h3>
          <div class="acc-corps" id="${id}" role="region"
               aria-labelledby="${id}-bouton">
            <div class="acc-corps-interne">${bloc(item.corps)}</div>
          </div>
        </div>`;
  });
  return `<div class="accordeon">${html}</div>`;
}

/**
 * Le programme se lit comme une carotte de sondage : une passe par module,
 * chacune avec sa roche. Meme mecanique que l'accordeon.
 */
export function carotte(modules) {
  const passes = chaque(modules, (m, i) => {
    const id = `prog-${i}`;
    // « Module 3 — Titre » : le numero est deja porte par la passe
    const titre = m.titre.replace(/^(Module|Séance|Partie)\s+\d+\s*[—–:-]\s*/i, '');
    return `
        <li class="passe">
          <span class="passe-roche" aria-hidden="true"><b>${i + 1}</b></span>
          <div class="acc-item">
            <h3 class="acc-tete-conteneur">
              <button class="acc-tete" type="button" aria-expanded="false"
                      aria-controls="${id}" id="${id}-bouton">
                <span>${enligne(titre)}</span>
                <span class="chevron" aria-hidden="true"></span>
              </button>
            </h3>
            <div class="acc-corps" id="${id}" role="region" aria-labelledby="${id}-bouton">
              <div class="acc-corps-interne">${bloc(m.corps)}</div>
            </div>
          </div>
        </li>`;
  });
  return `<ol class="carotte">${passes}</ol>`;
}

/** Comparatif Classique / Premium. */
export function formules(f) {
  if (!f.formules?.length) return '';

  const cartes = chaque(f.formules, (k) => {
    const usd = k.prixUsd
      ? ` <span class="formule-usd">≈ ${k.prixUsd} USD</span>` : '';
    const inclus = chaque(k.inclus, (x) => `<li class="oui">${icone('coche')}<span>${enligne(x)}</span></li>`);
    const exclus = chaque(k.exclus, (x) => `<li class="non">${icone('croix')}<span>${enligne(x)}</span></li>`);
    const badge = k.recommande
      ? '<span class="formule-badge">Avec accompagnement</span>' : '';
    return `
        <div class="formule${k.recommande ? ' formule-reco' : ''} rev">
          ${badge}
          <h3>${esc(k.nom)}</h3>
          <p class="formule-resume">${enligne(k.resume)}</p>
          <p class="formule-prix">${milliers(k.prix)} <small>FCFA${usd}</small></p>
          <ul class="formule-liste">${inclus}${exclus}</ul>
          <a href="../inscription.html?f=${esc(f.id)}"
             class="btn ${k.recommande ? 'btn-jaune' : 'btn-contour'} btn-bloc">
            Choisir ${esc(k.nom)}</a>
        </div>`;
  });

  return `
  <section class="section section-pale" id="formules">
    <div class="conteneur">
      <h2 class="section-titre">Choisissez votre formule</h2>
      <p class="section-intro">Le contenu est le même dans les deux cas.
        Ce qui change, c'est l'accompagnement et l'attestation.</p>
      <div class="formules">${cartes}</div>
      <p class="formule-note">Vous commencez en Classique et souhaitez passer
        en Premium&nbsp;? Vous ne payez que la différence.</p>
    </div>
  </section>`;
}

/** Section video, uniquement si un identifiant YouTube est renseigne. */
export function video(f) {
  if (!f.video) return '';
  const legende = f.videoLegende
    ? `<p class="video-legende">${enligne(f.videoLegende)}</p>` : '';
  return `
  <section class="section">
    <div class="conteneur">
      <h2 class="section-titre">La formation en quelques minutes</h2>
      <div class="video-cadre">
        <iframe src="https://www.youtube-nocookie.com/embed/${esc(f.video)}"
                title="Présentation — ${esc(f.nom)}" loading="lazy" allowfullscreen
                allow="accelerometer; encrypted-media; picture-in-picture"
                referrerpolicy="strict-origin-when-cross-origin"></iframe>
      </div>
      ${legende}
    </div>
  </section>`;
}

/**
 * Temoignages et avis. Une liste vide ne rend rien : on n'affiche jamais un
 * emplacement vide, et on ne fabrique jamais un avis.
 *
 * Options : `id` (ancre de la section), `intro` et `suite` (HTML deja
 * echappe, sous le titre et sous les cartes), `classe` de la section,
 * `liens` (la formation suivie mene a sa page ; depuis la racine du site).
 */
export function temoignages(liste, titre = "Ils l'ont suivie", options = {}) {
  const {
    id = '', intro = '', suite = '', classe = 'section section-pale', liens = false,
  } = options;
  if (!liste?.length) return '';

  const cartes = chaque(liste, (t) => `
        <figure class="avis rev${t.formation ? ' avis-cours' : ''}">
          <blockquote>${enligne(t.texte)}</blockquote>
          <figcaption>
            <span class="avis-pastille" aria-hidden="true">${t.initiales ? esc(t.initiales) : icone('formation')}</span>
            <span><strong>${esc(t.auteur)}</strong><small>${t.formation && liens
    ? `<a href="formations/${esc(t.formation)}.html">${esc(t.role)}</a>`
    : esc(t.role)}</small></span>
          </figcaption>
        </figure>`);

  return `
  <section class="${classe}"${id ? ` id="${esc(id)}"` : ''}>
    <div class="conteneur">
      <h2 class="section-titre">${esc(titre)}</h2>${intro ? `
      <p class="section-intro">${intro}</p>` : ''}
      <div class="avis-mur${liste.length === 1 ? ' avis-seul' : ''}">${cartes}
      </div>${suite}
    </div>
  </section>`;
}

/** Couverture d'un guide, montee en livre : tranche, dos et pages. */
export function livre(g, prefixe = '', alt = '') {
  return `<span class="livre"><span class="livre-corps">
            <img src="${prefixe}images/guides/${esc(g.couverture)}" alt="${esc(alt)}"
                 width="600" height="848" loading="lazy" decoding="async">
          </span></span>`;
}

/**
 * Carte compacte d'un guide pratique : couverture, prix, achat. Le detail du
 * guide est sur guides.html, a l'ancre de son identifiant.
 */
export function carteGuide(g, prefixe = '') {
  const page = `${prefixe}guides.html#${esc(g.id)}`;
  return `
      <article class="carte-guide rev">
        <a class="carte-guide-livre" href="${page}" tabindex="-1" aria-hidden="true">${livre(g, prefixe)}</a>
        <div>
          <h3><a href="${page}">${esc(g.nomCourt)}</a></h3>
          <p>${esc(g.accroche)}</p>
          <p class="carte-guide-prix"><strong>${milliers(g.prix)} FCFA</strong>
            <span>${esc(g.pages)} pages</span></p>
          <a href="${esc(g.lien)}" class="btn btn-jaune" target="_blank" rel="noopener">Acheter</a>
        </div>
      </article>`;
}

/** Fil d'Ariane. `chemin` = [[libelle, url] | [libelle]] */
export function filAriane(chemin) {
  const items = chaque(chemin, ([libelle, url]) => {
    const contenu = url
      ? `<a href="${url}">${esc(libelle)}</a>`
      : `<span aria-current="page">${esc(libelle)}</span>`;
    return `<li>${contenu}</li>`;
  });
  return `<nav class="fil" aria-label="Fil d'Ariane"><ol>${items}</ol></nav>`;
}

/** Liste a coches, pour les acquis, le public, les prerequis. */
export function listeCoches(items, classe = 'coches') {
  return `<ul class="${classe}">${chaque(items, (x) => `<li>${icone('coche')}<span>${enligne(x)}</span></li>`)}</ul>`;
}

/** Appel final, commun a toutes les pages. */
export function appelFinal({ titre, texte, actions, image = '', graine = 3 }) {
  return `
  <section class="appel">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur appel-grille${image ? ' avec-image' : ''}">
      <div class="rev">
        <h2>${titre}</h2>
        <p>${texte}</p>
        <div class="actions">${actions}</div>
      </div>${image}
    </div>
  </section>`;
}

export { slug };
