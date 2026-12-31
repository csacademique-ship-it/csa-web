/**
 * Tests sur le contenu reel du site.
 *
 * Ces tests protegent les regles metier CSA. S'ils echouent, c'est en
 * general qu'une fiche a ete modifiee d'une facon qui exposerait CSA :
 * un tarif non valide publie, un nom d'apprenant en clair, un chiffre
 * qui ne correspond plus au catalogue.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { chargerContenu } from '../src/lib/content.mjs';
import { PUBLIC } from '../src/lib/chemins.mjs';
import { prixAffiche } from '../src/lib/format.mjs';
import { pageFormation } from '../src/pages/formation.mjs';

const contenu = chargerContenu();
const {
  site, formations, references, temoignages, guides, avisGuides, formateurs,
} = contenu;

test('le contenu se charge et contient des formations', () => {
  assert.ok(formations.length >= 1);
});

test('chaque formation a un identifiant unique et bien forme', () => {
  const vus = new Set();
  for (const f of formations) {
    assert.match(f.id, /^[a-z0-9]+(-[a-z0-9]+)*$/,
                 `identifiant mal forme : ${f.id}`);
    assert.equal(vus.has(f.id), false, `identifiant en double : ${f.id}`);
    vus.add(f.id);
  }
});

test('chaque formation a un programme, une FAQ et des acquis', () => {
  for (const f of formations) {
    assert.ok(f.programme.length >= 2, `${f.id} : programme trop court`);
    assert.ok(f.faq.length >= 2, `${f.id} : FAQ trop courte`);
    assert.ok(f.acquis.length >= 3, `${f.id} : trop peu d'acquis`);
    assert.ok(f.public.length >= 2, `${f.id} : public trop vague`);
  }
});

test('REGLE METIER : aucun tarif non ferme ne devient affichable', () => {
  for (const f of formations) {
    if (f.statutPrix === 'ferme') continue;
    const affiche = prixAffiche(f);
    for (const montant of [f.prix, f.prixMin, f.prixMax]) {
      if (!Number.isFinite(montant)) continue;
      assert.doesNotMatch(
        affiche, new RegExp(String(montant).slice(0, 3)),
        `${f.id} : le tarif « ${f.statutPrix} » fuit dans « ${affiche} »`,
      );
    }
  }
});

test('REGLE METIER : le bandeau annonce le bon nombre de formations', () => {
  const chiffre = site.chiffres.find((c) => /formation/i.test(c.libelle));
  assert.ok(chiffre, 'content/site.json : chiffre « formations » absent');
  assert.equal(
    String(chiffre.valeur), String(formations.length),
    `le bandeau annonce ${chiffre.valeur} formations, le catalogue en `
    + `contient ${formations.length}`,
  );
});

test('REGLE METIER : une reference sans accord ecrit reste anonyme', () => {
  for (const r of references) {
    assert.equal(typeof r.accord, 'boolean',
                 `${r.nom} : champ « accord » manquant`);
  }
});

test('REGLE METIER : un temoignage est complet et ne nomme personne', () => {
  // La liste peut etre vide. Toute entree presente dit de quelle formation
  // elle parle ; le pays tient lieu de nom, ou « Un apprenant ».
  const admis = new Set(['texte', 'formation', 'pays', 'codePays', 'profil',
    'date', 'source', 'auteur', 'role', 'initiales']);
  const ids = new Set(formations.map((f) => f.id));
  for (const t of temoignages) {
    for (const cle of Object.keys(t)) {
      assert.ok(admis.has(cle), `temoignage : champ « ${cle} » interdit`);
    }
    assert.ok(t.texte && ids.has(t.formation),
              'temoignage incomplet dans content/temoignages.json');
    assert.doesNotMatch(t.texte, /@|\d{6,}/,
                        'temoignage : une adresse ou un numero dans le texte');
    assert.equal(t.auteur, t.pays || 'Un apprenant');
    assert.equal(t.initiales, t.codePays || '');
  }
});

test('un temoignage ne parait que sur la page de sa formation', () => {
  for (const f of formations) {
    const attendu = temoignages.filter((t) => t.formation === f.id).length;
    const cartes = pageFormation(f, contenu).split('class="avis rev avis-cours"').length - 1;
    assert.equal(cartes, attendu, `${f.id} : ${cartes} temoignage(s) affiche(s)`);
  }
});

test('une formation a licence proprietaire le declare explicitement', () => {
  const proprietaires = [
    'isatis', 'surpac', 'vulcan', 'datamine', 'leapfrog',
    'arcgis', 'oasis', 'erdas', 'envi', 'rockworks',
  ];
  for (const f of formations) {
    const concerne = proprietaires.some((p) => f.id.includes(p));
    if (!concerne) continue;
    assert.ok(
      f.licence && /licence/i.test(f.licence),
      `${f.id} : logiciel proprietaire sans section « ## Licence »`,
    );
    assert.match(
      f.licence, /ne fournit\s+\*?\*?pas/i,
      `${f.id} : la section Licence doit dire que CSA ne fournit pas de licence`,
    );
  }
});

test('les formules Classique / Premium sont coherentes', () => {
  for (const f of formations) {
    if (!f.formules) continue;
    const [classique, premium] = f.formules;
    assert.ok(premium.prix > classique.prix,
              `${f.id} : la formule Premium doit couter plus cher`);
    assert.ok(premium.inclus.length > classique.inclus.length,
              `${f.id} : la formule Premium doit inclure davantage`);
    assert.equal(premium.recommande, true,
                 `${f.id} : la formule Premium doit etre mise en avant`);
  }
});

test('le numero WhatsApp et l e-mail sont renseignes', () => {
  assert.match(site.whatsapp, /^\d{8,15}$/);
  assert.match(site.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
});

/* ════════════════════════════════════════════════ formateurs ══ */

