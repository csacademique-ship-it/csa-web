/* Variogramme experimental, modele a ajuster, carte krigee en direct. */
CSADemo.ajouter('variogramme', (A) => {
  'use strict';
  const D = CSADemo, LX = 900, LY = 560, NX = 84, NY = 52, r = D.hasard(17);
  /* realite : portee 380 m vers N 60, 150 m en travers, pepite 15 % */
  const VRAI = { angle: 60, grand: 380, petit: 150, pepite: 0.15 }, RAPPORT = VRAI.grand / VRAI.petit;
  const dir = (a) => { const g = a * Math.PI / 180; return [Math.sin(g), -Math.cos(g)]; };
  const [ux, uy] = dir(VRAI.angle), ondes = [];
  for (let k = 0; k < 260; k++) {
    /* densite spectrale d'une covariance exponentielle anisotrope */
    const q = Math.sqrt(1 / Math.pow(1 - r() * 0.985, 2) - 1), a = 2 * Math.PI * r(), f = 3 * q * Math.cos(a) / VRAI.grand, g = 3 * q * Math.sin(a) / VRAI.petit;
    ondes.push([f * ux + g * uy, f * uy - g * ux, 2 * Math.PI * r()]);
  }
  const champ = (x, y) => { let s = 0; for (const o of ondes) s += Math.cos(o[0] * x + o[1] * y + o[2]); return s * Math.sqrt(2 / ondes.length); };
  const pts = [];
  for (let j = 0; j < 9; j++) for (let i = 0; i < 14; i++) { if (r() < 0.12) continue; const x = 32 + i * 64 + 34 * (r() - 0.5), y = 32 + j * 62 + 34 * (r() - 0.5); pts.push([x, y, champ(x, y) * Math.sqrt(1 - VRAI.pepite) + Math.sqrt(VRAI.pepite) * r.normal()]); }
  const moy = pts.reduce((a, p) => a + p[2], 0) / pts.length, sig = Math.sqrt(pts.reduce((a, p) => a + (p[2] - moy) ** 2, 0) / pts.length);
  pts.forEach((p) => { p[2] = (p[2] - moy) / sig; });

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.45 : 1.75), label: 'Carte krigée avec le modèle choisi' });
  const g = A.toile({ ratio: (l) => (l < 520 ? 1.6 : 3), min: 200, label: 'Variogramme expérimental et modèle ajusté' });
  g.el.style.marginTop = '12px';
  const pepite = A.curseur({ titre: 'Effet de pépite', min: 0, max: 0.8, pas: 0.05, valeur: 0.5, format: (v) => D.nombre(v * 100) + ' %', change: maj });
  const portee = A.curseur({ titre: 'Portée', min: 60, max: 600, pas: 10, valeur: 160, format: (v) => D.nombre(v) + ' m', change: maj });
  const angle = A.curseur({ titre: 'Direction étudiée', min: 0, max: 175, pas: 5, valeur: 150, format: (v) => 'N ' + v + '°', change: maj });
  const mes = A.mesures([['q', 'd\'accord entre la courbe et les points']]);
  const dire = A.phrase();
  A.actions([['Voir un bon ajustement', () => { pepite.fixer(0.15); portee.fixer(380); angle.fixer(60); maj(); }]]);
  let exp = [], carte = new Float32Array(NX * NY);

  function experimental(a) {
    const [x, y] = dir(a), pas = 62, s = Array.from({ length: 9 }, () => [0, 0, 0]), tol = Math.cos(27 * Math.PI / 180);
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const u = pts[j][0] - pts[i][0], v = pts[j][1] - pts[i][1], h = Math.hypot(u, v);
      if (Math.abs(u * x + v * y) < tol * h) continue;
      const k = Math.floor(h / pas); if (k > 8) continue;
      s[k][0]++; s[k][1] += h; s[k][2] += (pts[i][2] - pts[j][2]) ** 2 / 2;
    }
    return s.filter((q) => q[0] >= 12).map((q) => [q[1] / q[0], q[2] / q[0], q[0]]);
  }
  const modele = (h) => (h <= 0 ? 0 : pepite.valeur + (1 - pepite.valeur) * D.spherique(h, portee.valeur));
  function maj() {
    exp = experimental(angle.valeur);
    const [x, y] = dir(angle.valeur), p = portee.valeur, c0 = pepite.valeur;
    /* le rapport d'anisotropie est fixe : la grande portee suit la direction reglee */
    const cov = (dx, dy) => (1 - c0) * (1 - D.spherique(Math.hypot(dx * x + dy * y, (dx * y - dy * x) * RAPPORT), p));
    const k = D.krigeage(pts, cov, c0 + 1e-4);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) carte[j * NX + i] = k.valeur((i + 0.5) / NX * LX, (j + 0.5) / NY * LY);
    let e = 0, n = 0; exp.forEach((q) => { e += q[2] * (q[1] - modele(q[0])) ** 2; n += q[2]; });
    const accord = Math.round(100 * Math.max(0, 1 - Math.sqrt(e / n) * 2.1)), biais = Math.min(Math.abs(angle.valeur - VRAI.angle), 180 - Math.abs(angle.valeur - VRAI.angle));
    mes('q', accord + ' <small>%</small>');
    dire(c0 >= 0.7 ? '<strong>Presque tout en pépite :</strong> le modèle croit que deux points voisins n\'ont rien en commun. La carte devient une moyenne sans relief.'
      : biais <= 15 && accord >= 80 ? '<strong>C\'est la bonne direction</strong>, et la courbe suit les points : la minéralisation se prolonge vers N 60°. La carte retrouve les traînées réelles.'
        : biais >= 55 ? 'Dans cette direction, la ressemblance se perd vite. <strong>Tournez</strong> jusqu\'à trouver la portée la plus longue : c\'est l\'axe du gisement.'
          : accord < 70 ? 'La courbe passe loin des points. <strong>Réglez d\'abord la pépite</strong> (à l\'origine), puis la portée (là où la courbe devient plate).'
            : 'L\'ajustement s\'améliore. Est-ce la direction où la ressemblance porte le plus loin ?');
    t.refaire(); g.refaire();
  }
  t.dessin = (c, L, H) => {
    const e = Math.max(L / LX, H / LY), dx = (L - LX * e) / 2, dy = (H - LY * e) / 2;
    D.carte(c, carte, NX, NY, dx, dy, LX * e, LY * e, (v) => D.TENEUR((v + 1.7) / 3.9));
    pts.forEach((p) => { const x = dx + p[0] * e, y = dy + p[1] * e; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fillStyle = D.TENEUR.css((p[2] + 1.7) / 3.9); c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); });
    /* ellipse de portee */
    const z = L < 520 ? 0.72 : 1, x = L - 10 - 71 * z, y = H - 10 - 64 * z, k = 62 / 600 * z, [a, b] = dir(angle.valeur);
    c.save(); D.boite(c, L - 10 - 142 * z, H - 10 - 112 * z, 142 * z, 112 * z, 12); c.fillStyle = 'rgba(255,255,255,.93)'; c.fill();
    c.translate(x, y); c.rotate(Math.atan2(b, a)); c.beginPath(); c.ellipse(0, 0, Math.max(6, portee.valeur * k), Math.max(3, portee.valeur * k / RAPPORT), 0, 0, 7); c.fillStyle = 'rgba(43,145,212,.28)'; c.fill(); c.strokeStyle = '#1A7BBD'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.moveTo(-portee.valeur * k, 0); c.lineTo(portee.valeur * k, 0); c.stroke(); c.restore();
    D.ecrit(c, z < 1 ? 'influence' : 'zone d\'influence', x, H - 18, { align: 'center', cerne: null, taille: 13 });
  };
  g.dessin = (c, L, H) => {
    const G = 40, B = H - 34, T = 34, X = (h) => G + (L - G - 14) * h / 580, Y = (v) => B - (B - T) * v / 1.5;
    D.ecrit(c, L < 520 ? 'Écart moyen selon la distance' : 'Écart moyen entre deux points, selon leur distance', G - 30, 16, { cerne: null, taille: L < 520 ? 13 : 14 });
    c.strokeStyle = '#DCE5EF'; c.lineWidth = 1; [0, 0.5, 1].forEach((v) => { c.beginPath(); c.moveTo(G, Y(v)); c.lineTo(L - 14, Y(v)); c.stroke(); D.ecrit(c, D.nombre(v, 1), G - 8, Y(v) + 5, { align: 'right', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }); });
    [0, 200, 400].forEach((h) => D.ecrit(c, h + ' m', X(h), H - 12, { align: h ? 'center' : 'left', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }));
    if (portee.valeur < 570) { c.setLineDash([5, 5]); c.strokeStyle = 'rgba(26,123,189,.6)'; c.beginPath(); c.moveTo(X(portee.valeur), Y(1)); c.lineTo(X(portee.valeur), B); c.stroke(); c.setLineDash([]); D.ecrit(c, 'portée', D.borne(X(portee.valeur), G + 26, L - 40), B - 8, { align: 'center', encre: '#0D3F73', taille: 13 }); }
    c.beginPath(); for (let h = 0; h <= 580; h += 4) c.lineTo(X(h), Y(modele(h + 0.01))); c.strokeStyle = '#1A7BBD'; c.lineWidth = 3; c.stroke();
    exp.forEach((q) => { c.beginPath(); c.arc(X(q[0]), Y(Math.min(1.48, q[1])), 5.5, 0, 7); c.fillStyle = '#0D2B6B'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); });
  };
  A.legende([['#0D2B6B', 'points mesurés', 'rond'], ['#1A7BBD', 'modèle ajusté', 'trait']]);
  maj();
});
