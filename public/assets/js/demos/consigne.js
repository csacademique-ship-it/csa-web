/* Une consigne qui se precise, une affiche qui se corrige. Les affiches sont
   dessinees d'avance par CSA : aucun outil d'IA n'est appele. */
CSADemo.ajouter('consigne', (A) => {
  'use strict';
  const D = CSADemo;
  const MORCEAUX = [
    ['objet', 'L\'objet', ' pour la <em>journée portes ouvertes</em> de l\'école Les Palmiers'],
    ['public', 'Le public', ', adressée <em>aux parents des futurs élèves</em>'],
    ['infos', 'Les informations exactes', '. Texte à reprendre mot pour mot : <em>« Samedi 13 mars, de 9 h à 13 h, dans la cour principale. Entrée libre. »</em>'],
    ['couleurs', 'Les couleurs', '. Couleurs de l\'école : <em>vert foncé et jaune</em>, fond clair'],
    ['format', 'Le format', '. Format <em>A4 vertical</em>, lisible à trois mètres, trois tailles de texte au plus'],
    ['limites', 'Les limites', '. <em>N\'invente ni chiffre, ni logo, ni slogan</em>, et ne montre aucun visage d\'enfant'],
  ];
  const t = A.toile({ ratio: (l) => (l < 520 ? 0.96 : 1.34), label: 'Affiche obtenue avec la consigne' });
  const etat = A.bascules({ titre: 'Précisez dans la consigne', options: MORCEAUX.map((m) => [m[0], m[1], false]), change: maj });
  const texte = A.el('div', 'demo-consigne', '', A.reglages);
  texte.setAttribute('aria-live', 'polite');
  const mes = A.mesures([['n', 'précisions données, sur 6']]);
  const dire = A.phrase();
  A.actions([['Tout préciser', () => { [...A.reglages.querySelectorAll('.segment button')].forEach((b) => { if (b.getAttribute('aria-pressed') === 'false') b.click(); }); }], ['Repartir de zéro', () => { [...A.reglages.querySelectorAll('.segment button')].forEach((b) => { if (b.getAttribute('aria-pressed') === 'true') b.click(); }); }]]);
  const k = {}; MORCEAUX.forEach((m) => { k[m[0]] = 0; });
  const glisse = A.animer((dt) => { let reste = false; Object.keys(k).forEach((q) => { const v = etat[q] ? 1 : 0; if (k[q] !== v) { k[q] = D.borne(k[q] + (v ? 1 : -1) * dt * 2.6, 0, 1); reste = true; } }); t.refaire(); return reste; });

  function maj(e, dernier) {
    const n = MORCEAUX.filter((m) => etat[m[0]]).length;
    texte.innerHTML = 'Fais une affiche' + MORCEAUX.filter((m) => etat[m[0]]).map((m) => (m[0] === dernier ? m[2] : m[2].replace(/<\/?em>/g, ''))).join('') + '.';
    mes('n', n);
    dire(!n ? '« Fais une affiche. » L\'outil remplit les vides : il invente un titre, une date, et même un slogan. <strong>Précisez.</strong>'
      : n === 6 ? '<strong>Cette affiche peut partir à l\'impression</strong>, après une dernière relecture par vous. Gardez la consigne : l\'an prochain, vous ne changerez que la date.'
        : !etat.limites ? 'Regardez le macaron : <strong>ce chiffre n\'existe pas</strong>. Un outil d\'IA ne laisse jamais un vide, il invente. Ajoutez des limites.'
          : !etat.infos ? 'La date et le lieu manquent toujours. <strong>Ce que vous ne dites pas, personne ne le devine.</strong>'
            : 'De mieux en mieux. Chaque précision retire une correction à faire ensuite.');
    if (A.calme) { Object.keys(k).forEach((q) => { k[q] = etat[q] ? 1 : 0; }); t.refaire(); } else glisse();
  }
  const mele = (a, b, p) => 'rgb(' + D.rvb(a).map((v, i) => Math.round(D.mel(v, D.rvb(b)[i], p))) + ')';
  t.dessin = (c, L, H) => {
    c.fillStyle = '#EEF2F7'; D.boite(c, 0, 0, L, H, 14); c.fill();
    const f = D.lisse(0, 1, k.format), m = H - 34, l = D.mel(Math.min(L - 40, m * 1.36), m * 0.707, f), h = D.mel(l / 1.36, m, f), x = (L - l) / 2, y = (H - h) / 2, u = Math.min(l, h * 0.86) / 300;
    const V = mele('#8C6BD8', '#0F6B45', k.couleurs), J = mele('#F08FC0', '#FFD61F', k.couleurs), F = mele('#3A2F63', '#FBFAF1', k.couleurs), T = mele('#FFFFFF', '#0B4B32', k.couleurs);
    c.save();
    c.shadowColor = 'rgba(10,27,51,.32)'; c.shadowBlur = 26; c.shadowOffsetY = 12; c.fillStyle = F; c.fillRect(x, y, l, h); c.shadowColor = 'transparent';
    c.beginPath(); c.rect(x, y, l, h); c.clip();
    /* illustration : formes vagues, puis l'ecole, ses palmiers et sa porte ouverte */
    const cx = x + l / 2, sol = y + h * D.mel(0.63, 0.66, f), o = k.objet;
    c.globalAlpha = 1 - o; [[0.18, 0.3, 74], [0.8, 0.24, 92], [0.62, 0.76, 66], [0.26, 0.82, 88], [0.92, 0.7, 52]].forEach((q, i) => { c.fillStyle = i % 2 ? V : J; c.globalAlpha = (1 - o) * 0.72; c.beginPath(); c.arc(x + q[0] * l, y + q[1] * h, q[2] * u, 0, 7); c.fill(); });
    c.globalAlpha = o;
    c.fillStyle = J; c.beginPath(); c.arc(cx, sol - 70 * u, 66 * u, 0, 7); c.fill();
    c.fillStyle = V; c.fillRect(x, sol, l, h);
    c.fillStyle = '#fff'; c.fillRect(cx - 72 * u, sol - 60 * u, 144 * u, 62 * u); c.fillStyle = T; c.beginPath(); c.moveTo(cx - 84 * u, sol - 58 * u); c.lineTo(cx, sol - 98 * u); c.lineTo(cx + 84 * u, sol - 58 * u); c.closePath(); c.fill();
    [-52, -30, 30, 52].forEach((d) => { c.fillStyle = mele('#8C6BD8', '#9ED0B8', k.couleurs); c.fillRect(cx + (d - 7) * u, sol - 44 * u, 14 * u, 17 * u); });
    c.fillStyle = J; c.fillRect(cx - 12 * u, sol - 38 * u, 24 * u, 40 * u); c.fillStyle = T; c.beginPath(); c.moveTo(cx - 12 * u, sol - 38 * u); c.lineTo(cx - 25 * u, sol - 33 * u); c.lineTo(cx - 25 * u, sol + 6 * u); c.lineTo(cx - 12 * u, sol + 2 * u); c.closePath(); c.fill();
    [-112, 112].forEach((d) => { const a = cx + d * u; c.strokeStyle = T; c.lineWidth = 6 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, sol + 2 * u); c.quadraticCurveTo(a + 5 * u, sol - 40 * u, a, sol - 82 * u); c.stroke(); c.lineWidth = 5 * u; c.strokeStyle = V; for (let i = 0; i < 6; i++) { const g = -Math.PI * i / 5; c.beginPath(); c.moveTo(a, sol - 82 * u); c.quadraticCurveTo(a + 22 * u * Math.cos(g), sol - 104 * u + 10 * u * Math.sin(g), a + 38 * u * Math.cos(g), sol - 74 * u + 20 * u * Math.sin(g)); c.stroke(); } });
    c.globalAlpha = 1;
    /* textes */
    const ligne = (s, yy, taille, encre, p, police, gras) => { if (p <= 0.01) return; c.globalAlpha = p; let z = taille * u; c.font = (gras || 400) + ' ' + z + 'px ' + police; const w = c.measureText(s).width; if (w > l - 26 * u) { z *= (l - 26 * u) / w; c.font = (gras || 400) + ' ' + z + 'px ' + police; } c.fillStyle = encre; c.textAlign = 'center'; c.fillText(s, cx, yy); c.globalAlpha = 1; };
    const yt = y + D.mel(h * 0.4, 58 * u, o);
    ligne('GRAND ÉVÉNEMENT', yt, 46, '#fff', 1 - o, D.TITRE); ligne('Portes ouvertes', yt, 54, T, o, D.TITRE);
    ligne('Ne manquez pas ça !', yt + 28 * u, 17, mele('#FFFFFF', '#0B4B32', k.couleurs), 1 - k.public, D.POLICE, 700);
    ligne('Venez découvrir l\'école avec votre enfant', yt + 28 * u, 17, T, k.public, D.POLICE, 700);
    const yi = y + h - 58 * u, fond = o > 0.5 ? '#FFFFFF' : '#fff';
    ligne('Date à venir · lieu à préciser', yi, 17, fond, 1 - k.infos, D.POLICE, 700);
    ligne('Samedi 13 mars, de 9 h à 13 h', yi - 4 * u, 27, mele('#FFFFFF', '#FFD61F', k.couleurs), k.infos, D.TITRE);
    ligne('Dans la cour principale. Entrée libre.', yi + 20 * u, 16, fond, k.infos, D.POLICE, 700);
    ligne('École Les Palmiers', y + h - 14 * u, 15, fond, o, D.POLICE, 700);
    /* ce que l'outil invente quand on ne le lui interdit pas */
    const s = 1 - D.lisse(0, 1, k.limites);
    if (s > 0.02) { c.save(); c.translate(x + l - 50 * u, y + D.mel(46, 118, o) * u); c.rotate(0.2 + (1 - s) * 1.4); c.scale(s, s); c.fillStyle = '#C2257F'; c.beginPath(); for (let i = 0; i < 28; i++) { const q = i % 2 ? 40 * u : 34 * u; c.lineTo(q * Math.cos(i * Math.PI / 14), q * Math.sin(i * Math.PI / 14)); } c.closePath(); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '400 ' + 26 * u + 'px ' + D.TITRE; c.fillText('100 %', 0, 1 * u); c.font = '700 ' + 11 * u + 'px ' + D.POLICE; c.fillText('de réussite !', 0, 16 * u); c.restore(); }
    c.restore();
  };
  maj();
});
