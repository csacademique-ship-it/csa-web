/* Des contours successifs au solide : volume par la methode des coupes. */
CSADemo.ajouter('coupes', (A) => {
  'use strict';
  const D = CSADemo, LONG = 600, M = 40, b = D.bruit(61);
  /** Contour du gisement a la position x (metres), dans le plan (y, z). */
  function contour(x) {
    const u = D.borne(x / LONG, 0, 1), f = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 2.6)));
    const a = 78 * f * (0.72 + 0.62 * b.fin(u * 4, 1.3, 2)), h = 33 * f * (0.66 + 0.74 * b.fin(u * 5 + 7, 4.4, 2)), cy = 14 * Math.sin(u * 5.2), cz = 10 * Math.sin(u * 3.6 + 1), t = -0.52 + 0.24 * Math.sin(u * 4);
    const l = [];
    for (let k = 0; k < M; k++) { const g = 2 * Math.PI * k / M, r = 1 + 0.3 * (b.fin(3 + 1.3 * Math.cos(g) + u * 3, 3 + 1.3 * Math.sin(g), 2) - 0.5), p = a * r * Math.cos(g), q = h * r * Math.sin(g); l.push([cy + p * Math.cos(t) - q * Math.sin(t), cz + p * Math.sin(t) + q * Math.cos(t)]); }
    return l;
  }
  const aire = (l) => { let s = 0; for (let i = 0; i < l.length; i++) { const p = l[i], q = l[(i + 1) % l.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  let vrai = 0; for (let x = 0.5; x < LONG; x++) vrai += aire(contour(x));

  let angle = -0.86, coupes = [];
  const t = A.toile({ ratio: (l) => (l < 520 ? 0.94 : 1.4), label: 'Le gisement construit coupe après coupe' });
  const pos = A.curseur({ titre: 'Position de la coupe', min: 0, max: LONG, pas: 5, valeur: 220, format: (v) => v + ' m', change: () => { seul = false; maj(); } });
  const pas = A.choix({ titre: 'Une coupe tous les', valeur: 50, options: [[25, '25 m'], [50, '50 m'], [100, '100 m'], [150, '150 m']], change: refaire });
  const mes = A.mesures([['s', 'surface de la coupe'], ['v', 'volume déjà cubé'], ['e', 'd\'écart avec le vrai volume']]);
  const dire = A.phrase();
  A.actions([['Faire avancer', () => { if (pos.valeur >= LONG) pos.fixer(0); seul = true; avance(); }]]);
  let seul = false;
  const avance = A.animer((dt) => { if (!seul) return false; pos.fixer(Math.min(LONG, pos.valeur + dt * 130)); maj(); if (pos.valeur >= LONG) seul = false; return seul; });

  function refaire() { coupes = []; for (let x = 0; x <= LONG + 0.1; x += pas.valeur) { const l = contour(Math.min(LONG, x)); coupes.push({ x, l, s: aire(l) }); } maj(); }
  function maj() {
    let v = 0, tout = 0;
    for (let i = 1; i < coupes.length; i++) { const q = (coupes[i - 1].s + coupes[i].s) / 2 * pas.valeur; tout += q; if (coupes[i].x <= pos.valeur + 0.1) v += q; }
    const e = Math.round(1000 * (tout / vrai - 1)) / 10, s = aire(contour(pos.valeur));
    mes('s', D.nombre(Math.round(s / 100) * 100) + ' <small>m²</small>');
    mes('v', D.nombre(v / 1e6, 2) + ' <small>Mm³</small>');
    mes('e', (e > 0 ? '+' : e < 0 ? '−' : '') + D.nombre(Math.abs(e), 1) + ' <small>%</small>', 'd\'écart avec le vrai volume, une fois terminé');
    dire(pas.valeur >= 150 ? '<strong>Trop peu de coupes :</strong> entre deux contours, on imagine. L\'écart se paie en tonnes.'
      : pos.valeur >= LONG ? 'Solide fermé : <strong>' + D.nombre(tout / 1e6, 2) + ' millions de m³</strong>. Multipliez par la densité, et vous avez un tonnage.'
        : 'Entre deux coupes, le volume est la moyenne des deux surfaces multipliée par la distance. <strong>Avancez jusqu\'au bout.</strong>');
    t.refaire();
  }
  t.dessin = (c, L, H) => {
    const etroit = L < 520, cam = D.camera({ angle, haut: 0.42, echelle: etroit ? L / 520 : Math.min(L / 585, H / 415), x: L * (etroit ? 0.5 : 0.44), y: H * (etroit ? 0.33 : 0.46), vise: [LONG / 2, 0, 0] });
    const pt = (x, q) => cam(x, q[0], q[1]), poly = (x, l) => { c.beginPath(); l.forEach((q) => { const p = pt(x, q); c.lineTo(p[0], p[1]); }); c.closePath(); };
    /* axe du gisement */
    c.strokeStyle = 'rgba(13,43,107,.25)'; c.lineWidth = 1.2; c.beginPath(); [[-20, 0, -82], [LONG + 20, 0, -82]].forEach((q) => { const p = cam(...q); c.lineTo(p[0], p[1]); }); c.stroke();
    coupes.forEach((q) => { const p = cam(q.x, 0, -82); c.fillStyle = q.x <= pos.valeur ? '#1A7BBD' : '#A9B8CE'; c.beginPath(); c.arc(p[0], p[1], 3, 0, 7); c.fill(); });
    /* du plus loin au plus proche : solide entre coupes passees, contours a venir */
    const faces = [];
    for (let i = 1; i < coupes.length; i++) {
      const a = coupes[i - 1], z = coupes[i];
      if (z.x <= pos.valeur + 0.1) for (let k = 0; k < M; k++) { const n = (k + 1) % M, p = [pt(a.x, a.l[k]), pt(z.x, z.l[k]), pt(z.x, z.l[n]), pt(a.x, a.l[n])]; const dy = a.l[n][0] - a.l[k][0], dz = a.l[n][1] - a.l[k][1], m = Math.hypot(dy, dz) || 1; faces.push([p, (p[0][2] + p[1][2] + p[2][2] + p[3][2]) / 4, 0.62 + 0.42 * D.borne(-dy / m * 0.75 + dz / m * 0.35, -0.4, 1)]); }
    }
    coupes.filter((q) => q.x > pos.valeur).forEach((q) => { poly(q.x, q.l); c.strokeStyle = 'rgba(26,123,189,.38)'; c.lineWidth = 1.4; c.stroke(); });
    faces.sort((a, z) => a[1] - z[1]).forEach((f) => { const q = [255, 212, 30].map((x) => Math.round(Math.min(255, x * f[2]))); c.fillStyle = c.strokeStyle = 'rgb(' + q + ')'; c.lineWidth = 0.8; c.beginPath(); f[0].forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); });
    coupes.filter((q) => q.x <= pos.valeur + 0.1).forEach((q) => { poly(q.x, q.l); c.strokeStyle = 'rgba(13,63,115,.5)'; c.lineWidth = 1.2; c.stroke(); });
    /* plan de coupe courant */
    const cadre = [[-120, -76], [120, -76], [120, 76], [-120, 76]], ici = contour(pos.valeur);
    poly(pos.valeur, cadre); c.fillStyle = 'rgba(43,145,212,.13)'; c.fill(); c.strokeStyle = '#1A7BBD'; c.lineWidth = 2; c.stroke();
    poly(pos.valeur, ici); c.fillStyle = 'rgba(194,37,127,.9)'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    /* la meme coupe, vue de face */
    const l = etroit ? L - 20 : Math.min(250, L * 0.36), h = etroit ? H * 0.32 : l * 0.62, x0 = etroit ? 10 : L - l - 8, y0 = H - h - 8, e = Math.min(l / 250, h / 160);
    D.boite(c, x0, y0, l, h, 12); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.strokeStyle = '#C9D5E4'; c.lineWidth = 1.2; c.stroke();
    c.save(); D.boite(c, x0, y0, l, h, 12); c.clip(); c.strokeStyle = '#E4EBF3'; for (let q = -150; q <= 150; q += 25) { c.beginPath(); c.moveTo(x0 + l / 2 + q * e, y0); c.lineTo(x0 + l / 2 + q * e, y0 + h); c.moveTo(x0, y0 + h / 2 + q * e); c.lineTo(x0 + l, y0 + h / 2 + q * e); c.stroke(); } c.restore();
    c.beginPath(); ici.forEach((q) => c.lineTo(x0 + l / 2 + q[0] * e, y0 + h / 2 + 6 - q[1] * e)); c.closePath(); c.fillStyle = '#C2257F'; c.fill();
    D.ecrit(c, 'Coupe à ' + D.nombre(pos.valeur) + ' m', x0 + 12, y0 + 21, { taille: 14 });
  };
  let x0 = 0;
  A.pointeur(t, { bas: (p) => { x0 = p.px; }, glisse: (p) => { angle = D.borne(angle - (p.px - x0) * 0.007, -1.5, -0.1); x0 = p.px; t.refaire(); } });
  t.el.classList.add('glisse');
  refaire();
});
