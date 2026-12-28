/* Traitement d'un leve magnetique, calcule dans la page : transformee de
   Fourier rapide, puis les filtres classiques. Leve d'ecole simule, pres de
   l'equateur magnetique. Les lineaments ne se tracent que sur la derivee. */
CSADemo.ajouter('aeromag', (A) => {
  'use strict';
  const D = CSADemo, N = 256, MAILLE = 0.05, NIV = 8;

  /* transformee de Fourier a deux dimensions, sur place */
  const cos = new Float64Array(N / 2), sin = new Float64Array(N / 2), ordre = new Uint16Array(N);
  for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < NIV; b++) if (i & (1 << b)) r |= 1 << (NIV - 1 - b); ordre[i] = r; }
  function ligne(re, im, o, p, sens) {
    for (let i = 0; i < N; i++) {
      const j = ordre[i];
      if (j > i) { const a = o + i * p, b = o + j * p, x = re[a], y = im[a]; re[a] = re[b]; im[a] = im[b]; re[b] = x; im[b] = y; }
    }
    for (let t = 2; t <= N; t *= 2) {
      const m = t / 2, q = N / t;
      for (let i = 0; i < N; i += t) for (let k = 0; k < m; k++) {
        const c = cos[k * q], s = sens * sin[k * q], a = o + (i + k) * p, b = a + m * p;
        const x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
        re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
      }
    }
  }
  function fourier(re, im, sens) {
    for (let j = 0; j < N; j++) ligne(re, im, j * N, 1, sens);
    for (let i = 0; i < N; i++) ligne(re, im, i, N, sens);
  }

  /* sous-sol : filons, intrusions, socle profond */
  const r = D.hasard(20), b1 = D.bruit(4), b2 = D.bruit(9);
  const filons = [];
  [[60, 70, 58, 96], [106, 54, 62, 120], [150, 92, 56, 84], [196, 62, 60, 92], [78, 134, 60, 104], [140, 150, 63, 126], [204, 136, 58, 78], [96, 196, 61, 88], [186, 196, 59, 104], [44, 176, 57, 60]].forEach((f) => {
    const a = f[2] * Math.PI / 180;
    filons.push({ x: f[0], y: f[1], a, l: f[3], dx: Math.sin(a), dy: -Math.cos(a), w: 1.7 + r() * 0.8, m: 0.75 + r() * 0.5 });
  });
  filons.push({ x: 128, y: 118, a: 1.66, l: 230, dx: Math.sin(1.66), dy: -Math.cos(1.66), w: 2.6, m: -0.8 });
  const corps = [[70, 88, 11, 1.7], [168, 74, 8, 1.5], [126, 122, 10, 1.6], [102, 168, 12, 1.8], [182, 164, 7, 1.2]];
  const re = new Float64Array(N * N), im = new Float64Array(N * N), pr = new Float64Array(N * N), pi = new Float64Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let m = 0.24 * (b1.fin(i / 13, j / 13, 3) - 0.5);
    filons.forEach((f) => {
      const x = i - f.x, y = j - f.y, s = x * f.dx + y * f.dy, d = x * f.dy - y * f.dx;
      if (Math.abs(d) < 9) m += f.m * Math.exp(-((d / f.w) ** 2)) * D.lisse(f.l / 2, f.l / 2 - 14, Math.abs(s));
    });
    corps.forEach((c) => { const d = Math.hypot(i - c[0], (j - c[1]) * 1.3) / c[2]; if (d < 2.4) m += c[3] * Math.exp(-(d ** 4)); });
    re[j * N + i] = m;
    pr[j * N + i] = b2.fin(i / 74, j / 74, 2) - 0.5 + 0.5 * D.cloche(i, j, 60, 210, 90, 60) - 0.4 * D.cloche(i, j, 210, 40, 80, 60);
  }
  fourier(re, im, -1);
  fourier(pr, pi, -1);

  /* champ mesure : inclinaison -14 degres, puis bruit de mesure */
  const I = -14 * Math.PI / 180, si = Math.sin(I), ci = Math.cos(I), K = new Float64Array(N * N), E = new Float64Array(N * N), KX = new Float64Array(N * N), KY = new Float64Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const p = j * N + i, u = 2 * Math.PI * (i < N / 2 ? i : i - N) / (N * MAILLE), v = 2 * Math.PI * (j < N / 2 ? j : j - N) / (N * MAILLE), k = Math.hypot(u, v) || 1e-9;
    K[p] = k; KX[p] = u; KY[p] = v; E[p] = -v / k;
    const a = si, b = ci * E[p], tr = a * a - b * b, ti = 2 * a * b, f = Math.exp(-k * 0.11) * (1 - Math.exp(-k * 0.9)), g = Math.exp(-k * 2.6) * (1 - Math.exp(-k * 9)) * 7;
    const x = re[p] * f + pr[p] * g, y = im[p] * f + pi[p] * g;
    re[p] = x * tr - y * ti; im[p] = x * ti + y * tr;
  }
  fourier(re, im, 1);
  const mesure = new Float32Array(N * N);
  for (let p = 0; p < N * N; p++) { mesure[p] = re[p] / (N * N) + 0.0035 * r.normal(); re[p] = mesure[p]; im[p] = 0; }
  fourier(re, im, -1);

  /** Applique un filtre f(p) -> [reel, imaginaire] au champ mesure. */
  const wr = new Float64Array(N * N), wi = new Float64Array(N * N);
  function filtrer(f) {
    for (let p = 0; p < N * N; p++) { const q = f(p); wr[p] = re[p] * q[0] - im[p] * q[1]; wi[p] = re[p] * q[1] + im[p] * q[0]; }
    fourier(wr, wi, 1);
    return Float32Array.from(wr);
  }
  const reduit = (p) => { const a = si, b = ci * E[p], x = a * a - b * b, y = 2 * a * b, n = x * x + y * y + 0.004, c = -E[p] * E[p]; return [c * x / n, -c * y / n]; };
  const fois = (q, k) => [q[0] * k, q[1] * k];

  /* couleurs : bleu pour les creux, magenta pour les bosses, et un ombrage */
  const SIGNE = D.rampe(['#0A2A6E', '#2B7FD0', '#A9D3F2', '#F6F1F4', '#F0A9CF', '#C2257F', '#5E0A3C'], [0, 0.2, 0.38, 0.5, 0.62, 0.82, 1]);
  const FORCE = D.rampe(['#FBF4F8', '#F1BBD9', '#D54D9A', '#8F1259', '#3E0628']);
  function peindre(v, positif) {
    const s = Float32Array.from(v).sort(), q = (t) => s[Math.floor(t * (s.length - 1))];
    let bas = q(0.02), haut = q(0.985);
    if (!positif) { const m = q(0.5), e = Math.max(m - bas, haut - m); bas = m - e; haut = m + e; }
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d'), image = g.createImageData(N, N), R = positif ? FORCE : SIGNE, k = 3.4 / (haut - bas);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const p = j * N + i, a = v[j * N + Math.min(N - 1, i + 1)] - v[j * N + Math.max(0, i - 1)], b = v[Math.min(N - 1, j + 1) * N + i] - v[Math.max(0, j - 1) * N + i];
      const x = R((v[p] - bas) / (haut - bas)), o = D.borne(1 + (a + b) * k * 0.42, 0.66, 1.24);
      for (let w = 0; w < 3; w++) image.data[p * 4 + w] = x[w] * o;
      image.data[p * 4 + 3] = 255;
    }
    g.putImageData(image, 0, 0);
    return c;
  }
  const BRUT = peindre(mesure);
  const cache = {};
  const cartes = {
    equateur: ['Réduit à l\'équateur', 'Sous nos latitudes, le champ magnétique terrestre est presque horizontal et décale les anomalies. <strong>Où sont vraiment les sources ?</strong> Après réduction à l\'équateur, chaque creux se place à l\'aplomb du corps qui le crée.'],
    derivee: ['Dérivée verticale', '<strong>Quelles structures traversent la zone ?</strong> La dérivée renforce les petites longueurs d\'onde : filons, failles et contacts ressortent. C\'est sur cette carte que l\'on trace les linéaments.'],
    haut: ['Prolongé vers le haut', ''],
    signal: ['Signal analytique', '<strong>Où sont les corps et leurs bords ?</strong> Le signal analytique est toujours positif : ses maximums se lisent directement au-dessus des contacts magnétiques.'],
  };
  function carteDe(nom) {
    const cle = nom === 'haut' ? 'haut' + altitude.valeur : nom;
    if (cache[cle]) return cache[cle];
    let c;
    if (nom === 'equateur') c = peindre(filtrer(reduit));
    else if (nom === 'derivee') c = peindre(filtrer((p) => fois(reduit(p), K[p] * Math.exp(-K[p] * 0.028))));
    else if (nom === 'haut') { const h = altitude.valeur / 1000; c = peindre(filtrer((p) => fois(reduit(p), Math.exp(-K[p] * h)))); }
    else {
      const lis = (p) => Math.exp(-K[p] * 0.03), x = filtrer((p) => [0, KX[p] * lis(p)]), y = filtrer((p) => [0, KY[p] * lis(p)]), z = filtrer((p) => [K[p] * lis(p), 0]);
      c = peindre(x.map((a, p) => Math.sqrt(a * a + y[p] * y[p] + z[p] * z[p])), true);
    }
    if (nom === 'haut') Object.keys(cache).forEach((k) => { if (k.startsWith('haut')) delete cache[k]; });
    cache[cle] = c;
    return c;
  }

  const etat = { x: 0.46 };
  const t = A.toile({ ratio: (l) => (l < 520 ? 1.05 : 1.36), label: 'Deux cartes magnétiques de la même zone, séparées par une limite à faire glisser' });
  const choix = A.choix({ titre: 'À droite, comparez avec', valeur: 'derivee', options: Object.keys(cartes).map((k) => [k, cartes[k][0]]), change: montrer });
  const altitude = A.curseur({ titre: 'Altitude du prolongement', min: 0, max: 3000, pas: 100, valeur: 800, format: (v) => D.nombre(v) + ' m', change: montrer });
  const lignes = A.bascules({ options: [['trait', 'Tracer les linéaments', true]], change: () => t.refaire() });
  const blocLignes = A.reglages.lastElementChild;
  const dire = A.phrase();
  A.el('div', 'legende', '<span><i style="background:#2B7FD0"></i>creux magnétique</span><span><i style="background:#C2257F"></i>bosse magnétique</span>', A.reglages);

  function montrer() {
    const n = choix.valeur;
    altitude.bloc.hidden = n !== 'haut';
    blocLignes.hidden = n !== 'derivee';
    dire(n === 'haut' ? '<strong>Que reste-t-il en profondeur ?</strong> ' + (altitude.valeur < 300 ? 'Montez : comme si l\'avion volait plus haut, les sources superficielles vont s\'effacer.' : altitude.valeur < 1300 ? 'À cette altitude, les filons proches de la surface s\'estompent déjà. Les corps plus massifs résistent.' : 'Il ne reste que les sources profondes et le socle : la vue d\'ensemble de la région.') : cartes[n][1]);
    t.refaire();
  }

  function rosace(c, x, y, R) {
    c.save();
    c.beginPath(); c.arc(x, y, R + 9, 0, 7); c.fillStyle = 'rgba(255,255,255,.93)'; c.fill();
    c.strokeStyle = 'rgba(13,43,107,.22)'; c.lineWidth = 1;
    [0.5, 1].forEach((k) => { c.beginPath(); c.arc(x, y, R * k, 0, 7); c.stroke(); });
    c.beginPath(); c.moveTo(x - R, y); c.lineTo(x + R, y); c.moveTo(x, y - R); c.lineTo(x, y + R); c.stroke();
    const n = new Array(18).fill(0);
    filons.forEach((f) => { n[Math.floor(((f.a * 180 / Math.PI + 180) % 180) / 10)] += f.l; });
    const max = Math.max(...n);
    c.fillStyle = '#C2257F';
    n.forEach((v, k) => { if (v) [0, Math.PI].forEach((o) => { const a = (k * 10 - 90) * Math.PI / 180 + o; c.beginPath(); c.moveTo(x, y); c.arc(x, y, R * Math.sqrt(v / max), a, a + Math.PI / 18); c.closePath(); c.fill(); }); });
    c.restore();
  }

  t.dessin = (c, L, H) => {
    const haut = 172, large = Math.min(N - 24, haut * L / H), x0 = (N - large) / 2, y0 = (N - haut) / 2 - 4, X = etat.x * L, e = L / large;
    c.imageSmoothingQuality = 'high';
    c.drawImage(BRUT, x0, y0, large, haut, 0, 0, L, H);
    c.save();
    c.beginPath(); c.rect(X, 0, L - X, H); c.clip();
    c.drawImage(carteDe(choix.valeur), x0, y0, large, haut, 0, 0, L, H);
    if (choix.valeur === 'derivee' && lignes.trait) {
      c.lineCap = 'round';
      [['rgba(255,255,255,.95)', 6], ['#0A1B33', 2.6]].forEach((s) => {
        c.strokeStyle = s[0]; c.lineWidth = s[1]; c.beginPath();
        filons.forEach((f) => { const m = f.l / 2 - 5; c.moveTo((f.x - f.dx * m - x0) * e, (f.y - f.dy * m - y0) * e); c.lineTo((f.x + f.dx * m - x0) * e, (f.y + f.dy * m - y0) * e); });
        c.stroke();
      });
      if (L - X > 150) rosace(c, L - 56, H - 56, 38);
    }
    c.restore();
    D.regle(c, 14, H - 14, 2 / MAILLE * e, '2 km');
    D.nord(c, 24, H - 74);
    D.poignee(c, X, H);
    c.save(); c.beginPath(); c.rect(0, 0, X - 4, H); c.clip(); D.etiquette(c, 'Champ mesuré', 12, 12); c.restore();
    c.save(); c.beginPath(); c.rect(X + 4, 0, L, H); c.clip(); D.etiquette(c, cartes[choix.valeur][0] + (choix.valeur === 'haut' ? ' de ' + D.nombre(altitude.valeur) + ' m' : ''), L - 12, 12, { align: 'right', fond: 'rgba(126,15,79,.92)' }); c.restore();
  };
  A.limite(t, etat);
  montrer();
});
