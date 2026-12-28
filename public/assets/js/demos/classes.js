/* Une meme serie de mesures, trois methodes de classement. */
CSADemo.ajouter('classes', (A) => {
  'use strict';
  const D = CSADemo, b = D.bruit(11), r = D.hasard(5);

  /* prelevements de sol : un pavage d'hexagones, des teneurs tres dissymetriques */
  const cases = [], COL = 22, LIG = 13;
  for (let j = 0; j < LIG; j++) for (let i = 0; i < COL; i++) {
    const x = (i + (j % 2 ? 0.5 : 0)) / (COL - 0.5), y = j / (LIG - 1);
    if (b.fin(x * 3 + 4, y * 2.4 + 9, 2) + 0.5 * D.cloche(x, y, 0.5, 0.5, 0.62, 0.7) < 0.62) continue;
    const v = Math.exp(0.9 * (b.fin(x * 5, y * 4, 3) - 0.5) * 4 + 2.1 * D.cloche(x, y, 0.36, 0.42, 0.13, 0.2, 0.6) + 1.7 * D.cloche(x, y, 0.72, 0.62, 0.09, 0.14) + 0.28 * r.normal());
    cases.push({ i, j, v });
  }
  const max = Math.max(...cases.map((c) => c.v));
  cases.forEach((c) => { c.v = 1 + 99 * c.v / max; });
  const tri = cases.map((c) => c.v).sort((p, q) => p - q), n = tri.length;

  /** Ruptures naturelles (Fisher et Jenks) : variance minimale dans les classes. */
  function naturelles(k) {
    const S = [0], C = [0];
    tri.forEach((v, i) => { S.push(S[i] + v); C.push(C[i] + v * v); });
    const cout = (i, j) => { const s = S[j] - S[i], m = j - i; return C[j] - C[i] - s * s / m; };
    let avant = tri.map((_, j) => cout(0, j + 1)); avant.unshift(0);
    const choix = [];
    for (let c = 2; c <= k; c++) {
      const ici = new Array(n + 1).fill(Infinity), d = new Array(n + 1).fill(0);
      for (let j = c; j <= n; j++) for (let i = c - 1; i < j; i++) { const x = avant[i] + cout(i, j); if (x < ici[j]) { ici[j] = x; d[j] = i; } }
      choix.push(d); avant = ici;
    }
    const l = []; let j = n;
    for (let c = k - 2; c >= 0; c--) { j = choix[c][j]; l.unshift((tri[j - 1] + tri[j]) / 2); }
    return l;
  }
  const limites = {
    egaux: (k) => Array.from({ length: k - 1 }, (_, i) => tri[0] + (tri[n - 1] - tri[0]) * (i + 1) / k),
    quantiles: (k) => Array.from({ length: k - 1 }, (_, i) => { const q = Math.round(n * (i + 1) / k); return (tri[q - 1] + tri[q]) / 2; }),
    naturelles,
  };
  const TEINTES = D.rampe(['#D3EFEA', '#7FD0C5', '#1D9A8A', '#0B5F57', '#05302E']);

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.02 : 1.28), label: 'Carte de teneurs en classes et histogramme' });
  const methode = A.choix({ titre: 'Méthode de classement', valeur: 'egaux', options: [['egaux', 'Intervalles égaux'], ['quantiles', 'Quantiles'], ['naturelles', 'Ruptures naturelles']], change: maj });
  const nombre = A.curseur({ titre: 'Nombre de classes', min: 3, max: 7, valeur: 5, change: maj });
  const mes = A.mesures([['haut', 'des points dans la classe la plus forte'], ['bas', 'des points dans la classe la plus faible']]);
  const dire = A.phrase();
  let lim = [], vise = null, couleurs = cases.map(() => [255, 255, 255]);
  const classe = (v) => { let k = 0; while (k < lim.length && v >= lim[k]) k++; return k; };
  const teinte = (k) => TEINTES(lim.length ? k / lim.length : 0);

  const fondre = A.animer(() => {
    let reste = false;
    cases.forEach((c, i) => { const q = teinte(classe(c.v)); couleurs[i] = couleurs[i].map((x, w) => { const y = x + (q[w] - x) * 0.2; if (Math.abs(q[w] - y) > 1) reste = true; return Math.abs(q[w] - y) > 1 ? y : q[w]; }); });
    t.refaire();
    return reste;
  });
  function maj() {
    lim = limites[methode.valeur](nombre.valeur);
    const c = cases.map((x) => classe(x.v)), h = c.filter((k) => k === lim.length).length, f = c.filter((k) => k === 0).length;
    mes('haut', Math.round(100 * h / n) + ' <small>%</small>');
    mes('bas', Math.round(100 * f / n) + ' <small>%</small>');
    dire({
      egaux: '<strong>Intervalles égaux :</strong> seules les plus fortes teneurs ressortent. La carte paraît vide, et le lecteur conclut vite qu\'il n\'y a rien ailleurs.',
      quantiles: '<strong>Quantiles :</strong> autant de points dans chaque classe. La carte est contrastée, mais elle fait passer des teneurs ordinaires pour des anomalies.',
      naturelles: '<strong>Ruptures naturelles :</strong> les limites se placent dans les creux de l\'histogramme. Les groupes de valeurs qui se ressemblent restent ensemble.',
    }[methode.valeur]);
    if (A.calme) { couleurs = cases.map((x) => teinte(classe(x.v))); t.refaire(); } else fondre();
  }

  const carte = (L, H) => H * (L < 520 ? 0.56 : 0.66);
  const lieu = (c, L, h) => { const p = Math.min((L - 20) / (COL + 0.5), (h - 12) / ((LIG - 1) * 0.866 + 1.16)); return [(L - p * (COL + 0.5)) / 2 + p * (c.i + 0.5 + (c.j % 2 ? 0.5 : 0)), 8 + p * (0.58 + c.j * 0.866), p]; };
  t.dessin = (c, L, H) => {
    const h = carte(L, H);
    cases.forEach((q, k) => {
      const [x, y, p] = lieu(q, L, h), R = p * 0.56;
      c.beginPath();
      for (let a = 0; a < 6; a++) c.lineTo(x + R * Math.sin(a * Math.PI / 3), y - R * Math.cos(a * Math.PI / 3));
      c.closePath(); c.fillStyle = 'rgb(' + couleurs[k].map(Math.round) + ')'; c.fill();
      if (vise === k) { c.lineWidth = 3; c.strokeStyle = '#0D2B6B'; c.stroke(); }
    });
    /* histogramme : chaque barre porte la couleur de sa classe */
    const G = 12, B = H - 26, T = h + 26, NB = Math.round(D.borne(L / 15, 24, 50)), pas = 100 / NB, cpt = new Array(NB).fill(0);
    tri.forEach((v) => { cpt[Math.min(NB - 1, Math.floor(v / pas))]++; });
    const m = Math.max(...cpt), X = (v) => G + (L - 2 * G) * v / 100;
    cpt.forEach((v, i) => { if (!v) return; const e = Math.max(3, (B - T) * v / m); c.fillStyle = 'rgb(' + teinte(classe((i + 0.5) * pas)) + ')'; D.boite(c, X(i * pas) + 1, B - e, X(pas) - X(0) - 2, e, [4, 4, 0, 0]); c.fill(); });
    c.strokeStyle = '#C9D5E4'; c.lineWidth = 1; c.beginPath(); c.moveTo(G, B + 0.5); c.lineTo(L - G, B + 0.5); c.stroke();
    c.strokeStyle = '#0D2B6B'; c.lineWidth = 1.6; c.setLineDash([4, 4]);
    lim.forEach((v) => { c.beginPath(); c.moveTo(X(v), T - 8); c.lineTo(X(v), B); c.stroke(); });
    c.setLineDash([]);
    [0, 25, 50, 75, 100].forEach((v) => D.ecrit(c, String(v), D.borne(X(v), G + 4, L - G - 10), H - 8, { align: 'center', cerne: null, encre: '#4A5B74', gras: 400, taille: 13 }));
    D.ecrit(c, 'Histogramme des teneurs (indices)', G, T - 14, { cerne: null, taille: 14 });
    if (vise !== null) { const q = cases[vise], [x, y] = lieu(q, L, h); D.etiquette(c, 'Teneur ' + D.nombre(q.v, 0), D.borne(x, 60, L - 60), y > 60 ? y - 48 : y + 20, { align: 'center' }); }
  };
  const viser = (p) => {
    vise = null;
    if (p) { let d = 1e9; cases.forEach((q, k) => { const [x, y, s] = lieu(q, t.L, carte(t.L, t.H)), e = Math.hypot(x - p.px, y - p.py); if (e < s * 0.6 && e < d) { d = e; vise = k; } }); }
    t.refaire();
  };
  A.pointeur(t, { survol: viser, clic: viser });
  t.el.classList.remove('touche');
  maj();
});
