/* Une requete qui se reecrit, une table qui repond. */
CSADemo.ajouter('sql', (A) => {
  'use strict';
  const D = CSADemo;
  const LIGNES = [['SD-01', 'latérite', 0, 6, 0.18], ['SD-01', 'schiste', 6, 21, 0.42], ['SD-01', 'quartz', 21, 24, 3.86], ['SD-02', 'latérite', 0, 8, 0.11], ['SD-02', 'schiste', 8, 30, 0.67], ['SD-02', 'quartz', 30, 34, 5.12], ['SD-02', 'granite', 34, 60, 0.05],
    ['SD-03', 'schiste', 4, 19, 1.24], ['SD-03', 'quartz', 19, 21, 2.07], ['SD-03', 'granite', 21, 55, 0.09], ['SD-04', 'latérite', 0, 7, 0.94], ['SD-04', 'schiste', 7, 40, 0.31], ['SD-04', 'quartz', 40, 43, 1.58]].map((l, i) => ({ i, sondage: l[0], roche: l[1], de: l[2], a: l[3], or: l[4] }));
  const vue = A.choix({ titre: 'Question posée', valeur: 'lignes', options: [['lignes', 'Quels intervalles ?'], ['resume', 'Quel sondage est le meilleur ?'], ['controle', 'Y a-t-il des trous dans les données ?']], change: maj });
  const teneur = A.curseur({ titre: 'Teneur minimale', min: 0, max: 5, pas: 0.1, valeur: 1, format: (v) => D.nombre(v, 1) + ' <small>g/t</small>', change: maj });
  const roche = A.choix({ titre: 'Roche', valeur: '', options: [['', 'Toutes'], ['quartz', 'Quartz'], ['schiste', 'Schiste'], ['latérite', 'Latérite'], ['granite', 'Granite']], change: maj });
  const ordre = A.choix({ titre: 'Trier par', valeur: 'or', options: [['or', 'Teneur'], ['de', 'Profondeur']], change: maj });
  const dire = A.phrase();
  const script = A.code(A.scene);
  const boite = A.el('div', 'demo-table', '', A.scene);
  boite.tabIndex = 0;
  boite.setAttribute('role', 'region');
  boite.setAttribute('aria-label', 'Résultat de la requête');
  const garde = (l) => l.or >= teneur.valeur - 1e-9 && (!roche.valeur || l.roche === roche.valeur);

  function ecrire() {
    const ou = 'WHERE';
    const cond = '<b>' + ou + '</b> or_gt &gt;= <em>' + teneur.valeur.toFixed(1) + '</em>' + (roche.valeur ? '\n  <b>AND</b> roche = <em>\'' + roche.valeur + '\'</em>' : '');
    script({
      lignes: '<b>SELECT</b> sondage, roche,\n  de_m, a_m, or_gt\n<b>FROM</b> analyses\n' + cond + '\n<b>ORDER BY</b> ' + (ordre.valeur === 'or' ? 'or_gt <b>DESC</b>' : 'de_m') + ';',
      resume: '<b>SELECT</b> sondage, <b>COUNT</b>(*) <b>AS</b> intervalles,\n  <b>SUM</b>(a_m - de_m) <b>AS</b> longueur_m,\n  <b>MAX</b>(or_gt) <b>AS</b> or_max\n<b>FROM</b> analyses\n' + cond + '\n<b>GROUP BY</b> sondage\n<b>ORDER BY</b> or_max <b>DESC</b>;',
      controle: '<b>SELECT</b> sondage, <b>MIN</b>(de_m) <b>AS</b> premier_metre\n<b>FROM</b> analyses\n<b>GROUP BY</b> sondage\n<b>HAVING</b> <b>MIN</b>(de_m) &gt; <em>0</em>;',
    }[vue.valeur]);
  }
  function table() {
    if (vue.valeur === 'lignes') {
      const l = [...LIGNES].sort((x, y) => (garde(y) - garde(x)) || (ordre.valeur === 'or' ? y.or - x.or : x.de - y.de) || x.i - y.i);
      return ['<tr><th>sondage</th><th class="gauche">roche</th><th>de_m</th><th>a_m</th><th>or_gt</th></tr>', l.map((x) => ['l' + x.i, '<td>' + x.sondage + '</td><td class="gauche">' + x.roche + '</td><td>' + x.de + '</td><td>' + x.a + '</td><td>' + D.nombre(x.or, 2) + '</td>', !garde(x)])];
    }
    if (vue.valeur === 'resume') {
      const s = {}; LIGNES.filter(garde).forEach((x) => { const q = s[x.sondage] = s[x.sondage] || { n: 0, m: 0, o: 0 }; q.n++; q.m += x.a - x.de; q.o = Math.max(q.o, x.or); });
      return ['<tr><th>sondage</th><th>intervalles</th><th>longueur_m</th><th>or_max</th></tr>', Object.keys(s).sort((x, y) => s[y].o - s[x].o).map((k) => [k, '<td>' + k + '</td><td>' + s[k].n + '</td><td>' + s[k].m + '</td><td>' + D.nombre(s[k].o, 2) + '</td>', false])];
    }
    const p = {}; LIGNES.forEach((x) => { p[x.sondage] = Math.min(p[x.sondage] === undefined ? 1e9 : p[x.sondage], x.de); });
    return ['<tr><th>sondage</th><th>premier_metre</th></tr>', Object.keys(p).filter((k) => p[k] > 0).map((k) => [k, '<td>' + k + '</td><td>' + p[k] + '</td>', false])];
  }
  let avant = '';
  function maj() {
    const v = vue.valeur, n = LIGNES.filter(garde).length;
    teneur.bloc.hidden = roche.bloc.hidden = v === 'controle';
    ordre.bloc.hidden = v !== 'lignes';
    ecrire();
    const [tete, corps] = table(), places = {};
    /* les lignes glissent vers leur nouvelle place */
    if (avant === v) boite.querySelectorAll('tr[data-k]').forEach((e) => { places[e.dataset.k] = e.offsetTop; });
    boite.innerHTML = '<table><thead>' + tete + '</thead><tbody>' + corps.map((q) => '<tr data-k="' + q[0] + '"' + (q[2] ? ' class="sorti"' : '') + '>' + q[1] + '</tr>').join('') + '</tbody></table>' + (corps.length ? '' : '<p>Aucune ligne ne répond à ces conditions.</p>');
    if (avant === v && !A.calme) boite.querySelectorAll('tr[data-k]').forEach((e) => { const d = places[e.dataset.k] === undefined ? 0 : places[e.dataset.k] - e.offsetTop; if (d) e.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }); });
    avant = v;
    dire(v === 'controle' ? '<strong>SD-03 commence à 4 m.</strong> Les quatre premiers mètres manquent : personne ne l\'aurait vu en faisant défiler un tableur.'
      : v === 'resume' ? 'Une ligne par sondage au lieu de treize : <strong>la base résume, vous décidez</strong>.'
        : !n ? 'Aucun intervalle ne répond. <strong>Baissez la teneur</strong> ou élargissez les roches.'
          : '<strong>' + n + ' intervalle' + (n > 1 ? 's' : '') + ' sur ' + LIGNES.length + '</strong> répond' + (n > 1 ? 'ent' : '') + ' à la question. Les autres restent dans la base : rien n\'est effacé.');
  }
  maj();
});
