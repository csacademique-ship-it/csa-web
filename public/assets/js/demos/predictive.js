/* Combinaison ponderee de quatre couches, jugee sur des indices connus. */
CSADemo.ajouter('predictive', (A) => {
  'use strict';
  const D = CSADemo, NX = 126, NY = 84, n = NX * NY, r = D.hasard(41), b = D.bruit(51), g = D.bruit(52), h = D.bruit(53), k0 = D.bruit(54);
  const failles = [[0.02, 0.2, 0.96, 0.62], [0.2, 0.98, 0.62, 0.04], [0.55, 0.96, 0.98, 0.5]];
  const ecart = (x, y) => Math.min(...failles.map((f) => { const u = f[2] - f[0], v = f[3] - f[1], q = D.borne(((x - f[0]) * u + (y - f[1]) * v) / (u * u + v * v), 0, 1); return Math.hypot((x - f[0] - q * u) * 1.5, y - f[1] - q * v); }));
  const couches = [
    ['geochimie', 'Géochimie du sol', (x, y) => D.borne(1.5 * b.fin(x * 6, y * 4, 3) - 0.34 + 0.5 * D.cloche(x, y, 0.5, 0.4, 0.2, 0.2), 0, 1)],
    ['failles', 'Proximité des failles', (x, y) => Math.exp(-ecart(x, y) / 0.085)],
    ['roche', 'Roche favorable', (x, y) => D.lisse(0.45, 0.55, g.fin(x * 3.4, y * 2.4, 3) + 0.1 * (y - 0.4))],
    ['magnetisme', 'Anomalie magnétique', (x, y) => D.borne(1.7 * h.fin(x * 8 + 3, y * 5, 2) - 0.38, 0, 1)],
  ].map((c) => { const v = new Float32Array(n); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) v[j * NX + i] = c[2](i / (NX - 1), j / (NY - 1)); return { cle: c[0], nom: c[1], v }; });

  /* indices connus : ils suivent surtout les failles et la geochimie */
  const VRAI = [0.34, 0.42, 0.2, 0.04], indices = [];
  while (indices.length < 24) {
    const i = Math.floor(r() * NX), j = Math.floor(r() * NY), p = j * NX + i, s = couches.reduce((q, c, k) => q + VRAI[k] * c.v[p], 0);
    if (r() < Math.pow(D.borne((s - 0.32) / 0.5, 0, 1), 2) + 0.004 && indices.every((q) => Math.hypot(q.i - i, q.j - j) > 5)) indices.push({ i, j, p });
  }
  const CHANCE = D.rampe(['#F1E6EF', '#E3A6CB', '#C2257F', '#7E0F4F', '#33041F']);
  const MINI = D.rampe(['#EEF3F8', '#8FA9C8', '#0D2B6B']);

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.02 : 1.22), label: 'Carte de probabilité et couches utilisées' });
  const poids = couches.map((c, k) => A.curseur({ titre: c.nom, min: 0, max: 10, valeur: [3, 3, 3, 3][k], format: (v) => 'poids ' + v, change: maj }));
  const mes = A.mesures([['dix', 'des indices connus dans les 10 % les plus favorables'], ['hasard', 'ce que donnerait le hasard']]);
  const dire = A.phrase();
  A.echelle(CHANCE, 'peu probable', 'très probable');
  let score = new Float32Array(n), seuil = 1;

  function maj() {
    const w = poids.map((p) => p.valeur), s = w.reduce((a, q) => a + q, 0);
    let bas = 1, haut = 0;
    for (let p = 0; p < n; p++) { let v = 0; for (let k = 0; k < 4; k++) v += w[k] * couches[k].v[p]; score[p] = s ? v / s : 0; bas = Math.min(bas, score[p]); haut = Math.max(haut, score[p]); }
    for (let p = 0; p < n; p++) score[p] = s ? (score[p] - bas) / (haut - bas || 1) : 0;
    const tri = Float32Array.from(score).sort();
    seuil = s ? tri[Math.floor(n * 0.9)] : 2;
    const pris = indices.filter((q) => score[q.p] >= seuil).length, taux = Math.round(100 * pris / indices.length);
    mes('dix', taux + ' <small>%</small>');
    mes('hasard', '10 <small>%</small>');
    dire(!s ? 'Tous les poids sont à zéro : <strong>sans couche, pas de prédiction</strong>.'
      : w[3] >= 7 && taux < 45 ? 'Beaucoup de poids sur le magnétisme, et les indices échappent à la carte. <strong>Toutes les couches ne se valent pas.</strong>'
        : taux >= 70 ? '<strong>Très bon modèle :</strong> un dixième du terrain contient ' + taux + ' % des indices connus. C\'est là qu\'il faut envoyer l\'équipe.'
          : taux >= 50 ? 'Bonne carte. Quel poids augmenter pour en capter davantage ? <strong>Pensez à ce qui a pu guider les fluides.</strong>'
            : 'La carte fait mieux que le hasard, mais elle laisse passer des indices. <strong>Changez un poids à la fois</strong> et observez.');
    t.refaire();
  }
  t.dessin = (c, L, H) => {
    const e = 8, m = (L - 3 * e) / 4, mh = m * 0.66, h0 = H - mh - 34;
    D.carte(c, score, NX, NY, 0, 0, L, h0, (v) => CHANCE(v));
    c.beginPath(); D.contour(c, score, NX, NY, seuil, 0, 0, L, h0); c.lineWidth = 1.8; c.strokeStyle = '#fff'; c.stroke();
    indices.forEach((q) => {
      const x = q.i / (NX - 1) * L, y = q.j / (NY - 1) * h0, bon = score[q.p] >= seuil;
      c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = bon ? '#FFDF12' : '#fff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#0A1B33'; c.stroke();
    });
    couches.forEach((q, k) => {
      const x = k * (m + e), y = h0 + 9;
      c.globalAlpha = 0.25 + 0.075 * poids[k].valeur;
      D.carte(c, q.v, NX, NY, x, y, m, mh, (v) => MINI(v));
      c.globalAlpha = 1;
      D.ecrit(c, L < 520 ? ['Géochimie', 'Failles', 'Roche', 'Magnétisme'][k] : q.nom, x, H - 4, { cerne: null, taille: L < 520 ? 12 : 14, encre: poids[k].valeur ? '#0D2B6B' : '#8593A8' });
    });
  };
  A.legende([['#FFDF12', 'indice bien prédit', 'rond'], ['#fff;box-shadow:inset 0 0 0 2px #0A1B33', 'indice manqué', 'rond']]);
  maj();
});
