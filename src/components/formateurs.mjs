/**
 * Les formateurs : la carte courte (accueil, a propos) et le lien vers le
 * profil complet, sur formateurs.html. Le contenu vient de
 * content/formateur.json.
 */

import { esc, chaque } from '../lib/html.mjs';
import { imageDouble } from './image.mjs';
import { icone } from './icones.mjs';

/** Adresse du profil d'un formateur. */
export const adresseProfil = (p, prefixe = '') => `${prefixe}formateurs.html#${p.id}`;

/** Portrait en deux tailles. Un `alt` vide quand le nom est ecrit a cote. */
export const portrait = (p, prefixe = '', o = {}) => imageDouble(p.photo, prefixe, {
  alt: `${p.nom}, ${p.titre}`, ...o,
});

/** Une carte par formateur : la photo, le nom, une phrase, le lien. */
export function cartesFormateurs(formateurs, prefixe = '') {
  return `<div class="cartes-formateurs">${chaque(formateurs, (p) => `
        <article class="carte-formateur rev" data-f="${p.famille}">
          <a class="carte-formateur-photo" href="${adresseProfil(p, prefixe)}" tabindex="-1" aria-hidden="true">${portrait(p, prefixe, {
    alt: '', sizes: '(min-width: 1000px) 380px, (min-width: 760px) 36vw, 92vw',
  })}</a>
          <div>
            <h3><a href="${adresseProfil(p, prefixe)}">${esc(p.nom)}</a></h3>
            <p class="formateur-titre">${esc(p.titre)}</p>
            <p>${esc(p.resume)}</p>
            <a class="lien-fort" href="${adresseProfil(p, prefixe)}">Lire le profil complet ${icone('fleche')}</a>
          </div>
        </article>`)}
      </div>`;
}
