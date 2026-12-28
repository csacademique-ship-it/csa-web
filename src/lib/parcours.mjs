/**
 * Familles, metiers et logiciels : content/parcours.json.
 *
 * Une famille donne sa couleur a une fiche, a sa carte et a sa
 * demonstration. Une formation oubliee dans le fichier garde une couleur
 * par defaut : le site reste correct, et le test « familles » la signale.
 */

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTENU } from './chemins.mjs';

export const parcours = JSON.parse(
  readFileSync(join(CONTENU, 'parcours.json'), 'utf8'),
);

const DEFAUT = { id: 'model', nom: 'Formation', court: 'Formation', formations: [] };

/** Famille d'une formation. */
export function familleDe(id) {
  return parcours.familles.find((x) => x.formations.includes(id)) || DEFAUT;
}

/** Formations dans l'ordre des familles, puis dans l'ordre voulu par CSA. */
export function parFamille(formations) {
  const rang = new Map();
  parcours.familles.flatMap((x) => x.formations).forEach((id, i) => rang.set(id, i));
  return [...formations].sort(
    (a, b) => (rang.get(a.id) ?? 999) - (rang.get(b.id) ?? 999),
  );
}

/**
 * Formations a proposer apres celle-ci : la suite dans les parcours metiers,
 * puis ses voisines, puis sa famille. Trois au plus.
 */
export function voisines(f, formations, n = 3) {
  const ids = [];
  const ajouter = (id) => { if (id && id !== f.id && !ids.includes(id)) ids.push(id); };
  const chemins = parcours.metiers.map((m) => m.parcours).filter((p) => p.includes(f.id));
  for (const p of chemins) ajouter(p[p.indexOf(f.id) + 1]);
  for (const p of chemins) ajouter(p[p.indexOf(f.id) - 1]);
  familleDe(f.id).formations.forEach(ajouter);
  formations.filter((x) => x.phare).forEach((x) => ajouter(x.id));
  return ids.map((id) => formations.find((x) => x.id === id)).filter(Boolean).slice(0, n);
}