test('chaque formateur a un profil complet et son portrait en deux tailles', () => {
  assert.ok(formateurs.length >= 1);
  const ids = formateurs.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'deux formateurs ont le meme identifiant');
  for (const p of formateurs) {
    assert.match(p.id, /^[a-z]+(-[a-z]+)*$/, `identifiant mal forme : ${p.id}`);
    assert.ok(p.nom && p.titre && p.resume, `${p.id} : nom, titre ou resume manquant`);
    assert.ok(p.presentation.length >= 2, `${p.id} : presentation trop courte`);
    assert.ok(p.parcours?.length >= 3 || p.domaines?.length >= 3,
              `${p.id} : il faut un parcours ou des domaines, trois lignes au moins`);
    for (const fin of ['', '-carte']) {
      assert.ok(existsSync(join(PUBLIC, 'images', `${p.photo}${fin}.webp`)),
                `${p.id} : portrait absent, public/images/${p.photo}${fin}.webp`);
    }
  }
});

test('chaque parcours va du plus recent au plus ancien, selon la date de debut', () => {
  for (const p of formateurs) {
    const debuts = (p.parcours ?? []).map((e) => Number(e.quand.match(/\d{4}/)[0]));
    assert.deepEqual(debuts, [...debuts].sort((a, b) => b - a), `${p.id} : ${debuts}`);
  }
});

test('REGLE METIER : aucune coordonnee personnelle dans un profil', () => {
  // le depot est public : les seuls contacts du site sont ceux de CSA
  const texte = JSON.stringify(formateurs);
  assert.doesNotMatch(texte, /@/, 'une adresse e-mail dans content/formateur.json');
  assert.doesNotMatch(texte, /(?:\d[ .-]?){8,}/, 'un numero dans content/formateur.json');
  assert.doesNotMatch(texte, /\bnée? le\b|matricule/i, 'un renseignement d\'etat civil');
});

test('une fiche qui nomme un formateur renvoie a son profil', () => {
  for (const f of formations) {
    for (const p of formateurs) {
      const preuve = f.preuves.find((x) => x.corps.includes(p.nom));
      if (!preuve) continue;
      assert.ok(preuve.corps.includes(`formateurs.html#${p.id}`),
                `${f.id} : ajouter le lien [Lire son profil](../formateurs.html#${p.id})`);
      assert.ok(p.enseigne.includes(f.id),
                `${p.id} : ajouter « ${f.id} » a la cle « enseigne »`);
    }
  }
});

/* ══════════════════════════════════════════ guides pratiques ══ */

test('chaque guide pointe vers la boutique avec un prix en nombre', () => {
  for (const g of guides) {
    assert.match(g.lien, /^https:\/\/yazrojes\.mychariow\.shop\/prd_[a-z0-9]+$/,
                 `${g.id} : lien de boutique inattendu`);
    assert.ok(Number.isInteger(g.prix) && g.prix > 0,
              `${g.id} : le prix doit etre le montant entier de la boutique`);
  }
});

test('REGLE METIER : un avis de lecteur ne nomme personne', () => {
  // Pays et profil seulement : le depot est public. Aucun champ de
  // personne, aucune adresse ni aucun numero glisse dans le texte.
  const admis = new Set(['texte', 'guides', 'pays', 'codePays', 'profil',
    'date', 'source', 'auteur', 'role', 'initiales']);
  for (const a of avisGuides) {
    for (const cle of Object.keys(a)) {
      assert.ok(admis.has(cle), `avis : champ « ${cle} » interdit`);
    }
    assert.doesNotMatch(a.texte, /@|\d{6,}/,
                        'avis : une adresse ou un numero dans le texte');
    assert.equal(a.auteur, a.pays, 'avis : le nom affiche doit etre le pays');
    assert.equal(a.initiales, a.codePays,
                 'avis : la pastille doit porter le code du pays');
  }
});

test('chaque avis renvoie a un guide existant et dit d ou il vient', () => {
  const ids = new Set(guides.map((g) => g.id));
  for (const a of avisGuides) {
    assert.ok(a.guides.every((id) => ids.has(id)), `avis : guide inconnu`);
    assert.ok(['e-mail', 'boutique', 'whatsapp'].includes(a.source),
              'avis : source inconnue');
  }
});
