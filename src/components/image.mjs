/**
 * Visuel de formation.
 *
 * Chaque formation a son image, qui montre ce qu'on y fait : un filon entre
 * des sondages pour Leapfrog, des phases de fosse pour la planification…
 * Deux fichiers par formation, a fond transparent, dans
 * `public/images/formations/` :
 *
 *   leapfrog-geo.webp         la grande, pour l'ouverture de la fiche (1200 px)
 *   leapfrog-geo-carte.webp   la petite, pour les cartes et les telephones (720 px)
 *
 * Les textes de remplacement sont dans `content/parcours.json`, cle « images ».
 * Sans image, un bloc aux couleurs de la famille prend la place : jamais une
 * image cassee, jamais un trou. Le build liste les images manquantes.
 */

import { existsSync, openSync, readSync, closeSync } from 'node:fs';
import { join } from 'node:path';
import { PUBLIC } from '../lib/chemins.mjs';
import { esc } from '../lib/html.mjs';
import { parcours } from '../lib/parcours.mjs';

/** Extensions acceptees, par ordre de preference. */
export const EXTENSIONS = ['avif', 'webp', 'jpg', 'jpeg', 'png', 'svg'];

const DOSSIER = join(PUBLIC, 'images', 'formations');

/** Chemin web de l'image d'une formation, ou null si aucune n'existe. */
export function trouverImage(id) {
  for (const ext of EXTENSIONS) {
    if (existsSync(join(DOSSIER, `${id}.${ext}`))) {
      return `images/formations/${id}.${ext}`;
    }
  }
  return null;
}

/** Liste des formations sans visuel. */
export function imagesManquantes(formations) {
  return formations.filter((f) => !trouverImage(f.id)).map((f) => f.id);
}

const memoire = new Map();

/** Largeur et hauteur d'un fichier WebP, lues dans son en-tete. */
export function dimensions(cheminWeb) {
  if (memoire.has(cheminWeb)) return memoire.get(cheminWeb);
  const t = Buffer.alloc(30);
  let d = [1200, 800];
  try {
    const f = openSync(join(PUBLIC, cheminWeb), 'r');
    readSync(f, t, 0, 30, 0);
    closeSync(f);
    const genre = t.toString('latin1', 12, 16);
    if (genre === 'VP8X') d = [t.readUIntLE(24, 3) + 1, t.readUIntLE(27, 3) + 1];
    else if (genre === 'VP8 ') d = [t.readUInt16LE(26) & 0x3fff, t.readUInt16LE(28) & 0x3fff];
    else if (genre === 'VP8L') {
      const b = t.readUInt32LE(21);
      d = [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
    }
  } catch { /* fichier absent : les dimensions par defaut suffisent */ }
  memoire.set(cheminWeb, d);
  return d;
}

/**
 * Image en deux tailles : le telephone telecharge la petite.
 * @param {string} base    chemin sans extension, sous public/images/
 * @param {string} prefixe '' ou '../'
 * @param {object} o       { alt, classe, sizes, priorite, style }
 */
export function imageDouble(base, prefixe = '', o = {}) {
  const grande = `images/${base}.webp`;
  const petite = `images/${base}-carte.webp`;
  const [l, h] = dimensions(grande);
  const deux = existsSync(join(PUBLIC, petite));
  const jeu = deux
    ? ` srcset="${prefixe}${petite} ${dimensions(petite)[0]}w, ${prefixe}${grande} ${l}w" sizes="${o.sizes || '100vw'}"`
    : '';
  const charge = o.priorite ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  return `<img${o.classe ? ` class="${o.classe}"` : ''} src="${prefixe}${deux ? petite : grande}"${jeu}
             width="${l}" height="${h}" alt="${esc(o.alt || '')}"${charge}${o.style ? ` style="${o.style}"` : ''}>`;
}

/**
 * Rend le visuel d'une formation.
 * @param {object} f       formation
 * @param {string} prefixe prefixe de chemin ('' ou '../')
 * @param {object} o       { alt, classe, sizes, priorite, style }
 */
export function visuel(f, prefixe = '', o = {}) {
  const src = trouverImage(f.id);
  const alt = o.alt ?? parcours.images?.[f.id] ?? `${f.nomCourt} — ${f.categorie}`;
  if (!src) {
    return `<span class="visuel-attente"${alt ? ` role="img" aria-label="${esc(alt)}"` : ''}>${esc(f.nomCourt)}</span>`;
  }
  if (src.endsWith('.webp')) return imageDouble(`formations/${f.id}`, prefixe, { ...o, alt });
  const charge = o.priorite ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  return `<img${o.classe ? ` class="${o.classe}"` : ''} src="${prefixe}${src}" width="1200" height="800" alt="${esc(alt)}"${charge}>`;
}
