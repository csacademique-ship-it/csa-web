/* Coupe geologique construite entre des forages que l'on retire ou remet. */
CSADemo.ajouter('logs', (A) => {
  'use strict';
  const D = CSADemo, LARG = 1200, PROF = 92, b = D.bruit(91);
  const ROCHES = [['latérite', '#A9443A'], ['argile', '#D9A98F'], ['sable aquifère', '#F3D978'], ['argile grise', '#9DB0C6'], ['calcaire', '#BFE0F5'], ['socle', '#5B6B82']];
  const sol = (x) => 9 + 5 * Math.sin(x / 210) + 3 * b.fin(x / 150, 1, 2);
  /* bases des couches : le sable s'epaissit dans un chenal vers 720 m */
  const vrai = (x) => {
    const s = sol(x), e = [7 + 4 * b.fin(x / 160, 2, 2), 8 + 6 * b.fin(x / 190, 5, 2), 6 + 19 * Math.exp(-(((x - 715) / 105) ** 2)) + 3 * b.fin(x / 120, 9, 2), 11 + 5 * b.fin(x / 210, 12, 2), 17 + 8 * Math.sin(x / 260 + 1)];
    let y = s; return e.map((v) => (y += v));
  };
  const trous = [70, 270, 490, 715, 930, 1130].map((x, i) => ({ x, nom: 'F' + (i + 1), s: sol(x), l: vrai(x), actif: true, fondu: 1 }));
  const N = 120, xs = Array.from({ length: N + 1 }, (_, i) => i / N * LARG);
  /** interpolation monotone (Fritsch et Carlson) entre les forages actifs */
  function interpoler(p, x) {
    if (x <= p[0][0]) return p[0][1];
    if (x >= p[p.length - 1][0]) return p[p.length - 1][1];
    const n = p.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
    let i = 0; while (x > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h;
    return p[i][1] * (1 + 2 * t) * (1 - t) ** 2 + m[i] * h * t * (1 - t) ** 2 + p[i + 1][1] * t * t * (3 - 2 * t) + m[i + 1] * h * t * t * (t - 1);
  }
  const section = (liste) => { const a = liste.filter((q) => q.actif); return xs.map((x) => { const s = sol(x); return a[0].l.map((_, k) => Math.max(s + 0.4, s + interpoler(a.map((q) => [q.x, q.l[k] - q.s]), x))); }); };
  const complete = section(trous);
  let voulu = complete, vu = complete.map((l) => l.slice()), survol = -1;

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.12 : 1.72), label: 'Coupe géologique entre six forages : touchez un forage pour le retirer ou le remettre' });
  const mes = A.mesures([['n', 'forages utilisés, sur 6'], ['s', 'd\'écart sur l\'épaisseur du sable aquifère']]);
  const dire = A.phrase();
  const groupe = A.el('div', 'segment', null, A.reglages);
  groupe.setAttribute('role', 'group');
  groupe.setAttribute('aria-label', 'Forages utilisés');
  const touches = trous.map((q, i) => { const o = A.el('button', '', q.nom, groupe); o.type = 'button'; o.addEventListener('click', () => basculer(i)); return o; });
  A.actions([['Remettre tous les forages', () => { trous.forEach((q) => { q.actif = true; }); maj(); }], ['Garder un forage sur deux', () => { trous.forEach((q, i) => { q.actif = i % 2 === 0; }); maj(); }]]);
  A.legende(ROCHES.map((q) => [q[1], q[0]]));
  const glisse = A.animer((dt) => { let reste = false; vu = vu.map((l, i) => l.map((v, k) => { const q = v + (voulu[i][k] - v) * Math.min(1, dt * 7); if (Math.abs(voulu[i][k] - q) > 0.05) { reste = true; return q; } return voulu[i][k]; })); trous.forEach((q) => { const c = q.actif ? 1 : 0.28; q.fondu += (c - q.fondu) * Math.min(1, dt * 9); if (Math.abs(c - q.fondu) > 0.01) reste = true; }); t.refaire(); return reste; });
  const epais = (s) => s.reduce((a, l) => a + l[2] - l[1], 0);
  function maj() {
    voulu = section(trous);
    touches.forEach((o, i) => o.setAttribute('aria-pressed', String(trous[i].actif)));
    const n = trous.filter((q) => q.actif).length, e = Math.round(100 * (epais(voulu) / epais(complete) - 1)), manque = trous.filter((q) => !q.actif).map((q) => q.nom);
    mes('n', n);
    mes('s', (e > 0 ? '+' : e < 0 ? '−' : '') + Math.abs(e) + ' <small>%</small>');
    dire(n === 6 ? 'Six forages, une coupe. <strong>Touchez un forage</strong> pour le retirer et voir ce que l\'on perd.'
      : !trous[3].actif ? 'Sans F4, <strong>le chenal de sable disparaît</strong> de la coupe. C\'est pourtant là qu\'il fallait capter l\'eau.'
        : Math.abs(e) <= 6 ? 'Sans ' + manque.join(' ni ') + ', la coupe change à peine. <strong>Ce forage confirmait ce que l\'on savait déjà.</strong>'
          : 'La coupe se déforme entre les forages restants. <strong>Moins d\'appuis, plus d\'imagination.</strong>');
    if (A.calme) { vu = voulu.map((l) => l.slice()); trous.forEach((q) => { q.fondu = q.actif ? 1 : 0.28; }); t.refaire(); } else glisse();
  }
  function basculer(i) {
    if (trous[i].actif && trous.filter((q) => q.actif).length <= 2) { dire('Il faut au moins deux forages pour tracer une coupe.'); return; }
    trous[i].actif = !trous[i].actif;
    maj();
  }
  const cadre = (L, H) => ({ X: (x) => x / LARG * L, Y: (y) => 34 + y / PROF * (H - 34) });
  function motif(c, k, chemin, L, H) {
    c.save(); chemin(); c.clip(); c.strokeStyle = 'rgba(10,27,51,.2)'; c.fillStyle = 'rgba(10,27,51,.26)'; c.lineWidth = 1.1; c.beginPath();
    if (k === 1 || k === 3) for (let y = 8; y < H; y += 9) for (let x = (y / 9 % 2) * 9; x < L; x += 18) { c.moveTo(x, y); c.lineTo(x + 9, y); }
    if (k === 4) for (let y = 6, i = 0; y < H; y += 13, i++) { c.moveTo(0, y); c.lineTo(L, y); for (let x = (i % 2) * 14; x < L; x += 28) { c.moveTo(x, y); c.lineTo(x, y + 13); } }
    c.stroke();
    if (k === 2) for (let y = 5, i = 0; y < H; y += 8, i++) for (let x = (i % 2) * 5; x < L; x += 10) c.fillRect(x, y, 1.7, 1.7);
    if (k === 5) { c.beginPath(); for (let y = 8, i = 0; y < H; y += 15, i++) for (let x = (i % 2) * 12; x < L; x += 24) { c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.moveTo(x, y - 4); c.lineTo(x, y + 4); } c.strokeStyle = 'rgba(255,255,255,.3)'; c.stroke(); }
    c.restore();
  }
  t.dessin = (c, L, H) => {
    const { X, Y } = cadre(L, H), g = c.createLinearGradient(0, 0, 0, H * 0.3);
    g.addColorStop(0, '#CFE6F6'); g.addColorStop(1, '#F7FBFE'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    for (let k = 0; k <= 5; k++) {
      const haut = (i) => (k ? vu[i][k - 1] : sol(xs[i])), bas = (i) => (k < 5 ? vu[i][k] : PROF + 2);
      const chemin = () => { c.beginPath(); xs.forEach((x, i) => c.lineTo(X(x), Y(haut(i)))); for (let i = N; i >= 0; i--) c.lineTo(X(xs[i]), Y(bas(i))); c.closePath(); };
      chemin(); c.fillStyle = ROCHES[k][1]; c.fill(); motif(c, k, chemin, L, H);
      c.beginPath(); xs.forEach((x, i) => c.lineTo(X(x), Y(haut(i)))); c.strokeStyle = 'rgba(10,27,51,.42)'; c.lineWidth = 1.2; c.stroke();
    }
    c.beginPath(); xs.forEach((x) => c.lineTo(X(x), Y(sol(x)))); c.strokeStyle = '#2F9E5B'; c.lineWidth = 4; c.stroke();
    /* le chenal que l'on ne voit plus */
    if (!trous[3].actif) { c.beginPath(); xs.forEach((x, i) => { if (x > 540 && x < 890) c.lineTo(X(x), Y(complete[i][2])); }); c.setLineDash([7, 6]); c.lineWidth = 3; c.strokeStyle = '#C2257F'; c.stroke(); c.setLineDash([]); }
    trous.forEach((q, i) => {
      const x = X(q.x), l = L < 520 ? 14 : 18, fin = q.l[4] + 9;
      c.globalAlpha = q.fondu;
      c.fillStyle = '#fff'; c.fillRect(x - l / 2 - 3, Y(q.s) - 2, l + 6, Y(fin) - Y(q.s) + 5);
      [q.s].concat(q.l).forEach((y, k) => { const z = k < 5 ? q.l[k] : fin; c.fillStyle = ROCHES[k][1]; c.fillRect(x - l / 2, Y(y), l, Y(z) - Y(y)); });
      c.strokeStyle = '#0A1B33'; c.lineWidth = 1.6; c.strokeRect(x - l / 2, Y(q.s), l, Y(fin) - Y(q.s));
      c.globalAlpha = 1;
      const m = L < 520 ? 34 : 46; D.boite(c, x - m / 2, Y(q.s) - 32, m, 25, 8); c.fillStyle = q.actif ? (survol === i ? '#1A7BBD' : '#0D2B6B') : '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = q.actif ? '#fff' : '#0D2B6B'; c.stroke();
      D.ecrit(c, q.nom, x, Y(q.s) - 14, { align: 'center', cerne: null, encre: q.actif ? '#fff' : '#0D2B6B', taille: 15 });
    });
    if (!trous[3].actif) D.ecrit(c, 'base réelle du sable', X(715), Y(vrai(715)[2]) + 20, { align: 'center', encre: '#7E0F4F' });
  };
  const lequel = (p) => { let m = -1, d = t.L / 14; trous.forEach((q, i) => { const e = Math.abs(q.x / LARG * t.L - p.px); if (e < d) { d = e; m = i; } }); return m; };
  A.pointeur(t, {
    clic: (p) => { const i = lequel(p); if (i >= 0) basculer(i); },
    survol: (p) => { const i = p ? lequel(p) : -1; if (i !== survol) { survol = i; t.refaire(); } },
  });
  maj();
});
