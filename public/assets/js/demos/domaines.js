/* Un contact franc entre deux minerais : estimer ensemble ou par domaine. */
CSADemo.ajouter('domaines', (A) => {
  'use strict';
  const D = CSADemo, NX = 60, NY = 26, LARG = 300, PROF = 130, r = D.hasard(28), b = D.bruit(6);
  /* a gauche du contact, minerai oxyde riche ; a droite, sulfure pauvre */
  const contact = (y) => 172 - 0.62 * (y - 65) + 7 * Math.sin(y / 17);
  const verite = (x, y) => { const riche = x < contact(y); return D.borne((riche ? 7.2 : 1.9) + (riche ? 3.4 : 1.5) * (b.fin(x / 34, y / 22, 3) - 0.5) * 2, 0.2, 11); };
  const sondages = [22, 66, 110, 154, 198, 242, 282].map((x) => { const e = []; for (let y = 8; y < PROF - 4; y += 9) e.push([x, y, Math.max(0.1, verite(x, y) + 0.5 * r.normal())]); return e; });
  const tous = sondages.flat(), gauche = tous.filter((q) => q[0] < contact(q[1])), droite = tous.filter((q) => q[0] >= contact(q[1]));
  const cov = (dx, dy) => 1 - D.spherique(Math.hypot(dx, dy * 1.7), 95);
  const K = [tous, gauche, droite].map((p) => D.krigeage(p, cov, 0.08));
  const calc = (mode) => { const v = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = (i + 0.5) / NX * LARG, y = (j + 0.5) / NY * PROF; v[j * NX + i] = (mode === 'un' ? K[0] : x < contact(y) ? K[1] : K[2]).valeur(x, y); } return v; };
  const cartes = { un: calc('un'), deux: calc('deux') };
  const vrai = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) vrai[j * NX + i] = verite((i + 0.5) / NX * LARG, (j + 0.5) / NY * PROF);
  /* analyse de contact : teneur moyenne selon la distance au contact */
  const PASDIST = 8;
  const profil = (v) => { const s = {}, m = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const d = ((i + 0.5) / NX * LARG - contact((j + 0.5) / NY * PROF)) * 0.85, k = Math.floor(d / PASDIST); if (Math.abs(d) < 64) (s[k] = s[k] || []).push(v[j * NX + i]); } Object.keys(s).map(Number).sort((a, z) => a - z).forEach((k) => { if (s[k].length > 4) m.push([(k + 0.5) * PASDIST, s[k].reduce((a, q) => a + q, 0) / s[k].length]); }); return m; };
  const lignes = { un: profil(cartes.un), deux: profil(cartes.deux), vrai: profil(vrai) };
  /* erreur dans la bande de 24 m cote pauvre */
  const ecart = (v) => { let a = 0, q = 0; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const d = ((i + 0.5) / NX * LARG - contact((j + 0.5) / NY * PROF)) * 0.85; if (d > 0 && d < 24) { a += v[j * NX + i]; q += vrai[j * NX + i]; } } return Math.round(100 * (a / q - 1)); };

  const t = A.toile({ ratio: (l) => (l < 520 ? 0.98 : 1.36), label: 'Coupe estimée et analyse de contact' });
  let mode = 'un', melange = 0;
  A.choix({ titre: 'Estimation', valeur: 'un', options: [['un', 'Tout ensemble'], ['deux', 'Par domaine']], change: (v) => { mode = v; dit(); A.calme ? (melange = v === 'un' ? 0 : 1, t.refaire()) : fondre(); } });
  const mes = A.mesures([['e', 'd\'erreur sur la teneur, côté pauvre du contact']]);
  const dire = A.phrase();
  A.echelle(D.TENEUR, 'pauvre', 'riche');
  A.legende([['#0D2B6B', 'teneur réelle', 'trait'], ['#C2257F', 'teneur estimée', 'trait']]);
  const fondre = A.animer((dt) => { const v = mode === 'un' ? 0 : 1; melange += D.borne(v - melange, -dt * 2.4, dt * 2.4); t.refaire(); return melange !== v; });
  function dit() {
    const e = ecart(cartes[mode]);
    mes('e', (e > 0 ? '+' : '') + e + ' <small>%</small>');
    dire(mode === 'un' ? 'Le minerai riche <strong>déteint</strong> sur le pauvre : près du contact, on annonce du métal qui n\'existe pas. L\'usine, elle, s\'en apercevra.' : 'Chaque domaine n\'utilise que ses propres échantillons. <strong>Le contact reste franc</strong>, et la teneur annoncée est celle que l\'on trouvera.');
  }
  t.dessin = (c, L, H) => {
    const h = H * 0.6, X = (x) => x / LARG * L, Y = (y) => y / PROF * h, k = D.lisse(0, 1, melange), e = L / NX, f = h / NY, joint = e > 7 ? 0.6 : 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const v = D.mel(cartes.un[j * NX + i], cartes.deux[j * NX + i], k); c.fillStyle = D.TENEUR.css(v / 10); c.fillRect(i * e, j * f, e - joint, f - joint); }
    c.beginPath(); for (let y = 0; y <= PROF; y += 3) c.lineTo(X(contact(y)), Y(y)); c.lineWidth = 5; c.strokeStyle = 'rgba(10,27,51,.55)'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.setLineDash([9, 6]); c.stroke(); c.setLineDash([]);
    sondages.forEach((s) => { c.strokeStyle = '#fff'; c.lineWidth = 9; c.beginPath(); c.moveTo(X(s[0][0]), 0); c.lineTo(X(s[0][0]), Y(PROF - 4)); c.stroke(); s.forEach((q) => { c.fillStyle = D.TENEUR.css(q[2] / 10); c.fillRect(X(q[0]) - 3, Y(q[1] - 4.5), 6, Y(9) - 1); }); });
    D.etiquette(c, 'Oxydé, riche', 10, 10); D.etiquette(c, 'Sulfuré, pauvre', L - 10, 10, { align: 'right' });
    /* analyse de contact */
    const G = 34, B = H - 26, T = h + 36, U = (d) => G + (L - G - 10) * (d + 64) / 128, V = (v) => B - (B - T) * v / 9;
    D.ecrit(c, 'Teneur moyenne selon la distance au contact', G, h + 22, { cerne: null, taille: L < 520 ? 13 : 14 });
    c.strokeStyle = '#DCE5EF'; c.lineWidth = 1; [0, 4, 8].forEach((v) => { c.beginPath(); c.moveTo(G, V(v)); c.lineTo(L - 10, V(v)); c.stroke(); D.ecrit(c, String(v), G - 8, V(v) + 5, { align: 'right', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }); });
    c.strokeStyle = '#8593A8'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(U(0), T - 6); c.lineTo(U(0), B); c.stroke(); c.setLineDash([]);
    const trace = (l, q, w) => { c.beginPath(); l.forEach((p) => c.lineTo(U(p[0]), V(p[1]))); c.strokeStyle = q; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); };
    trace(lignes.vrai, '#0D2B6B', 2.4);
    trace(lignes.un.map((p, i) => [p[0], D.mel(p[1], lignes.deux[i] ? lignes.deux[i][1] : p[1], k)]), '#C2257F', 3.2);
    [['60 m', -60], ['contact', 0], ['60 m', 60]].forEach((q) => D.ecrit(c, q[0], D.borne(U(q[1]), G + 14, L - 24), H - 8, { align: 'center', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }));
  };
  dit();
});
