/**
 * Comportements du site CSA.
 * Aucune bibliotheque externe. Fonctionne sans build, sans transpilation.
 *
 * La configuration (URL du formulaire, numero WhatsApp) est injectee par
 * le build dans assets/js/config.js, charge avant ce fichier.
 *
 * Sans ce script, tout le contenu reste lisible : il n'ajoute que le menu
 * mobile, les accordeons, les filtres, les apparitions et l'envoi du
 * formulaire. La maquette de mine est dans mine.js, les demonstrations dans
 * demo.js et demos/.
 */
(function () {
  'use strict';

  const CONFIG = window.CSA_CONFIG || {};
  const racine = document.documentElement;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const un = (s, d) => (d || document).querySelector(s);
  const tous = (s, d) => Array.from((d || document).querySelectorAll(s));
  const icone = (chemin) => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + chemin + '"/></svg>';
  const FLECHE = 'M5 12h14M13 6l6 6-6 6';

  racine.classList.add('pret');

  /* ── en-tete ──────────────────────────────────────────────────── */
  const entete = un('.entete');
  const burger = un('.burger');
  const nav = un('.nav');
  let avant = window.scrollY;

  function menu(ouvert) {
    nav.classList.toggle('ouvert', ouvert);
    burger.setAttribute('aria-expanded', String(ouvert));
    burger.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.style.overflow = ouvert ? 'hidden' : '';
  }
  if (burger && nav) {
    burger.addEventListener('click', () => menu(!nav.classList.contains('ouvert')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) menu(false); });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('ouvert')) { menu(false); burger.focus(); }
    });
    matchMedia('(min-width: 1000px)').addEventListener('change', () => menu(false));
  }

  const photos = tous('.section-photo > img');
  const reliefs = tous('[data-parallaxe]');
  let attendu = false;
  function auDefilement() {
    attendu = false;
    const y = window.scrollY;
    entete.classList.toggle('pose', y > 24);
    if (Math.abs(y - avant) > 6) {
      entete.classList.toggle('cache', y > avant && y > 320 && !nav.classList.contains('ouvert'));
      avant = y;
    }
    if (calme) return;
    photos.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        img.style.setProperty('--py', ((r.top + r.height / 2 - innerHeight / 2) * -0.09).toFixed(1) + 'px');
      }
    });
  }
  addEventListener('scroll', () => {
    if (!attendu) { attendu = true; requestAnimationFrame(auDefilement); }
  }, { passive: true });
  auDefilement();

  // Les images d'ouverture suivent legerement la souris
  if (!calme && matchMedia('(hover: hover)').matches) {
    reliefs.forEach((zone) => {
      const hero = zone.closest('.hero') || zone;
      hero.addEventListener('pointermove', (e) => {
        zone.style.setProperty('--px', ((e.clientX / innerWidth - 0.5) * -22).toFixed(1) + 'px');
        zone.style.setProperty('--py', ((e.clientY / innerHeight - 0.5) * -16).toFixed(1) + 'px');
      });
    });
  }

  /* ── dates passees ────────────────────────────────────────────── */
  const jour = new Date();
  const iso = jour.getFullYear() + '-' + String(jour.getMonth() + 1).padStart(2, '0')
    + '-' + String(jour.getDate()).padStart(2, '0');
  tous('[data-jusqua]').forEach((e) => { if (e.dataset.jusqua < iso) e.remove(); });

  /* ── apparitions et compteurs ─────────────────────────────────── */
  function compter(e) {
    const texte = e.textContent.trim();
    const m = texte.match(/\d[\d\s\u00a0\u202f]*/);
    if (!m || calme) return;
    const cible = parseInt(m[0].replace(/\D/g, ''), 10);
    const queue = m[0].match(/\s*$/)[0];
    const debut = performance.now();
    const duree = 1500;
    (function pas(t) {
      const p = Math.min(1, Math.max(0, (t - debut) / duree));
      const v = Math.round(cible * (1 - Math.pow(1 - p, 4)));
      e.textContent = texte.replace(m[0], v.toLocaleString('fr-FR') + queue);
      if (p < 1) requestAnimationFrame(pas); else e.textContent = texte;
    })(debut);
  }
  const aVoir = tous('.rev, .passe, [data-compte]');
  if ('IntersectionObserver' in window) {
    let ouverture = true;
    const guetteur = new IntersectionObserver((entrees) => {
      entrees.forEach((x) => {
        // a l'ouverture, ce qui touche le premier ecran se montre sans attendre
        const r = x.boundingClientRect;
        if (!x.isIntersecting && !(ouverture && r.top < innerHeight - 16 && r.bottom > 0)) return;
        guetteur.unobserve(x.target);
        x.target.classList.add('vu');
        if ('compte' in x.target.dataset) compter(x.target);
      });
      ouverture = false;
    }, { rootMargin: '0px 0px -9% 0px', threshold: 0.08 });
    aVoir.forEach((e) => {
      // Des voisins qui arrivent ensemble se suivent a un souffle d'ecart
      if (e.classList.contains('rev')) {
        const rang = Array.prototype.indexOf.call(e.parentElement.children, e);
        e.style.transitionDelay = Math.min(rang, 5) * 70 + 'ms';
        e.addEventListener('transitionend', function fin(ev) {
          if (ev.target === e) { e.style.transitionDelay = ''; e.removeEventListener('transitionend', fin); }
        });
      }
      guetteur.observe(e);
    });
  } else {
    aVoir.forEach((e) => e.classList.add('vu'));
  }

  /* ── accordeons ───────────────────────────────────────────────── */
  tous('.acc-tete').forEach((tete) => {
    const corps = document.getElementById(tete.getAttribute('aria-controls'));
    if (!corps) return;
    tete.addEventListener('click', () => {
      const ouvert = tete.getAttribute('aria-expanded') === 'true';
      tete.setAttribute('aria-expanded', String(!ouvert));
      corps.style.maxHeight = corps.scrollHeight + 'px';
      if (ouvert) { void corps.offsetHeight; corps.style.maxHeight = ''; }
      corps.classList.toggle('ouvert', !ouvert);
    });
    corps.addEventListener('transitionend', (e) => {
      if (e.target === corps && corps.classList.contains('ouvert')) corps.style.maxHeight = 'none';
    });
  });

  /* ── onglets (metiers) ────────────────────────────────────────── */
  tous('[data-onglets]').forEach((bloc) => {
    const onglets = tous('[role=tab]', bloc);
    function choisir(o, focus) {
      onglets.forEach((x) => {
        const oui = x === o;
        x.setAttribute('aria-selected', String(oui));
        x.tabIndex = oui ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).classList.toggle('actif', oui);
      });
      if (focus) o.focus();
    }
    onglets.forEach((o, i) => {
      o.addEventListener('click', () => choisir(o));
      o.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); choisir(onglets[(i + d + onglets.length) % onglets.length], true); }
      });
    });
    choisir(onglets[0]);
  });

  /* ── rail de cartes ───────────────────────────────────────────── */
  tous('[data-rail]').forEach((rail) => {
    const piste = un('.rail-piste', rail);
    if (!matchMedia('(hover: hover)').matches) return;
    const boutons = [['arriere', -1, 'Formations précédentes'], ['avant', 1, 'Formations suivantes']].map((x) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rail-fleche rail-' + x[0];
      b.setAttribute('aria-label', x[2]);
      b.innerHTML = icone(FLECHE);
      b.addEventListener('click', () => {
        const pas = piste.firstElementChild.getBoundingClientRect().width + 22;
        piste.scrollBy({ left: x[1] * pas * Math.max(1, Math.floor(innerWidth / pas) - 1), behavior: calme ? 'auto' : 'smooth' });
      });
      rail.appendChild(b);
      return b;
    });
    const etat = () => {
      boutons[0].disabled = piste.scrollLeft < 12;
      boutons[1].disabled = piste.scrollLeft > piste.scrollWidth - piste.clientWidth - 12;
    };
    piste.addEventListener('scroll', etat, { passive: true });
    addEventListener('resize', etat);
    etat();
  });

  /* ── photos agrandies ─────────────────────────────────────────── */
  const zooms = tous('a[data-zoom]');
  if (zooms.length && window.HTMLDialogElement) {
    const d = document.createElement('dialog');
    d.className = 'visionneuse';
    d.innerHTML = '<img alt=""><p></p>'
      + '<button type="button" class="vis-arriere" aria-label="Photo précédente">' + icone(FLECHE) + '</button>'
      + '<button type="button" class="vis-avant" aria-label="Photo suivante">' + icone(FLECHE) + '</button>'
      + '<button type="button" class="vis-fermer" aria-label="Fermer">' + icone('M6 6l12 12M18 6L6 18') + '</button>';
    document.body.appendChild(d);
    let i = 0;
    const montrer = (k) => {
      i = (k + zooms.length) % zooms.length;
      const source = un('img', zooms[i]);
      const grande = un('img', d);
      grande.src = zooms[i].href;
      grande.alt = source.alt;
      grande.width = source.width;
      grande.height = source.height;
      grande.removeAttribute('width');
      grande.removeAttribute('height');
      const legende = zooms[i].parentElement.querySelector('figcaption');
      un('p', d).textContent = legende ? legende.textContent : '';
    };
    zooms.forEach((a, k) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      montrer(k);
      d.showModal();
    }));
    un('.vis-avant', d).addEventListener('click', () => montrer(i + 1));
    un('.vis-arriere', d).addEventListener('click', () => montrer(i - 1));
    un('.vis-fermer', d).addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') montrer(i + 1);
      if (e.key === 'ArrowLeft') montrer(i - 1);
    });
  }

  /* ── catalogue : recherche, familles, budget ──────────────────── */
  const tri = un('#tri');
  if (tri) {
    const fiches = tous('#fiches .fiche');
    const mot = un('#tri-mot');
    const budget = un('#tri-budget');
    const familles = tous('[data-famille]', tri);
    const resultat = un('#tri-resultat');
    const vide = un('#tri-vide');
    const nu = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
    let famille = '';

    const appliquer = () => {
      const mots = nu(mot.value).split(/\s+/).filter(Boolean);
      const max = parseInt(budget.value, 10) || 0;
      let n = 0;
      fiches.forEach((f) => {
        const prix = parseInt(f.dataset.prix, 10);
        const oui = (!famille || f.dataset.f === famille)
          && (!max || prix <= max)
          && mots.every((m) => f.dataset.mots.indexOf(m) >= 0);
        f.hidden = !oui;
        if (oui) n++;
      });
      const filtre = famille || max || mots.length;
      resultat.textContent = !filtre ? '' : n === 0 ? '' : n === 1 ? 'Une formation' : n + ' formations'
        + (max ? ', tarifs publiés seulement' : '');
      vide.hidden = n > 0;
    };
    // Les cartes a l'ecran glissent jusqu'a leur nouvelle place (pas les 21 : trop lourd pour un petit telephone)
    const avecGlisse = (action) => {
      if (calme || !document.startViewTransition) { action(); return; }
      const visibles = fiches.filter((f) => {
        const r = f.getBoundingClientRect();
        return r.height && r.bottom > 0 && r.top < innerHeight;
      });
      visibles.forEach((f) => { f.style.viewTransitionName = 'fiche-' + f.dataset.id; });
      const v = document.startViewTransition(action);
      v.finished.finally(() => visibles.forEach((f) => { f.style.viewTransitionName = ''; }));
    };
    const choisirFamille = (id) => {
      famille = id;
      familles.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.famille === id)));
    };
    familles.forEach((b) => b.addEventListener('click', () => {
      avecGlisse(() => { choisirFamille(b.dataset.famille); appliquer(); });
      const u = new URL(location.href);
      if (famille || b.dataset.famille) u.searchParams.set('famille', b.dataset.famille);
      if (!b.dataset.famille) u.searchParams.delete('famille');
      history.replaceState(null, '', u);
    }));
    mot.addEventListener('input', appliquer);
    budget.addEventListener('change', () => avecGlisse(appliquer));
    tri.addEventListener('submit', (e) => { e.preventDefault(); mot.blur(); });
    un('#tri-effacer').addEventListener('click', () => {
      mot.value = '';
      budget.value = '';
      choisirFamille('');
      appliquer();
      mot.focus();
    });
    const voulue = new URLSearchParams(location.search).get('famille');
    if (voulue && familles.some((b) => b.dataset.famille === voulue)) choisirFamille(voulue);
    appliquer();
  }

  /* ── de la carte a la fiche : l'image voyage d'une page a l'autre ─ */
  if (!calme) {
    document.addEventListener('click', (e) => {
      const lien = e.target.closest('.fiche a, .stations a');
      if (!lien || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const carte = lien.closest('.fiche, li');
      const image = un('img', carte);
      if (!image) return;
      tous('.rendu').forEach((r) => { r.style.viewTransitionName = 'none'; });
      image.style.viewTransitionName = 'rendu';
      setTimeout(() => { image.style.viewTransitionName = ''; }, 4000);
    });
  }

  /* ── barre d'inscription des fiches ───────────────────────────── */
  const barre = un('#barre-fiche');
  const heros = un('.hero-fiche');
  if (barre && heros && 'IntersectionObserver' in window) {
    const bouton = un('a', barre);
    new IntersectionObserver((x) => {
      const visible = !x[0].isIntersecting && x[0].boundingClientRect.top < 0;
      barre.classList.toggle('visible', visible);
      barre.setAttribute('aria-hidden', String(!visible));
      bouton.tabIndex = visible ? 0 : -1;
    }).observe(heros);
  }

  /* ── sur telephone, WhatsApp s'efface devant ce que l'on manipule ─ */
  const wa = un('.wa-flottant');
  if (wa && 'IntersectionObserver' in window) {
    const guetter = (cibles, classe, marge) => {
      const vus = new Set();
      const oeil = new IntersectionObserver((x) => {
        x.forEach((e) => { if (e.isIntersecting) vus.add(e.target); else vus.delete(e.target); });
        wa.classList.toggle(classe, vus.size > 0);
      }, { rootMargin: marge });
      cibles.forEach((e) => oeil.observe(e));
    };
    // sur telephone, il laisse la place aux demonstrations et aux formulaires
    guetter(tous('.demo, #form-inscription, #demande-form'), 'discret', '-40% 0px -12% 0px');
    // partout, il s'efface quand un autre bouton WhatsApp est deja a l'ecran
    guetter(tous('.btn[href*="wa.me"]'), 'double', '0px');
  }

  /* ── demande de mission : le message s'ecrit tout seul ────────── */
  const demande = un('#demande-form');
  if (demande) {
    const texte = un('#demande-texte');
    const lien = un('#demande-lien');
    const ecrire = () => {
      const service = demande.elements.service.value;
      const m = 'Bonjour CSA. ' + un('#demande-qui').value
        + ' Je souhaite parler du service «\u00a0' + service + '\u00a0». Échéance\u00a0: '
        + un('#demande-quand').value + '.';
      texte.textContent = m;
      lien.href = 'https://wa.me/' + demande.dataset.numero + '?text=' + encodeURIComponent(m);
    };
    demande.addEventListener('change', ecrire);
    demande.addEventListener('submit', (e) => e.preventDefault());
    ecrire();
  }

  /* ── preselection de la formation depuis l'URL ────────────────── */
  const select = un('#formation');
  if (select) {
    const demandee = new URLSearchParams(location.search).get('f');
    if (demandee) {
      for (let i = 0; i < select.options.length; i++) {
        if (select.options[i].value === demandee) { select.selectedIndex = i; break; }
      }
    }
  }

  /* ── rappel de la formation choisie ───────────────────────────── */
  const rappel = un('#rappel');
  const donnees = un('#donnees-formations');
  const fiches = donnees ? JSON.parse(donnees.textContent) : {};
  const majuscule = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  if (select && rappel && donnees) {
    const image = un('#rappel-image img');
    const defaut = {
      src: image.getAttribute('src'), nom: un('#rappel-nom').textContent, texte: un('#rappel-texte').textContent,
    };
    image.removeAttribute('srcset');
    const montrer = (bouge) => {
      const f = fiches[select.value];
      const prix = un('#rappel-prix');
      rappel.dataset.f = f ? f.f : 'model';
      image.src = f ? 'images/formations/' + select.value + '-carte.webp' : defaut.src;
      un('#rappel-nom').textContent = f ? f.n : defaut.nom;
      un('#rappel-texte').textContent = f ? f.a : defaut.texte;
      un('#rappel-faits').textContent = f ? majuscule(f.d) + '. ' + majuscule(f.v) + '.' : '';
      prix.hidden = !f;
      if (f) {
        un('strong', prix).textContent = f.p;
        un('span', prix).textContent = f.m || '';
      }
      const lien = un('#rappel-lien');
      lien.href = f ? 'formations/' + select.value + '.html' : 'formations.html';
      lien.textContent = f ? 'Relire la fiche' : 'Parcourir le catalogue';
      if (bouge) {
        rappel.classList.remove('change');
        void rappel.offsetWidth;
        rappel.classList.add('change');
      }
    };
    select.addEventListener('change', () => montrer(true));
    montrer(false);
  }

  /* ── formulaire d'inscription ─────────────────────────────────── */
  const form = un('#form-inscription');
  if (!form) return;

  const msg = un('#msg');
  const bouton = un('#btn-envoi');
  const jauge = un('#jauge');
  const url = CONFIG.urlFormulaire || '';
  const tel = CONFIG.whatsappAffiche || '';
  const requis = ['formation', 'nom', 'telephone', 'email', 'pays'];

  function avancer() {
    const n = requis.filter((c) => form[c].value.trim()).length;
    jauge.style.setProperty('--p', n / requis.length);
    jauge.classList.toggle('plein', n === requis.length);
  }
  function afficher(texte, type) {
    msg.textContent = texte;
    msg.className = 'form-message visible ' + type;
  }
  function erreurChamp(champ, texte) {
    afficher(texte, 'erreur');
    champ.focus();
    champ.setAttribute('aria-invalid', 'true');
  }
  // demande non confirmee : le dire, et ouvrir WhatsApp avec le message deja ecrit
  function refus(texte) {
    const fiche = fiches[form.formation.value];
    const lien = document.createElement('a');
    const dessin = un('.wa-flottant .ico');
    lien.className = 'btn btn-wa';
    lien.target = '_blank';
    lien.rel = 'noopener';
    lien.href = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent('Bonjour CSA. '
      + (fiche ? "Je souhaite m'inscrire à la formation «\u00a0" + fiche.n + '\u00a0».'
        : "J'ai une demande à vous adresser.")
      + " Le formulaire du site n'a pas pu la transmettre.");
    lien.textContent = 'Envoyer sur WhatsApp';
    if (dessin) lien.prepend(dessin.cloneNode(true));
    bouton.disabled = false;
    bouton.textContent = 'Envoyer ma demande';
    afficher(texte, 'erreur');
    msg.append(lien);
  }

  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); avancer(); });
  form.addEventListener('change', avancer);
  avancer();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // piege a robots : rempli = automate, on fait semblant d'accepter
    if (form.site.value) {
      window.location.href = 'merci.html';
      return;
    }

    for (let i = 0; i < requis.length; i++) {
      const champ = form[requis[i]];
      if (!champ.value.trim()) {
        erreurChamp(champ, 'Merci de remplir tous les champs obligatoires.');
        return;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value)) {
      erreurChamp(form.email, "L'adresse e-mail ne semble pas valide.");
      return;
    }
    if (form.telephone.value.replace(/\D/g, '').length < 8) {
      erreurChamp(form.telephone, 'Le numéro de téléphone semble incomplet.');
      return;
    }

    if (!url || url.indexOf('REMPLACER') === 0) {
      afficher("Le formulaire n'est pas encore connecté. Écrivez-nous sur "
        + 'WhatsApp au ' + tel + '.', 'erreur');
      return;
    }

    bouton.disabled = true;
    bouton.textContent = 'Envoi en cours…';
    msg.className = 'form-message';

    // le script Google recopie ce nom dans la feuille et dans les e-mails :
    // un code comme « leapfrog-geo » n'y dirait rien a la personne inscrite
    const fiche = fiches[form.formation.value];
    const data = new FormData(form);
    if (fiche) data.set('formation', fiche.n);
    data.append('page', window.location.pathname);
    data.append('dateEnvoi', new Date().toISOString());

    // le script repond { ok: false, erreur } quand il refuse : la demande peut
    // alors etre perdue, donc on ne remercie jamais sans son accord
    fetch(url, { method: 'POST', body: data })
      .then((r) => r.json())
      .then((r) => {
        if (!r.ok) throw new Error(r.erreur);
        window.location.href = 'merci.html';
      })
      .catch((e) => refus(e.message === 'trop_de_requetes'
        ? "Beaucoup de demandes arrivent en même temps et la vôtre n'est pas passée. "
          + 'Réessayez dans une minute, ou envoyez-la sur WhatsApp.'
        : "Votre demande n'a pas pu être confirmée. Réessayez, ou envoyez-la sur WhatsApp."));
  });
})();
