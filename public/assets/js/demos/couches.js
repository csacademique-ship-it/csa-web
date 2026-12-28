/* Couches, zone tampon et selection par la position : le geste de base d'un SIG. */
CSADemo.ajouter('couches', (A) => {
  'use strict';
  const D = CSADemo, NX = 210, NY = 140, KM = 21, b = D.bruit(23), r = D.hasard(12);
  const relief = new Float32Array(NX * NY), roche = new Uint8Array(NX * NY), eau = new Float32Array(NX * NY).fill(1e9);

  /* rivieres : un cours principal et trois affluents, en kilometres */
  const cours = [
    [[0, 9.6], [2.4, 8.9], [4.3, 9.7], [6.6, 8.2], [8.6, 7.2], [10.8, 7.6], [12.7, 6.1], [15.1, 6.5], [17.4, 5], [19.2, 5.2], [21, 4]],
    [[5.2, 0], [5.8, 1.9], [5.1, 3.6], [6.4, 5.3], [7.3, 6.6], [8.6, 7.2]],
    [[14.6, 14], [13.9, 12.1], [14.8, 10.4], [13.5, 8.8], [13.3, 7.2], [12.7, 6.1]],
    [[17, 0], [16.4, 1.5], [17.5, 3.1], [17.4, 5]],
  ].map((l) => {
    const s = [];
    for (let i = 0; i < l.length - 1; i++) for (let k = 0; k < 8; k++) {
      const p = [l[Math.max(0, i - 1)], l[i], l[i + 1], l[Math.min(l.length - 1, i + 2)]], u = k / 8;
      s.push([0, 1].map((w) => 0.5 * (2 * p[1][w] + (p[2][w] - p[0][w]) * u + (2 * p[0][w] - 5 * p[1][w] + 4 * p[2][w] - p[3][w]) * u * u + (3 * p[1][w] - p[0][w] - 3 * p[2][w] + p[3][w]) * u ** 3)));
    }
    s.push(l[l.length - 1]);
    return s;
  });
  const distance = (x, y) => {
    let m = 1e9;
    cours.forEach((s) => { for (let i = 0; i < s.length - 1; i++) { const [a, c] = s[i], u = s[i + 1][0] - a, v = s[i + 1][1] - c, k = D.borne(((x - a) * u + (y - c) * v) / (u * u + v * v), 0, 1); m = Math.min(m, Math.hypot(x - a - k * u, y - c - k * v)); } });
    return m;
  };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const p = j * NX + i, x = i / (NX - 1) * KM, y = j / (NY - 1) * 14, d = distance(x, y);
    eau[p] = d;
    relief[p] = 1.5 * b.fin(x / 4.2, y / 4.2, 5) + 0.42 * D.lisse(0, 4, d);
    const g = b.fin(x / 7 + 3, y / 7 + 8, 3) + 0.02 * (x - y);
    roche[p] = g < 0.47 ? 0 : g < 0.62 ? 1 : 2;
  }
  const route = [[0, 3.2], [3, 4.4], [6.2, 4.1], [9.4, 4.9], [11, 9.6], [15.8, 10.8], [21, 9.4]], villages = [[6.2, 4.1, 'Village A'], [11, 9.6, 'Village B'], [18.2, 10.1, 'Village C']];
  const sondages = [];
  while (sondages.length < 64) {
    const x = 0.6 + r() * (KM - 1.2), y = 0.6 + r() * 12.8;
    /* pas de sondage sous le nom d'un village */
    if (villages.some((v) => x > v[0] - 0.6 && x < v[0] + 3.2 && y > v[1] - 1.1 && y < v[1] + 0.5)) continue;
    if (distance(x, y) > 0.14 && sondages.every((s) => Math.hypot(s.x - x, s.y - y) > 0.95)) sondages.push({ x, y, d: distance(x, y) });
  }
  const ROCHES = [['#C7DDF2', 'granite'], ['#BFE6DE', 'schiste'], ['#F6E7A4', 'quartzite']];

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.12 : 1.5), label: 'Carte de la zone : géologie, rivières, sondages et zone de protection' });
  const c0 = A.bascules({ titre: 'Couches affichées', options: [['roche', 'Géologie', true], ['relief', 'Relief', true], ['eau', 'Rivières', true], ['route', 'Routes et villages', false], ['sondage', 'Sondages', true]], change: () => { fond = null; t.refaire(); } });
  const large = A.curseur({ titre: 'Zone autour des rivières', min: 0, max: 2, pas: 0.05, valeur: 0.6, format: (v) => (v < 1 ? D.nombre(v * 1000) + ' m' : D.nombre(v, 2) + ' km'), change: maj });
  const mes = A.mesures([['n', 'sondages dans la zone, sur ' + sondages.length], ['s', 'du territoire concerné']]);
  const dire = A.phrase();
  A.legende(ROCHES.concat([['#2B91D4', 'rivière', 'trait'], ['#C2257F', 'sondage concerné', 'rond']]));
  let fond = null;

  function peindreFond() {
    const c = document.createElement('canvas');
    c.width = NX; c.height = NY;
    const g = c.getContext('2d'), im = g.createImageData(NX, NY), R = ROCHES.map((q) => D.rvb(q[0]));
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const p = j * NX + i, q = c0.roche ? R[roche[p]] : [240, 244, 249];
      const a = relief[j * NX + Math.min(NX - 1, i + 1)] - relief[j * NX + Math.max(0, i - 1)], e = relief[Math.min(NY - 1, j + 1) * NX + i] - relief[Math.max(0, j - 1) * NX + i];
      const o = c0.relief ? D.borne(1 + (a + e) * 2.7, 0.55, 1.18) : 1;
      for (let w = 0; w < 3; w++) im.data[p * 4 + w] = q[w] * o;
      im.data[p * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return c;
  }
  function maj() {
    const v = large.valeur, k = sondages.filter((s) => s.d <= v).length;
    let aire = 0;
    eau.forEach((d) => { if (d <= v) aire++; });
    mes('n', k);
    mes('s', Math.round(100 * aire / eau.length) + ' <small>%</small>');
    dire(v === 0 ? 'Aucune zone de protection : la question n\'est pas encore posée. <strong>Élargissez.</strong>'
      : k === 0 ? 'Personne n\'est concerné à cette distance.'
        : '<strong>' + k + ' sondage' + (k > 1 ? 's' : '') + '</strong> à moins de ' + (v < 1 ? D.nombre(v * 1000) + ' m' : D.nombre(v, 2) + ' km') + ' d\'une rivière : ce sont ceux dont il faut contrôler les eaux et les rejets.');
    t.refaire();
  }
  t.dessin = (c, L, H) => {
    if (!fond) fond = peindreFond();
    /* sur telephone, on garde toute la hauteur et on rogne les cotes */
    const e = Math.max(L / KM, H / 14), dx = (L - KM * e) / 2, X = (x) => dx + x * e, Y = (y) => y * e;
    c.imageSmoothingQuality = 'high';
    c.drawImage(fond, dx, 0, KM * e, 14 * e);
    const trace = (l) => { c.beginPath(); l.forEach((p, i) => (i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1])))); c.stroke(); };
    c.lineCap = c.lineJoin = 'round';
    if (large.valeur > 0) {
      const q = document.createElement('canvas'), g = q.getContext('2d'), d = t.el.width / L;
      q.width = t.el.width; q.height = t.el.height; g.setTransform(d, 0, 0, d, 0, 0); g.lineCap = g.lineJoin = 'round';
      const passe = (coul, l, mode) => { g.globalCompositeOperation = mode; g.strokeStyle = coul; g.lineWidth = l; cours.forEach((s) => { g.beginPath(); s.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); g.stroke(); }); };
      passe('#2B91D4', 2 * large.valeur * e, 'source-over');
      c.globalAlpha = 0.36; c.drawImage(q, 0, 0, L, H); c.globalAlpha = 1;
      passe('#0B5C9E', 2 * large.valeur * e + 3, 'source-over');
      passe('#000', 2 * large.valeur * e, 'destination-out');
      c.drawImage(q, 0, 0, L, H);
    }
    if (c0.eau) { c.strokeStyle = '#1F7DC0'; cours.forEach((s, i) => { c.lineWidth = i ? 2.6 : 4.4; trace(s); }); }
    if (c0.route) {
      c.strokeStyle = '#fff'; c.lineWidth = 5; trace(route); c.strokeStyle = '#5B6B82'; c.lineWidth = 2; trace(route);
      villages.forEach((v) => { c.fillStyle = '#0A1B33'; c.fillRect(X(v[0]) - 6, Y(v[1]) - 6, 12, 12); D.ecrit(c, v[2], X(v[0]) + 11, Y(v[1]) - 8); });
    }
    if (c0.sondage) sondages.forEach((s) => {
      const dans = large.valeur > 0 && s.d <= large.valeur;
      c.beginPath(); c.arc(X(s.x), Y(s.y), dans ? 6.4 : 4.6, 0, 7);
      c.fillStyle = dans ? '#C2257F' : '#0D2B6B'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    });
    c.fillStyle = 'rgba(255,255,255,.9)'; D.boite(c, 10, H - 36, 40 + 2 * e + 34, 27, 8); c.fill();
    D.regle(c, 20, H - 17, 2 * e, '2 km', '#0D2B6B');
    D.nord(c, L - 22, 14, '#0D2B6B');
  };
  maj();
});
