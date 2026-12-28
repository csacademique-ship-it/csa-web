/* Deux images d'un meme cours d'eau, puis les indices qui les mesurent. */
CSADemo.ajouter('riviere', (A) => {
  'use strict';
  const D = CSADemo, NX = 280, NY = 186, n = NX * NY, b = D.bruit(83), g = D.bruit(84), h = D.bruit(85);
  const nat = [new Uint8Array(n * 3), new Uint8Array(n * 3)], ndvi = [new Float32Array(n), new Float32Array(n)], trouble = [new Float32Array(n), new Float32Array(n)], eau = [new Uint8Array(n), new Uint8Array(n)];
  const milieu = (x) => 0.5 + 0.15 * Math.sin(x * 6.4 + 0.3) + 0.045 * Math.sin(x * 16 + 1), pente = (x) => 0.96 * Math.cos(x * 6.4 + 0.3) + 0.72 * Math.cos(x * 16 + 1);
  const bras = (y) => 0.63 + 0.1 * Math.sin(y * 7 + 2);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const p = j * NX + i, x = i / NX, y = j / NY, grain = b.fin(x * 60, y * 40, 3), masse = g.fin(x * 6, y * 4, 3);
    const d = Math.abs(y - milieu(x)) / Math.sqrt(1 + pente(x) ** 2 * 0.45), w = 0.026 + 0.009 * Math.sin(x * 11), d2 = y < milieu(x) ? Math.abs(x - bras(y)) * 1.5 : 1, w2 = 0.011;
    const foret = [22 + 30 * grain + 12 * masse, 62 + 44 * grain + 14 * masse, 34 + 24 * grain], clair = masse > 0.6 ? D.lisse(0.6, 0.66, masse) : 0;
    const pre = [118 + 34 * grain, 132 + 30 * grain, 74 + 22 * grain];
    let a = foret.map((v, k) => D.mel(v, pre[k], clair)), va = D.mel(0.8 + 0.1 * grain, 0.48, clair), z = a.slice(), vz = va, ta = 0, tz = 0, ea = 0, ez = 0;
    /* chantiers : rives retournees, bassins, pistes */
    const zone = D.cloche(x, y, 0.42, milieu(0.42), 0.2, 0.16) + 0.95 * D.cloche(x, y, 0.72, milieu(0.72), 0.13, 0.15);
    const front = zone + 0.5 * (h.fin(x * 9, y * 6, 3) - 0.5);
    if (front > 0.36 && d < 0.2) {
      const t = D.lisse(0.36, 0.44, front), sol = [196 + 40 * grain, 172 + 36 * grain, 132 + 34 * grain];
      z = z.map((v, k) => D.mel(v, sol[k], t)); vz = D.mel(vz, 0.06, t);
      const u = x * 34 + 0.8 * b(x * 14, y * 14), v = y * 24 + 0.8 * g(x * 14, y * 14), r = Math.hypot((u % 1) - 0.5, (v % 1) - 0.5), s = ((Math.floor(u) * 73856093) ^ (Math.floor(v) * 19349663)) >>> 0;
      if (front > 0.44 && s % 5 < 2 && r < 0.33) { const c = s % 3; z = c === 0 ? [104, 148, 138] : c === 1 ? [168, 142, 98] : [132, 128, 104]; vz = -0.12; ez = 1; tz = c === 0 ? 0.45 : 0.85; }
    }
    if (d < w || d2 < w2) {
      const f = d < w ? D.lisse(w, w * 0.3, d) : 0.4, aval = D.lisse(0.3, 0.46, x) * (d < w ? 1 : 0);
      a = [24, 66 + 12 * f, 74 + 20 * f]; va = -0.3; ta = 0.1 + 0.06 * grain; ea = 1;
      z = [D.mel(24, 170, aval), D.mel(66 + 12 * f, 134, aval), D.mel(74 + 20 * f, 84, aval)].map((v) => v * (0.94 + 0.12 * grain)); vz = D.mel(-0.3, -0.08, aval); tz = D.mel(0.12, 0.92, aval) - 0.12 * grain; ez = 1;
    }
    for (let k = 0; k < 3; k++) { nat[0][p * 3 + k] = D.borne(a[k], 0, 255); nat[1][p * 3 + k] = D.borne(z[k], 0, 255); }
    ndvi[0][p] = va; ndvi[1][p] = vz; trouble[0][p] = ta; trouble[1][p] = tz; eau[0][p] = ea; eau[1][p] = ez;
  }
  const part = (v, f) => { let s = 0; v.forEach((q, p) => { if (f(q, p)) s++; }); return s; };
  const vert = [0, 1].map((k) => part(ndvi[k], (v) => v > 0.6)), sale = [0, 1].map((k) => 100 * part(trouble[k], (v, p) => eau[k][p] && v > 0.5) / part(eau[k], (v) => v));
  const sols = part(ndvi[1], (v, p) => v < 0.2 && !eau[1][p]) - part(ndvi[0], (v, p) => v < 0.2 && !eau[0][p]);
  const VERT = D.rampe(['#8A5A44', '#E6D9B8', '#F4F1DC', '#9CC98A', '#2F8F55', '#0C4A2C'], [0, 0.22, 0.36, 0.58, 0.8, 1]);
  const EAU = D.rampe(['#0D3F73', '#2B91D4', '#CFE6F6', '#E8C64A', '#8A5A14'], [0, 0.25, 0.5, 0.75, 1]);
  const image = (k, mode) => D.carte(document.createElement('canvas').getContext('2d'), ndvi[k], NX, NY, 0, 0, 1, 1, (v, p) => {
    if (mode === 'nature') return [nat[k][p * 3], nat[k][p * 3 + 1], nat[k][p * 3 + 2]];
    if (mode === 'vert') return VERT((v + 0.3) / 1.2);
    if (eau[k][p]) return EAU(trouble[k][p]);
    const g0 = (nat[k][p * 3] * 0.3 + nat[k][p * 3 + 1] * 0.6 + nat[k][p * 3 + 2] * 0.1) * 0.5 + 118; return [g0, g0, g0 + 4];
  });
  const cache = {}, prendre = (k, m) => cache[k + m] || (cache[k + m] = image(k, m));

  const etat = { x: 0.52 };
  const t = A.toile({ ratio: (l) => (l < 520 ? 1.1 : 1.5), label: 'Le même cours d\'eau à deux dates, séparées par une limite à faire glisser' });
  const mode = A.choix({ titre: 'Ce que l\'on regarde', valeur: 'nature', options: [['nature', 'Couleurs naturelles'], ['vert', 'Indice de végétation'], ['eau', 'Indice de turbidité']], change: maj });
  const mes = A.mesures([['v', 'de végétation dense'], ['s', 'de la surface d\'eau devenue trouble'], ['n', 'de la zone mise à nu']]);
  const dire = A.phrase();
  const r1 = A.echelle(VERT, 'sol nu', 'forêt dense'), r2 = A.echelle(EAU, 'eau claire', 'eau chargée');
  mes('v', '−' + D.nombre(100 * (vert[0] - vert[1]) / vert[0]) + ' <small>%</small>');
  mes('s', D.nombre(sale[1]) + ' <small>%</small>');
  mes('n', D.nombre(100 * sols / n) + ' <small>%</small>');
  function maj() {
    r1.hidden = mode.valeur !== 'vert'; r2.hidden = mode.valeur !== 'eau';
    dire({
      nature: 'L\'œil voit les bassins et la rivière qui change de couleur. <strong>Mais un rapport demande des surfaces</strong>, pas une impression.',
      vert: '<strong>L\'indice de végétation</strong> compare le rouge et le proche infrarouge. Là où il chute, la forêt a disparu : on peut mesurer la surface.',
      eau: '<strong>L\'indice de turbidité</strong> suit les particules en suspension. On voit où l\'eau se charge, et jusqu\'où elle descend.',
    }[mode.valeur]);
    t.refaire();
  }
  t.dessin = (c, L, H) => {
    const l = Math.min(NX, NY * L / H), x0 = (NX - l) / 2, X = etat.x * L, k = L / l;
    c.imageSmoothingQuality = 'high';
    c.drawImage(prendre(0, mode.valeur), x0, 0, l, NY, 0, 0, L, H);
    c.save(); c.beginPath(); c.rect(X, 0, L, H); c.clip(); c.drawImage(prendre(1, mode.valeur), x0, 0, l, NY, 0, 0, L, H); c.restore();
    D.regle(c, 14, H - 14, 40 * k, '1 km');
    D.poignee(c, X, H);
    c.save(); c.beginPath(); c.rect(0, 0, X - 4, H); c.clip(); D.etiquette(c, 'Avant', 12, 12, { taille: 17 }); c.restore();
    c.save(); c.beginPath(); c.rect(X + 4, 0, L, H); c.clip(); D.etiquette(c, 'Après', L - 12, 12, { align: 'right', taille: 17 }); c.restore();
  };
  A.limite(t, etat);
  maj();
});
