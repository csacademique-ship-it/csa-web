/* Vingt-cinq ans d'images simulees, et le script Earth Engine qui les appelle. */
CSADemo.ajouter('temps', (A) => {
  'use strict';
  const D = CSADemo, NX = 250, NY = 168, DEBUT = 2000, FIN = 2025, b = D.bruit(31), g = D.bruit(77), r = D.hasard(8);
  const n = NX * NY, avant = new Uint8Array(n * 3), apres = new Uint8Array(n * 3), vert0 = new Float32Array(n), vert1 = new Float32Array(n), annee = new Float32Array(n);
  const milieu = (x) => 0.55 + 0.13 * Math.sin(x * 5.1 + 0.6) + 0.05 * Math.sin(x * 12.3 + 1.7);
  const route = (x) => 0.24 + 0.06 * Math.sin(x * 3.4) + 0.3 * x * x;
  const parcelle = (x, y) => { const u = x * 34 + 1.5 * b(x * 7, y * 7), v = y * 30 + 1.5 * g(x * 7, y * 7); return [Math.floor(u) * 7 + Math.floor(v) * 31, Math.min(u - Math.floor(u), v - Math.floor(v))]; };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const p = j * NX + i, x = i / NX, y = j / NY * NY / NX * 1.49, m = milieu(x), d = Math.abs(y - m) / 1.15, w = 0.013 + 0.006 * Math.sin(x * 9);
    const grain = b.fin(x * 46, y * 46, 3), masse = g.fin(x * 7, y * 7, 3), dr = Math.abs(y - route(x));
    let c0 = [24 + 26 * grain + 10 * masse, 62 + 40 * grain + 14 * masse, 34 + 22 * grain], v0 = 0.78 + 0.14 * grain, a = 9999, c1, v1;
    const [q, bord] = parcelle(x, y), t = ((q * 2654435761) >>> 0) / 4294967296;
    const teinte = t < 0.34 ? [150, 148, 84] : t < 0.62 ? [176, 156, 110] : t < 0.84 ? [116, 138, 70] : [196, 178, 138];
    c1 = teinte.map((z) => z * (0.84 + 0.28 * grain) * (bord < 0.08 ? 0.82 : 1)); v1 = t < 0.34 ? 0.42 : t < 0.62 ? 0.24 : t < 0.84 ? 0.5 : 0.18;
    /* cultures : elles gagnent depuis la route et les villages */
    const ville = Math.min(Math.hypot(x - 0.22, y - route(0.22)), 1.25 * Math.hypot(x - 0.66, y - route(0.66)));
    a = DEBUT - 6 + 96 * Math.min(dr * 1.05, ville * 0.62) + 22 * (t - 0.5) + 12 * (masse - 0.5);
    if (ville < 0.03 + 0.05 * masse) { a = Math.min(a, DEBUT - 4 + ville * 420); c1 = [176 + 50 * grain, 164 + 50 * grain, 156 + 46 * grain]; v1 = 0.08; }
    /* orpaillage : bassins et remblais le long de la riviere, apres 2009 */
    const mine = D.cloche(x, y, 0.5, milieu(0.5), 0.24, 0.085, 0.1);
    if (mine > 0.32 && d < 0.075) {
      const am = 2009 + 17 * (1 - mine) + 6 * g(x * 22, y * 22);
      if (am < a) { a = am; const eau = b(x * 48, y * 48) > 0.66; c1 = eau ? [96, 134, 128] : [206 + 30 * grain, 184 + 26 * grain, 146 + 26 * grain]; v1 = eau ? -0.1 : 0.06; }
    }
    if (dr < 0.004) { c0 = [168, 128, 96]; c1 = [186, 146, 112]; v0 = v1 = 0.1; }
    if (d < w) { const f = D.lisse(w, w * 0.4, d); c0 = [34, 70 + 10 * f, 74 + 14 * f]; c1 = [150, 126, 92]; v0 = v1 = -0.25; a = 2010 + 5 * (1 - D.lisse(0.28, 0.62, x)); if (x < 0.3) a = 9999; }
    for (let k = 0; k < 3; k++) { avant[p * 3 + k] = D.borne(c0[k], 0, 255); apres[p * 3 + k] = D.borne(c1[k], 0, 255); }
    vert0[p] = v0; vert1[p] = v1; annee[p] = a;
  }
  const foret = [];
  for (let k = DEBUT; k <= FIN; k++) { let s = 0; for (let p = 0; p < n; p++) if ((annee[p] > k ? vert0[p] : vert1[p]) > 0.6) s++; foret.push(100 * s / n); }
  const VERT = D.rampe(['#8A5A44', '#E6D9B8', '#F4F1DC', '#9CC98A', '#2F8F55', '#0C4A2C'], [0, 0.22, 0.36, 0.58, 0.8, 1]);

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.22 : 1.5), label: 'Image satellite simulée de la zone pour l\'année choisie' });
  const graphe = A.toile({ ratio: (l) => (l < 520 ? 3.2 : 5.4), min: 122, label: 'Part de la zone couverte par la forêt, année par année' });
  const an = A.curseur({ titre: 'Année', min: DEBUT, max: FIN, valeur: DEBUT, format: (v) => String(Math.round(v)), change: () => { marche = false; bouton(); maj(); } });
  const [lire] = A.actions([['Lancer le film', () => { marche = !marche; if (marche && an.valeur >= FIN) an.fixer(DEBUT); bouton(); film(); }]]);
  const mode = A.choix({ titre: 'Affichage', valeur: 'nature', options: [['nature', 'Couleurs naturelles'], ['indice', 'Indice de végétation']], change: maj });
  const script = A.code();
  const dire = A.phrase();
  let marche = false, cumul = 0;
  const bouton = () => { lire.textContent = marche ? 'Mettre en pause' : 'Lancer le film'; };
  const film = A.animer((dt) => { if (!marche) return false; cumul += dt; if (cumul > 0.28) { cumul = 0; if (an.valeur >= FIN) { marche = false; bouton(); return false; } an.fixer(an.valeur + 1); maj(); } return true; });

  function maj() {
    const v = Math.round(an.valeur), l8 = v >= 2014, f = foret[v - DEBUT], perdu = foret[0] - f;
    script('<b>var</b> images = ee\n  .ImageCollection(<em>"LANDSAT/' + (l8 ? 'LC08' : 'LE07') + '/C02/T1_L2"</em>)\n  .filterBounds(zone)\n  .filterDate(<em>"' + v + '-01-01"</em>, <em>"' + v + '-12-31"</em>)\n  .median();\n'
      + (mode.valeur === 'nature' ? '<b>Map</b>.addLayer(images, {bands:\n  [<em>' + (l8 ? '"SR_B4"</em>, <em>"SR_B3"</em>, <em>"SR_B2"' : '"SR_B3"</em>, <em>"SR_B2"</em>, <em>"SR_B1"') + '</em>]});'
        : '<b>var</b> ndvi = images.normalizedDifference(\n  [<em>' + (l8 ? '"SR_B5"</em>, <em>"SR_B4"' : '"SR_B4"</em>, <em>"SR_B3"') + '</em>]);\n<b>Map</b>.addLayer(ndvi);'));
    dire(v < 2006 ? 'La forêt domine encore. <strong>Avancez dans le temps</strong>, ou lancez le film.'
      : v < 2012 ? 'Les cultures gagnent depuis la route. <strong>' + D.nombre(perdu) + ' points de forêt</strong> ont déjà disparu.'
        : 'Des bassins apparaissent le long de la rivière et l\'eau se charge. Depuis 2000, la forêt a reculé de <strong>' + D.nombre(perdu) + ' points</strong>.');
    t.refaire(); graphe.refaire();
  }
  const vide = new Float32Array(n);
  t.dessin = (c, L, H) => {
    const v = an.valeur, nat = mode.valeur === 'nature', l = Math.min(NX, NY * L / H);
    const im = D.carte(document.createElement('canvas').getContext('2d'), vide, NX, NY, 0, 0, 1, 1, (_, p) => {
      const neuf = annee[p] <= v;
      if (nat) { const s = neuf ? apres : avant; return [s[p * 3], s[p * 3 + 1], s[p * 3 + 2]]; }
      return VERT(((neuf ? vert1[p] : vert0[p]) + 0.25) / 1.17);
    });
    c.imageSmoothingQuality = 'high';
    c.drawImage(im, (NX - l) / 2, 0, l, NY, 0, 0, L, H);
    D.etiquette(c, String(Math.round(v)), 14, 14, { taille: 24 });
    D.regle(c, 14, H - 14, L / l * 40, '2 km');
  };
  graphe.dessin = (c, L, H) => {
    const G = 44, B = H - 24, T = 42, X = (k) => G + (L - G - 14) * k / (foret.length - 1), Y = (v) => B - (B - T) * v / 100, k = Math.round(an.valeur) - DEBUT;
    D.ecrit(c, 'Forêt, en % de la zone', G, 14, { cerne: null, taille: 14 });
    c.strokeStyle = '#DCE5EF'; c.lineWidth = 1;
    [0, 50, 100].forEach((v) => { c.beginPath(); c.moveTo(G, Y(v)); c.lineTo(L - 14, Y(v)); c.stroke(); D.ecrit(c, String(v), G - 8, Y(v) + 5, { align: 'right', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }); });
    c.beginPath(); foret.forEach((v, i) => c.lineTo(X(i), Y(v))); c.strokeStyle = '#B9DCC4'; c.lineWidth = 2; c.stroke();
    c.beginPath(); foret.slice(0, k + 1).forEach((v, i) => c.lineTo(X(i), Y(v))); c.strokeStyle = '#1E7B4A'; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.arc(X(k), Y(foret[k]), 6, 0, 7); c.fillStyle = '#1E7B4A'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    D.ecrit(c, D.nombre(foret[k]) + ' %', D.borne(X(k), G + 22, L - 26), Y(foret[k]) - 12, { align: 'center' });
    [0, 5, 10, 15, 20, 25].forEach((i) => D.ecrit(c, String(DEBUT + i), X(i), H - 6, { align: i === 25 ? 'right' : 'center', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }));
  };
  A.pointeur(graphe, { glisse: (p) => { marche = false; bouton(); an.fixer(D.borne(Math.round(DEBUT + (p.px - 44) / (graphe.L - 58) * 25), DEBUT, FIN)); maj(); } });
  graphe.el.classList.add('glisse');
  graphe.el.style.marginTop = '12px';
  maj();
});
