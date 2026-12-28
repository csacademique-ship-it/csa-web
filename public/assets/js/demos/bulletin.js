/* Un bulletin relie a ses notes : moyenne, rang, mention, sans recopie. */
CSADemo.ajouter('bulletin', (A) => {
  'use strict';
  const D = CSADemo, MATIERES = ['Mathématiques', 'Français', 'Anglais', 'Physique', 'SVT', 'Histoire'], coef = [4, 4, 3, 3, 3, 2], ELEVES = ['Élève A', 'Élève B', 'Élève C', 'Élève D', 'Élève E'];
  const notes = [[11, 13.5, 12, 9, 14, 12.5], [15, 12, 11, 16, 13, 14], [8, 10.5, 13, 9.5, 11, 12], [17, 14, 15.5, 16, 15, 13], [9.5, 12, 8, 11, 10, 15]];
  let qui = 0;
  const moyenne = (n) => { let s = 0, c = 0; n.forEach((v, i) => { s += v * coef[i]; c += coef[i]; }); return c ? s / c : 0; };
  const arrondi = (v) => Math.round(v * 100) / 100;
  const mention = (m) => (m >= 16 ? 'Très bien' : m >= 14 ? 'Bien' : m >= 12 ? 'Assez bien' : m >= 10 ? 'Passable' : 'Insuffisant');

  const choix = A.choix({ titre: 'Bulletin de', valeur: 0, options: ELEVES.map((e, i) => [i, e]), parent: A.scene, change: (v) => { qui = v; remplir(); maj(); } });
  choix.bloc.style.marginBottom = '14px';
  const boite = A.el('div', 'demo-table', '', A.scene);
  boite.innerHTML = '<table><thead><tr><th>Matière</th><th>Coef.</th><th>Note /20</th><th>Points</th></tr></thead><tbody>'
    + MATIERES.map((m, i) => '<tr><td>' + m + '</td><td><input class="demo-champ" type="number" min="0" max="9" step="1" inputmode="numeric" data-c="' + i + '" aria-label="Coefficient, ' + m + '"></td><td><input class="demo-champ" type="number" min="0" max="20" step="0.25" inputmode="decimal" data-n="' + i + '" aria-label="Note, ' + m + '"></td><td data-p="' + i + '"></td></tr>').join('')
    + '</tbody></table>';
  const script = A.code(A.scene);
  const mes = A.mesures([['m', 'moyenne sur 20'], ['r', 'rang dans la classe'], ['a', 'mention']]);
  const dire = A.phrase();
  A.el('p', 'segment-titre', '<strong>Classement, recalculé à chaque frappe</strong>', A.reglages);
  const t = A.toile({ ratio: 2.1, min: 196, parent: A.el('div', '', null, A.reglages), label: 'Moyennes des cinq élèves, de la plus haute à la plus basse' });
  A.actions([['Remettre les notes', () => { notes[qui] = depart[qui].slice(); depart.coef.forEach((v, i) => { coef[i] = v; }); remplir(); maj(); }]]);
  const depart = notes.map((n) => n.slice()); depart.coef = coef.slice();
  const pos = ELEVES.map((_, i) => ({ y: i, m: moyenne(notes[i]) }));
  let rangs = [];

  function remplir() {
    boite.querySelectorAll('[data-n]').forEach((e) => { e.value = notes[qui][+e.dataset.n]; });
    boite.querySelectorAll('[data-c]').forEach((e) => { e.value = coef[+e.dataset.c]; });
  }
  boite.addEventListener('input', (e) => {
    const x = e.target, v = parseFloat(String(x.value).replace(',', '.'));
    if (x.dataset.n !== undefined) notes[qui][+x.dataset.n] = D.borne(isNaN(v) ? 0 : v, 0, 20);
    if (x.dataset.c !== undefined) coef[+x.dataset.c] = D.borne(isNaN(v) ? 0 : Math.round(v), 0, 9);
    maj();
  });
  boite.addEventListener('change', remplir);
  const glisse = A.animer((dt) => { let reste = false; pos.forEach((p, i) => { const y = rangs[i] - 1, m = moyenne(notes[i]), k = Math.min(1, dt * 9); p.y += (y - p.y) * k; p.m += (m - p.m) * k; if (Math.abs(y - p.y) > 0.01 || Math.abs(m - p.m) > 0.01) reste = true; }); t.refaire(); return reste; });

  function maj() {
    const m = notes.map((n) => arrondi(moyenne(n))), ici = m[qui], ordre = [...m.keys()].sort((a, b) => m[b] - m[a] || a - b);
    rangs = m.map((_, i) => ordre.indexOf(i) + 1);
    const rang = m.filter((v) => v > ici).length + 1;
    notes[qui].forEach((v, i) => { boite.querySelector('[data-p="' + i + '"]').textContent = D.nombre(v * coef[i], Number.isInteger(v * coef[i]) ? 0 : 2); });
    mes('m', D.nombre(ici, 2));
    mes('r', rang + '<small>' + (rang === 1 ? 'er' : 'e') + '</small>');
    mes('a', '<span style="font-size:.74em">' + mention(ici) + '</span>');
    script('<i>Moyenne</i>  =ARRONDI(<b>SOMMEPROD</b>(coef;notes)/<b>SOMME</b>(coef);2)\n<i>Rang</i>     =<b>RANG</b>(moyenne;classe)\n<i>Mention</i>  =<b>SI</b>(moyenne>=16;<em>"Très bien"</em>;<b>SI</b>(moyenne>=14;…))'.replace(/>=/g, '&gt;='));
    dire(ici >= 10 ? 'Changez une seule note : <strong>la moyenne, le rang et la mention suivent</strong>, pour cet élève comme pour toute la classe.' : 'Moyenne sous 10. Le classeur peut le signaler tout seul à l\'équipe, <strong>avant le conseil de classe</strong>.');
    if (A.calme) { pos.forEach((p, i) => { p.y = rangs[i] - 1; p.m = m[i]; }); t.refaire(); } else glisse();
  }
  t.dessin = (c, L, H) => {
    const e = H / 5, G = 74, X = (v) => (L - G - 58) * v / 20;
    pos.forEach((p, i) => {
      const y = p.y * e + 4, h = e - 10;
      c.fillStyle = '#EFF2F8'; D.boite(c, G, y, L - G - 58, h, 7); c.fill();
      c.fillStyle = i === qui ? (A.cf || '#4B1C7A') : A.cl; D.boite(c, G, y, Math.max(8, X(p.m)), h, 7); c.fill();
      D.ecrit(c, ELEVES[i], G - 10, y + h / 2 + 5, { align: 'right', cerne: null, gras: i === qui ? 700 : 400 });
      D.ecrit(c, D.nombre(p.m, 2), L - 50, y + h / 2 + 5, { cerne: null, gras: i === qui ? 700 : 400, taille: 15 });
    });
    c.strokeStyle = 'rgba(13,43,107,.45)'; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(G + X(10), 0); c.lineTo(G + X(10), H); c.stroke(); c.setLineDash([]);
  };
  remplir();
  maj();
});
