/* Tourner un axe jusqu'a capter le plus de variance : la premiere composante. */
CSADemo.ajouter('acp', (A) => {
  'use strict';
  const D = CSADemo, r = D.hasard(33), RAD = Math.PI / 180, pts = [];
  /* deux familles de roches ; logarithmes du nickel et du chrome, centres */
  for (let i = 0; i < 84; i++) { const g = i < 40 ? 0 : 1, u = (g ? 1.15 : -1.2) + 0.62 * r.normal(), v = 0.36 * r.normal(), a = 34 * RAD; pts.push({ x: u * Math.cos(a) - v * Math.sin(a), y: u * Math.sin(a) + v * Math.cos(a), g }); }
  ['x', 'y'].forEach((k) => { const m = pts.reduce((s, p) => s + p[k], 0) / pts.length; pts.forEach((p) => { p[k] -= m; }); });
  const total = pts.reduce((s, p) => s + p.x * p.x + p.y * p.y, 0);
  const part = (a) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return pts.reduce((q, p) => q + (p.x * c + p.y * s) ** 2, 0) / total; };
  let mieux = 0; for (let a = 0; a < 180; a++) if (part(a) > part(mieux)) mieux = a;
  const COUL = ['#7A35B4', '#1D9A8A'], NOMS = ['granite', 'basalte'], vus = new Set();

  const t = A.toile({ ratio: (l) => (l < 520 ? 0.82 : 1.12), label: 'Nuage de points, axe à faire tourner et part de variance captée' });
  const axe = A.curseur({ titre: 'Angle de l\'axe', min: 0, max: 179, pas: 1, valeur: 118, format: (v) => v + '°', aide: 'Ou faites tourner l\'axe directement sur le nuage.', change: maj });
  const mes = A.mesures([['v', 'de la variance captée par l\'axe'], ['p', 'perdue en projetant']]);
  const dire = A.phrase();
  A.actions([['Montrer le meilleur axe', () => { cible = mieux; if (A.calme) { axe.fixer(mieux); maj(); } else tourne(); }]]);
  A.legende([[COUL[0], NOMS[0], 'rond'], [COUL[1], NOMS[1], 'rond']]);
  let cible = null;
  const tourne = A.animer((dt) => { if (cible === null) return false; let d = cible - axe.valeur; if (d > 90) d -= 180; if (d < -90) d += 180; if (Math.abs(d) < 0.6) { axe.fixer(cible); cible = null; maj(); return false; } axe.fixer((axe.valeur + Math.sign(d) * Math.min(Math.abs(d), dt * 90) + 180) % 180); maj(); return true; });

  function maj() {
    const a = axe.valeur, v = part(a); vus.add(Math.round(a));
    mes('v', Math.round(100 * v) + ' <small>%</small>');
    mes('p', Math.round(100 * (1 - v)) + ' <small>%</small>');
    const e = Math.min(Math.abs(a - mieux), 180 - Math.abs(a - mieux));
    dire(e <= 3 ? '<strong>Vous l\'avez trouvée : c\'est la première composante principale.</strong> Une seule valeur par échantillon suffit maintenant à séparer les deux roches.'
      : e > 65 ? 'Mauvais angle : les deux roches se superposent sur l\'axe. <strong>Presque toute l\'information est perdue.</strong>'
        : v > 0.8 ? 'Vous chauffez. Les projections s\'étalent, les deux familles se séparent.'
          : 'Regardez la bande du bas : <strong>plus les projections s\'étalent</strong>, plus l\'axe garde d\'information.');
    t.refaire();
  }
  const cadre = (L, H) => { const h = H * 0.66, e = Math.min(L / 6.4, h / 4.5); return { cx: L / 2, cy: h / 2, h, e }; };
  t.dessin = (c, L, H) => {
    const { cx, cy, h, e } = cadre(L, H), a = axe.valeur * RAD, ca = Math.cos(a), sa = Math.sin(a);
    c.fillStyle = '#F7F4FC'; D.boite(c, 0, 0, L, h, 14); c.fill();
    c.save(); D.boite(c, 0, 0, L, h, 14); c.clip();
    c.strokeStyle = '#E3DBF1'; c.lineWidth = 1; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(cx + k * e, 0); c.lineTo(cx + k * e, h); c.moveTo(0, cy + k * e); c.lineTo(L, cy + k * e); c.stroke(); }
    pts.forEach((p) => { const q = p.x * ca + p.y * sa; c.strokeStyle = p.g ? 'rgba(29,154,138,.32)' : 'rgba(122,53,180,.3)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + p.x * e, cy - p.y * e); c.lineTo(cx + q * ca * e, cy - q * sa * e); c.stroke(); });
    c.strokeStyle = '#0D2B6B'; c.lineWidth = 3; c.lineCap = 'round'; const R = 2.9 * e; c.beginPath(); c.moveTo(cx - R * ca, cy + R * sa); c.lineTo(cx + R * ca, cy - R * sa); c.stroke();
    pts.forEach((p) => { c.beginPath(); c.arc(cx + p.x * e, cy - p.y * e, 5, 0, 7); c.fillStyle = COUL[p.g]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); });
    const rp = Math.min(2.05, h / 2 / e - 0.35) * e; [1, -1].forEach((s) => { c.beginPath(); c.arc(cx + s * rp * ca, cy - s * rp * sa, 10, 0, 7); c.fillStyle = '#FFDF12'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#0D2B6B'; c.stroke(); });
    c.restore();
    D.ecrit(c, 'nickel (log)', L - 12, h - 12, { align: 'right', taille: 13 }); D.ecrit(c, 'chrome (log)', 12, 22, { taille: 13 });
    /* bande des projections */
    const yb = h + 38, E = Math.min(e, (L - 40) / 6);
    D.ecrit(c, 'Ce qu\'il reste quand on projette tout sur l\'axe', 4, h + 20, { cerne: null, taille: L < 520 ? 13 : 14 });
    c.strokeStyle = '#C9D5E4'; c.lineWidth = 2; c.beginPath(); c.moveTo(12, yb + 9); c.lineTo(L - 12, yb + 9); c.stroke();
    pts.forEach((p) => { const q = p.x * ca + p.y * sa; c.globalAlpha = 0.72; c.fillStyle = COUL[p.g]; c.fillRect(cx + q * E - 1.5, yb, 3, 18); }); c.globalAlpha = 1;
    /* courbe decouverte au fil de l'exploration */
    const T = yb + 48, B = H - 22, G = 44, X = (k) => G + (L - G - 14) * k / 179, Y = (v) => B - (B - T) * v;
    D.ecrit(c, 'Variance captée, angle par angle', 4, T - 10, { cerne: null, taille: L < 520 ? 13 : 14 });
    c.strokeStyle = '#DCE5EF'; c.lineWidth = 1; [0, 1].forEach((v) => { c.beginPath(); c.moveTo(G, Y(v)); c.lineTo(L - 14, Y(v)); c.stroke(); D.ecrit(c, v ? '100 %' : '0', G - 6, Y(v) + 5, { align: 'right', cerne: null, gras: 400, encre: '#4A5B74', taille: 12 }); });
    c.fillStyle = 'rgba(122,53,180,.5)'; vus.forEach((k) => { c.beginPath(); c.arc(X(k), Y(part(k)), 2.4, 0, 7); c.fill(); });
    c.beginPath(); c.arc(X(axe.valeur), Y(part(axe.valeur)), 6.5, 0, 7); c.fillStyle = '#7A35B4'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke();
    [0, 90, 179].forEach((k) => D.ecrit(c, (k === 179 ? 180 : k) + '°', X(k), H - 5, { align: k === 179 ? 'right' : k ? 'center' : 'left', cerne: null, gras: 400, encre: '#4A5B74', taille: 12 }));
  };
  const viser = (p) => { const { cx, cy, h } = cadre(t.L, t.H); if (p.py > h) { axe.fixer(Math.round(D.borne((p.px - 44) / (t.L - 58), 0, 1) * 179)); } else { if (Math.hypot(p.px - cx, p.py - cy) < 14) return; axe.fixer(Math.round((Math.atan2(cy - p.py, p.px - cx) / RAD + 360) % 180) % 180); } cible = null; maj(); };
  A.pointeur(t, { glisse: viser });
  t.el.classList.add('glisse');
  maj();
});
