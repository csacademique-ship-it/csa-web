/* Probabilite de depasser une limite, risque accepte, surface a traiter. */
CSADemo.ajouter('seuil', (A) => {
  'use strict';
  const D = CSADemo, LX = 420, LY = 270, NX = 105, NY = 68, r = D.hasard(9), b = D.bruit(71), n = NX * NY;
  const verite = (x, y) => 30 + 90 * b.fin(x / 70, y / 70, 3) + 330 * D.cloche(x, y, 150, 128, 62, 34, 0.35) + 250 * D.cloche(x, y, 300, 176, 42, 34, -0.3) + 120 * D.cloche(x, y, 250, 70, 80, 26, 0.2);
  const pts = [];
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const x = 26 + i * 46 + 20 * (r() - 0.5), y = 24 + j * 44 + 20 * (r() - 0.5); pts.push([x, y, Math.max(5, verite(x, y) + 16 * r.normal())]); }
  const S2 = 2500, k = D.krigeage(pts, (dx, dy) => S2 * (1 - D.spherique(Math.hypot(dx, dy), 150)), 180);
  const m = new Float32Array(n), s = new Float32Array(n), vrai = new Float32Array(n);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = (i + 0.5) / NX * LX, y = (j + 0.5) / NY * LY, q = k(x, y), p = j * NX + i; m[p] = q[0]; s[p] = Math.sqrt(q[1]) + 3; vrai[p] = verite(x, y); }
  /** fonction de repartition de la loi normale */
  const phi = (z) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), q = 0.3989423 * Math.exp(-z * z / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; };

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.1 : 1.5), label: 'Ancien site industriel : probabilité de pollution et surface à traiter' });
  const seuil = A.curseur({ titre: 'Limite à ne pas dépasser', min: 60, max: 300, pas: 5, valeur: 150, format: (v) => D.nombre(v) + ' <small>mg/kg</small>', change: maj });
  const risque = A.curseur({ titre: 'Risque accepté d\'en oublier', min: 5, max: 60, pas: 1, valeur: 20, format: (v) => v + ' %', aide: 'On traite dès que la probabilité de dépasser la limite est plus forte que ce risque.', change: maj });
  const mes = A.mesures([['a', 'du terrain à traiter'], ['o', 'de la zone polluée laissée en place'], ['i', 'de la surface traitée pour rien']]);
  const dire = A.phrase();
  const vue = A.choix({ titre: 'Fond de carte', valeur: 'proba', options: [['proba', 'Probabilité'], ['teneur', 'Teneur estimée']], change: () => t.refaire() });
  const PROBA = D.rampe(['#F3F7F1', '#C6E3CC', '#6FBF8B', '#1F7F55', '#0B3F2C']);
  const TEN = D.rampe(['#F3F7F1', '#CDE7D6', '#F2E27A', '#C2257F', '#5E0A3C'], [0, 0.25, 0.5, 0.78, 1]);
  A.echelle(PROBA, 'dépassement improbable', 'presque certain');
  const proba = new Float32Array(n);

  function maj() {
    const z = seuil.valeur, q = risque.valeur / 100;
    let traite = 0, pollue = 0, oubli = 0, inutile = 0;
    for (let p = 0; p < n; p++) { proba[p] = 1 - phi((z - m[p]) / s[p]); const a = proba[p] > q, v = vrai[p] > z; if (a) traite++; if (v) pollue++; if (v && !a) oubli++; if (a && !v) inutile++; }
    const o = pollue ? Math.round(100 * oubli / pollue) : 0, u = traite ? Math.round(100 * inutile / traite) : 0;
    mes('a', D.nombre(100 * traite / n) + ' <small>%</small>');
    mes('o', o + ' <small>%</small>');
    mes('i', u + ' <small>%</small>');
    dire(risque.valeur <= 10 ? '<strong>Prudence maximale :</strong> presque rien n\'est oublié, mais on excave aussi beaucoup de terre propre. Quelqu\'un devra payer.'
      : o >= 25 ? '<strong>Le chantier coûte moins cher, et ' + o + ' % de la pollution reste en place.</strong> Ce choix se justifie par écrit, ou se corrige.'
        : 'Une carte de teneurs ne suffit pas pour décider. <strong>La carte de probabilité</strong> dit où le doute est encore permis.');
    t.refaire();
  }
  t.dessin = (c, L, H) => {
    const e = Math.max(L / LX, H / LY), dx = (L - LX * e) / 2, dy = (H - LY * e) / 2, X = (x) => dx + x * e, Y = (y) => dy + y * e;
    D.carte(c, vue.valeur === 'proba' ? proba : m, NX, NY, dx, dy, LX * e, LY * e, (v) => (vue.valeur === 'proba' ? PROBA(v) : TEN(v / 420)));
    /* batiments et cuves de l'ancien site */
    c.strokeStyle = 'rgba(10,27,51,.62)'; c.lineWidth = 1.6; c.fillStyle = 'rgba(255,255,255,.42)';
    [[104, 88, 84, 34], [120, 134, 52, 40], [268, 150, 58, 34], [214, 44, 70, 26]].forEach((q) => { c.beginPath(); c.rect(X(q[0]), Y(q[1]), q[2] * e, q[3] * e); c.fill(); c.stroke(); });
    [[212, 112, 11], [240, 112, 11], [226, 136, 9]].forEach((q) => { c.beginPath(); c.arc(X(q[0]), Y(q[1]), q[2] * e, 0, 7); c.fill(); c.stroke(); });
    /* surface a traiter : contour et hachures */
    const h = document.createElement('canvas'); h.width = h.height = 9; const g = h.getContext('2d'); g.strokeStyle = 'rgba(194,37,127,.75)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-2, 11); g.lineTo(11, -2); g.moveTo(-2, 2); g.lineTo(2, -2); g.moveTo(7, 11); g.lineTo(11, 7); g.stroke();
    c.fillStyle = c.createPattern(h, 'repeat');
    const q = risque.valeur / 100, u = LX * e / NX, v = LY * e / NY;
    for (let j = 0; j < NY; j++) { let d = -1; for (let i = 0; i <= NX; i++) { const a = i < NX && proba[j * NX + i] > q; if (a && d < 0) d = i; if (!a && d >= 0) { c.fillRect(dx + d * u, dy + j * v, (i - d) * u, v + 0.6); d = -1; } } }
    [['#fff', 5], ['#C2257F', 2.6]].forEach((w) => { c.beginPath(); D.contour(c, proba, NX, NY, q, dx, dy, LX * e, LY * e); c.strokeStyle = w[0]; c.lineWidth = w[1]; c.lineCap = 'round'; c.stroke(); });
    pts.forEach((p) => { c.beginPath(); c.arc(X(p[0]), Y(p[1]), 4.6, 0, 7); c.fillStyle = p[2] > seuil.valeur ? '#C2257F' : '#fff'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = '#0A1B33'; c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.9)'; D.boite(c, 10, H - 36, 50 * e + 74, 27, 8); c.fill(); D.regle(c, 20, H - 17, 50 * e, '50 m', '#0D2B6B');
  };
  A.legende([['repeating-linear-gradient(135deg,#C2257F 0 2px,#fff 2px 5px)', 'à traiter'], ['#C2257F', 'prélèvement au-dessus de la limite', 'rond']]);
  maj();
});
