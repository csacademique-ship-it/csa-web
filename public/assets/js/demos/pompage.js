/* Rabattement d'une nappe captive : solution de Theis. */
CSADemo.ajouter('pompage', (A) => {
  'use strict';
  const D = CSADemo, T = 140, S = 0.0012, VOISIN = 180, DEMI = 320, REPOS = 12, TOIT = 24, BAS = 35, POMPE_V = 15;
  /** Fonction de puits W(u) : serie puis fraction continue. */
  function W(u) {
    if (u > 40) return 0;
    if (u < 1) { let s = -0.5772156649 - Math.log(u), t = 1; for (let k = 1; k < 30; k++) { t *= -u / k; s -= t / k; } return s; }
    let f = 0; for (let k = 40; k > 0; k--) f = k / (1 + k / (u + f)); return Math.exp(-u) / (u + f);
  }
  /* debit en m3/h, duree en jours, rayon en metres */
  const rabat = (r, q, j) => (j <= 0 ? 0 : q * 24 / (4 * Math.PI * T) * W(Math.max(0.2, Math.abs(r)) ** 2 * S / (4 * T * j)));
  const DUREES = [0.04, 0.1, 0.25, 0.5, 1, 2, 4, 7, 14, 30, 60, 120];
  const dire2 = (j) => (j < 0.05 ? '1 heure' : j < 1 ? D.nombre(Math.round(j * 24)) + ' heures' : j === 1 ? '1 jour' : D.nombre(j) + ' jours');

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.12 : 1.72), label: 'Coupe de la nappe entre le puits pompé et le puits du voisin' });
  const debit = A.curseur({ titre: 'Débit pompé', min: 0, max: 40, pas: 1, valeur: 15, format: (v) => D.nombre(v) + ' <small>m³/h</small>', change: maj });
  const duree = A.curseur({ titre: 'Durée de pompage', min: 0, max: DUREES.length - 1, pas: 1, valeur: 4, format: (v) => dire2(DUREES[v]), change: maj });
  const mes = A.mesures([['p', 'de baisse dans votre puits'], ['v', 'de baisse chez le voisin, à ' + VOISIN + ' m']]);
  const dire = A.phrase();
  A.legende([['#1576B8', 'niveau de l\'eau dans les puits', 'trait'], ['#6F88A6', 'niveau au repos', 'trait'], ['#4FA9E0', 'sable aquifère'], ['#C9A893', 'argile imperméable']]);
  let q = 15, j = 1, eau = [];
  for (let k = 0; k < 90; k++) eau.push({ x: (Math.random() * 2 - 1) * DEMI, y: Math.random(), v: 0.6 + Math.random() * 0.8 });

  function maj() {
    const Q = debit.valeur, J = DUREES[duree.valeur], a = rabat(0.2, Q, J), v = rabat(VOISIN, Q, J), sec = REPOS + v > POMPE_V;
    mes('p', D.nombre(a, 1) + ' <small>m</small>');
    mes('v', D.nombre(v, 1) + ' <small>m</small>');
    dire(!Q ? 'La nappe est au repos. <strong>Mettez la pompe en marche.</strong>'
      : sec ? '<strong>Le voisin n\'a plus d\'eau :</strong> chez lui, le niveau est passé sous la pompe. Un essai de pompage l\'aurait annoncé.'
        : v > 1.6 ? 'Le cône atteint le puits voisin : <strong>' + D.nombre(v, 1) + ' m de moins</strong> chez lui. Il va bientôt s\'en apercevoir.'
          : J < 0.3 ? 'En quelques heures, seul votre puits réagit. <strong>Allongez la durée</strong> : le cône continue de s\'étendre.'
            : 'Le cône s\'élargit lentement, comme le prévoit la formule de Theis. <strong>Doublez le débit</strong>, et la baisse double partout.');
    if (A.calme) { q = Q; j = J; t.refaire(); }
  }
  t.dessin = (c, L, H) => {
    const x0 = L * 0.36, e = (L - x0) / 260, X = (r) => x0 + r * e, haut = 46, Y = (z) => haut + z / BAS * (H - haut), niveau = (r) => REPOS + rabat(r, q, j);
    const g = c.createLinearGradient(0, 0, 0, haut + 20); g.addColorStop(0, '#CFE6F6'); g.addColorStop(1, '#F7FBFE'); c.fillStyle = g; c.fillRect(0, 0, L, H);
    c.fillStyle = '#D9C6A5'; c.fillRect(0, Y(0), L, H);
    c.fillStyle = '#CDB78F'; for (let k = 0; k < 340; k++) { const x = (k * 97.3) % L, y = Y(0) + 6 + ((k * 61.7) % (H - Y(0) - 8)); c.fillRect(x, y, 2.4, 2.4); }
    c.fillStyle = '#2F9E5B'; c.fillRect(0, Y(0) - 5, L, 7);
    /* nappe captive : sable aquifere sous une couche d'argile impermeable */
    c.fillStyle = '#C9A893'; c.fillRect(0, Y(4.5), L, Y(TOIT) - Y(4.5));
    c.strokeStyle = 'rgba(94,60,40,.26)'; c.lineWidth = 1.3; c.beginPath(); for (let y = Y(4.5) + 9, n = 0; y < Y(TOIT) - 4; y += 12, n++) for (let x = (n % 2) * 13; x < L; x += 26) { c.moveTo(x, y); c.lineTo(x + 13, y); } c.stroke();
    const n = c.createLinearGradient(0, Y(TOIT), 0, H); n.addColorStop(0, '#5DB1E4'); n.addColorStop(1, '#0D3F73'); c.fillStyle = n; c.fillRect(0, Y(TOIT), L, H);
    c.fillStyle = 'rgba(255,255,255,.8)'; eau.forEach((p) => { c.beginPath(); c.arc(X(p.x), Y(TOIT + 0.7 + p.y * (BAS - TOIT - 1.4)), 1.9, 0, 7); c.fill(); });
    const pas = 3, bord = () => { c.beginPath(); for (let x = 0; x <= L; x += pas) c.lineTo(x, Y(niveau((x - x0) / e))); };
    bord(); c.lineTo(L, Y(REPOS)); c.lineTo(0, Y(REPOS)); c.closePath(); c.fillStyle = 'rgba(194,37,127,.16)'; c.fill();
    c.setLineDash([8, 7]); c.strokeStyle = '#6F88A6'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, Y(REPOS)); c.lineTo(L, Y(REPOS)); c.stroke(); c.setLineDash([]);
    bord(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); bord(); c.strokeStyle = '#1576B8'; c.lineWidth = 3; c.stroke();
    /* puits */
    const puits = (r, fond, pompe, nom) => {
      const x = X(r), l = 17, z = niveau(r);
      c.fillStyle = '#F4F8FC'; c.fillRect(x - l / 2, Y(0) - 14, l, Y(fond) - Y(0) + 14);
      if (z < fond) { c.fillStyle = '#4FA9E0'; c.fillRect(x - l / 2, Y(z), l, Y(fond) - Y(z)); }
      c.strokeStyle = '#0A1B33'; c.lineWidth = 2; c.strokeRect(x - l / 2, Y(0) - 14, l, Y(fond) - Y(0) + 14);
      c.fillStyle = z < pompe ? '#1D9A6C' : '#C2257F'; D.boite(c, x - 5, Y(pompe) - 11, 10, 22, 4); c.fill(); c.strokeStyle = '#0A1B33'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, Y(pompe) - 11); c.lineTo(x, Y(0) - 14); c.stroke();
      D.ecrit(c, nom, x, Y(0) - 23, { align: 'center' });
      if (z > REPOS + 0.8) { c.strokeStyle = '#7E0F4F'; c.lineWidth = 2; const u = x + l / 2 + 13; c.beginPath(); c.moveTo(u, Y(REPOS)); c.lineTo(u, Y(z)); c.moveTo(u - 4, Y(z) - 6); c.lineTo(u, Y(z)); c.lineTo(u + 4, Y(z) - 6); c.stroke(); D.ecrit(c, D.nombre(z - REPOS, 1) + ' m', u + 8, (Y(REPOS) + Y(z)) / 2 + 5, { encre: '#7E0F4F' }); }
    };
    puits(0, BAS - 1.5, 29.5, 'Votre puits');
    puits(VOISIN, BAS - 3, POMPE_V, L < 520 ? 'Voisin' : 'Puits du voisin');
    if (q > 0) { const x = X(0); c.strokeStyle = '#4FA9E0'; c.lineWidth = 2 + q / 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10, Y(0) - 11); c.quadraticCurveTo(x - 30 - q / 3, Y(0) - 17, x - 34 - q / 2.2, Y(0) - 3); c.stroke(); }
    D.regle(c, L - 40 * e - 66, H - 14, 40 * e, '40 m');
    D.ecrit(c, 'argile', 12, Y(TOIT) - 10, { taille: 13, encre: '#5E3C28', cerne: 'rgba(255,255,255,.7)' }); D.ecrit(c, 'sable aquifère', 12, Y(TOIT) + 21, { taille: 13, encre: '#fff', cerne: 'rgba(13,63,115,.75)' });
  };
  if (!A.calme) A.animer((dt) => {
    q += (debit.valeur - q) * Math.min(1, dt * 5);
    j = Math.exp(Math.log(j) + (Math.log(DUREES[duree.valeur]) - Math.log(j)) * Math.min(1, dt * 5));
    eau.forEach((p) => { const r = Math.max(6, Math.abs(p.x)), v = q * 11 / r * p.v; p.x -= Math.sign(p.x) * v * dt * 6; if (Math.abs(p.x) < 3) { p.x = (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * (DEMI - 60)); p.y = Math.random(); } });
    t.refaire();
    return true;
  });
  maj();
});
