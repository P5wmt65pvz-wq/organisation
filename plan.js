/* Le cerveau, sans écran : planning du soir, rappels, phrase tapée, emploi du temps (.ics).
   Fonctions pures, essayées dans tests/plan.cjs. Les heures sont des minutes depuis minuit, les jours des « 2027-01-12 ». */
(function (racine) {
  const deux = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + deux(d.getMonth() + 1) + '-' + deux(d.getDate());
  const jourDe = s => { const [a, m, j] = s.split('-').map(Number); return new Date(a, m - 1, j, 12) };
  const plus = (s, n) => { const d = jourDe(s); d.setDate(d.getDate() + n); return iso(d) };
  const ecart = (a, b) => Math.round((jourDe(b) - jourDe(a)) / 864e5);
  const sem = s => (jourDe(s).getDay() + 6) % 7; // 0 = lundi
  const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const hm = m => { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + deux(m % 60) : '') };
  const hhmm = m => deux(Math.floor(m / 60)) + ':' + deux(m % 60);
  const min = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0) };
  const dure = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + deux(m % 60) : '');
  const quand = (s, auj) => { const n = ecart(auj, s); return n < 0 ? 'en retard' : n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n < 7 ? JOURS[sem(s)] : JOURS[sem(s)].slice(0, 3) + '. ' + jourDe(s).getDate() + ' ' + MOIS[jourDe(s).getMonth()] };

  const DEFAUT = () => ({ v: 1, nom: '', cours: [], dates: {}, plage: null, activites: [], taches: [], seances: [], vacances: '',
    regl: { semaine: 45, weekend: 60, debut: '17:30', debutWe: '10:00', repas: '19:30', sac: '20:30', dodo: '22:00' },
    rappels: { matin: true, fin: true, travail: true, sac: true, dodo: true }, jour: {}, envoyes: {} });

  /* ---------- ce qui est fixe un jour donné ---------- */
  const enVacances = (E, j) => !!E.vacances && j < E.vacances; // « vacances » = le jour de la reprise
  function coursDu(E, j) {
    if (enVacances(E, j)) return [];
    const l = E.plage && j >= E.plage[0] && j <= E.plage[1] ? (E.dates[j] || []) : E.cours.filter(c => c.j === sem(j));
    return l.slice().sort((a, b) => min(a.de) - min(b.de));
  }
  const activitesDu = (E, j) => E.activites.filter(c => c.j === sem(j)).sort((a, b) => min(a.de) - min(b.de));
  const reste = (E, t) => t.fait ? 0 : Math.max(0, t.duree - E.seances.filter(s => s.t === t.id).reduce((n, s) => n + s.min, 0));

  /* les moments libres de la journée pour travailler : après les cours, hors activités et repas, avant de dormir */
  function libres(E, j, des) {
    const R = E.regl, we = sem(j) > 4 || enVacances(E, j), c = coursDu(E, j), fin = c.length ? min(c[c.length - 1].a) + 30 : 0;
    let t = Math.max(min(we && !c.length ? R.debutWe : R.debut), fin, des || 0); const bout = min(R.dodo) - 30;
    const pris = [...activitesDu(E, j).map(a => [min(a.de), min(a.a)]), [min(R.repas), min(R.repas) + 45]].sort((a, b) => a[0] - b[0]), l = [];
    for (const [a, b] of pris) { if (b <= t) continue; if (a - t >= 15) l.push([t, Math.min(a, bout)]); t = Math.max(t, b) }
    if (bout - t >= 15) l.push([t, bout]); return l.filter(x => x[1] - x[0] >= 15);
  }
  const capacite = (E, j) => sem(j) > 4 || enVacances(E, j) ? E.regl.weekend : E.regl.semaine;

  /* ---------- le planning : { jour: [{t, min}] } + ce qui ne rentre pas ----------
     Un devoir va au plus tôt, avant la veille au soir. Un contrôle est coupé en séances étalées sur plusieurs jours, la dernière la veille :
     étaler et se tester sont les deux méthodes les mieux établies (Dunlosky 2013 ; Donoghue et Hattie 2021). */
  function planning(E, auj, mnt) {
    const place = {}, P = {}, serre = [], dispo = j => {
      if (place[j] !== undefined) return place[j];
      const faits = E.seances.filter(s => s.j === j).reduce((n, s) => n + s.min, 0), ouvert = libres(E, j, j === auj ? mnt : 0).reduce((n, x) => n + x[1] - x[0], 0);
      return place[j] = E.jour.j === j && E.jour.stop ? 0 : Math.max(0, Math.min(capacite(E, j) + (E.jour.j === j && E.jour.extra || 0) - faits, ouvert)) };
    const met = (j, t, m) => { const l = P[j] = P[j] || [], d = l.find(x => x.t === t.id); if (d) d.min += m; else l.push({ t: t.id, min: m }); place[j] = dispo(j) - m };
    const l = E.taches.filter(t => reste(E, t) > 0 && !(t.type === 'controle' && t.pour <= auj)).sort((a, b) => a.pour < b.pour ? -1 : a.pour > b.pour ? 1 : (a.type === 'controle') - (b.type === 'controle'));
    for (const t of l) {
      let m = reste(E, t); const bout = t.pour > auj ? plus(t.pour, -1) : auj, n = ecart(auj, bout) + 1, jours = Array.from({ length: Math.min(n, 60) }, (_, i) => plus(auj, i));
      if (t.type === 'controle' && t.pour > auj) {
        const deja = new Set(E.seances.filter(s => s.t === t.id && s.j === auj).map(s => s.j)), S = Math.max(1, Math.round(m / 25)), pris = new Set(), utiles = jours.slice(-10).filter(j => !deja.has(j));
        for (let i = 0; i < S && m > 0; i++) { // de la veille vers aujourd'hui, à intervalles réguliers
          const but = utiles.length - 1 - Math.round(i * utiles.length / S), part = i === S - 1 ? m : Math.min(m, Math.max(15, Math.round(m / (S - i) / 5) * 5));
          const j = utiles.map((x, k) => [Math.abs(k - but), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]).find(x => !pris.has(x) && dispo(x) >= Math.min(part, 15)); if (!j) break;
          const q = Math.min(part, dispo(j)); pris.add(j); met(j, t, q); m -= q }
      }
      for (const j of jours) { if (m <= 0) break; const q = Math.min(m, dispo(j)); if (q >= Math.min(10, m)) { met(j, t, q); m -= q } }
      if (m > 0) serre.push({ t: t.id, min: m });
    }
    return { jours: P, serre };
  }

  /* ---------- la journée, ligne par ligne ---------- */
  function journee(E, j, auj, mnt, P) {
    const l = [], R = E.regl, T = id => E.taches.find(t => t.id === id);
    for (const c of coursDu(E, j)) l.push({ k: 'cours', de: min(c.de), a: min(c.a), nom: c.nom || 'Cours', ou: c.ou });
    for (const c of activitesDu(E, j)) l.push({ k: 'activite', de: min(c.de), a: min(c.a), nom: c.nom });
    for (const s of E.seances.filter(s => s.j === j)) { const t = T(s.t); if (t) l.push({ k: 'travail', fait: true, de: s.de, a: s.de + s.min, min: s.min, t }) }
    let des = 0; if (j === auj) { const D = E.jour.j === j ? E.jour : {}, der = Math.max(0, ...E.seances.filter(s => s.j === j).map(s => s.de + s.min + 5)); des = Math.max(D.debut || 0, der) }
    const lib = libres(E, j, des), file = (P.jours[j] || []).map(x => ({ t: T(x.t), min: x.min })); let i = 0, t = lib[0] && lib[0][0];
    for (const x of file) { let m = x.min; // on remplit les trous ; au-delà de 50 min, une pause au milieu
      while (m > 0 && i < lib.length) { const place = lib[i][1] - t; if (place < Math.min(m, 10)) { i++; t = lib[i] && lib[i][0]; continue } const q = Math.min(m, place, m > 50 && m < 75 ? Math.ceil(m / 10) * 5 : 50); l.push({ k: 'travail', de: t, a: t + q, min: q, t: x.t }); m -= q; t += q + 5 } }
    if (!enVacances(E, plus(j, 1)) && coursDu(E, plus(j, 1)).length) l.push({ k: 'sac', de: min(R.sac), a: min(R.sac) + 5, nom: 'Prépare ton sac' });
    l.push({ k: 'dodo', de: min(R.dodo), a: min(R.dodo), nom: 'Dodo' });
    return l.sort((a, b) => a.de - b.de || a.a - b.a);
  }

  /* ---------- les rappels du jour, dits par le panda ---------- */
  const noms = l => { l = [...new Set(l)]; return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || '' };
  function rappels(E, j, l) {
    const r = [], A = E.rappels, c = l.filter(x => x.k === 'cours'), w = l.filter(x => x.k === 'travail' && !x.fait), dem = plus(j, 1), T = E.taches.filter(t => !t.fait), ctl = T.filter(t => t.type === 'controle');
    const tot = w.reduce((n, x) => n + x.min, 0), auj = ctl.filter(t => t.pour === j).map(t => t.mat);
    if (A.matin) { const h = c.length ? c[0].de - 45 : min(E.regl.debutWe) - 60;
      r.push({ k: 'matin', h: Math.max(330, h), titre: c.length ? 'Debout !' : 'Bien dormi ?', txt: auj.length ? `Contrôle aujourd’hui : ${noms(auj)}. Tu l’as préparé, respire.` : (c.length ? `Premier cours à ${hm(c[0].de)}. ` : 'Pas cours aujourd’hui. ') + (tot ? `Et ${dure(tot)} de travail à ${hm(w[0].de)}, pas plus.` : 'Rien à travailler. Profite.') }) }
    if (A.fin && c.length) r.push({ k: 'fin', h: c[c.length - 1].a + 5, titre: 'Fini les cours !', txt: w.length ? `Goûter d’abord. On s’y met à ${hm(w[0].de)}.` : 'Rien de prévu ce soir. Goûter, et c’est tout.' });
    if (A.travail) for (const x of w) r.push({ k: 'travail', h: x.de - 5, titre: x.t.mat + ' dans 5 minutes', txt: `${x.t.quoi || (x.t.type === 'controle' ? 'Révisions' : 'Devoirs')}, ${dure(x.min)}. Je t’attends.`, t: x.t.id });
    const sac = l.find(x => x.k === 'sac'); if (A.sac && sac) { const m = coursDu(E, dem).map(x => x.nom).filter(n => n && n !== 'Cours'), d = T.filter(t => t.pour === dem && t.type !== 'controle');
      r.push({ k: 'sac', h: sac.de, titre: 'Le sac pour demain', txt: (m.length ? noms(m) + '.' : 'Regarde ton emploi du temps.') + (d.length ? ` Pas encore coché : ${noms(d.map(t => t.mat))}.` : '') }) }
    if (A.dodo) r.push({ k: 'dodo', h: min(E.regl.dodo) - 15, titre: 'Bientôt dodo', txt: 'Pose le téléphone loin du lit. Moi, je dors déjà un peu.' });
    return r.sort((a, b) => a.h - b.h);
  }

  /* ---------- « contrôle de maths jeudi 1h » ---------- */
  const sansAcc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, "'");
  const MATIERES = [['Maths', 'mathematiques|mathematique|maths|math'], ['Français', 'francais'], ['Histoire-géo', 'histoire[- ]?geo(?:graphie)?|hist[- ]?geo|histoire|geographie|geo|hg'], ['Physique-chimie', 'physique[- ]?chimie|physique|chimie|pc'], ['SVT', 'svt|bio(?:logie)?'], ['Anglais', 'anglais'], ['Espagnol', 'espagnol'], ['Allemand', 'allemand'], ['Italien', 'italien'], ['Latin', 'latin'], ['Philo', 'philo(?:sophie)?'], ['SES', 'ses|economie|eco'], ['EMC', 'emc'], ['Techno', 'techno(?:logie)?'], ['SNT', 'snt'], ['NSI', 'nsi|info(?:rmatique)?'], ['HGGSP', 'hggsp'], ['HLP', 'hlp'], ['LLCE', 'llcer?'], ['Musique', 'musique'], ['Arts plastiques', 'arts? plastiques?|arts?'], ['EPS', 'eps|sport'], ['Enseignement scientifique', 'enseignement scientifique|ens\\.? sci(?:entifique)?']];
  function comprend(phrase, auj) {
    let s = ' ' + phrase.trim() + ' ', p = sansAcc(s); const o = { type: 'devoir', mat: '', quoi: '', pour: '', duree: 0 };
    if (p.length !== s.length) { s = s.normalize('NFC'); p = [...s].map(c => sansAcc(c)[0] || ' ').join('') } // les deux textes gardent la même longueur
    const coupe = (re, f) => { const m = re.exec(p); if (!m) return null; const v = f ? f(m) : m; if (v === null) return null; s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); p = p.slice(0, m.index) + ' ' + p.slice(m.index + m[0].length); return v };
    const B = "(?<![a-z0-9])", F = "(?![a-z0-9])", avant = "(?:(?:pour|avant|a rendre|le|la|ce|d'ici)\\s+)*";
    if (coupe(new RegExp(B + "(controles?|interros?|interrogations?|evals?|evaluations?|ds|dst|tests?|partiels?|examens?|bac blanc|brevet blanc)" + F + "(\\s+(?:de|d'|en|sur)(?=\\s|[a-z]))?"))) o.type = 'controle';
    const h = coupe(new RegExp(B + '(?:pendant |environ )?(\\d{1,2}) ?(?:h|heures?) ?(\\d{2})?' + F), m => +m[1] <= 6 ? +m[1] * 60 + (+m[2] || 0) : null) || coupe(new RegExp(B + '(?:pendant |environ )?(\\d{1,3}) ?(?:min|mn|minutes?)' + F), m => +m[1]); if (h) o.duree = Math.max(5, Math.min(360, h));
    const date = (j, m, a) => { let y = a || +auj.slice(0, 4), d = new Date(y, m - 1, j, 12); if (d.getMonth() !== m - 1 || d.getDate() !== j) return null; if (!a && iso(d) < auj) d = new Date(y + 1, m - 1, j, 12); return iso(d) };
    const MO = MOIS.map(sansAcc).map(x => x + (x.length > 4 ? '|' + x.slice(0, x === 'juillet' ? 5 : 4) : '')).join('|'), MI = x => MOIS.map(sansAcc).findIndex(m => m.startsWith(x));
    const J = JOURS.join('|');
    o.pour = coupe(new RegExp(B + avant + '(?:(?:' + J + ')\\s+)?(\\d{1,2})(?:er)?\\s+(' + MO + ')' + F), m => date(+m[1], MI(m[2]) + 1))
      || coupe(new RegExp(B + avant + '(?:(?:' + J + ')\\s+)?(\\d{1,2})/(\\d{1,2})(?:/(\\d{2,4}))?' + F), m => date(+m[1], +m[2], m[3] ? +(m[3].length < 4 ? '20' + m[3] : m[3]) : 0))
      || coupe(new RegExp(B + avant + 'apres[- ]demain' + F), () => plus(auj, 2)) || coupe(new RegExp(B + avant + 'demain' + F), () => plus(auj, 1)) || coupe(new RegExp(B + avant + "(?:aujourd'hui|ce soir)" + F), () => auj)
      || coupe(new RegExp(B + 'dans (\\d{1,2}) jours?' + F), m => plus(auj, +m[1])) || coupe(new RegExp(B + 'dans (\\d|une|deux) semaines?' + F), m => plus(auj, 7 * ({ une: 1, deux: 2 }[m[1]] || +m[1])))
      || coupe(new RegExp(B + avant + '(' + J + ')( prochain| en huit)?' + F), m => { let n = (JOURS.indexOf(m[1]) - sem(auj) + 7) % 7 || 7; if (m[2] === ' en huit') n += 7; return plus(auj, n) }) || '';
    let mieux = null; for (const [nom, re] of MATIERES) { const m = new RegExp(B + "(?:(?:de|d'|en)\\s*)?(" + re + ')' + F).exec(p); if (m && (!mieux || m.index < mieux.i)) mieux = { nom, i: m.index, n: m[0].length } }
    if (mieux) { o.mat = mieux.nom; s = s.slice(0, mieux.i) + ' ' + s.slice(mieux.i + mieux.n) }
    o.quoi = s.replace(/\s+/g, ' ').replace(/^[\s,:;.\-–]+|[\s,:;\-–]+$/g, '').replace(/^(?:sur|pour|de|en|le|la|les)$/i, '').trim(); if (o.quoi) o.quoi = o.quoi[0].toUpperCase() + o.quoi.slice(1);
    return o;
  }

  /* ---------- lire un emploi du temps .ics ---------- */
  function dateIcs(v, p) { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(v.trim()); if (!m || !m[4]) return null;
    if (m[7]) return new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])); return new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) }
  const net = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  function propre(s) { let n = net(s).split(/\s+-\s+|\s*[|\u2022]\s*/)[0].replace(/\s+/g, ' ').trim(); const q = sansAcc(n), M = MATIERES.find(([, re]) => new RegExp('^(?:' + re + ')$').test(q)); if (M) return M[0]; if (n.length > 4 && n === n.toUpperCase()) n = n[0] + n.slice(1).toLowerCase(); return n.slice(0, 40) || 'Cours' }
  function lisIcs(txt) {
    const L = txt.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n'), dates = {}; let v = null, n = 0;
    const ajoute = (d, f, v) => { if (iso(d) !== iso(f) || f <= d) return; const j = iso(d), c = { de: hhmm(d.getHours() * 60 + d.getMinutes()), a: hhmm(f.getHours() * 60 + f.getMinutes()), nom: propre(v.nom), ou: v.ou || '' }; (dates[j] = dates[j] || []).some(x => x.de === c.de && x.nom === c.nom) || (dates[j].push(c), n++) };
    for (const x of L) { if (x === 'BEGIN:VEVENT') { v = { nom: '', ex: [] }; continue } if (!v) continue;
      if (x === 'END:VEVENT') { const annule = /annul|absent|deplace/i.test(sansAcc(v.nom)) || v.st === 'CANCELLED'; if (v.d && v.f && !annule) { const r = v.rr && Object.fromEntries(v.rr.split(';').map(y => y.split('='))); if (r && r.FREQ === 'WEEKLY') { const pas = 7 * (+r.INTERVAL || 1), fin = r.UNTIL ? (dateIcs(r.UNTIL) || dateIcs(r.UNTIL + 'T235900')) : null, K = Math.min(+r.COUNT || 53, 53); for (let k = 0; k < K; k++) { const d = new Date(v.d), f = new Date(v.f); d.setDate(d.getDate() + k * pas); f.setDate(f.getDate() + k * pas); if (fin && d > fin) break; if (!v.ex.includes(+d)) ajoute(d, f, v) } } else ajoute(v.d, v.f, v) } v = null; continue }
      const i = x.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/); if (i < 0) continue; const k = x.slice(0, i).split(';')[0].toUpperCase(), val = x.slice(i + 1);
      if (k === 'DTSTART') v.d = dateIcs(val); else if (k === 'DTEND') v.f = dateIcs(val); else if (k === 'SUMMARY') v.nom = val; else if (k === 'LOCATION') v.ou = net(val).slice(0, 30); else if (k === 'STATUS') v.st = val; else if (k === 'RRULE') v.rr = val; else if (k === 'EXDATE') v.ex.push(...val.split(',').map(y => +dateIcs(y))) }
    const js = Object.keys(dates).sort(); return { dates, n, plage: js.length ? [js[0], js[js.length - 1]] : null };
  }

  /* ---------- mettre les rappels dans l'agenda du téléphone : ils sonnent même appli fermée, chaque semaine ---------- */
  function ecrisIcs(E, auj) {
    const R = E.regl, ev = [], J2 = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'], ech = s => s.replace(/([,;\\])/g, '\\$1'), plie = l => { const o = []; let c = ''; for (const ch of l) { if (new TextEncoder().encode(c + ch).length > 73) { o.push(c); c = ' ' } c += ch } o.push(c); return o.join('\r\n') };
    const pose = (id, h, jours, titre, txt) => { if (!jours.length) return; let d = auj; while (!jours.includes(sem(d))) d = plus(d, 1); const t = d.replace(/-/g, '') + 'T'; const e = Math.min(1439, h + 10);
      ev.push('BEGIN:VEVENT', `UID:pandodo-${id}@organisation`, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), `DTSTART:${t}${hhmm(h).replace(':', '')}00`, `DTEND:${t}${hhmm(e).replace(':', '')}00`, `RRULE:FREQ=WEEKLY;BYDAY=${jours.map(i => J2[i]).join(',')}`, 'SUMMARY:' + ech(titre), 'DESCRIPTION:' + ech(txt), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:' + ech(titre), 'END:VALARM', 'END:VEVENT') };
    const T7 = [0, 1, 2, 3, 4, 5, 6], type = i => { const l = E.cours.filter(c => c.j === i); if (l.length) return l; const k = Object.keys(E.dates).filter(j => sem(j) === i && j >= auj).sort()[0]; return k ? E.dates[k] : [] }, S = T7.map(type), par = f => { const g = {}; T7.forEach(i => { if (S[i].length) { const h = f(S[i]); (g[h] = g[h] || []).push(i) } }); return Object.entries(g) };
    const ecole = T7.filter(i => S[i].length), sans = T7.filter(i => !S[i].length);
    if (E.rappels.matin) par(l => Math.min(...l.map(c => min(c.de))) - 45).forEach(([h, j]) => pose('matin' + j[0], Math.max(330, +h), j, '🐼 Debout !', 'Ouvre Pandodo, je te montre ta journée.'));
    if (E.rappels.fin) par(l => Math.max(...l.map(c => min(c.a))) + 5).forEach(([h, j]) => pose('fin' + j[0], +h, j, '🐼 Fini les cours !', 'Goûter d’abord. On s’y met après.'));
    if (E.rappels.travail) { const g = {}; T7.forEach(i => { const f = S[i].length ? Math.max(...S[i].map(c => min(c.a))) + 30 : 0, h = S[i].length || i < 5 ? Math.max(min(R.debut), f) : min(R.debutWe); if ((i < 5 ? R.semaine : R.weekend) > 0) (g[h] = g[h] || []).push(i) }); Object.entries(g).forEach(([h, j]) => pose('travail' + j[0], +h, j, '🐼 On s’y met ?', 'Ouvre Pandodo : je t’ai préparé quoi faire.')) }
    if (E.rappels.sac) pose('sac', min(R.sac), ecole.map(i => (i + 6) % 7).sort(), '🐼 Le sac pour demain', 'Cahiers, trousse, et ce qu’il faut rendre.');
    if (E.rappels.dodo) pose('dodo', min(R.dodo) - 15, T7, '🐼 Bientôt dodo', 'Pose le téléphone loin du lit.');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pandodo//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Pandodo', ...ev, 'END:VCALENDAR'].map(plie).join('\r\n') + '\r\n';
  }

  racine.PLAN = { iso, jourDe, plus, ecart, sem, JOURS, MOIS, hm, hhmm, min, dure, quand, DEFAUT, enVacances, coursDu, activitesDu, reste, libres, planning, journee, rappels, comprend, MATIERES: MATIERES.map(m => m[0]), lisIcs, ecrisIcs };
  if (typeof module !== 'undefined') module.exports = racine.PLAN;
})(typeof window !== 'undefined' ? window : globalThis);
