/**
 * Tests de la presentation : familles, metiers, images et demonstrations.
 *
 * Ils evitent qu'une formation arrive en ligne sans couleur, avec l'image
 * d'une autre, ou avec une demonstration qui n'existe pas.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { chargerContenu } from '../src/lib/content.mjs';
import { PUBLIC } from '../src/lib/chemins.mjs';
import { parcours, voisines } from '../src/lib/parcours.mjs';
import { trouverImage } from '../src/components/image.mjs';
import { DEMOS } from '../src/components/demo.mjs';
import { versionnerImages } from '../src/build.mjs';

const { formations } = chargerContenu();
const ids = new Set(formations.map((f) => f.id));
const css = readFileSync(join(PUBLIC, 'assets', 'css', 'csa.css'), 'utf8');

test('familles : chaque formation est dans une famille, et une seule', () => {
  const places = parcours.familles.flatMap((x) => x.formations);
  for (const id of places) {
    assert.ok(ids.has(id), `content/parcours.json : formation inconnue « ${id} »`);
  }
  for (const id of ids) {
    assert.equal(places.filter((x) => x === id).length, 1,
                 `${id} : a ranger dans une famille de content/parcours.json, et une seule`);
  }
});

test('familles : chaque famille a sa couleur dans la feuille de style', () => {
  // « model » est la couleur par defaut, declaree par [data-f] tout court
  for (const { id } of parcours.familles) {
    assert.ok(id === 'model' || css.includes(`[data-f=${id}]{`),
              `famille « ${id} » sans couleur dans csa.css`);
  }
});

test('metiers, etapes et logiciels ne citent que des formations du catalogue', () => {
  const familles = new Set(parcours.familles.map((x) => x.id));
  for (const m of parcours.metiers) {
    assert.ok(familles.has(m.famille), `metier « ${m.nom} » : famille inconnue`);
    assert.ok(m.parcours.every((id) => ids.has(id)),
              `metier « ${m.nom} » : formation inconnue`);
  }
  for (const e of parcours.etapes) {
    assert.ok(e.formations.every((id) => ids.has(id)),
              `etape « ${e.titre} » : formation inconnue`);
  }
  for (const l of parcours.logiciels) {
    assert.ok(ids.has(l.formation), `logiciel « ${l.nom} » : formation inconnue`);
  }
  const symboles = parcours.logiciels.map((l) => l.symbole);
  assert.equal(new Set(symboles).size, symboles.length,
               'deux logiciels portent le meme symbole');
});

test('deux formations ne partagent jamais la meme image', () => {
  const vues = new Map();
  for (const f of formations) {
    const image = trouverImage(f.id);
    if (!image) continue; // le build le signale, un bloc de couleur prend la place
    const empreinte = createHash('sha1')
      .update(readFileSync(join(PUBLIC, image))).digest('hex');
    assert.equal(vues.has(empreinte), false,
                 `${f.id} a la meme image que ${vues.get(empreinte)}`);
    vues.set(empreinte, f.id);
  }
});

test('chaque image de formation a une description qui lui est propre', () => {
  const textes = [];
  for (const f of formations) {
    if (!trouverImage(f.id)) continue;
    const texte = parcours.images?.[f.id];
    assert.ok(texte && texte.length >= 30,
              `${f.id} : decrire l'image dans content/parcours.json, cle « images »`);
    textes.push(texte);
  }
  assert.equal(new Set(textes).size, textes.length,
               'deux images portent la meme description');
});

test('les images restent legeres pour les telephones', () => {
  const limites = [
    ['formations', (id) => `${id}.webp`, 200],
    ['formations', (id) => `${id}-carte.webp`, 110],
    ['partage', (id) => `${id}.jpg`, 300], // au-dela, WhatsApp n'affiche pas l'apercu
  ];
  for (const id of ids) {
    for (const [dossier, nom, ko] of limites) {
      const chemin = join(PUBLIC, 'images', dossier, nom(id));
      if (!existsSync(chemin)) continue;
      const poids = statSync(chemin).size / 1024;
      assert.ok(poids <= ko,
                `${dossier}/${nom(id)} pese ${Math.round(poids)} Ko (limite : ${ko} Ko)`);
    }
  }
});

test('une image remplacee change d\'adresse : personne ne voit plus l\'ancienne', () => {
  const [{ id }] = formations;
  const nom = `images/formations/${id}`;
  const html = versionnerImages(`<img src="../${nom}.webp" `
    + `srcset="../${nom}-carte.webp 720w, ../${nom}.webp 1200w">`);
  const marques = [...html.matchAll(/\.webp\?v=([0-9a-f]{8})[" ]/g)].map((m) => m[1]);
  assert.equal(marques.length, 3, html);
  assert.equal(marques[0], marques[2], 'le meme fichier doit garder la meme adresse');
  assert.notEqual(marques[0], marques[1], 'deux fichiers, deux empreintes');
  assert.equal(versionnerImages(html), html, 'une adresse deja marquee ne change plus');
  assert.equal(versionnerImages('images/formations/absente.webp'), 'images/formations/absente.webp');
});

test('demonstrations : chaque script existe et sert a une formation', () => {
  const scripts = new Set(readdirSync(join(PUBLIC, 'assets', 'js', 'demos'))
    .map((f) => f.replace(/\.js$/, '')));
  for (const [id, d] of Object.entries(DEMOS)) {
    assert.ok(ids.has(id), `demonstration d'une formation inconnue : ${id}`);
    assert.ok(scripts.has(d.nom), `${id} : assets/js/demos/${d.nom}.js est absent`);
    assert.ok(d.titre && d.texte, `${id} : demonstration sans titre ou sans texte`);
  }
  const utiles = new Set(Object.values(DEMOS).map((d) => d.nom));
  for (const s of scripts) {
    assert.ok(utiles.has(s), `assets/js/demos/${s}.js ne sert a aucune formation`);
  }
});

test('chaque fiche propose trois autres formations, jamais elle-meme', () => {
  for (const f of formations) {
    const suite = voisines(f, formations).map((x) => x.id);
    assert.equal(suite.length, Math.min(3, formations.length - 1), `${f.id} : ${suite}`);
    assert.equal(suite.includes(f.id), false, `${f.id} se propose elle-meme`);
    assert.equal(new Set(suite).size, suite.length, `${f.id} : doublon`);
  }
});

test('la pastille « Nouveau » reste rare, ou disparait', () => {
  const n = formations.filter((f) => f.pastilleNouveau).length;
  assert.ok(n * 3 <= formations.length, `${n} pastilles sur ${formations.length} fiches`);
});

test('charte CSA : aucun orange dans la feuille de style', () => {
  // retire le 12 octobre 2026 ; le jaune des actions commence a 48 degres
  for (const [hex] of css.matchAll(/#[0-9a-f]{6}\b/gi)) {
    const [r, v, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, v, b), min = Math.min(r, v, b), ecart = max - min;
    if (ecart < 0.45 || max !== r || b > v) continue;
    const teinte = 60 * ((v - b) / ecart);
    assert.ok(teinte < 12 || teinte > 47, `${hex} est un orange (teinte ${Math.round(teinte)})`);
  }
});
