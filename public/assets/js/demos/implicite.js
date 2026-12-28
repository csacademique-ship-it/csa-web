/* Modelisation implicite : une fonction de distance interpolee entre les
   sondages, dont le contour zero dessine le contact. */
CSADemo.ajouter('implicite', (A) => {
  'use strict';
  const D = CSADemo, NX = 150, NY = 78, LARG = 600, PROF = 260, MAX = 9;
  let graine = 3, vrai, sol, trous, champ, ancien, passage = 1, forage = null, montre = false, viseur = null;

  /* terrain reel : surface, base de l'alteration, corps mineralise */
  function monde() {
    const b = D.bruit(graine * 13 + 5), r = D.hasard(graine * 7 + 1);
    const cx = 250 + 110 * r(), cy = 128 + 22 * r(), a = 0.3 + 0.38 * r(), l = 170 + 40 * r(), h = 36 + 12 * r();
    vrai = {
      sol: (x) => 26 + 15 * Math.sin(x / 95 + graine) + 13 * b.fin(x / 120, 3.3, 3),
      alter: (x) => 30 + 17 * b.fin(x / 80, 8.1, 3),
      /* distance signee au corps, en metres, positive a l'interieur */
      corps: (x, y) => { const u = x - cx, v = y - cy, s = u * Math.cos(a) + v * Math.sin(a), q = v * Math.cos(a) - u * Math.sin(a) + 16 * Math.sin(s / 62 + graine); const e = h * (1 + 0.45 * (b.fin(s / 70 + 9, 2, 2) - 0.5)); return (1 - Math.hypot(s / l, q / e)) * e; },
    };
    sol = vrai.sol;
    trous = [];
    champ = ancien = null;
    montre = false;
    [150, 430].forEach((x) => trous.push(carotte(x)));
    interpoler();
    passage = 1;
  }
  function carotte(x) {
    const s = sol(x), fin = Math.min(PROF - 8, s + 205), pts = [];
    for (let y = s; y <= fin; y += 2) pts.push(vrai.corps(x, y) > 0);
    return { x, s, fin, base: s + vrai.alter(x), pts };
  }
  /* noyau lineaire, donnees anisotropes : ce que fait l'implicite en une page */
  const PENTE = 0.42;
  function interpoler() {
    const P = [];
    trous.forEach((t) => {
      let y = t.s, avant = t.pts[0], dernier = null;
      const contacts = [];
      t.pts.forEach((v, i) => { if (v !== avant) { contacts.push(t.s + i * 2 - 1); avant = v; } y += 2; });
      const d = (z) => (contacts.length ? Math.min(...contacts.map((q) => Math.abs(q - z))) : 95);
      contacts.forEach((z) => P.push([t.x, z, 0]));
      for (let i = 0; i < t.pts.length; i += 11) { const z = t.s + i * 2, q = Math.min(60, d(z)); if (q > 6) { P.push([t.x, z, t.pts[i] ? q : -q]); dernier = z; } }
      if (dernier === null) P.push([t.x, t.fin, -20]);
    });
    const ca = Math.cos(PENTE), sa = Math.sin(PENTE), C = 900;
    const cov = (dx, dy) => { const u = dx * ca + dy * sa, v = (dy * ca - dx * sa) * 2.6; return C - Math.hypot(u, v); };
    const k = D.krigeage(P, cov, 0.6), v = new Float32Array(NX * NY);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) v[j * NX + i] = k.valeur(i / (NX - 1) * LARG, j / (NY - 1) * PROF);
    ancien = champ || v;
    champ = v;
  }
  const courant = () => { if (passage >= 1) return champ; const k = D.lisse(0, 1, passage); return champ.map((v, i) => ancien[i] + (v - ancien[i]) * k); };

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.06 : 1.62), label: 'Coupe du sous-sol : touchez la surface pour ajouter un sondage' });
  t.el.tabIndex = 0;
  t.el.setAttribute('role', 'application');
  t.el.setAttribute('aria-label', 'Coupe du sous-sol. Flèches gauche et droite pour viser, Entrée pour forer.');
  const mes = A.mesures([['n', 'sondages forés, sur ' + MAX], ['q', 'du vrai corps bien modélisé']]);
  const dire = A.phrase();
  const [bv] = A.actions([
    ['Montrer la vérité', () => { montre = !montre; bv.textContent = montre ? 'Cacher la vérité' : 'Montrer la vérité'; bilan(); }],
    ['Autre terrain', () => { graine++; forage = null; monde(); bv.textContent = 'Montrer la vérité'; bilan(); }],
  ]);
  A.legende([['#A9443A', 'altération'], ['#BFD9F1', 'roche encaissante'], ['#F2C500', 'minerai']]);

  function bilan() {
    let a = 0, u = 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const x = i / (NX - 1) * LARG, y = j / (NY - 1) * PROF; if (y < sol(x)) continue; const m = champ[j * NX + i] > 0, q = vrai.corps(x, y) > 0; if (m && q) a++; if (m || q) u++; }
    const taux = Math.round(100 * a / (u || 1));
    mes('n', trous.length);
    mes('q', taux + ' <small>%</small>');
    dire(trous.length === 2 ? 'Deux sondages, et déjà un premier volume. Est-il juste ? <strong>Touchez la surface pour en ajouter un.</strong>'
      : taux > 82 ? '<strong>Le modèle colle au terrain.</strong> Chaque sondage de plus n\'apporte presque rien : on peut s\'arrêter là.'
        : trous.length >= MAX ? 'Budget de forage épuisé. <strong>Montrez la vérité</strong> pour voir où vous auriez dû forer.'
          : 'Le contact s\'est redessiné tout seul, partout à la fois. <strong>Où forer ensuite ?</strong> Là où le modèle s\'arrête sans preuve.');
    t.refaire();
  }
  const bouge = A.animer((dt) => {
    let encore = false;
    if (forage) { forage.y += dt * 420; encore = true; if (forage.y >= forage.t.fin) { trous.push(forage.t); forage = null; interpoler(); passage = 0; bilan(); } }
    if (passage < 1) { passage = Math.min(1, passage + dt * 1.8); encore = true; }
    t.refaire();
    return encore;
  });
  function forer(p) {
    if (forage || trous.length >= MAX) { if (trous.length >= MAX) dire('Budget de forage épuisé. <strong>Montrez la vérité</strong>, ou changez de terrain.'); return; }
    const x = D.borne(p.x * LARG, 12, LARG - 12);
    if (trous.some((q) => Math.abs(q.x - x) < 14)) return;
    const q = carotte(x);
    if (A.calme) { trous.push(q); interpoler(); passage = 1; bilan(); return; }
    forage = { t: q, y: q.s };
    bouge();
  }
  t.dessin = (c, L, H) => {
    const X = (x) => x / LARG * L, Y = (y) => y / PROF * H, v = courant();
    const g = c.createLinearGradient(0, 0, 0, H * 0.3); g.addColorStop(0, '#CFE6F6'); g.addColorStop(1, '#F4FAFE');
    c.fillStyle = g; c.fillRect(0, 0, L, H);
    c.save();
    c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= LARG; x += 5) c.lineTo(X(x), Y(sol(x))); c.lineTo(L, H); c.closePath(); c.clip();
    c.fillStyle = '#BFD9F1'; c.fillRect(0, 0, L, H);
    c.strokeStyle = 'rgba(43,145,212,.26)'; c.lineWidth = 1.2;
    for (let k = 1; k < 9; k++) { c.beginPath(); for (let x = 0; x <= LARG; x += 10) c.lineTo(X(x), Y(sol(x) * 0.3 + 40 + k * 30 + 9 * Math.sin(x / 90 + k * 0.6))); c.stroke(); }
    /* corps modelise */
    const pas = L / (NX - 1), haut = H / (NY - 1);
    D.carte(c, v, NX, NY, 0, 0, L, H, (q) => { const k = D.lisse(-1.6, 1.6, q), f = D.lisse(0, 34, q); return [D.mel(255, 226, f), D.mel(223, 172, f), D.mel(18, 0, f), 255 * k]; });
    c.beginPath(); D.contour(c, v, NX, NY, 0, 0, 0, pas * (NX - 1), haut * (NY - 1)); c.lineWidth = 2.6; c.strokeStyle = '#8A6A00'; c.stroke();
    /* alteration : interpolee entre les bases mesurees */
    const tri = [...trous].sort((a, b) => a.x - b.x), base = (x) => { let i = 0; while (i < tri.length && tri[i].x < x) i++; const a = tri[Math.max(0, i - 1)], b = tri[Math.min(tri.length - 1, i)], ea = a.base - a.s, eb = b.base - b.s; return sol(x) + (a === b ? ea : D.mel(ea, eb, D.lisse(a.x, b.x, x))); };
    c.beginPath(); for (let x = 0; x <= LARG; x += 6) c.lineTo(X(x), Y(base(x))); for (let x = LARG; x >= 0; x -= 6) c.lineTo(X(x), Y(sol(x))); c.closePath(); c.fillStyle = 'rgba(169,68,58,.86)'; c.fill();
    if (montre) {
      const w = new Float32Array(NX * NY); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) w[j * NX + i] = vrai.corps(i / (NX - 1) * LARG, j / (NY - 1) * PROF);
      c.beginPath(); D.contour(c, w, NX, NY, 0, 0, 0, L, H); c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = 2.6; c.setLineDash([9, 6]); c.strokeStyle = '#C2257F'; c.stroke(); c.setLineDash([]);
    }
    c.restore();
    c.beginPath(); for (let x = 0; x <= LARG; x += 5) c.lineTo(X(x), Y(sol(x))); c.lineWidth = 4; c.strokeStyle = '#2F9E5B'; c.stroke();
    const tube = (q, fin) => {
      const x = X(q.x), l = 9;
      c.fillStyle = '#fff'; c.fillRect(x - l / 2 - 2, Y(q.s), l + 4, Y(fin) - Y(q.s) + 2);
      q.pts.forEach((m, i) => { const y = q.s + i * 2; if (y > fin) return; c.fillStyle = m ? '#F2C500' : y < q.base ? '#A9443A' : '#5C87B2'; c.fillRect(x - l / 2, Y(y), l, Y(2) + 0.7); });
      c.fillStyle = '#0D2B6B'; c.beginPath(); c.moveTo(x, Y(q.s) - 4); c.lineTo(x - 8, Y(q.s) - 19); c.lineTo(x + 8, Y(q.s) - 19); c.closePath(); c.fill();
    };
    trous.forEach((q) => tube(q, q.fin));
    if (forage) tube(forage.t, forage.y);
    if (viseur !== null && !forage && trous.length < MAX) { const x = D.borne(viseur * LARG, 12, LARG - 12); c.setLineDash([6, 6]); c.strokeStyle = '#0D2B6B'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(X(x), Y(sol(x)) - 26); c.lineTo(X(x), Y(Math.min(PROF - 8, sol(x) + 205))); c.stroke(); c.setLineDash([]); }
    if (montre) D.etiquette(c, 'le vrai corps, en pointillé', L - 12, H - 40, { align: 'right', fond: 'rgba(126,15,79,.92)' });
    D.regle(c, 14, H - 14, X(100), '100 m', '#0D2B6B');
  };
  A.pointeur(t, { clic: forer, survol: (p) => { viseur = p ? p.x : null; t.refaire(); } });
  t.el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); viseur = D.borne((viseur === null ? 0.5 : viseur) + (e.key === 'ArrowLeft' ? -0.02 : 0.02), 0.02, 0.98); t.refaire(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); forer({ x: viseur === null ? 0.5 : viseur }); }
  });
  monde();
  bilan();
});
