/* Teneur de coupure : le modele de blocs se vide, tonnage et teneur bougent. */
CSADemo.ajouter('coupure', (A) => {
  'use strict';
  const D = CSADemo, NX = 24, NY = 15, NZ = 11, b = D.bruit(37), blocs = [];
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const u = i - 11.5, v = j - 7, w = k - 5.2 + u * 0.22, d = Math.hypot(u / 11.6, v / 6.6, w / 4.6);
    const g = Math.exp(-((d / 0.62) ** 2)) * 0.82 + 0.55 * (b.fin(i / 4.5 + k * 0.31, j / 4.5 + 3, 3) - 0.36);
    blocs[(k * NY + j) * NX + i] = d < 1 ? D.borne(g, 0.01, 1) : null;
  }
  const v = blocs.filter((x) => x !== null).sort((a, z) => z - a), somme = v.reduce((a, x) => a + x, 0), total = v.length;
  const cumul = [0]; v.forEach((x, i) => cumul.push(cumul[i] + x));
  const retenus = (s) => { let a = 0, z = total; while (a < z) { const m = (a + z) >> 1; if (v[m] >= s) a = m + 1; else z = m; } return a; };
  const courbe = Array.from({ length: 41 }, (_, i) => { const s = i / 50, n = retenus(s); return [s, 100 * n / total, n ? cumul[n] / n * 100 : null]; }).filter((q) => q[2] !== null && q[1] > 0.4);
  const base = somme / total * 100;

  let angle = -0.7, touche = false, voulu = 0.3, ici = 0.3;
  const t = A.toile({ ratio: (l) => (l < 520 ? 1.14 : 1.62), label: 'Modèle de blocs en volume, à faire tourner' });
  const g = A.toile({ ratio: (l) => (l < 520 ? 2.5 : 4.3), min: 150, label: 'Tonnage et teneur moyenne selon la coupure' });
  g.el.style.marginTop = '10px';
  A.curseur({ titre: 'Teneur de coupure', min: 0, max: 0.72, pas: 0.01, valeur: 0.3, format: (x) => D.nombre(x * 100), aide: 'Au-dessous de cette valeur, le bloc part au stérile.', change: (x) => { voulu = x; maj(); if (A.calme) { ici = x; t.refaire(); } else glisser(); } });
  const mes = A.mesures([['t', 'du tonnage conservé'], ['g', 'teneur moyenne, en indice'], ['m', 'du métal conservé']]);
  const dire = A.phrase();
  A.echelle(D.TENEUR, 'pauvre', 'riche');
  const glisser = A.animer((dt) => { ici += (voulu - ici) * Math.min(1, dt * 9); if (Math.abs(voulu - ici) < 0.002) ici = voulu; t.refaire(); return ici !== voulu; });

  function maj() {
    const n = retenus(voulu), q = n ? cumul[n] / n * 100 : 0, m = 100 * cumul[n] / somme;
    mes('t', D.nombre(100 * n / total) + ' <small>%</small>');
    mes('g', D.nombre(q));
    mes('m', D.nombre(m) + ' <small>%</small>');
    dire(voulu < 0.05 ? 'Sans coupure, tout part à l\'usine : beaucoup de tonnes, une teneur de <strong>' + D.nombre(base) + '</strong> seulement.'
      : n / total < 0.12 ? 'Il reste un cœur très riche, mais minuscule : <strong>' + D.nombre(100 - m) + ' % du métal est abandonné</strong>.'
        : m < 65 ? 'Belle teneur, petite mine : <strong>' + D.nombre(100 - m) + ' % du métal</strong> part au stérile avec les blocs écartés. La coupure est sans doute trop haute.'
          : 'En écartant <strong>' + D.nombre(100 - 100 * n / total) + ' % des tonnes</strong>, on ne perd que ' + D.nombre(100 - m) + ' % du métal. Voilà pourquoi la coupure se calcule.');
    g.refaire();
  }
  t.dessin = (c, L, H) => {
    const cam = D.camera({ angle, haut: 0.5, echelle: Math.min(L / 29.5, H / 23.5), x: L / 2, y: H * 0.48, vise: [NX / 2, NY / 2, NZ / 2] });
    /* emprise du modele complet, en fil de fer */
    c.strokeStyle = 'rgba(13,43,107,.2)'; c.lineWidth = 1.2;
    const P = []; for (let k = 0; k < 8; k++) P.push(cam(k & 1 ? NX : 0, k & 2 ? NY : 0, k & 4 ? NZ : 0));
    [[0, 1], [0, 2], [1, 3], [2, 3], [4, 5], [4, 6], [5, 7], [6, 7], [0, 4], [1, 5], [2, 6], [3, 7]].forEach((e) => { c.beginPath(); c.moveTo(P[e[0]][0], P[e[0]][1]); c.lineTo(P[e[1]][0], P[e[1]][1]); c.stroke(); });
    D.blocs(c, cam, [NX, NY, NZ], [1, 1, 1], (i, j, k) => { const x = blocs[(k * NY + j) * NX + i]; return x !== null && x >= ici ? D.TENEUR(x * 1.12) : null; }, 'rgba(255,255,255,.3)');
    if (!touche) D.ecrit(c, 'Faites tourner', L / 2, H - 8, { align: 'center', cerne: null, encre: '#4A5B74', taille: 14 });
  };
  g.dessin = (c, L, H) => {
    const l = (L - 26) / 2;
    [['Tonnage conservé (%)', 1, 100, '#0D2B6B'], ['Teneur moyenne (indice)', 2, 100, '#0D2B6B']].forEach((q, k) => {
      const x0 = k * (l + 26) + 30, x1 = k * (l + 26) + l, B = H - 26, T = 30, X = (s) => x0 + (x1 - x0) * s / 0.8, Y = (y) => B - (B - T) * y / q[2];
      D.ecrit(c, q[0], x0 - 28, 15, { cerne: null, taille: L < 520 ? 13 : 14 });
      c.strokeStyle = '#DCE5EF'; c.lineWidth = 1; [0, 50, 100].forEach((y) => { c.beginPath(); c.moveTo(x0, Y(y)); c.lineTo(x1, Y(y)); c.stroke(); D.ecrit(c, String(y), x0 - 6, Y(y) + 5, { align: 'right', cerne: null, gras: 400, encre: '#4A5B74', taille: 12 }); });
      c.beginPath(); courbe.forEach((p) => c.lineTo(X(p[0]), Y(p[q[1]]))); c.strokeStyle = q[3]; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
      const n = retenus(voulu), y = q[1] === 1 ? 100 * n / total : cumul[n] / (n || 1) * 100;
      c.strokeStyle = 'rgba(194,37,127,.4)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(voulu), Y(y)); c.lineTo(X(voulu), B); c.stroke();
      c.beginPath(); c.arc(X(voulu), Y(y), 6, 0, 7); c.fillStyle = '#C2257F'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
      D.ecrit(c, 'coupure', (x0 + x1) / 2, H - 7, { align: 'center', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 });
    });
  };
  let x0 = 0;
  A.pointeur(t, { bas: (p) => { x0 = p.px; touche = true; }, glisse: (p) => { angle -= (p.px - x0) * 0.009; x0 = p.px; t.refaire(); } });
  t.el.classList.add('glisse');
  if (!A.calme) A.animer((dt) => { if (touche) return false; angle += dt * 0.1; t.refaire(); return true; });
  maj();
});
