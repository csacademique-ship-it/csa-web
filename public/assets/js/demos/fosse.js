/* Fosse optimale d'une coupe : algorithme de Lerchs et Grossmann a deux
   dimensions, pentes a 45 degres, recalcule a chaque mouvement du prix. */
CSADemo.ajouter('fosse', (A) => {
  'use strict';
  const D = CSADemo, NX = 84, NY = 30, b = D.bruit(44), teneur = new Float32Array(NX * NY);
  const sol = (x) => 1.2 + 1.1 * Math.sin(x / 13) + 1.3 * b.fin(x / 16, 2, 2);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const a = D.cloche(i, j, 34, 13, 15, 3.6, 0.42), z = D.cloche(i, j, 58, 20, 12, 3.4, 0.3), h = D.cloche(i, j, 24, 6, 7, 2.6, 0.5);
    teneur[j * NX + i] = D.borne((1.05 * a + 0.92 * z + 0.6 * h) * (0.66 + 0.68 * b.fin(i / 3, j / 3, 2)) - 0.05, 0, 1.2);
  }
  /** valeur d'un bloc : le meilleur du minerai traite et du sterile deplace. */
  const MINER = 1, TRAITER = 5.4;
  const air = (i, j) => j + 0.5 < sol(i);
  const valeur = (i, j, prix) => (air(i, j) ? 0 : Math.max(-MINER, teneur[j * NX + i] * 23 * prix / 100 - TRAITER - MINER));
  function fosse(prix) {
    const M = new Float64Array(NX * (NY + 1)), P = new Float64Array(NX * (NY + 1)), V = new Int8Array(NX * (NY + 1));
    for (let i = 0; i < NX; i++) { let s = 0; for (let j = 1; j <= NY; j++) { s += valeur(i, j - 1, prix); M[j * NX + i] = s; } }
    for (let i = 0; i < NX; i++) for (let j = 0; j <= NY; j++) {
      let m = i ? -Infinity : (j ? -1e9 : 0), v = 0;
      if (i) for (let d = -1; d <= 1; d++) { const q = j + d; if (q < 0 || q > NY) continue; const x = P[q * NX + i - 1]; if (x > m) { m = x; v = d; } }
      P[j * NX + i] = m + M[j * NX + i]; V[j * NX + i] = v;
    }
    const fond = new Array(NX); let j = 0;
    for (let i = NX - 1; i >= 0; i--) { fond[i] = j; j += V[j * NX + i]; }
    return fond;
  }
  const reperes = [60, 80, 100, 120, 150].map((p) => [p, fosse(p)]);

  const t = A.toile({ ratio: (l) => (l < 520 ? 1.25 : 1.95), label: 'Coupe du gisement et fosse optimale pour le prix choisi' });
  const g = A.toile({ ratio: (l) => (l < 520 ? 2.6 : 4.6), min: 140, label: 'Valeur de la fosse selon le prix' });
  g.el.style.marginTop = '10px';
  const prix = A.curseur({ titre: 'Prix du métal (indice)', min: 40, max: 160, pas: 1, valeur: 100, format: (v) => String(v), aide: '100 : prix de référence de l\'étude.', change: maj });
  const mes = A.mesures([['m', 'de minerai, par rapport au prix 100'], ['r', 'tonnes de stérile par tonne de minerai'], ['v', 'de valeur, par rapport au prix 100']]);
  const dire = A.phrase();
  A.echelle(D.TENEUR, 'pauvre', 'riche');
  const A2 = A.choix({ titre: 'Afficher', valeur: 'non', options: [['non', 'La fosse seule'], ['oui', 'Les fosses emboîtées']], change: () => t.refaire() });

  const bilan = (f, p) => { let m = 0, s = 0, v = 0; for (let i = 0; i < NX; i++) for (let j = 0; j < f[i]; j++) { if (air(i, j)) continue; const q = valeur(i, j, p); v += q; if (q > -MINER) m++; else s++; } return { m, s, v }; };
  const ref = bilan(fosse(100), 100), courbe = []; for (let p = 40; p <= 160; p += 5) courbe.push([p, 100 * bilan(fosse(p), p).v / ref.v]);
  let fond = fosse(100), montre = fond.map(Number);
  const glisse = A.animer((dt) => { let reste = false; montre = montre.map((v, i) => { const q = v + (fond[i] - v) * Math.min(1, dt * 11); if (Math.abs(fond[i] - q) > 0.02) { reste = true; return q; } return fond[i]; }); t.refaire(); return reste; });
  function maj() {
    fond = fosse(prix.valeur);
    const q = bilan(fond, prix.valeur), p = prix.valeur;
    mes('m', D.nombre(100 * q.m / ref.m) + ' <small>%</small>');
    mes('r', q.m ? D.nombre(q.s / q.m, 1) : '0');
    mes('v', D.nombre(100 * q.v / ref.v) + ' <small>%</small>');
    dire(!q.m ? 'À ce prix, <strong>aucun bloc ne paie son extraction</strong>. Le métal est là, mais il n\'y a pas de mine.'
      : p < 85 ? 'Le prix baisse : la fosse se replie sur le minerai le plus riche et le plus proche de la surface.'
        : p <= 115 ? 'Chaque bloc de la fosse paie le stérile qu\'il oblige à déplacer. <strong>Un bloc de plus coûterait plus qu\'il ne rapporte.</strong>'
          : 'Prix haut : il devient rentable de descendre, même avec <strong>' + D.nombre(q.s / q.m, 1) + ' tonnes de stérile</strong> par tonne de minerai.');
    if (A.calme) { montre = fond.map(Number); t.refaire(); } else glisse();
    g.refaire();
  }
  t.dessin = (c, L, H) => {
    const e = L / NX, joint = e > 6 ? 0.7 : 0, f = (H - 26) / NY, y0 = 26, Y = (j) => y0 + j * f;
    const ciel = c.createLinearGradient(0, 0, 0, H * 0.4); ciel.addColorStop(0, '#CFE6F6'); ciel.addColorStop(1, '#F7FBFE'); c.fillStyle = ciel; c.fillRect(0, 0, L, H);
    const relief = (bas) => { c.beginPath(); for (let i = 0; i <= NX; i++) c.lineTo(i * e, Y(Math.max(0, sol(Math.min(NX - 1, i))) - 0.4)); for (let i = NX; i >= 0; i--) c.lineTo(i * e, bas(Math.min(NX - 1, i))); c.closePath(); };
    relief(() => H); c.fillStyle = '#D3DFEC'; c.fill();
    relief((i) => Y(Math.max(montre[i] - 0.5, sol(i) - 0.4))); c.fillStyle = '#E9DFC9'; c.fill();
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      if (air(i, j)) continue;
      const q = teneur[j * NX + i], pris = j < montre[i] - 0.5, v = valeur(i, j, prix.valeur);
      c.globalAlpha = pris ? 1 : q > 0.1 ? 0.42 : 1;
      c.fillStyle = q > 0.1 ? D.TENEUR.css(q / 1.02) : pris ? '#E9DFC9' : '#D3DFEC';
      c.fillRect(i * e, Y(j), e - joint, f - joint);
      c.globalAlpha = 1;
      if (pris && v > -MINER && e > 6) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1; c.strokeRect(i * e + 0.6, Y(j) + 0.6, e - 1.9, f - 1.9); }
    }
    c.beginPath(); for (let i = 0; i <= NX; i++) c.lineTo(i * e, Y(Math.max(0, sol(Math.min(NX - 1, i))) - 0.4)); c.lineWidth = 4; c.strokeStyle = '#2F9E5B'; c.stroke();
    const profil = (m) => { c.beginPath(); for (let i = 0; i < NX; i++) { const s = Math.max(m[i], sol(i) - 0.4); c.lineTo((i + 0.5) * e, Y(s)); } };
    const places = [];
    if (A2.valeur === 'oui') reperes.forEach((q) => { if (Math.max(...q[1]) < 3) return; profil(q[1]); c.lineWidth = 1.6; c.strokeStyle = 'rgba(13,43,107,.55)'; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]); const i = q[1].indexOf(Math.max(...q[1])); const x = (i + 0.5) * e, y = Y(q[1][i]) + 15; if (places.some((z) => Math.hypot(z[0] - x, z[1] - y) < 26)) return; places.push([x, y]); D.ecrit(c, String(q[0]), x, y, { align: 'center', taille: 13 }); });
    if (Math.max(...montre) > 1.5) { profil(montre); c.lineWidth = 7; c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = '#0D2B6B'; c.stroke(); }
    D.etiquette(c, 'Prix ' + prix.valeur, 12, H - 40);
  };
  g.dessin = (c, L, H) => {
    const G = 44, B = H - 24, T = 30, m = 260, X = (p) => G + (L - G - 14) * (p - 40) / 120, Y = (v) => B - (B - T) * v / m;
    D.ecrit(c, 'Valeur de la fosse (100 au prix de référence)', G - 34, 15, { cerne: null, taille: L < 520 ? 13 : 14 });
    c.strokeStyle = '#DCE5EF'; c.lineWidth = 1; [0, 100, 200].forEach((v) => { c.beginPath(); c.moveTo(G, Y(v)); c.lineTo(L - 14, Y(v)); c.stroke(); D.ecrit(c, String(v), G - 8, Y(v) + 5, { align: 'right', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }); });
    c.beginPath(); courbe.forEach((q) => c.lineTo(X(q[0]), Y(Math.min(m, q[1])))); c.lineWidth = 2.6; c.strokeStyle = '#0D2B6B'; c.lineJoin = 'round'; c.stroke();
    const v = 100 * bilan(fond, prix.valeur).v / ref.v; c.beginPath(); c.arc(X(prix.valeur), Y(Math.min(m, v)), 6, 0, 7); c.fillStyle = '#C2257F'; c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
    [40, 100, 160].forEach((p) => D.ecrit(c, 'prix ' + p, X(p), H - 5, { align: p === 160 ? 'right' : p === 40 ? 'left' : 'center', cerne: null, gras: 400, encre: '#4A5B74', taille: 13 }));
  };
  maj();
});
