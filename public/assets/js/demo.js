/**
 * Boite a outils des demonstrations interactives (dossier demos/).
 *
 * Chaque demonstration s'enregistre par CSADemo.ajouter(nom, fonction) ; la
 * fonction recoit un « atelier » : de quoi poser une toile, des curseurs, des
 * boutons, des mesures, une legende. Elle ne demarre que lorsque son cadre
 * approche de l'ecran. Aucune donnee n'est envoyee ni enregistree.
 */
(function () {
  'use strict';

  /* ── calcul ───────────────────────────────────────────────────── */
  const borne = (v, a, b) => Math.min(b, Math.max(a, v));
  const mel = (a, b, t) => a + (b - a) * t;
  const lisse = (a, b, x) => { const t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const cloche = (x, y, cx, cy, l, h, angle) => {
    const c = Math.cos(angle || 0), s = Math.sin(angle || 0), a = x - cx, b = y - cy;
    return Math.exp(-(((a * c + b * s) / l) ** 2 + ((b * c - a * s) / h) ** 2));
  };
  function hasard(g) {
    const r = () => {
      g |= 0; g = (g + 0x6D2B79F5) | 0;
      let t = Math.imul(g ^ (g >>> 15), 1 | g);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2831853 * r());
    return r;
  }
  /** Bruit lisse a deux dimensions, entre 0 et 1. */
  function bruit(graine) {
    const v = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(graine, 974711); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const f = (x, y) => {
      const i = Math.floor(x), j = Math.floor(y), a = lisse(0, 1, x - i), b = lisse(0, 1, y - j);
      return mel(mel(v(i, j), v(i + 1, j), a), mel(v(i, j + 1), v(i + 1, j + 1), a), b);
    };
    f.fin = (x, y, n) => { let s = 0, p = 0.5, t = 0; for (let k = 0; k < (n || 4); k++) { s += p * f(x, y); t += p; x = x * 2.03 + 11.3; y = y * 2.03 + 5.7; p *= 0.5; } return s / t; };
    return f;
  }
  /** Resout A x = b (A : tableau de lignes, modifie sur place). */
  function resoudre(A, b) {
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
      if (p !== i) { const l = A[i]; A[i] = A[p]; A[p] = l; const q = b[i]; b[i] = b[p]; b[p] = q; }
      const d = A[i][i] || 1e-12;
      for (let k = i + 1; k < n; k++) {
        const f = A[k][i] / d;
        if (f) { for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; b[k] -= f * b[i]; }
      }
    }
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < n; j++) s -= A[i][j] * x[j]; x[i] = s / (A[i][i] || 1e-12); }
    return x;
  }
  function inverser(M) {
    const n = M.length, A = M.map((l, i) => l.concat(l.map((_, j) => (i === j ? 1 : 0))));
    for (let i = 0; i < n; i++) {
      let p = i;
      for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
      const l = A[i]; A[i] = A[p]; A[p] = l;
      const d = A[i][i] || 1e-12;
      for (let j = 0; j < 2 * n; j++) A[i][j] /= d;
      for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i]; if (f) for (let j = i; j < 2 * n; j++) A[k][j] -= f * A[i][j]; }
    }
    return A.map((l) => l.slice(n));
  }
  /**
   * Krigeage ordinaire. points : [x, y, valeur] ; cov(dx, dy) : covariance.
   * Rend une fonction (x, y) -> [estimation, variance].
   */
  function krigeage(points, cov, pepite) {
    const n = points.length;
    const K = points.map((p, i) => points.map((q, j) => cov(p[0] - q[0], p[1] - q[1]) + (i === j ? (pepite || 1e-6) : 0)).concat(1));
    K.push(points.map(() => 1).concat(0));
    const I = inverser(K), c0 = cov(0, 0) + (pepite || 0);
    const duale = I.map((l) => l.slice(0, n).reduce((s, v, j) => s + v * points[j][2], 0));
    const k = new Array(n + 1);
    const f = (x, y) => {
      for (let i = 0; i < n; i++) k[i] = cov(points[i][0] - x, points[i][1] - y);
      k[n] = 1;
      let z = 0, v = c0;
      for (let i = 0; i <= n; i++) { z += k[i] * duale[i]; let s = 0; const l = I[i]; for (let j = 0; j <= n; j++) s += l[j] * k[j]; v -= k[i] * s; }
      return [z, Math.max(0, v)];
    };
    f.valeur = (x, y) => { let z = duale[n]; for (let i = 0; i < n; i++) z += cov(points[i][0] - x, points[i][1] - y) * duale[i]; return z; };
    return f;
  }
  const spherique = (h, a) => (h >= a ? 1 : 1.5 * h / a - 0.5 * (h / a) ** 3);

  /* ── couleurs ─────────────────────────────────────────────────── */
  const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function rampe(couleurs, places) {
    const c = couleurs.map(rvb), p = places || couleurs.map((_, i) => i / (couleurs.length - 1));
    const f = (t) => {
      t = borne(t, 0, 1);
      let i = 1;
      while (i < p.length - 1 && t > p[i]) i++;
      const u = borne((t - p[i - 1]) / (p[i] - p[i - 1]), 0, 1);
      return [0, 1, 2].map((k) => Math.round(mel(c[i - 1][k], c[i][k], u)));
    };
    f.css = (t) => 'rgb(' + f(t).join(',') + ')';
    f.fond = 'linear-gradient(90deg,' + couleurs.map((x, i) => x + ' ' + Math.round(p[i] * 100) + '%').join(',') + ')';
    return f;
  }
  const TENEUR = rampe(['#0D2B6B', '#2B91D4', '#1DB5A3', '#FFDF12'], [0, 0.38, 0.68, 1]);

  /* ── dessin ───────────────────────────────────────────────────── */
  /** Dessine une grille de valeurs (couleur : v -> [r, v, b] ou [r, v, b, a]). */
  function carte(ctx, valeurs, nx, ny, x, y, l, h, couleur, net) {
    const c = document.createElement('canvas');
    c.width = nx; c.height = ny;
    const g = c.getContext('2d'), im = g.createImageData(nx, ny);
    for (let k = 0; k < nx * ny; k++) {
      const q = couleur(valeurs[k], k);
      im.data[k * 4] = q[0]; im.data[k * 4 + 1] = q[1]; im.data[k * 4 + 2] = q[2]; im.data[k * 4 + 3] = q[3] === undefined ? 255 : q[3];
    }
    g.putImageData(im, 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = !net;
    ctx.imageSmoothingQuality = 'high';
    if (net) ctx.drawImage(c, x, y, l, h);
    else { ctx.beginPath(); ctx.rect(x, y, l, h); ctx.clip(); const dx = l / (nx - 1), dy = h / (ny - 1); ctx.drawImage(c, x - dx / 2, y - dy / 2, l + dx, h + dy); }
    ctx.restore();
    return c;
  }
  /** Trace dans ctx le contour d'une grille au niveau donne. */
  function contour(ctx, v, nx, ny, niveau, x, y, l, h) {
    const sx = l / (nx - 1), sy = h / (ny - 1);
    const p = (a, b) => (niveau - a) / (b - a || 1e-9);
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const a = v[j * nx + i], b = v[j * nx + i + 1], c = v[(j + 1) * nx + i + 1], d = v[(j + 1) * nx + i];
      const k = (a > niveau ? 1 : 0) | (b > niveau ? 2 : 0) | (c > niveau ? 4 : 0) | (d > niveau ? 8 : 0);
      if (!k || k === 15) continue;
      const H = [i + p(a, b), j], D = [i + 1, j + p(b, c)], B = [i + p(d, c), j + 1], G = [i, j + p(a, d)];
      const s = { 1: [G, H], 2: [H, D], 3: [G, D], 4: [D, B], 5: [G, H, D, B], 6: [H, B], 7: [G, B], 8: [B, G], 9: [B, H], 10: [H, D, B, G], 11: [B, D], 12: [D, G], 13: [D, H], 14: [H, G] }[k];
      for (let q = 0; q < s.length; q += 2) { ctx.moveTo(x + s[q][0] * sx, y + s[q][1] * sy); ctx.lineTo(x + s[q + 1][0] * sx, y + s[q + 1][1] * sy); }
    }
  }
  /** Rectangle arrondi, meme sur les navigateurs qui n'ont pas roundRect. */
  function boite(c, x, y, l, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, l, h, r); else c.rect(x, y, l, h); }
  /** Etiquette lisible posee sur une image. */
  function etiquette(c, texte, x, y, o) {
    o = Object.assign({ align: 'left', fond: 'rgba(10,27,51,.84)', encre: '#fff', taille: 15 }, o);
    c.save();
    c.font = '700 ' + o.taille + 'px ' + POLICE;
    const l = c.measureText(texte).width + 20, h = o.taille + 13, g = o.align === 'right' ? x - l : o.align === 'center' ? x - l / 2 : x;
    boite(c, g, y, l, h, 8); c.fillStyle = o.fond; c.fill();
    c.fillStyle = o.encre; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(texte, g + 10, y + h / 2 + 0.5);
    c.restore();
    return l;
  }
  /** Texte cerne de blanc (ou d'une autre couleur) pour rester lisible sur une carte. */
  function ecrit(c, texte, x, y, o) {
    o = Object.assign({ align: 'left', encre: '#0D2B6B', cerne: 'rgba(255,255,255,.92)', taille: 14, gras: 700, police: POLICE }, o);
    c.save();
    c.font = o.gras + ' ' + o.taille + 'px ' + o.police;
    c.textAlign = o.align; c.lineJoin = 'round';
    if (o.cerne) { c.lineWidth = 4; c.strokeStyle = o.cerne; c.strokeText(texte, x, y); }
    c.fillStyle = o.encre; c.fillText(texte, x, y);
    c.restore();
  }
  /** Poignee d'une limite mobile entre deux images. */
  function poignee(c, x, H) {
    c.save();
    c.fillStyle = '#fff'; c.shadowColor = 'rgba(10,27,51,.5)'; c.shadowBlur = 8;
    c.fillRect(x - 1.5, 0, 3, H);
    c.beginPath(); c.arc(x, H / 2, 21, 0, 7); c.fill();
    c.shadowBlur = 0; c.strokeStyle = '#0D2B6B'; c.lineWidth = 2.6; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 6, H / 2 - 6); c.lineTo(x - 12, H / 2); c.lineTo(x - 6, H / 2 + 6);
    c.moveTo(x + 6, H / 2 - 6); c.lineTo(x + 12, H / 2); c.lineTo(x + 6, H / 2 + 6); c.stroke();
    c.restore();
  }
  /** Echelle graphique et fleche du nord. */
  function regle(c, x, y, l, texte, encre) {
    c.save(); c.strokeStyle = encre || '#fff'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(x, y - 6); c.lineTo(x, y); c.lineTo(x + l, y); c.lineTo(x + l, y - 6); c.stroke(); c.restore();
    ecrit(c, texte, x + l + 8, y + 2, { encre: encre || '#fff', cerne: encre ? 'rgba(255,255,255,.85)' : 'rgba(10,27,51,.55)', taille: 13 });
  }
  function nord(c, x, y, encre) {
    c.save(); c.fillStyle = encre || '#fff';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7, y + 20); c.lineTo(x, y + 15); c.lineTo(x - 7, y + 20); c.closePath(); c.fill(); c.restore();
    ecrit(c, 'N', x, y + 35, { align: 'center', encre: encre || '#fff', cerne: encre ? 'rgba(255,255,255,.85)' : 'rgba(10,27,51,.55)', taille: 13 });
  }

  /* ── volume : projection sans fuyante et blocs ────────────────── */
  /** Rend une fonction (x, y, z) -> [ecran x, ecran y, proximite]. */
  function camera(o) {
    const ca = Math.cos(o.angle), sa = Math.sin(o.angle), ch = Math.cos(o.haut), sh = Math.sin(o.haut), v = o.vise || [0, 0, 0];
    const f = (x, y, z) => { x -= v[0]; y -= v[1]; z -= v[2]; const d = x * sa + y * ca; return [o.x + (x * ca - y * sa) * o.echelle, o.y + (d * sh - z * ch) * o.echelle, d * ch + z * sh]; };
    f.ca = ca; f.sa = sa;
    return f;
  }
  /** Dessine une grille de blocs. couleur(i, j, k) rend [r, v, b] ou null. */
  function blocs(c, cam, n, pas, couleur, trait) {
    const [nx, ny, nz] = n, O = cam(0, 0, 0), vec = (x, y, z) => { const p = cam(x, y, z); return [p[0] - O[0], p[1] - O[1]]; };
    const X = vec(pas[0], 0, 0), Y = vec(0, pas[1], 0), Z = vec(0, 0, pas[2]);
    const sx = cam.sa > 0 ? 1 : 0, sy = cam.ca > 0 ? 1 : 0, C = new Array(nx * ny * nz), id = (i, j, k) => (k * ny + j) * nx + i;
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) C[id(i, j, k)] = couleur(i, j, k);
    const mx = 0.62 + 0.24 * Math.abs(cam.sa), my = 0.62 + 0.24 * Math.abs(cam.ca);
    const face = (a, b, u, v, q, f) => {
      c.fillStyle = 'rgb(' + Math.min(255, q[0] * f | 0) + ',' + Math.min(255, q[1] * f | 0) + ',' + Math.min(255, q[2] * f | 0) + ')';
      c.beginPath(); c.moveTo(a, b); c.lineTo(a + u[0], b + u[1]); c.lineTo(a + u[0] + v[0], b + u[1] + v[1]); c.lineTo(a + v[0], b + v[1]); c.closePath(); c.fill();
      if (trait) c.stroke();
    };
    if (trait) { c.strokeStyle = trait; c.lineWidth = 0.8; c.lineJoin = 'round'; }
    for (let k = 0; k < nz; k++) for (let b = 0; b < ny; b++) for (let a = 0; a < nx; a++) {
      const i = sx ? a : nx - 1 - a, j = sy ? b : ny - 1 - b, q = C[id(i, j, k)];
      if (!q) continue;
      const x = O[0] + i * X[0] + j * Y[0] + k * Z[0], y = O[1] + i * X[1] + j * Y[1] + k * Z[1];
      const ix = sx ? i + 1 : i - 1, jy = sy ? j + 1 : j - 1;
      if (ix < 0 || ix >= nx || !C[id(ix, j, k)]) face(x + (sx ? X[0] : 0), y + (sx ? X[1] : 0), Y, Z, q, mx);
      if (jy < 0 || jy >= ny || !C[id(i, jy, k)]) face(x + (sy ? Y[0] : 0), y + (sy ? Y[1] : 0), X, Z, q, my);
      if (k === nz - 1 || !C[id(i, j, k + 1)]) face(x + Z[0], y + Z[1], X, Y, q, 1.06);
    }
  }
  /** Espaces insecables du francais : avant : ; ? ! % », et devant les unites. */
  const typo = (s) => String(s).replace(/ ([:;?!%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=(?:m|km|m²|m³|mg\/kg|g\/t|heures?|jours?|points?)(?![\wà-ÿ]))/g, '$1\u00a0');
  const nombre = (v, d) => Number(v).toLocaleString('fr-FR', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  const POLICE = '"CSA Texte",system-ui,sans-serif';
  const TITRE = '"CSA Titres",Impact,sans-serif';
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── atelier : ce que recoit chaque demonstration ─────────────── */
  function atelier(cadre) {
    const scene = cadre.querySelector('.demo-scene');
    const reglages = cadre.querySelector('.demo-reglages');
    const style = getComputedStyle(cadre);
    const teinte = (n) => style.getPropertyValue(n).trim();
    const el = (balise, classe, html, parent) => {
      const e = document.createElement(balise);
      if (classe) e.className = classe;
      if (html !== undefined && html !== null) e.innerHTML = html;
      if (parent) parent.appendChild(e);
      return e;
    };
    let numero = 0;
    const A = {
      cadre, scene, reglages, el, calme,
      options: JSON.parse(cadre.dataset.options || '{}'),
      c: teinte('--c') || '#1A7BBD', cf: teinte('--cf') || '#0D3F73', cl: teinte('--cl') || '#9FCFED', cp: teinte('--cp') || '#EAF4FB',

      /** Toile a la bonne definition, redessinee quand la page change de taille. */
      toile(o) {
        o = Object.assign({ ratio: 1.6, min: 240, label: '', parent: scene }, o);
        const e = el('canvas', o.classe || '', null, o.parent);
        e.setAttribute('role', 'img');
        if (o.label) e.setAttribute('aria-label', o.label);
        const t = { el: e, ctx: e.getContext('2d'), L: 0, H: 0, dessin: null, prevu: false };
        t.refaire = () => {
          if (t.prevu || !t.dessin) return;
          t.prevu = true;
          requestAnimationFrame(() => { t.prevu = false; if (t.L) { t.ctx.clearRect(0, 0, t.L, t.H); t.dessin(t.ctx, t.L, t.H); } });
        };
        const tailler = () => {
          const l = Math.round(o.parent.clientWidth);
          if (!l) return;
          const r = typeof o.ratio === 'function' ? o.ratio(l) : o.ratio, h = Math.round(Math.max(o.min, l / r)), d = Math.min(2, window.devicePixelRatio || 1);
          if (l === t.L && h === t.H) return;
          t.L = l; t.H = h;
          e.width = l * d; e.height = h * d;
          e.style.height = h + 'px';
          t.ctx.setTransform(d, 0, 0, d, 0, 0);
          if (t.taille) t.taille(l, h);
          t.refaire();
        };
        new ResizeObserver(tailler).observe(o.parent);
        tailler();
        chargees.then(() => t.refaire(), () => {});
        return t;
      },

      /** Position du pointeur sur une toile, entre 0 et 1, et en pixels. */
      pointeur(t, o) {
        const lieu = (e) => { const r = t.el.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; return { x: x / r.width, y: y / r.height, px: x, py: y, souris: e.pointerType === 'mouse' }; };
        let pris = false;
        if (o.clic) { t.el.classList.add('touche'); t.el.addEventListener('click', (e) => o.clic(lieu(e))); }
        t.el.addEventListener('pointerdown', (e) => { if (o.bas || o.glisse) { pris = true; t.el.setPointerCapture(e.pointerId); if (o.bas) o.bas(lieu(e)); else o.glisse(lieu(e)); } });
        t.el.addEventListener('pointermove', (e) => { const p = lieu(e); if (pris && o.glisse) o.glisse(p); else if (o.survol && p.souris) o.survol(p); });
        const fin = () => { pris = false; if (o.haut) o.haut(); };
        t.el.addEventListener('pointerup', fin);
        t.el.addEventListener('pointercancel', fin);
        if (o.survol) t.el.addEventListener('pointerleave', () => o.survol(null));
      },

      /** Limite que l'on fait glisser entre deux images. o.x : entre 0 et 1. */
      limite(t, o) {
        const poser = (x) => { o.x = borne(x, 0.02, 0.98); t.el.setAttribute('aria-valuenow', Math.round(o.x * 100)); t.refaire(); };
        t.el.classList.add('glisse');
        t.el.tabIndex = 0;
        t.el.setAttribute('role', 'slider');
        t.el.setAttribute('aria-valuemin', 0); t.el.setAttribute('aria-valuemax', 100);
        let touche = A.calme;
        A.pointeur(t, { glisse: (p) => { touche = true; poser(p.x); } });
        t.el.addEventListener('keydown', (e) => { const d = { ArrowLeft: -0.04, ArrowRight: 0.04 }[e.key]; if (d) { e.preventDefault(); touche = true; poser(o.x + d); } });
        let d = 0;
        const depart = o.x;
        A.animer((dt) => { if (touche || d > 2.6) return false; d += dt; poser(depart + 0.16 * Math.sin(d * 2.4) * Math.exp(-d * 0.9)); return true; });
        poser(o.x);
        return poser;
      },

      curseur(o) {
        const id = 'd' + Math.random().toString(36).slice(2, 8) + numero++;
        const b = el('div', 'reglage', null, o.parent || reglages);
        const format = o.format || ((v) => nombre(v));
        b.innerHTML = '<label class="reglage-tete" for="' + id + '"><span>' + typo(o.titre) + '</span><output for="' + id + '"></output></label>'
          + '<input type="range" id="' + id + '" min="' + o.min + '" max="' + o.max + '" step="' + (o.pas || 1) + '">'
          + (o.aide ? '<p class="reglage-aide">' + typo(o.aide) + '</p>' : '');
        const i = b.querySelector('input'), s = b.querySelector('output');
        const c = { valeur: o.valeur, bloc: b };
        const montrer = () => {
          s.innerHTML = typo(format(c.valeur));
          i.setAttribute('aria-valuetext', s.textContent);
          i.style.setProperty('--v', (100 * (c.valeur - o.min) / (o.max - o.min)).toFixed(1) + '%');
        };
        c.fixer = (v) => { c.valeur = v; i.value = v; montrer(); };
        i.addEventListener('input', () => { c.valeur = parseFloat(i.value); montrer(); if (o.change) o.change(c.valeur); });
        c.fixer(o.valeur);
        return c;
      },

      /** Boutons exclusifs. options : [[valeur, libelle], ...] */
      choix(o) {
        const b = el('div', 'segment', null, o.parent || reglages);
        b.setAttribute('role', 'group');
        if (o.titre) { b.setAttribute('aria-label', o.titre); el('span', 'segment-titre', o.titre, b); }
        const c = { valeur: o.valeur, bloc: b };
        const boutons = o.options.map((x) => {
          const q = el('button', '', typo(x[1]), b);
          q.type = 'button';
          q.addEventListener('click', () => { c.fixer(x[0]); if (o.change) o.change(x[0]); });
          return q;
        });
        c.fixer = (v) => { c.valeur = v; boutons.forEach((q, i) => q.setAttribute('aria-pressed', String(o.options[i][0] === v))); };
        c.fixer(o.valeur);
        return c;
      },
      /** Boutons independants. options : [[cle, libelle, actif], ...] */
      bascules(o) {
        const b = el('div', 'segment', null, o.parent || reglages);
        b.setAttribute('role', 'group');
        if (o.titre) { b.setAttribute('aria-label', o.titre); el('span', 'segment-titre', o.titre, b); }
        const etat = {};
        o.options.forEach((x) => {
          etat[x[0]] = Boolean(x[2]);
          const q = el('button', '', x[1], b);
          q.type = 'button';
          q.setAttribute('aria-pressed', String(etat[x[0]]));
          q.addEventListener('click', () => { etat[x[0]] = !etat[x[0]]; q.setAttribute('aria-pressed', String(etat[x[0]])); if (o.change) o.change(etat, x[0]); });
        });
        return etat;
      },
      actions(liste, parent) {
        const b = el('div', 'demo-actions', null, parent || reglages);
        return liste.map((x) => { const q = el('button', 'demo-bouton', x[0], b); q.type = 'button'; q.addEventListener('click', () => x[1](q)); return q; });
      },
      /** Chiffres cles. liste : [[cle, libelle], ...] -> fonction (cle, texte) */
      mesures(liste, parent) {
        const b = el('div', 'mesures', null, parent || reglages), m = {};
        liste.forEach((x) => { const d = el('div', 'mesure', '<b></b><span>' + typo(x[1]) + '</span>', b); m[x[0]] = [d.querySelector('b'), d.querySelector('span')]; });
        return (cle, texte, libelle) => { m[cle][0].innerHTML = typo(texte); if (libelle) m[cle][1].innerHTML = typo(libelle); };
      },
      phrase(parent) { const p = el('p', 'demo-dit', '', parent || reglages); p.setAttribute('aria-live', 'polite'); let avant = ''; return (html) => { if (html !== avant) { avant = html; p.innerHTML = typo(html); } }; },
      legende(liste, parent) {
        return el('div', 'legende', liste.map((x) => '<span><i class="' + (x[2] || '') + '" style="background:' + x[0] + '"></i>' + x[1] + '</span>').join(''), parent || reglages);
      },
      echelle(r, bas, haut, parent) { return el('div', 'rampe', '<span>' + bas + '</span><i style="background:' + r.fond + '"></i><span>' + haut + '</span>', parent || reglages); },
      code(parent) { const p = el('pre', 'demo-code', '', parent || reglages); p.tabIndex = 0; return (html) => { p.innerHTML = html; }; },

      /** Boucle d'animation, seulement quand la demonstration est a l'ecran. */
      animer(f) {
        let vu = false, id = 0, avant = 0;
        const pas = (t) => { id = 0; if (!vu || document.hidden) return; const dt = Math.min(0.05, (t - avant) / 1000); avant = t; if (f(dt, t / 1000) !== false) id = requestAnimationFrame(pas); };
        const relance = () => { if (vu && !id && !document.hidden) { avant = performance.now(); id = requestAnimationFrame(pas); } };
        new IntersectionObserver((x) => { vu = x[0].isIntersecting; relance(); }).observe(cadre);
        document.addEventListener('visibilitychange', relance);
        return relance;
      },
    };
    return A;
  }

  /* ── mise en route ────────────────────────────────────────────── */
  /* une toile garde la police de secours si l'on dessine trop tot : on attend
     les polices du site, deux secondes au plus sur une connexion lente */
  const chargees = document.fonts && document.fonts.load
    ? Promise.all(['400 14px "CSA Texte"', '700 14px "CSA Texte"', '400 20px "CSA Titres"'].map((f) => document.fonts.load(f)))
    : Promise.resolve();
  const polices = Promise.race([chargees.catch(() => {}), new Promise((r) => setTimeout(r, 2000))]);
  const guetteur = 'IntersectionObserver' in window ? new IntersectionObserver((x) => {
    x.forEach((e) => { if (e.isIntersecting) { guetteur.unobserve(e.target); demarrer(e.target); } });
  }, { rootMargin: '500px' }) : null;
  function demarrer(cadre) {
    const f = CSADemo.liste[cadre.dataset.demo];
    if (!f || cadre.dataset.pret) return;
    cadre.dataset.pret = '1';
    polices.then(() => f(atelier(cadre))).catch((e) => { if (window.console) console.error('demonstration ' + cadre.dataset.demo + ' : ' + e.stack); });
  }

  const CSADemo = window.CSADemo = {
    liste: {},
    ajouter(nom, f) {
      CSADemo.liste[nom] = f;
      document.querySelectorAll('[data-demo="' + nom + '"]').forEach((c) => (guetteur ? guetteur.observe(c) : demarrer(c)));
    },
    borne, mel, lisse, cloche, hasard, bruit, resoudre, inverser, krigeage, spherique,
    rvb, rampe, TENEUR, carte, contour, nombre, POLICE, TITRE,
    boite, etiquette, ecrit, poignee, regle, nord, camera, blocs, typo,
  };
})();
