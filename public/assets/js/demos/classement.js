/* Chaine Leapfrog Geo puis Edge : sondages, volume, blocs, classes. */
CSADemo.ajouter('classement', (A) => {
  'use strict';
  const D = CSADemo, NX = 26, NY = 17, NZ = 9, PX = 20, PY = 20, PZ = 12, b = D.bruit(19);
  const AX = [205, 118, 40], CENTRE = [NX * PX / 2, NY * PY / 2, NZ * PZ / 2];
  /* corps : ellipsoide incline, au contour irregulier */
  const local = (x, y, z) => { const u = x - CENTRE[0], v = y - CENTRE[1], w = z - CENTRE[2] + u * 0.12 + 7 * Math.sin(u / 60); return [u / AX[0], v / AX[1], w / AX[2]]; };
  const rayon = (q) => { const a = Math.atan2(q[1], q[0]), h = q[2] / (Math.hypot(q[0], q[1], q[2]) || 1); return 0.84 + 0.34 * (b.fin(2.2 + 1.5 * Math.cos(a), 2.2 + 1.5 * Math.sin(a) + h, 2) - 0.32); };
  const dedans = (x, y, z) => { const q = local(x, y, z); return Math.hypot(q[0], q[1], q[2]) / rayon(q); };
  const bloc = [];
  let volume = 0;
  for (let k = 0; k < NZ; k++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = (i + 0.5) * PX, y = (j + 0.5) * PY, z = (k + 0.5) * PZ, d = dedans(x, y, z), id = (k * NY + j) * NX + i;
    bloc[id] = d < 1 ? { t: D.borne(1.16 * Math.pow(1 - d, 0.7) + 0.5 * (b.fin(i / 4 + k, j / 4, 2) - 0.42), 0, 1), x, y } : null;
    if (d < 1) volume++;
  }
  /* enveloppe lisse, pour l'etape « volume » */
  const F = [], NA = 46, NB = 20, S = [];
  for (let q = 0; q <= NB; q++) for (let a = 0; a <= NA; a++) {
    const p = Math.PI * q / NB, l = 2 * Math.PI * a / NA, n = [Math.sin(p) * Math.cos(l), Math.sin(p) * Math.sin(l), Math.cos(p)], r = rayon(n), u = n[0] * r * AX[0];
    S.push([CENTRE[0] + u, CENTRE[1] + n[1] * r * AX[1], CENTRE[2] + n[2] * r * AX[2] - u * 0.12 - 7 * Math.sin(u / 60)]);
  }
  for (let q = 0; q < NB; q++) for (let a = 0; a < NA; a++) { const o = q * (NA + 1) + a; F.push([o, o + 1, o + NA + 2, o + NA + 1]); }

  const CLASSES = [['mesurée', '#0D2B6B'], ['indiquée', '#2B91D4'], ['inférée', '#BFE0F5']], RVB = CLASSES.map((q) => D.rvb(q[1]));
  let angle = -0.62, trous = [], classe = [], vue = 'trous', touche = false;
  const t = A.toile({ ratio: (l) => (l < 520 ? 1.12 : 1.5), label: 'Vue en volume du gisement, à faire tourner' });
  const etapes = A.choix({ titre: 'Étape', valeur: 'trous', options: [['trous', '1. Sondages'], ['volume', '2. Volume'], ['blocs', '3. Teneurs'], ['classes', '4. Classes']], change: (v) => { vue = v; maj(); } });
  const maille = A.curseur({ titre: 'Maille des sondages', min: 40, max: 200, pas: 10, valeur: 100, format: (v) => v + ' m', change: () => { if (vue !== 'classes' && vue !== 'trous') { etapes.fixer('classes'); vue = 'classes'; } maj(); } });
  const barre = A.el('div', 'parts', CLASSES.map((q) => '<i style="background:' + q[1] + '"></i>').join(''), A.reglages);
  const legende = A.el('div', 'legende', '', A.reglages);
  const dire = A.phrase();
  A.echelle(D.TENEUR, 'pauvre', 'riche');
  const rampe = A.reglages.lastElementChild;

  function maj() {
    const m = maille.valeur;
    trous = [];
    const n1 = Math.floor(NX * PX / m), n2 = Math.floor(NY * PY / m);
    for (let j = 0; j <= n2; j++) for (let i = 0; i <= n1; i++) trous.push([(NX * PX - n1 * m) / 2 + i * m, (NY * PY - n2 * m) / 2 + j * m]);
    const n = [0, 0, 0];
    classe = bloc.map((q) => { if (!q) return -1; let d = 1e9; trous.forEach((s) => { d = Math.min(d, Math.hypot(s[0] - q.x, s[1] - q.y)); }); const k = d <= 32 ? 0 : d <= 66 ? 1 : 2; n[k]++; return k; });
    const p = n.map((v) => Math.round(100 * v / volume));
    [...barre.children].forEach((e, i) => { e.style.flexGrow = n[i]; });
    legende.innerHTML = CLASSES.map((q, i) => '<span><i style="background:' + q[1] + '"></i>' + q[0] + ' <strong>' + p[i] + ' %</strong></span>').join('');
    barre.hidden = legende.hidden = vue !== 'classes';
    rampe.hidden = vue !== 'blocs';
    dire({
      trous: '<strong>' + trous.length + ' sondages</strong> traversent la zone. En jaune, les longueurs qui ont rencontré le minerai. C\'est la seule chose que l\'on sache vraiment.',
      volume: 'Leapfrog Geo relie les intervalles et dessine <strong>le volume du corps minéralisé</strong>. Un sondage de plus, et il se met à jour.',
      blocs: 'Dans Leapfrog Edge, le volume se remplit de <strong>' + D.nombre(volume) + ' blocs</strong>, et chacun reçoit une teneur estimée à partir des sondages voisins.',
      classes: p[0] >= 60 ? 'Maille serrée : <strong>' + p[0] + ' %</strong> du tonnage est mesuré. C\'est solide, mais cela demande ' + trous.length + ' sondages.'
        : p[2] >= 45 ? 'Maille large : <strong>' + p[2] + ' %</strong> du tonnage reste inféré. Trop incertain pour décider d\'ouvrir une mine.'
          : 'Avec une maille de ' + m + ' m, <strong>' + p[0] + ' % du tonnage est mesuré, ' + p[1] + ' % indiqué' + (p[2] ? ', ' + p[2] + ' % inféré' : '') + '</strong>. Où ajouter des sondages ?',
    }[vue]);
    t.refaire();
  }
  t.dessin = (c, L, H) => {
    const cam = D.camera({ angle, haut: 0.56, echelle: Math.min(L / 668, H / 478), x: L / 2, y: H * 0.525, vise: CENTRE });
    const ligne = (a, z) => { const p = cam(...a), q = cam(...z); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
    const X = NX * PX, Y = NY * PY, HAUT = NZ * PZ + 34;
    /* cadre du terrain */
    const coins = [[0, 0], [X, 0], [X, Y], [0, Y]];
    c.fillStyle = 'rgba(214,236,250,.5)'; c.beginPath(); coins.forEach((q) => { const p = cam(q[0], q[1], -8); c.lineTo(p[0], p[1]); }); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(13,43,107,.16)'; c.lineWidth = 1;
    for (let x = 0; x <= X; x += 104) ligne([x, 0, -8], [x, Y, -8]);
    for (let y = 0; y <= Y; y += 68) ligne([0, y, -8], [X, y, -8]);
    const sondages = (avant) => trous.map((s) => [s, cam(s[0], s[1], 0)[2]]).filter((s) => (avant ? s[1] > 0 : s[1] <= 0)).sort((a, z) => a[1] - z[1]).forEach(([s]) => {
      c.lineCap = 'butt';
      c.strokeStyle = 'rgba(77,102,135,.62)'; c.lineWidth = 1.7; ligne([s[0], s[1], -4], [s[0], s[1], HAUT]);
      let z0 = null;
      c.strokeStyle = '#E0AE00'; c.lineWidth = 6;
      for (let z = 0; z <= HAUT; z += 3) { const m = dedans(s[0], s[1], z) < 1; if (m && z0 === null) z0 = z; if (!m && z0 !== null) { if (vue === 'trous') ligne([s[0], s[1], z0], [s[0], s[1], z]); z0 = null; } }
      const p = cam(s[0], s[1], HAUT); c.fillStyle = '#C2257F'; c.beginPath(); c.arc(p[0], p[1], 3.6, 0, 7); c.fill();
    });
    sondages(false);
    if (vue === 'volume') {
      const P = S.map((q) => cam(...q));
      F.map((f) => [f, (P[f[0]][2] + P[f[2]][2]) / 2]).sort((a, z) => a[1] - z[1]).forEach(([f]) => {
        const a = S[f[0]], q = S[f[1]], w = S[f[3]], u = [q[0] - a[0], q[1] - a[1], q[2] - a[2]], v = [w[0] - a[0], w[1] - a[1], w[2] - a[2]];
        const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
        const e = Math.abs(n[2] / l) * 0.42 + Math.abs(n[0] * cam.ca - n[1] * cam.sa) / l * 0.12 + 0.56;
        c.fillStyle = 'rgb(' + [255, 214, 24].map((x) => Math.min(255, Math.round(x * e))) + ')'; c.strokeStyle = c.fillStyle; c.lineWidth = 0.7;
        c.beginPath(); f.forEach((i) => c.lineTo(P[i][0], P[i][1])); c.closePath(); c.fill(); c.stroke();
      });
    }
    if (vue === 'blocs' || vue === 'classes') D.blocs(c, cam, [NX, NY, NZ], [PX, PY, PZ], (i, j, k) => { const id = (k * NY + j) * NX + i, q = bloc[id]; return q ? (vue === 'blocs' ? D.TENEUR(q.t) : RVB[classe[id]]) : null; }, 'rgba(255,255,255,.34)');
    if (vue !== 'trous') { c.globalAlpha = 0.5; }
    sondages(true);
    c.globalAlpha = 1;
    if (!touche) D.ecrit(c, 'Faites tourner', L / 2, H - 12, { align: 'center', cerne: null, encre: '#4A5B74', taille: 14 });
  };
  let x0 = null;
  A.pointeur(t, { bas: (p) => { x0 = p.px; touche = true; }, glisse: (p) => { angle -= (p.px - x0) * 0.009; x0 = p.px; t.refaire(); } });
  t.el.classList.add('glisse');
  if (!A.calme) A.animer((dt) => { if (touche) return false; angle += dt * 0.07; t.refaire(); return true; });
  maj();
});
