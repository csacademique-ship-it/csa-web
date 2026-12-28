/**
 * Tests du formulaire d'inscription.
 *
 * Le site et le script Google (server/apps-script/Code.gs) se parlent par des
 * noms de champs et une reponse. Rien d'autre ne signale un desaccord : une
 * demande se perdrait sans que personne le sache.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { chargerContenu } from '../src/lib/content.mjs';
import { PUBLIC, RACINE } from '../src/lib/chemins.mjs';
import { pageInscription } from '../src/pages/inscription.mjs';

const contenu = chargerContenu();
const html = pageInscription(contenu);
const js = readFileSync(join(PUBLIC, 'assets', 'js', 'csa.js'), 'utf8');
const script = readFileSync(join(RACINE, 'server', 'apps-script', 'Code.gs'), 'utf8');

test('chaque formation part avec son nom, lisible et unique, jamais avec son code', () => {
  assert.ok(js.includes("data.set('formation', fiche.n)"), 'csa.js doit envoyer le nom');
  const fiches = JSON.parse(html.match(/id="donnees-formations">([^<]*)</)[1]);
  const choix = [...html.matchAll(/<option value="([a-z0-9-]+)"/g)].map((m) => m[1]);
  const sansFiche = choix.filter((id) => !fiches[id]);
  const noms = choix.filter((id) => fiches[id]).map((id) => fiches[id].n);
  assert.equal(noms.length, contenu.formations.length);
  assert.ok(noms.every((n) => n && !/^[a-z0-9-]+$/.test(n)), `nom illisible : ${noms}`);
  assert.equal(new Set(noms).size, noms.length, 'deux formations portent le meme nom');
  // « conseil » et « indecis » n'ont pas de fiche : le script doit savoir les nommer
  for (const id of sansFiche) {
    assert.ok(script.includes(`"${id}":`), `« ${id} » est absent de FORMATIONS, dans Code.gs`);
  }
});

test('chaque champ lu par le script Google est envoye par le site', () => {
  const lus = new Set([...script.matchAll(/nettoie\(p\.(\w+)\)/g)].map((m) => m[1]));
  const envoyes = new Set([
    ...[...html.matchAll(/<(?:input|select|textarea)\b[^>]*\bname="(\w+)"/g)].map((m) => m[1]),
    ...[...js.matchAll(/data\.append\('(\w+)'/g)].map((m) => m[1]),
  ]);
  assert.ok(lus.size >= 10, `le script ne lit que ${lus.size} champs`);
  for (const nom of lus) {
    assert.ok(envoyes.has(nom), `le script attend « ${nom} », que le site n'envoie pas`);
  }
});

test('le site ne remercie jamais sans l\'accord du script Google', () => {
  const envoi = js.slice(js.indexOf('fetch(url'));
  const accord = envoi.indexOf('if (!r.ok) throw');
  assert.ok(accord > 0, 'csa.js doit lire la reponse du script');
  assert.ok(envoi.indexOf('merci.html') > accord, 'la page Merci vient apres cet accord');
});
