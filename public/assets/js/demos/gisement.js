/* Huit sondages pour trouver le gisement : krigeage ordinaire en direct.
   Option « code » : le script Python correspondant s'ecrit au fil des sondages. */
CSADemo.ajouter('gisement', (A) => {
  'use strict';
  const D = CSADemo, NX = 72, NY = 50, MAX = 8, RICHE = 0.62;
  const cov = (dx, dy) => 1 - D.spherique(Math.hypot(dx * 1.44, dy), 0.52);
  let graine = 16, verite, sondages, fait = null, montre = false, viseur = null, onde = 0;

  function gisement() {
    const r = D.hasard(graine * 97 + 3), b = D.bruit(graine);
    const p = [0, 1].map((i) => ({ x: 0.16 + 0.68 * r(), y: 0.18 + 0.64 * r(), l: 0.15 + 0.07 * r(), h: 0.09 + 0.05 * r(), a: r() * 3.1, f: i ? 0.62 : 1 }));
    const v = new Float32Array(NX * NY);
    let max = 0;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const x = i / (NX - 1), y = j / (NY - 1);
      let t = 0.05 + 0.3 * b.fin(x * 4.2, y * 3, 3);
      p.forEach((q) => { t += q.f * D.cloche(x, y, q.x, q.y, q.l, q.h * 1.5, q.a); });
      v[j * NX + i] = t;
      max = Math.max(max, t);
    }
    for (let k = 0; k < v.length; k++) v[k] /= max;
    verite = v;
    let k = 0;
    v.forEach((q, i) => { if (q > v[k]) k = i; });
    fait = { x: (k % NX) / (NX - 1), y: Math.floor(k / NX) / (NY - 1) };
    sondages = [];
    montre = false;
  }
  const lire = (x, y) => verite[Math.round(y * (NY - 1)) * NX + Math.round(x * (NX - 1))];

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.12 : 1.5), label: 'Carte à forer : touchez un point pour placer un sondage' });
  t.el.tabIndex = 0;
  t.el.setAttribute('role', 'application');
  t.el.setAttribute('aria-label', 'Carte à forer. Flèches pour viser, Entrée pour forer.');
  const mes = A.mesures([['reste', 'sondages restants'], ['mieux', 'de la teneur maximale, sur votre meilleur sondage'], ['zone', 'de la zone riche bien repérée']]);
  const dire = A.phrase();
  const [, bVerite] = A.actions([
    ['Forer où l\'on doute le plus', () => forer(incertain())],
    ['Montrer la vérité', () => { montre = !montre; bVerite.textContent = montre ? 'Cacher la vérité' : 'Montrer la vérité'; calculer(); }],
    ['Recommencer', () => { sondages = []; montre = false; bVerite.textContent = 'Montrer la vérité'; calculer(); }],
    ['Autre gisement', () => { graine++; gisement(); bVerite.textContent = 'Montrer la vérité'; calculer(); }],
  ]);
  A.echelle(D.TENEUR, 'pauvre', 'riche');
  const script = A.options.code ? A.code(A.scene) : null;

  let est = new Float32Array(NX * NY), doute = new Float32Array(NX * NY).fill(1);
  function calculer() {
    const n = sondages.length;
    if (n) {
      const k = D.krigeage(sondages, cov, 0.01);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const q = k(i / (NX - 1), j / (NY - 1));
        est[j * NX + i] = q[0];
        doute[j * NX + i] = Math.min(1, q[1]);
      }
    } else { est.fill(0.3); doute.fill(1); }

    let riche = 0, vu = 0;
    verite.forEach((v, i) => { if (v > RICHE) { riche++; if (n && est[i] > RICHE * 0.8 && doute[i] < 0.75) vu++; } });
    const mieux = n ? Math.max(...sondages.map((s) => s[2])) : 0, zone = Math.round(100 * vu / riche);
    mes('reste', MAX - n);
    mes('mieux', n ? Math.round(100 * mieux) + ' <small>%</small>' : '0 <small>%</small>');
    mes('zone', zone + ' <small>%</small>');
    if (!n) dire('La carte est vide : personne n\'a encore foré ici. <strong>Touchez-la pour placer votre premier sondage.</strong>');
    else if (n === MAX) {
      dire(mieux > 0.85 ? '<strong>Bien joué.</strong> Vos huit sondages ont trouvé le cœur du gisement. Un géologue resserrerait maintenant la maille autour.'
        : mieux > 0.6 ? 'Vous êtes sur le flanc du gisement. <strong>Montrez la vérité</strong> : le cœur n\'est pas loin.'
          : 'Huit sondages, et le gisement vous échappe encore. <strong>Montrez la vérité</strong>, puis essayez une maille plus régulière.');
    } else if (n === 1) dire('Un sondage renseigne son voisinage. Là où la carte reste voilée, <strong>le krigeage dit qu\'il ne sait pas</strong>.');
    else if (mieux > 0.75) dire('Bonne piste : <strong>vous touchez du minerai riche</strong>. Resserrez autour, ou vérifiez ailleurs ?');
    else dire('Rien de très riche pour l\'instant. Forez là où le voile est épais : <strong>c\'est là que vous apprendrez le plus</strong>.');
    ecrire();
    t.refaire();
  }
  function ecrire() {
    if (!script) return;
    const l = (k) => sondages.map((s) => (k === 2 ? s[2] * 10 : s[k] * (k ? 1000 : 1440)).toFixed(k === 2 ? 1 : 0)).join(', ');
    script('<b>import</b> numpy <b>as</b> np\n<b>from</b> pykrige.ok <b>import</b> OrdinaryKriging\n\n'
      + 'x = np.array([<em>' + l(0) + '</em>])\ny = np.array([<em>' + l(1) + '</em>])\nteneur = np.array([<em>' + l(2) + '</em>])\n\n'
      + 'krigeage = OrdinaryKriging(x, y, teneur, variogram_model=<em>"spherical"</em>)\ncarte, variance = krigeage.execute(<em>"grid"</em>, gx, gy)');
  }

  t.dessin = (c, L, H) => {
    D.carte(c, est, NX, NY, 0, 0, L, H, (v, k) => {
      const q = D.TENEUR(v), d = Math.pow(doute[k], 1.5) * 0.93;
      return [D.mel(q[0], 226, d), D.mel(q[1], 235, d), D.mel(q[2], 246, d)];
    });
    if (sondages.length) {
      c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.5)';
      [0.3, 0.45, 0.6, 0.75].forEach((n) => { c.beginPath(); D.contour(c, est.map((v, k) => v * (1 - D.lisse(0.5, 0.95, doute[k]))), NX, NY, n, 0, 0, L, H); c.stroke(); });
    }
    if (montre) {
      c.beginPath(); D.contour(c, verite, NX, NY, RICHE, 0, 0, L, H);
      c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke();
      c.lineWidth = 2.5; c.strokeStyle = '#C2257F'; c.stroke();
      c.font = '700 15px ' + D.POLICE; c.textAlign = 'center'; c.fillStyle = '#7E0F4F'; c.strokeStyle = '#fff'; c.lineWidth = 4;
      const x = D.borne(fait.x * L, 80, L - 80), libre = (y) => y > 18 && y < H - 8 && sondages.every((s) => Math.abs(s[0] * L - x) > 86 || (Math.abs(s[1] * H - y) > 26 && Math.abs(s[1] * H - 17 - y) > 20));
      const y = [-34, 48, -58, 70, -84, 96].map((d) => fait.y * H + d).find(libre) || fait.y * H + 48;
      c.strokeText('le vrai gisement', x, y); c.fillText('le vrai gisement', x, y);
    }
    sondages.forEach((s, i) => {
      const x = s[0] * L, y = s[1] * H, r = i === sondages.length - 1 && onde > 0 ? 9 + 26 * (1 - onde) : 0;
      if (r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = 'rgba(13,43,107,' + onde + ')'; c.lineWidth = 3; c.stroke(); }
      c.beginPath(); c.arc(x, y, 9, 0, 7); c.fillStyle = D.TENEUR.css(s[2]); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke();
      c.beginPath(); c.arc(x, y, 10.5, 0, 7); c.lineWidth = 1.2; c.strokeStyle = '#0D2B6B'; c.stroke();
      const bas = y > 34;
      c.font = '700 14px ' + D.POLICE; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.92)'; c.fillStyle = '#0D2B6B';
      const m = D.nombre(s[2] * 10, 1);
      c.strokeText(m, x, bas ? y - 17 : y + 27); c.fillText(m, x, bas ? y - 17 : y + 27);
    });
    if (viseur && sondages.length < MAX) {
      const x = viseur.x * L, y = viseur.y * H;
      c.strokeStyle = '#0D2B6B'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 13, 0, 7);
      c.moveTo(x - 21, y); c.lineTo(x - 7, y); c.moveTo(x + 7, y); c.lineTo(x + 21, y); c.moveTo(x, y - 21); c.lineTo(x, y - 7); c.moveTo(x, y + 7); c.lineTo(x, y + 21); c.stroke();
    }
    if (!sondages.length && !viseur) {
      c.textAlign = 'center'; c.fillStyle = '#0D2B6B'; c.font = '400 ' + Math.min(38, L / 13) + 'px ' + D.TITRE;
      c.fillText('Où allez-vous forer ?', L / 2, H / 2);
    }
  };
  const vague = A.animer((dt) => { if (onde <= 0) return false; onde = Math.max(0, onde - dt * 1.7); t.refaire(); return true; });
  /** Le point ou le krigeage hesite le plus. A doute egal, le plus loin de tout sondage ; au centre pour commencer. */
  function incertain() {
    if (!sondages.length) return { x: 0.5, y: 0.5 };
    let mieux = -1, p = null;
    for (let j = 6; j < NY - 6; j++) for (let i = 8; i < NX - 8; i++) {
      const x = i / (NX - 1), y = j / (NY - 1);
      const loin = Math.min(...sondages.map((s) => Math.hypot((s[0] - x) * 1.44, s[1] - y)));
      const note = doute[j * NX + i] + 0.7 * Math.min(1, loin);
      if (note > mieux) { mieux = note; p = { x, y }; }
    }
    return p;
  }
  function forer(p) {
    if (sondages.length >= MAX) { dire('Vos huit sondages sont faits. <strong>Montrez la vérité</strong>, ou recommencez.'); return; }
    const x = D.borne(p.x, 0.012, 0.988), y = D.borne(p.y, 0.015, 0.985);
    if (sondages.some((s) => Math.hypot((s[0] - x) * 1.44, s[1] - y) < 0.03)) return;
    sondages.push([x, y, lire(x, y)]);
    onde = A.calme ? 0 : 1;
    vague();
    calculer();
  }
  A.pointeur(t, { clic: forer, survol: (p) => { viseur = p; t.refaire(); } });
  t.el.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { e.preventDefault(); viseur = viseur || { x: 0.5, y: 0.5 }; viseur = { x: D.borne(viseur.x + d[0] * 0.03, 0.02, 0.98), y: D.borne(viseur.y + d[1] * 0.04, 0.02, 0.98) }; t.refaire(); }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); forer(viseur || { x: 0.5, y: 0.5 }); }
  });
  gisement();
  calculer();
});
