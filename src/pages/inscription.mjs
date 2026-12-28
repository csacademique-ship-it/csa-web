/**
 * Formulaire d'inscription, avec le rappel de la formation choisie a cote.
 *
 * Les identifiants et les noms des champs sont ceux que lit le script Google
 * Apps Script (server/apps-script/Code.gs) : ne pas les renommer.
 */

import { esc, chaque } from '../lib/html.mjs';
import { texteSeul } from '../lib/markdown.mjs';
import { prixAffiche, prixNote, lienWhatsApp } from '../lib/format.mjs';
import { parcours, familleDe } from '../lib/parcours.mjs';
import { page } from '../components/layout.mjs';
import { filAriane } from '../components/blocs.mjs';
import { imageDouble } from '../components/image.mjs';
import { icone } from '../components/icones.mjs';

export function pageInscription(contenu) {
  const { site, formations } = contenu;

  const groupes = chaque(parcours.familles, (fam) => {
    const options = chaque(
      fam.formations.map((id) => formations.find((f) => f.id === id)).filter(Boolean),
      (f) => `
              <option value="${esc(f.id)}">${esc(f.nomCourt)} — ${esc(prixAffiche(f))}</option>`);
    return `
            <optgroup label="${esc(fam.nom)}">${options}
            </optgroup>`;
  });

  // Une fiche ajoutee sans famille reste proposee
  const classees = new Set(parcours.familles.flatMap((x) => x.formations));
  const autres = chaque(formations.filter((f) => !classees.has(f.id)), (f) => `
            <option value="${esc(f.id)}">${esc(f.nomCourt)} — ${esc(prixAffiche(f))}</option>`);

  const pays = chaque(site.paysFormulaire,
                      (p) => `<option>${esc(p)}</option>`);
  const profils = chaque(site.profilsFormulaire,
                         (p) => `<option>${esc(p)}</option>`);

  // Rappel de la formation choisie : lu par csa.js
  const donnees = Object.fromEntries(formations.map((f) => [f.id, {
    n: f.nomCourt,
    f: familleDe(f.id).id,
    a: texteSeul(f.accroche),
    p: prixAffiche(f),
    m: prixNote(f),
    d: f.duree,
    v: f.seances,
  }]));

  const corps = `
  <section class="hero hero-page hero-inscription">
    <div class="topo" aria-hidden="true"></div>
    <div class="conteneur">
      ${filAriane([['Accueil', 'index.html'], ['Inscription']])}
      <h1>Demander votre inscription</h1>
      <p class="hero-accroche">Réponse sous 48 heures avec le programme détaillé, les dates et les
        modalités de paiement. Aucun paiement n'est demandé à cette étape.</p>
    </div>
  </section>

  <section class="section section-inscription">
    <div class="conteneur inscription">
      <form class="formulaire" id="form-inscription" novalidate>
        <p class="jauge" aria-hidden="true"><i id="jauge"></i></p>
        <div class="champ">
          <label for="formation">Formation souhaitée <span aria-hidden="true">*</span></label>
          <select id="formation" name="formation" required>
            <option value="">— Choisissez une formation —</option>${groupes}${autres}
            <optgroup label="Autre demande">
              <option value="conseil">Une mission de conseil ou de recherche</option>
              <option value="indecis">Je ne sais pas encore, conseillez-moi</option>
            </optgroup>
          </select>
        </div>

        <div class="champs-duo">
          <div class="champ">
            <label for="nom">Nom et prénom <span aria-hidden="true">*</span></label>
            <input type="text" id="nom" name="nom" required autocomplete="name">
          </div>
          <div class="champ">
            <label for="telephone">Téléphone / WhatsApp <span aria-hidden="true">*</span></label>
            <input type="tel" id="telephone" name="telephone" required
                   autocomplete="tel" placeholder="+237 6XX XX XX XX">
          </div>
        </div>

        <div class="champ">
          <label for="email">Adresse e-mail <span aria-hidden="true">*</span></label>
          <input type="email" id="email" name="email" required
                 autocomplete="email" placeholder="nom@exemple.com">
        </div>

        <div class="champs-duo">
          <div class="champ">
            <label for="pays">Pays <span aria-hidden="true">*</span></label>
            <select id="pays" name="pays" required>
              <option value="">— Choisissez —</option>${pays}
            </select>
          </div>
          <div class="champ">
            <label for="profil">Votre profil</label>
            <select id="profil" name="profil">
              <option value="">— Choisissez —</option>${profils}
            </select>
          </div>
        </div>

        <div class="champ">
          <label for="organisation">Organisation ou établissement</label>
          <input type="text" id="organisation" name="organisation"
                 autocomplete="organization">
        </div>

        <div class="champ">
          <label for="message">Votre message</label>
          <textarea id="message" name="message" rows="4"
                    placeholder="Ce que vous faites aujourd'hui, ce que vous voulez savoir faire, vos contraintes de calendrier."></textarea>
        </div>

        <div class="piege" aria-hidden="true">
          <label for="site">Ne pas remplir</label>
          <input type="text" id="site" name="site" tabindex="-1"
                 autocomplete="off">
        </div>

        <p class="form-mention">Vos informations servent uniquement à traiter
          votre demande. Elles ne sont ni vendues ni transmises à des tiers.
          Voir les <a href="mentions.html">mentions légales</a>.</p>

        <p class="form-message" id="msg" role="status" aria-live="polite"></p>

        <button type="submit" class="btn btn-jaune btn-large btn-bloc"
                id="btn-envoi">Envoyer ma demande</button>
      </form>

      <aside class="rappel" id="rappel" data-f="model" aria-live="polite">
        <div class="rappel-carte">
          <div class="rappel-image" id="rappel-image">${imageDouble('decor/ensemble', '', { alt: '', sizes: '380px' })}</div>
          <div class="rappel-corps">
            <h2 id="rappel-nom">Choisissez votre formation</h2>
            <p id="rappel-texte">Son tarif, sa durée et son volume s'afficheront ici.</p>
            <p class="ticket" id="rappel-prix" hidden><strong></strong><span></span></p>
            <p class="rappel-faits" id="rappel-faits"></p>
            <p><a id="rappel-lien" href="formations.html" class="lien-fort">Parcourir le catalogue</a></p>
          </div>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section-pale">
    <div class="conteneur">
      <h2 class="section-titre">Et ensuite&nbsp;?</h2>
      <ol class="mission mission-3">
        <li class="rev"><h3>Nous répondons</h3>
          <p>Sous 48 heures, avec le programme, les modalités de règlement et les dates possibles.</p></li>
        <li class="rev"><h3>Vous proposez vos jours</h3>
          <p>Pour une formation en groupe, CSA retient les créneaux qui conviennent au plus grand nombre.</p></li>
        <li class="rev"><h3>Vous commencez</h3>
          <p>Un doute sur une demande de paiement&nbsp;? Vérifiez-la d'abord au ${esc(site.whatsappAffiche)}.</p></li>
      </ol>
      <p class="form-secours">Vous préférez écrire directement&nbsp;?
        <a href="${lienWhatsApp(site.whatsapp, "Bonjour CSA, je souhaite m'inscrire à une formation.")}"
           class="insecable" target="_blank" rel="noopener">${icone('whatsapp')} WhatsApp ${esc(site.whatsappAffiche)}</a>
        ou <a href="mailto:${esc(site.email)}">${esc(site.email)}</a>.</p>
    </div>
  </section>
  <script type="application/json" id="donnees-formations">${JSON.stringify(donnees).replace(/</g, '\\u003c')}</script>`;

  return page({
    titre: `Inscription — ${site.nom}`,
    description: 'Demandez votre inscription à une formation CSA. '
      + 'Réponse sous 48 heures, aucun paiement à cette étape.',
    corps,
    actif: 'inscription',
    classe: 'page-inscription',
    chemin: 'inscription.html',
    contenu,
  });
}
