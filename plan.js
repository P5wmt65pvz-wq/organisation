/* Le cerveau, sans écran : la journée à partir de l'emploi du temps (trajets et préparation compris), les rappels,
   la phrase tapée, le .ics et ce qui change dedans. Fonctions pures, essayées dans tests/plan.cjs.
   Les heures sont des minutes depuis minuit, les jours des « 2027-01-12 ». */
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
  const quand = (s, auj) => { const n = ecart(auj, s); return n < 0 ? 'en retard' : n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n < 7 ? JOURS[sem(s)] : JOURS[sem(s)].slice(0, 3) + '. ' + (jourDe(s).getDate() === 1 ? '1er' : jourDe(s).getDate()) + ' ' + MOIS[jourDe(s).getMonth()] };

  const DEFAUT = () => ({ v: 2, nom: '', cours: [], dates: {}, annules: {}, plage: null, lien: '', maj: 0, nouveau: [], activites: [], notes: [], zone: '', moy: { l: [], exam: 'brevet', vise: 14 }, vacances: '', semA: '', bus: null, fixe: null, deux: null, potes: [], fiches: [], style: { panda: true, anim: true, vibre: true, accent: '', theme: '', teinte: '', carte: '', fond: '', police: '', verre: false, unico: false, mat: {} }, routes: {}, pret: false,
    regl: { prep: 45, trajet: 20, avance: 5, trajets: {}, midi: false, sac: '20:30', dodo: '22:00', nuit: 0, soir: '19:00', phrase: '07:00', tot: 5, examen: 30 }, rappels: { reveil: true, depart: true, activite: true, libre: true, sac: false, dodo: false, soir: false, cours: false, phrase: false, meteo: true, silence: true, pastille: true },
    reveil: { off: false, mode: 'auto', fixe: '07:00', libre: '', sauf: [], fois: 2, pause: 5, son: 'foret', monte: true, mission: '', niveau: 1, encore: false, musique: null }, sautes: {}, temps: {}, envoyes: {}, tenue: {}, epreuves: {}, avenir: { classe: '', voeux: [] },
    absences: [], cantine: { jours: [], lundi: '' }, signe: '', jeu: { niveau: '6e', chrono: true, records: {}, defi: {} },
    caches: [], duree: {}, boulot: {}, defis: [], ville: null, large: {}, vuTemps: 0, resto: null });

  /* ---------- ce qui est fixe un jour donné ---------- */
  const enVacances = (E, j) => !!E.vacances && j < E.vacances; // « vacances » = le jour de la reprise, réglé à la main
  /* vacances de métropole : [dernier jour de cours, jour de la reprise]. Source : service-public.gouv.fr/particuliers/vosdroits/F31952 (page vérifiée le 2 septembre 2026).
     À compléter chaque année. La rentrée 2028 n'est pas annoncée : l'été 2028 s'arrête ici au 31 août. */
  const VACANCES = {
    tous: [['2026-10-17', '2026-11-02'], ['2026-12-19', '2027-01-04'], ['2027-07-03', '2027-09-02'], ['2027-10-23', '2027-11-08'], ['2027-12-18', '2028-01-03'], ['2028-07-04', '2028-09-01']],
    A: [['2027-02-13', '2027-03-01'], ['2027-04-10', '2027-04-26'], ['2028-02-19', '2028-03-06'], ['2028-04-22', '2028-05-09']],
    B: [['2027-02-20', '2027-03-08'], ['2027-04-17', '2027-05-03'], ['2028-02-05', '2028-02-21'], ['2028-04-08', '2028-04-24']],
    C: [['2027-02-06', '2027-02-22'], ['2027-04-03', '2027-04-19'], ['2028-02-12', '2028-02-28'], ['2028-04-15', '2028-05-02']] };
  const PONTS = ['2027-05-07', '2028-05-26', '2028-05-27'], ACADEMIES = { A: 'Besançon, Bordeaux, Clermont-Ferrand, Dijon, Grenoble, Limoges, Lyon, Poitiers', B: 'Aix-Marseille, Amiens, Lille, Nancy-Metz, Nantes, Nice, Normandie, Orléans-Tours, Reims, Rennes, Strasbourg', C: 'Créteil, Montpellier, Paris, Toulouse, Versailles' };
  const periodes = zone => zone === 'non' ? [] : [...VACANCES.tous, ...(VACANCES[zone] && zone !== 'tous' ? VACANCES[zone] : [])].sort((a, b) => a[0] < b[0] ? -1 : 1);
  const paques = a => { const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), k = i - (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, m = 3 + Math.floor((k + 40) / 44); return iso(new Date(a, m - 1, k + 28 - 31 * Math.floor(m / 4))) };
  const ferie = j => { const p = paques(+j.slice(0, 4)); return ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].includes(j.slice(5)) || [1, 39, 50].some(n => plus(p, n) === j) };
  /* pourquoi il n'y a pas cours ce jour-là. Un calendrier importé qui couvre ce jour a toujours raison */
  function conge(E, j) {
    if (enVacances(E, j)) return { nom: 'Vacances', reprise: E.vacances }; if (E.plage && j >= E.plage[0] && j <= E.plage[1]) return null;
    const v = periodes(E.zone).find(([d, r]) => j > d && j < r); return v ? { nom: 'Vacances', reprise: v[1] } : ferie(j) ? { nom: 'Jour férié' } : PONTS.includes(j) && E.zone !== 'non' ? { nom: 'Pont' } : null;
  }
  const lundi = j => plus(j, -sem(j));
  /* l'année scolaire où l'on est, d'août à août : on s'y promène, pas au-delà */
  const annee = auj => { const n = +auj.slice(0, 4) - (auj.slice(5) < '08-01' ? 1 : 0); return [n + '-08-01', n + 1 + '-08-31'] };
  const lettre = (E, j) => !E.semA ? '' : Math.round(ecart(E.semA, lundi(j)) / 7) % 2 ? 'B' : 'A'; // semA = un lundi de semaine A
  const trie = l => l.slice().sort((a, b) => min(a.de) - min(b.de));
  const cleCours = c => c.de + '|' + c.nom, tousCours = (E, j) => coursDu({ ...E, sautes: null }, j), sautesDu = (E, j) => (E.sautes || {})[j] ? tousCours(E, j).filter(c => E.sautes[j].includes(cleCours(c))) : [];
  /* un cours qui n'est pas pour moi (option, autre groupe, colle) : caché partout, ou seulement à ce créneau */
  const cache = (E, j, c) => (E.caches || []).some(x => x.nom === c.nom && (x.j === undefined || x.j === sem(j) && x.de === c.de));
  /* un jour d'épreuve (brevet, bac, partiels) : elle passe avant les cours. { jour: [{ k, nom, de, a, ou, seul, conv }] } ; seul : aucun autre cours ce jour-là ; conv : il faut sa convocation. Sinon, seuls les cours qui tombent en même temps s'effacent */
  const epreuvesDu = (E, j) => (E.epreuves || {})[j] || [];
  /* « large » : partir plus tôt un jour précis (neige, verglas). Ces minutes se posent sur le premier cours ; l'avance, le réveil, le bus et les alertes suivent */
  const coursDu = (E, j) => { const l = tousDu(E, j), n = (E.large || {})[j]; return n && l.length ? [{ ...l[0], large: n }, ...l.slice(1)] : l };
  function tousDu(E, j) {
    const x = epreuvesDu(E, j); if (!x.length) return ordinaires(E, j);
    return trie([...x.map(e => ({ de: e.de, a: e.a, nom: e.nom, ou: e.ou || '', ep: e.k })), ...(x.some(e => e.seul) ? [] : ordinaires(E, j).filter(c => !x.some(e => min(c.de) < min(e.a) && min(e.de) < min(c.a))))]);
  }
  function ordinaires(E, j) {
    if (conge(E, j)) return []; const x = (E.sautes || {})[j]; if (x && x.length) return tousCours(E, j).filter(c => !x.includes(cleCours(c)));
    const sur = E.plage && j >= E.plage[0] && j <= E.plage[1], R = E.secours && E.plage && j > E.plage[1] ? E.secours : E /* le lien ne se lit plus et son dernier jour est passé : la semaine habituelle */, L = lettre(R, j), l = sur ? E.dates[j] || [] : R.cours.filter(c => c.j === sem(j) && (!c.s || !L || c.s === L));
    return trie(E.caches && E.caches.length ? l.filter(c => !cache(E, j, c)) : l);
  }
  /* les prochaines fois qu'on a cette matière, à partir d'un jour (non compris) */
  function prochains(E, nom, j, n = 3) { const l = []; for (let i = 1; i < 60 && l.length < n; i++) for (const c of coursDu(E, plus(j, i))) if (c.nom === nom && l.length < n) l.push({ ...c, jour: plus(j, i) }); return l }
  /* minutes entre le départ et le premier cours : le temps habituel, ou l'itinéraire du jour trouvé par trajet.js (routes[jour]) */
  /* l'avance qu'on prend sur le premier cours ; plus grande quand la journée commence par une épreuve */
  const marge = (E, c) => { const a = c && c.ep ? Math.max(E.regl.avance || 0, E.regl.examen ?? 30) : E.regl.avance || 0, p = porte(E, c); return (!p ? a : p.cale === 'ouvre' && !c.ep ? p.avant : Math.max(a, p.avant)) + (c && c.large || 0) }, avanceDu = (E, j) => marge(E, coursDu(E, j)[0]);
  /* le portail : arriver avant qu'il ferme, ou pile quand il ouvre. Il ne compte que pour la première heure du matin : celui qui commence à 10 h n'est pas concerné */
  function porte(E, c) { const p = E.portail; if (!p || !c) return null; const ouvre = p.cale === 'ouvre', h = min(ouvre ? p.ouvre : p.ferme), avant = min(c.de) - h; return avant >= 0 && avant <= (ouvre ? 45 : 30) ? { h, avant, cale: ouvre ? 'ouvre' : 'ferme' } : null }
  /* l'autre maison : une semaine sur deux (« ref » = un lundi là-bas) ou certains jours (« jours ») ; « sauf » : les jours échangés, un par un */
  const autreMaison = (E, j) => { const D = E.deux; if (!D) return false; const la = D.jours ? D.jours.includes(sem(j)) : Math.abs(Math.round(ecart(D.ref, lundi(j)) / 7)) % 2 === 0; return la !== (D.sauf || []).includes(j) };
  const trajetDu = (E, j) => autreMaison(E, j) ? E.deux.trajet : E.fixe ? E.fixe.marche + E.fixe.route : !E.bus && (E.regl.trajets || {})[sem(j)] != null ? E.regl.trajets[sem(j)] : E.regl.trajet;
  /* le bus à heures fixes : le dernier passage qui arrive à temps, sans attendre trop longtemps devant les cours (le car de 7 h ne sert à rien pour un cours à 14 h) */
  const ATTENTE = 120;
  const busH = (E, j) => ((E.fixe.jours || {})[sem(j)] || E.fixe.h).map(min); // certains jours ont leurs propres horaires
  function fixeDu(E, j) {
    if (!E.fixe || autreMaison(E, j)) return null; const c = coursDu(E, j)[0]; if (!c) return null; const { marche, route, attente = ATTENTE } = E.fixe, la = min(c.de) - marge(E, c), h = busH(E, j).filter(h => h + route <= la && la - h - route <= attente).sort((a, b) => b - a)[0];
    return h === undefined || h < marche ? null : { h, dep: h - marche, arr: h + route };
  }
  /* un bus qui fait attendre longtemps devant les cours, et donc lever tôt : combien, et ce que donnerait le suivant. « reste » = l'avance qu'il laisserait, null s'il arrive trop tard ou s'il n'y en a plus */
  function busApres(E, j) {
    const f = !routeDu(E, j) && fixeDu(E, j), c = f && coursDu(E, j)[0], p = f && porte(E, c); if (!f || c.ep || p && p.cale === 'ouvre') return null;
    const de = min(c.de), attend = de - f.arr; if (attend < marge(E, c) + 10) return null; const h = busH(E, j).filter(h => h > f.h).sort((a, b) => a - b)[0], reste = h === undefined ? -1 : de - h - E.fixe.route - (c.large || 0);
    return { attend, h: h ?? null, reste: reste < (p ? p.avant : 0) ? null : reste };
  }
  const routeDu = (E, j) => { const r = !autreMaison(E, j) && E.bus && E.routes && E.routes[j], c = r && r.dep && coursDu(E, j)[0]; return c && c.de === r.cible && (r.marge === undefined || r.marge === marge(E, c)) ? r : null };
  const allerDu = (E, j) => { const r = routeDu(E, j); if (r) return min(r.cible) - min(r.dep); const f = fixeDu(E, j); return f ? min(coursDu(E, j)[0].de) - f.dep : trajetDu(E, j) + avanceDu(E, j) };
  const activitesDu = (E, j) => trie(E.activites.filter(c => c.date ? c.date === j : c.j === sem(j)));
  /* Il est parti, et son premier cours saute : on ne le fait pas repartir. E.deja garde le matin tel qu'il s'est passé : { j, debout, pars, arrive, de }, « de » étant l'heure du cours qu'il croyait avoir ; { j, non } : il dit être encore chez lui */
  const deja = (E, j) => E.deja && E.deja.j === j && !E.deja.non ? E.deja : null;
  /* à appeler après chaque changement, avec le calcul d'avant */
  function partiAvant(E, j, m, c) {
    if (!c || c.j !== j || deja(E, j) || m < c.pars && !(E.matins && E.matins.dernier === j)) return; const b = coursDu(E, j)[0];
    if (!b || min(b.de) > c.cours) E.deja = { j, debout: c.debout, pars: c.pars, arrive: c.arrive, de: c.cours };
  }
  /* les cours tombés avant le premier qui reste : la raison d'un départ plus tardif */
  const tombes = (E, j) => { const c = coursDu(E, j)[0]; return c ? trie([...(E.annules || {})[j] || [], ...sautesDu(E, j)].filter(x => min(x.de) < min(c.de))) : [] };

  /* ---------- la journée, ligne par ligne ----------
     Le temps libre est ce qui reste vraiment : une fois rentré, et avant de devoir se préparer pour la suite.
     Si on n'a pas le temps de repasser par la maison entre deux choses, on y va directement (« direct »). */
  const LIBRE = 20;
  function journee(E, j) {
    const l = [], R = E.regl, c = coursDu(E, j).map(x => ({ k: 'cours', de: min(x.de), a: min(x.a), nom: x.nom || 'Cours', ou: x.ou, ...(x.ep ? { ep: x.ep } : {}) })), acts = activitesDu(E, j), dodo = dodoDu(E, j), S = [], T = trajetDu(E, j), dj = deja(E, j);
    if (c.length) S.push({ ecole: 1, nom: 'les cours', de: c[0].de, a: Math.max(...c.map(x => x.a)), trajet: dj ? 0 : allerDu(E, j), rentre: T, prep: dj ? 0 : R.prep });
    for (const a of acts) S.push({ nom: a.nom, de: min(a.de), a: min(a.a), trajet: a.trajet || 0, rentre: a.trajet || 0, prep: a.prep || 0, ref: a });
    S.sort((a, b) => a.de - b.de); l.push(...c);
    for (let i = 1; i < c.length; i++) { const de = c[i - 1].a, a = c[i].de, midi = de >= 660 && de <= 810, dep = a - T - marge(E, c[i]);
      if (R.midi && midi && dep - de - T >= LIBRE && !acts.some(x => min(x.de) < a && de < min(x.a))) l.push({ k: 'trajet', midi: 1, retour: 1, de, a: de + T, nom: 'Retour' }, { k: 'libre', midi: 1, de: de + T, a: dep, nom: 'Midi à la maison' }, { k: 'trajet', midi: 1, de: dep, a, nom: 'Départ pour les cours' });
      else if (a - de >= 30) l.push({ k: 'libre', ecole: 1, de, a, nom: midi ? 'Pause de midi' : 'Trou' }) }
    let libre = c.length && S[0].ecole ? null : 540, avant = null; // un jour sans cours, la journée commence à 9 h
    for (const s of S) {
      const pris = !s.ecole && c.find(x => x.de < s.a && s.de < x.a), dedans = avant && s.de < avant.a;
      const retour = avant ? avant.a + avant.rentre : 0, direct = !!avant && !dedans && s.de - s.trajet - s.prep < retour + LIBRE;
      const dep = s.de - s.trajet, prep = dep - s.prep;
      if (avant && !direct && !dedans && avant.rentre) l.push({ k: 'trajet', retour: 1, de: avant.a, a: retour, nom: 'Retour' });
      if (!dedans && !direct) { const de = avant ? retour : libre; if (de !== null && prep - de >= LIBRE) l.push({ k: 'libre', de, a: prep, nom: 'Temps libre' });
        if (s.prep) l.push({ k: 'prep', matin: s.ecole && !avant, de: prep, a: dep, nom: s.ecole && !avant ? 'Debout' : 'Je me prépare', pour: s.nom });
        if (s.trajet) l.push({ k: 'trajet', de: dep, a: s.de, nom: 'Départ pour ' + s.nom }) }
      else if (direct && s.trajet) l.push({ k: 'trajet', direct: 1, de: Math.max(avant.a, dep), a: s.de, nom: 'Départ pour ' + s.nom });
      if (!s.ecole) l.push({ k: 'activite', de: s.de, a: s.a, nom: s.nom, ref: s.ref, direct, souci: pris ? 'en même temps que ' + pris.nom : dedans && !avant.ecole ? 'en même temps que ' + avant.nom : direct && avant.a + s.trajet > s.de ? 'pas le temps d’y aller' : '' });
      if (!dedans || s.a > avant.a) avant = s;
    }
    if (avant && avant.rentre) l.push({ k: 'trajet', retour: 1, de: avant.a, a: avant.a + avant.rentre, nom: 'Retour' });
    const de = avant ? avant.a + avant.rentre : 540; if (dodo - de >= LIBRE) l.push({ k: 'libre', soir: 1, de, a: dodo, nom: 'Temps libre' });
    /* « ech » : une date à ne pas rater. Le rappel revient la veille et le jour même */
    for (const n of E.notes) if (n.j === j || n.ech && (n.pour === plus(j, 1) || n.pour === j)) l.push({ k: 'note', de: min(n.h), a: min(n.h), nom: n.txt, fait: n.fait, id: n.id, pour: n.pour, ech: n.ech });
    if (coursDu(E, plus(j, 1)).length) l.push({ k: 'sac', de: min(R.sac), a: min(R.sac), nom: 'Prépare ton sac' });
    l.push({ k: 'dodo', de: dodo, a: dodo, nom: 'Dodo' });
    const O = { prep: 0, trajet: 1, note: 2 }; return l.sort((a, b) => a.de - b.de || (O[a.k] ?? 3) - (O[b.k] ?? 3) || a.a - b.a);
  }

  /* ---------- les rappels du jour, dits par le panda ---------- */
  const noms = l => { l = [...new Set(l)]; return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || '' };
  const reveil = (E, j) => { const c = coursDu(E, j); return c.length ? min(c[0].de) - allerDu(E, j) - E.regl.prep : null };
  /* l'heure où ça sonne : calculée, ou choisie à la main si elle laisse le temps de partir ; un jour sans cours, seulement si on l'a demandé ; jamais un jour qu'on a coupé */
  function lever(E, j) { const V = E.reveil || {}, b = reveil(E, j); if (V.off || (V.sauf || []).includes(j) || deja(E, j)) return null; if (b === null) return V.libre ? min(V.libre) : null; return V.mode === 'fixe' && V.fixe && min(V.fixe) <= b + E.regl.prep ? min(V.fixe) : Math.max(0, b) }
  /* le dodo : à heure fixe, ou assez tôt pour dormir le temps voulu avant le réveil de demain (jamais avant 19 h) */
  function dodoDu(E, j) { const n = E.regl.nuit, l = n ? lever(E, plus(j, 1)) : null; return l === null ? min(E.regl.dodo) || 1440 : Math.max(1140, Math.min(1439, l + 1440 - n)) }
  /* le silence à l'école : le téléphone y est interdit, au lycée aussi depuis la rentrée 2026 (Code de l'éducation, art. L511-5). Une fenêtre par passage : rentrer à midi la coupe en deux. pars : l'heure où on quitte la maison juste avant */
  function ecole(E, j, l) { const o = [], dj = deja(E, j); let dep = null; for (const x of l || journee(E, j)) { const d = o[o.length - 1]; if (x.k === 'trajet' && x.midi) { if (x.retour) { if (d) d.fini = 1 } else dep = x.de } if (x.k === 'cours') { if (d && !d.fini) d.a = Math.max(d.a, x.a); else o.push(dj && !o.length ? { de: Math.min(dj.de, x.de), a: x.a, pars: dj.pars } : { de: x.de, a: x.a, pars: dep ?? x.de - allerDu(E, j) }) } } return o.map(({ de, a, pars }) => ({ de, a, pars })) }
  /* l'heure avant laquelle on ne le réveille pas pour rien */
  const debout = (E, j) => lever(E, j) ?? (coursDu(E, j).length ? 420 : 540);
  /* une nouvelle (cours annulé, bus) arrive sans bruit la nuit et, si le silence est mis, à l'école : elle attend sur l'écran. Si le réveil a déjà sonné, la nuit est finie */
  const calme = (E, j, m) => m < ((E.envoyes || {})[j + '|reveil|'] ? 0 : debout(E, j)) || m >= dodoDu(E, j) || (E.rappels.silence || epreuvesDu(E, j).length > 0) && ecole(E, j).some(x => m >= x.de && m < x.a);
  /* le chiffre sur l'icône : les devoirs pour demain, pas encore faits */
  const aRendre = (E, j) => E.rappels.pastille ? E.notes.filter(n => !n.fait && n.pour === plus(j, 1)).length : 0;
  function rappels(E, j, l) {
    l = l || journee(E, j); const fx = fixeDu(E, j), r = [], A = E.rappels, c = l.filter(x => x.k === 'cours'), dir = l.filter(x => x.k === 'activite' && x.direct).map(x => x.nom), met = (k, h, titre, txt, id) => r.push({ k, h: Math.max(0, h), titre, txt, id: id || '' });
    const lv = lever(E, j), conv = k => epreuvesDu(E, k).some(x => x.conv), temps = k => A.meteo && (E.temps || {})[k] ? ' ' + E.temps[k] : '', ciel = temps(j);
    if (A.reveil && lv !== null && !c.length) met('reveil', lv, 'Debout !', 'Pas cours aujourd’hui : c’est l’heure que tu as choisie.' + ciel);
    if (A.reveil && lv !== null && c.length) met('reveil', lv, 'Debout !', `${c[0].nom === 'Cours' ? 'Premier cours' : c[0].nom} à ${hm(c[0].de)}, départ à ${hm(c[0].de - allerDu(E, j))}.${routeDu(E, j) && routeDu(E, j).souci ? ' ' + routeDu(E, j).souci : ''}${dir.length ? ` Prends tes affaires : ${noms(dir)}, tu y vas directement.` : ''}${conv(j) ? ' Prends ta convocation et ta pièce d’identité.' : ''}${ciel}`);
    if (A.phrase && E.regl.phrase) met('phrase', Math.max(min(E.regl.phrase), debout(E, j)), 'Le mot du panda', phrase(j));
    if (A.soir && E.regl.soir) { const k = plus(j, 1), d = coursDu(E, k), v = calcul(E, k), N = E.notes.filter(x => !x.fait && (x.pour || x.j) === k), n = N.filter(x => !x.ech).map(x => x.txt), t = N.filter(x => x.ech).map(x => x.txt); if (d.length || N.length) met('soir', min(E.regl.soir), 'Demain', (d.length ? `${d[0].nom === 'Cours' ? 'Premier cours' : d[0].nom} à ${hm(min(d[0].de))}, fini à ${hm(Math.max(...d.map(x => min(x.a))))}. Départ à ${hm(v.pars)}.${conv(k) ? ' Mets ta convocation et ta pièce d’identité dans ton sac.' : ''}${temps(k)}` : 'Pas cours.') + (n.length ? ` À rendre : ${noms(n)}.` : '') + (t.length ? ` À ne pas rater : ${noms(t)}.` : '')) }
    if (A.cours) c.forEach((x, i) => { if (i || deja(E, j)) met('cours', x.de - (E.regl.tot || 5), `${x.nom} dans ${E.regl.tot || 5} min`, `À ${hm(x.de)}${x.ou ? `, ${x.ou}` : ''}.`, String(x.de)) });
    l.forEach((x, i) => {
      if (x.k === 'trajet' && !x.retour) { const s = l.slice(i + 1).find(y => (y.k === 'cours' || y.k === 'activite') && y.de >= x.a), prev = l.slice(0, i).reverse().find(y => y.k === 'cours' || y.k === 'activite'), h = prev ? Math.max(x.de - 10, Math.min(prev.a, x.de)) : x.de - 10, d = x.de - h, ec = s && s.k === 'cours';
        if ((ec ? A.depart : A.activite) && !(A.activite && l.some(y => y.k === 'prep' && !y.matin && y.a === x.de && x.de - y.de <= 15))) met('depart', h, d ? `Départ dans ${d} min` : 'C’est l’heure de partir', (ec && !prev && routeDu(E, j) && routeDu(E, j).txt ? routeDu(E, j).txt + ' ' : ec && !prev && fx ? `Bus à ${hm(fx.h)}. ` : '') + `${s ? s.nom : ''} à ${hm(x.a)}.`, String(x.a)) }
      if (x.k === 'prep' && !x.matin && A.activite) met('prep', x.de, 'Prépare-toi', `${x.pour[0].toUpperCase() + x.pour.slice(1)} : départ à ${hm(x.a)}.`, String(x.a));
      if (x.k === 'activite' && A.activite && !l.some(y => y.k === 'trajet' && !y.retour && y.a === x.de) && !l.some(y => y.k === 'prep' && y.a === x.de)) met('depart', x.de - 10, x.nom + ' dans 10 min', `Jusqu’à ${hm(x.a)}.`, String(x.de));
      if (x.k === 'libre' && !x.ecole && !x.soir && A.libre && x.a - x.de >= 30) met('libre', x.de, 'Temps libre !', `${dure(x.a - x.de)} pour toi, jusqu’à ${hm(x.a)}.`, String(x.de));
      if (x.k === 'libre' && x.soir && A.libre && l.some(y => y.a <= x.de && (y.k === 'cours' || y.k === 'activite'))) met('libre', x.de, 'Fini pour aujourd’hui !', `Plus rien de prévu jusqu’au dodo, à ${hm(x.a)}.`, String(x.de));
      if (x.k === 'note' && !x.fait && !(x.pour && !x.ech && A[controle(x.nom) ? 'controles' : 'devoirs'] === false)) met('note', x.de, 'Rappel', x.nom + (x.pour && (x.ech || x.pour !== j) ? `, ${x.ech ? '' : 'pour '}${quand(x.pour, j)}` : ''), x.id);
      if (x.k === 'sac' && A.sac) { const d = coursDu(E, plus(j, 1)), m = d.map(y => y.nom).filter(n => n && n !== 'Cours'); const v = lever(E, plus(j, 1)); met('sac', x.de, 'Le sac pour demain', (conv(plus(j, 1)) ? 'Convocation, pièce d’identité, de quoi écrire. ' : m.length ? noms(m) + '. ' : '') + (v === null ? 'Réveil coupé.' : `Réveil à ${hm(v)}.`)) }
      if (x.k === 'dodo' && A.dodo) met('dodo', x.de - 15, 'Bientôt dodo', 'Pose le téléphone loin du lit. Moi, je dors déjà un peu.');
    });
    /* ce qui tomberait en plein cours : à la sortie, ou avant de partir si c'est pour aujourd'hui */
    const S = A.silence || epreuvesDu(E, j).length ? ecole(E, j, l) : [], dans = x => S.find(s => x.h >= s.de && x.h < s.a); for (const x of r) { const s = dans(x), n = s && x.k === 'note' && E.notes.find(n => n.id === x.id); if (s && x.k !== 'cours') x.h = n && (n.pour || j) === j ? Math.max(0, s.pars) : s.a }
    return r.filter(x => x.k !== 'cours' || !dans(x)).sort((a, b) => a.h - b.h);
  }

  /* ---------- le mot du jour : une phrase par jour, dans le même ordre pour tout le monde ---------- */
  const PHRASES = ['Un pas, puis un autre. Je fais pareil avec le bambou.', 'Le plus dur, c’est la couette. Après, ça va.', 'Aujourd’hui, vise juste un peu mieux qu’hier.', 'Cinq minutes de travail valent mieux que zéro.', 'Range ton sac ce soir : demain te dira merci.', 'Tu as le droit de ne pas tout savoir. Pose la question.', 'Bois un verre d’eau. Les pandas aussi le font.', 'Une fiche relue aujourd’hui, c’est dix minutes gagnées avant le contrôle.', 'Se tromper, c’est la preuve que tu essaies.', 'Lève les yeux dehors : il se passe toujours quelque chose.', 'Commence par le plus petit devoir. Le reste suivra.', 'Tu n’es pas en retard dans ta vie. Juste peut-être pour le bus.', 'Dis bonjour en premier, pour voir.', 'Un panda dort dix heures. Je ne dis rien, je t’informe.', 'Écris ce qui te tracasse, puis ferme le carnet.', 'Ce qui est fait est fait, même à moitié.', 'Pose ton téléphone vingt minutes. Il ne va pas pleurer.', 'Tu as déjà réussi des choses plus dures que ça.', 'Une bonne note, c’est bien. Comprendre, c’est mieux.', 'Mange quelque chose avant de partir. Même une banane.', 'Le calme aussi, ça s’apprend.', 'Aide quelqu’un aujourd’hui : ça marche dans les deux sens.', 'On n’a pas besoin d’être motivé pour commencer.', 'Relis la consigne. Toujours.', 'Ce soir, note trois choses que tu as apprises.', 'Respire lentement quatre fois avant l’interro.', 'Un cours raté se rattrape. Demande à un pote.', 'Le bambou pousse sans faire de bruit. Toi aussi.', 'Fais le trajet sans écouteurs, une fois.', 'Demain commence ce soir, au moment du dodo.', 'Un problème coupé en trois, c’est trois petits problèmes.', 'Tu peux recommencer la journée à n’importe quelle heure.', 'Ton brouillon a le droit d’être moche.', 'Explique ta leçon à voix haute. Je t’écoute.', 'Le travail régulier bat le travail de la veille.', 'Fais une pause vraie : debout, dehors, sans écran.', 'Personne ne regarde autant que tu crois. Lance-toi.', 'Dix minutes en avance, c’est dix minutes tranquille.', 'Quand tu bloques, passe à la question suivante.', 'Être fatigué n’est pas être nul.', 'Un sourire au chauffeur du bus, c’est gratuit.', 'La curiosité, c’est ton meilleur prof.', 'Fini vaut mieux que parfait.', 'Garde une heure rien que pour toi.', 'Ta place est autant au premier rang qu’au fond.', 'Aujourd’hui, range un seul truc.', 'Ne te compare qu’à toi, la semaine dernière.', 'Appelle quelqu’un que tu aimes bien.', 'Une question bête évite une erreur bête.', 'Même la pluie finit par s’arrêter.', 'Tu avances plus vite quand tu sais pourquoi.', 'Marche un peu. Les idées viennent en marchant.', 'Merci d’être là ce matin.', 'Prépare la question que tu poseras en cours.', 'On apprend mieux après avoir bien dormi.', 'Laisse une marge. Le bus aussi a des soucis.', 'Fais-toi une fiche courte. Très courte.', 'Ce qui te paraît long l’est moins une fois commencé.', 'Une journée moyenne reste une bonne journée.', 'Dernière ligne droite : le week-end arrive toujours.'];
  /* ---------- le temps que prennent les devoirs : ses vrais temps, matière par matière (les huit derniers) ---------- */
  const mediane = l => { const t = l.slice().sort((a, b) => a - b), n = t.length; return n ? n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2 : 0 };
  /* 0 = je ne sais pas encore. Une matière jamais chronométrée prend le temps habituel, dès trois devoirs mesurés */
  function dureeDe(E, nom) { const D = E.duree || {}, l = D[nom] || [], t = Object.values(D).flat(), x = l.length ? mediane(l) : t.length > 2 ? mediane(t) : 0; return x ? Math.max(5, Math.round(x / 5) * 5) : 0 }
  function noteDuree(E, nom, m) { if (!(m >= 1)) return; const D = E.duree = E.duree || {}; D[nom || '*'] = [...(D[nom || '*'] || []), Math.min(300, Math.round(m))].slice(-8) }
  /* ce soir : ce qu'il faut rendre au prochain jour de cours (et avant). min : le temps estimé des devoirs ; flou : combien n'ont pas de temps connu ; ctrl : les contrôles, à part (réviser n'a pas de fin) */
  function soiree(E, j, m, noms) {
    let k = plus(j, 1); for (let i = 1; i < 80; i++) if (coursDu(E, plus(j, i)).length) { k = plus(j, i); break }
    const c = coursDu(E, j)[0], l = E.notes.filter(n => { const p = n.pour || n.j; return !n.fait && p <= k && (p > j || p === j && !!c && m < min(c.de)) }), t = l.filter(n => !controle(n.txt)).map(n => { const d = dureeDe(E, matiereDe(n.txt, noms)); return d && n.t ? Math.max(5, d - Math.round(n.t / 6e4)) : d });
    return { jour: k, l, min: Math.ceil(t.reduce((a, b) => a + b, 0) / 5) * 5, flou: t.filter(x => !x).length, ctrl: l.length - t.length };
  }
  /* ---------- le défi d'une semaine, à plusieurs. Chacun dépose des numéros de jour (0 = le premier) : a = il a cours, j = parti à l'heure, d = debout du premier coup ---------- */
  const DEFI = 7;
  function defi(D, l, auj) {
    const t = ecart(D.du, auj), mb = l.map(x => { const bon = D.mode === 'debout' ? x.d : x.j, e = Array.from({ length: DEFI }, (_, i) => !x.a.includes(i) ? '' : bon.includes(i) ? 'oui' : i < t ? 'non' : i === t ? 'auj' : 'avant'); return { nom: x.nom, c: x.c, e, bon: e.filter(y => y === 'oui').length, sur: e.filter(Boolean).length, rate: e.filter(y => y === 'non').length } });
    const sur = mb.reduce((s, x) => s + x.sur, 0), faits = mb.reduce((s, x) => s + x.bon, 0), but = Math.ceil(sur * .8), reste = mb.reduce((s, x) => s + x.e.filter(y => y === 'auj' || y === 'avant').length, 0);
    return { mb, sur, faits, but, reste, jour: t, fini: t >= DEFI, gagne: D.mode === 'tour' ? sur > 0 && faits >= but : mb.some(x => x.sur && !x.rate && x.bon === x.sur) };
  }
  /* ma part : les jours de cours de la semaine du défi, et ce que j'en ai fait */
  function maPart(E, du) { const J = (E.matins || {}).jours || [], V = E.levers || [], r = { a: [], j: [], d: [] }; for (let i = 0; i < DEFI; i++) { const k = plus(du, i); if (coursDu(E, k).length || J.includes(k)) r.a.push(i); if (J.includes(k)) r.j.push(i); if (V.some(x => x.j === k && x.s < 60 * ((E.reveil || {}).pause || 5))) r.d.push(i) } return r }
  const phrase = j => PHRASES[((ecart('2026-01-01', j) * 7) % PHRASES.length + PHRASES.length) % PHRASES.length];

  /* ---------- d'où vient l'heure de départ : debout, pars, arrive, cours ---------- */
  function calcul(E, j) {
    const c = coursDu(E, j)[0], dj = deja(E, j); if (!c) return null; if (dj) return { j, debout: dj.debout, pars: dj.pars, arrive: dj.arrive, cours: min(c.de), nom: c.nom, bus: false, fixe: null, deja: true }; const r = routeDu(E, j), f = fixeDu(E, j), cours = min(c.de), pars = cours - allerDu(E, j), arrive = f && !r ? f.arr : r && r.arr && min(r.arr) >= pars ? min(r.arr) : cours - marge(E, c);
    const lv = lever(E, j); return { j, debout: lv === null ? pars - E.regl.prep : lv, pars, arrive, cours, nom: c.nom, bus: !!r, fixe: f ? f.h : null };
  }
  /* « Je pars » : à l'heure si c'est au plus tard 3 min après l'heure dite. Un matin oublié ne casse pas la série, deux de suite si. Les jours sans cours ne comptent pas. */
  const peutPartir = (E, j, m) => { const c = calcul(E, j); return !!c && !(E.matins && E.matins.dernier === j) && m >= c.pars - 20 && m <= c.pars + 3 };
  function parti(E, j) {
    const M = E.matins || { total: 0, serie: 0, dernier: '' }; let rate = 0; if (M.dernier) for (let i = 1, n = ecart(M.dernier, j); i < n && i < 60; i++) if (coursDu(E, plus(M.dernier, i)).length) rate++;
    const serie = rate > 1 ? 1 : M.serie + 1; return E.matins = { total: M.total + 1, serie, record: Math.max(M.record || M.serie, serie), dernier: j, jours: [...(M.jours || (M.dernier ? [M.dernier] : [])), j].slice(-200) };
  }

  /* La série à deux : les jours où on avait cours tous les deux et où chacun est parti à l'heure. Même règle que la sienne : un matin raté passe, deux de suite remettent à zéro.
     p.duo = { depuis, lui: [dates] } ; sans son emploi du temps, on suppose qu'il a cours les mêmes jours. */
  function aDeux(E, p, j) {
    const moi = new Set((E.matins || {}).jours || []), lui = new Set(p.duo.lui || []), S = p.cours.length ? semaineDe(E, p) : E, commun = k => coursDu(E, k).length > 0 && coursDu(S, k).length > 0; let n = 0, rate = 0, record = 0;
    for (let i = Math.min(300, Math.max(0, ecart(p.duo.depuis, j))); i >= 0; i--) { const k = plus(j, -i); if (moi.has(k) && lui.has(k)) { n++; rate = 0; record = Math.max(record, n) } else if (i && commun(k) && ++rate > 1) n = 0 }
    return { n, record, moi: moi.has(j), lui: lui.has(j), commun: commun(j) };
  }

  /* ---------- donner son emploi du temps à sa classe : la semaine habituelle, et rien d'autre ----------
     Avec un lien iCal, on n'a que des dates : un cours est « habituel » s'il revient au moins une fois sur deux. S'il ne revient qu'une semaine sur deux, c'est A ou B. */
  /* mes trous entre deux cours, un jour donné (au moins « mini » minutes) ; le dernier va de la fin des cours au soir */
  function trous(E, j, mini = 30) { const c = coursDu(E, j), l = []; if (!c.length) return l; let f = min(c[0].a); for (const x of c.slice(1)) { if (min(x.de) - f >= mini) l.push({ de: f, a: min(x.de) }); f = Math.max(f, min(x.a)) } l.push({ de: f, a: 1440, soir: 1 }); return l }
  /* les cours manqués pas encore rattrapés, les plus récents d'abord */
  const manques = E => (E.absences || []).flatMap(a => a.l.filter(c => !c.ok).map(c => ({ ...c, jour: a.j, id: a.id })));
  function semaineType(E, auj) {
    const net = c => ({ j: c.j, de: c.de, a: c.a, nom: c.nom, ou: c.ou || '', s: c.s || '' }); const J1 = '2026-08-31' /* un lundi : pour demander « ce jour de la semaine est-il caché ? » */; if (!Object.keys(E.dates || {}).length) return { cours: E.cours.filter(c => !cache(E, plus(J1, c.j), c)).map(net), semA: E.semA };
    const L0 = lundi(auj), vus = {}, jours = {}; for (const j in E.dates) { const s = Math.round(ecart(L0, lundi(j)) / 7), p = ((s % 2) + 2) % 2, d = sem(j); if (!E.dates[j].length) continue; (jours[d] = jours[d] || [0, 0])[p]++; for (const c of E.dates[j]) { if (cache(E, j, c)) continue; const k = d + c.de + c.a + c.nom, v = vus[k] = vus[k] || { c: { ...net(c), j: d }, n: [0, 0] }; v.n[p]++; if (c.ou) v.c.ou = c.ou } }
    const l = Object.values(vus).map(({ c, n }) => { const J = jours[c.j], t = n[0] + n[1], alterne = J[0] > 1 && J[1] > 1, p = n[0] ? 0 : 1; if (alterne && !n[1 - p] && n[p] / J[p] >= .5) return { c: { ...c, s: 'AB'[p] }, f: n[p] / J[p] }; return { c, f: t / (J[0] + J[1]) } }).filter(x => x.f >= .5).sort((a, b) => b.f - a.f), garde = [];
    for (const { c } of l) if (!garde.some(x => x.j === c.j && min(x.de) < min(c.a) && min(c.de) < min(x.a) && (!x.s || !c.s || x.s === c.s))) garde.push(c);
    return { cours: garde.sort((a, b) => a.j - b.j || min(a.de) - min(b.de)), semA: garde.some(c => c.s) ? L0 : '' };
  }
  const paquet = (E, auj) => { const t = semaineType(E, auj); return JSON.stringify([1, t.cours.map(c => [c.j, min(c.de), min(c.a), c.nom, c.ou, c.s]), t.semA || '', ...(E.regl.midi ? [1] : [])]) };
  /* ce qui arrive d'un lien peut être n'importe quoi : on ne garde que la bonne forme */
  function ouvrePaquet(txt) {
    let v; try { v = JSON.parse(txt) } catch (e) { return null } if (!Array.isArray(v) || v[0] !== 1 || !Array.isArray(v[1])) return null; const T = x => Number.isInteger(x) && x >= 0 && x < 1440, S = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, n).trim() : '';
    const cours = v[1].slice(0, 120).filter(c => Array.isArray(c) && Number.isInteger(c[0]) && c[0] >= 0 && c[0] < 6 && T(c[1]) && T(c[2]) && c[2] > c[1]).map(c => ({ j: c[0], de: hhmm(c[1]), a: hhmm(c[2]), nom: S(c[3], 40) || 'Cours', ou: S(c[4], 30), s: c[5] === 'A' || c[5] === 'B' ? c[5] : '' }));
    const sA = /^\d{4}-\d\d-\d\d$/.test(v[2]) && iso(jourDe(v[2])) === v[2] ? lundi(v[2]) : ''; if (!sA) cours.forEach(c => c.s = ''); return cours.length ? { cours, semA: cours.some(c => c.s) ? sA : '', ...(v[3] === 1 ? { midi: true } : {}) } : null;
  }

  /* ---------- les potes : leur semaine habituelle, comparée à la mienne ---------- */
  const semaineDe = (E, p) => ({ ...DEFAUT(), zone: E.zone, vacances: E.vacances, cours: p.cours, semA: p.semA || '' });
  /* ce qui est libre pour les deux, entre le moment où ils sont là tous les deux et le premier qui finit */
  function communs(E, p, j) {
    const A = coursDu(E, j), B = coursDu(semaineDe(E, p), j); if (!A.length || !B.length) return null;
    const de = c => Math.min(...c.map(x => min(x.de))), fin = c => Math.max(...c.map(x => min(x.a))), a = Math.max(de(A), de(B)), z = Math.min(fin(A), fin(B)), pris = [...A, ...B].map(x => [min(x.de), min(x.a)]).sort((x, y) => x[0] - y[0]), l = []; let t = a;
    for (const [d, f] of pris) { if (d > t && d <= z && d - t >= 10) { const x = { de: t, a: d }, moi = !!(E.regl && E.regl.midi), lui = !!p.midi; if (t >= 660 && t <= 810 && d - t >= 45 && (moi || lui)) x.chez = moi && lui ? 'deux' : moi ? 'moi' : 'lui'; l.push(x) } t = Math.max(t, f) } return { pauses: l, debut: de(A) === de(B) ? de(A) : null, fin: fin(A) === fin(B) ? fin(A) : null, moi: fin(A), lui: fin(B) };
  }
  /* la grille à plusieurs : chacun sa colonne (cours et trous), et les moments où tout le monde est libre entre deux cours */
  function grille(E, potes, j) {
    const cols = [{ nom: 'Toi', l: coursDu(E, j) }, ...potes.map(p => ({ nom: p.nom, l: coursDu(semaineDe(E, p), j) }))].map(c => { const l = [], x = c.l.map(y => ({ de: min(y.de), a: min(y.a), nom: y.nom, ou: y.ou || '' })); let t = x.length ? x[0].de : 0; for (const y of x) { if (y.de - t >= 10) l.push({ de: t, a: y.de, libre: 1 }); l.push(y); t = Math.max(t, y.a) } return { nom: c.nom, l } }), la = cols.filter(c => c.l.length);
    if (!la.length) return null; const de = Math.min(...la.map(c => c.l[0].de)), a = Math.max(...la.flatMap(c => c.l.map(x => x.a))); let tous = la.length > 1 ? la[0].l.filter(x => x.libre) : [];
    for (const c of la.slice(1)) tous = tous.flatMap(x => c.l.filter(y => y.libre).map(y => ({ de: Math.max(x.de, y.de), a: Math.min(x.a, y.a) }))).filter(x => x.a - x.de >= 10); return { de, a, cols, tous, noms: la.map(c => c.nom) };
  }
  function ouEst(E, p, j, m) {
    const l = coursDu(semaineDe(E, p), j).map(c => ({ ...c, d: min(c.de), f: min(c.a) })), la = l.find(c => c.d <= m && m < c.f), n = l.find(c => c.d > m);
    return !l.length ? { libre: 1, txt: 'Pas cours aujourd’hui' } : la ? { libre: 0, txt: `${la.nom} jusqu’à ${hm(la.f)}${la.ou ? ', ' + la.ou : ''}` } : n ? { libre: 1, txt: `${m < l[0].d ? 'Commence' : 'Libre, reprend'} à ${hm(n.d)}` } : { libre: 1, txt: `Fini depuis ${hm(Math.max(...l.map(c => c.f)))}` };
  }

  /* ---------- l'écran unique : la prochaine chose, une seule ---------- */
  function suite(E, auj, m) {
    const l = journee(E, auj), ec = l.filter(x => x.k === 'cours' || x.k === 'activite'), deps = l.filter(x => x.k === 'trajet' && !x.retour), Q = (l, t) => l.find(x => (x.k === 'cours' || x.k === 'activite') && x.de >= t.a) || { nom: '', de: t.a };
    const bus = (j, t, l) => { const r = routeDu(E, j); return r && t === l.find(x => x.k === 'trajet' && !x.retour && Q(l, x).k === 'cours') ? r : null };
    const apres = de => { const c = l.filter(x => x.k === 'cours'), o = [], f = c.length && Math.max(...c.map(x => x.a)); if (f > de) o.push(`Fini à ${hm(f)}`); for (const x of l) if (x.k === 'activite' && x.de > de) { const t = deps.find(t => t.a === x.de && t.de > de); if (t || x.de > de) o.push(`${x.nom} : ${t ? 'départ à ' + hm(t.de) : hm(x.de)}`) } return o.slice(0, 2) };
    const part = (j, l, t, quand) => { const r = bus(j, t, l), c = Q(l, t), f = !r && t === l.find(x => x.k === 'trajet' && !x.retour && Q(l, x).k === 'cours') && fixeDu(E, j); return { etat: 'pars', j, h: t.de, quand, titre: 'Pars à ' + hm(t.de), plus: `${r && r.txt ? r.txt + ' ' : f ? `Bus à ${hm(f.h)}. ` : ''}${c.nom} à ${hm(c.de)}.`, route: r } }, papiers = (j, t, l) => Q(l, t).ep && epreuvesDu(E, j).some(x => x.conv) ? ['Prends ta convocation et ta pièce d’identité'] : [];
    const rt = deps.find(t => t.de <= m && m < t.a);
    if (rt) { const s = part(auj, l, rt, ''); return { ...s, etat: m - rt.de < 4 ? 'pars' : 'route', quand: m - rt.de < 4 ? 'C’est l’heure' : `Arrivée dans ${dure(rt.a - m)}`, titre: m - rt.de < 4 ? 'Pars maintenant' : 'En route', apres: [...(m - rt.de < 4 ? papiers(auj, rt, l) : []), ...apres(rt.a)] } }
    const la = ec.find(x => x.de <= m && m < x.a), N = [...deps, ...ec.filter(x => !deps.some(t => t.a === x.de)), ...l.filter(x => x.k === 'note' && !x.fait)].filter(x => x.de > m).sort((a, b) => a.de - b.de)[0], fin = Math.max(0, ...ec.filter(x => x.k === 'cours').map(x => x.a)), dans = d => d <= 0 ? 'Maintenant' : `Dans ${dure(d)}`;
    if (la && la.k === 'cours' && la.a === fin && (!N || N.de > la.a)) return { etat: 'cours', h: la.a, j: auj, quand: dans(la.a - m), titre: 'Fini à ' + hm(la.a), plus: `En ce moment : ${la.nom}.`, apres: apres(la.a) };
    const midi = N && N.midi && l.find(x => x.midi && x.retour); if (midi && m < midi.de) return { etat: 'cours', h: midi.de, j: auj, quand: dans(midi.de - m), titre: 'Fini à ' + hm(midi.de), plus: la ? `En ce moment : ${la.nom}.` : 'Tu rentres manger.', apres: [`Repars à ${hm(N.de)}`] };
    if (N && N.k === 'trajet') { const p = l.find(x => x.k === 'prep' && x.a === N.de), s = part(auj, l, N, p && m < p.de && N.de - m > 90 ? `${p.matin ? 'Debout' : 'Prépare-toi'} à ${hm(p.de)}` : dans(N.de - m)); return { ...s, apres: [...papiers(auj, N, l), ...apres(N.a)] } }
    if (N) return { etat: N.k, j: auj, h: N.de, id: N.id, quand: dans(N.de - m), titre: N.nom, plus: `À ${hm(N.de)}${N.ou ? ', salle ' + N.ou.replace(/^salle /i, '') : ''}.`, apres: apres(N.de) };
    if (la) return { etat: la.k, j: auj, h: la.a, quand: 'En ce moment', titre: la.nom, plus: `Jusqu’à ${hm(la.a)}.`, apres: [] };
    for (let i = 1; i < 80; i++) { const j = plus(auj, i), d = journee(E, j), t = d.find(x => x.k === 'trajet' && !x.retour), x = d.find(y => y.k === 'cours' || y.k === 'activite'), q = quand(j, auj); if (!x) continue; const Qd = q[0].toUpperCase() + q.slice(1); if (!t || x.de < t.de) return { etat: 'jour', j, h: x.de, quand: Qd, titre: `${x.nom} à ${hm(x.de)}`, plus: '', apres: [] };
      const w = d.find(y => y.k === 'prep' && y.a === t.de), s = part(j, d, t, Qd); return { ...s, etat: 'jour', apres: [...(w ? [`${w.matin ? 'Debout' : 'Prépare-toi'} à ${hm(w.de)}`] : []), ...papiers(j, t, d)] } }
    return { etat: 'rien', j: auj, h: 0, quand: 'Aujourd’hui', titre: 'Rien de prévu', plus: 'Profite.', apres: [] };
  }

  /* ---------- ce qui a changé entre deux lectures de l'emploi du temps, sur 8 jours ---------- */
  function changements(E, neuf, auj, mnt) {
    const N = { ...E, dates: neuf.dates, plage: neuf.plage }, r = []; if (!E.plage || !neuf.plage) return r;
    for (let i = 0; i < 8; i++) { const j = plus(auj, i); if (j < E.plage[0] || j > E.plage[1] || j < neuf.plage[0] || j > neuf.plage[1]) continue;
      const cle = c => c.de + c.a + c.nom, futur = c => i || min(c.a) > (mnt || 0), av = coursDu(E, j), ap = coursDu(N, j), ote = av.filter(c => futur(c) && !ap.some(x => cle(x) === cle(c))), plusN = ap.filter(c => futur(c) && !av.some(x => cle(x) === cle(c))), t = [];
      for (const c of ote) { const k = plusN.findIndex(x => x.nom === c.nom); if (k >= 0) { const x = plusN.splice(k, 1)[0]; t.push(x.de === c.de ? `${c.nom} finit à ${hm(min(x.a))}` : `${c.nom} passe de ${hm(min(c.de))} à ${hm(min(x.de))}`) } else t.push(`${c.nom} de ${hm(min(c.de))} n’a plus lieu`) }
      for (const x of plusN) t.push(`${x.nom} ajouté à ${hm(min(x.de))}`);
      for (const c of ap) { const o = av.find(x => cle(x) === cle(c)); if (o && futur(c) && c.ou && o.ou !== c.ou) t.push(`${c.nom} : salle ${c.ou}`) }
      if (t.length) r.push({ j, txt: t.join(', ') + '.' + effet(E, N, j, i ? -1 : mnt || 0) }) }
    return r;
  }

  /* ce que ça change pour lui, et ça dépend de l'heure : il dort encore, il se prépare, ou il est déjà parti. m = -1 : un autre jour */
  function effet(E, N, j, m) {
    const x = calcul(E, j), y = calcul(N, j), a = lever(E, j), b = lever(N, j);
    if (x && m >= x.pars) return !y ? ' Tu n’as plus cours aujourd’hui.' : y.cours > x.cours ? ` Ton premier cours : ${y.nom}, à ${hm(y.cours)}.` : '';
    if (a !== b && m < Math.min(a ?? 1440, b ?? 1440)) return b === null ? ' Pas de réveil !' : ` Réveil à ${hm(b)} au lieu de ${a === null ? 'rien' : hm(a)}.`;
    if (!y) return !x ? '' : m < 0 ? ' Plus aucun cours ce jour-là.' : ' Tu n’as plus cours aujourd’hui.';
    return m < y.pars && !(x && x.pars === y.pars) ? ` Départ à ${hm(y.pars)}${x ? ` au lieu de ${hm(x.pars)}` : ''}.` : '';
  }

  /* ---------- « judo le mardi de 18h à 19h30 », « rendre le livre jeudi 8h » ---------- */
  const sansAcc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, "'");
  const MATIERES = [['Maths', 'mathematiques|mathematique|maths|math'], ['Français', 'francais'], ['Histoire-géo', 'histoire[- ]?geo(?:graphie)?|hist[- ]?geo|histoire|geographie|geo|hg'], ['Physique-chimie', 'physique[- ]?chimie|physique|chimie|pc'], ['SVT', 'svt|bio(?:logie)?|sciences? (?:de la )?vie.*'], ['Anglais', 'anglais'], ['Espagnol', 'espagnol'], ['Allemand', 'allemand'], ['Italien', 'italien'], ['Latin', 'latin'], ['Philo', 'philo(?:sophie)?'], ['SES', 'ses|sciences? eco.*|economie|eco'], ['EMC', 'emc|ens\\.? ?moral.*|enseignement moral.*'], ['Techno', 'techno(?:logie)?'], ['Vie de classe', 'vie de classe'], ['SNT', 'snt|sc\\.? ?numeri.*|sciences? numerique.*'], ['NSI', 'nsi|info(?:rmatique)?'], ['HGGSP', 'hggsp'], ['HLP', 'hlp'], ['LLCE', 'llcer?'], ['Musique', 'musique'], ['Arts plastiques', 'arts? plastiques?|arts?'], ['EPS', 'eps|sport|ed\\.? ?physique.*|education physique.*'], ['Enseignement scientifique', 'enseignement scientifique|ens\\.? sci(?:entifique)?']];
  /* une couleur par matière, la même partout : sa place dans la liste, ou la suivante libre */
  const ORDRE = [...new Set([...'Maths|Français|Histoire-géo|Anglais|SVT|Physique-chimie|EPS|Espagnol|Techno|Arts plastiques|Musique|Allemand|Italien|Latin|EMC|SES|Philo|SNT|Vie de classe'.split('|'), ...MATIERES.map(m => m[0])])];
  function teintes(noms, T) { const L = ORDRE, r = {}, pris = new Set(); for (const n of [...L.filter(x => noms.includes(x)), ...noms.filter(x => !L.includes(x))]) { const d = Math.max(0, L.indexOf(n)); let k = 0; while (k < T.length && pris.has((d + k) % T.length)) k++; k = (d + (k < T.length ? k : 0)) % T.length; pris.add(k); r[n] = T[k] } return r }
  /* les heures de la grille : celles des cours déjà là, puis des heures entières dans les trous, de 8 h à 18 h */
  function creneaux(cours) { const n = {}, r = [], S = []; for (const c of cours) { const a = min(c.de), b = min(c.a); if (b > a && b - a <= 75) n[a + ',' + b] = (n[a + ',' + b] || 0) + 1 } for (const k of Object.keys(n).sort((x, y) => n[y] - n[x] || parseInt(x) - parseInt(y))) { const [a, b] = k.split(',').map(Number); if (!r.some(([c, d]) => a < d && c < b)) r.push([a, b]) } r.sort((x, y) => x[0] - y[0]);
    const comble = (x, y) => { while (y - x >= 60) S.push([x, x += 60]); if (y - x >= 45) S.push([x, y]) }; let t = r.length ? r[0][0] - Math.max(0, Math.floor((r[0][0] - 450) / 60)) * 60 : 480; for (const [a, b] of r) { comble(t, a); S.push([a, b]); t = b } comble(t, Math.max(1080, t)); return S }
  /* changer une heure de la grille : les suivantes et leurs cours se décalent d'autant ; null si ça ne tient pas */
  function decale(S, cours, i, de, a) { const [vd, va] = S[i], d = a - va; if (a <= de || i && de < S[i - 1][1] || S[S.length - 1][1] + d > 1439) return null; const N = S.map((s, k) => k < i ? s : k === i ? [de, a] : [s[0] + d, s[1] + d]), D = new Map(S.map((s, k) => [s[0], N[k][0]])), F = new Map(S.map((s, k) => [s[1], N[k][1]])); return { S: N, cours: cours.map(c => ({ ...c, de: hhmm(D.get(min(c.de)) ?? min(c.de)), a: hhmm(F.get(min(c.a)) ?? min(c.a)) })) } }
  /* la matière dont parle une phrase, avec le nom qu'elle porte dans l'emploi du temps */
  function matiereDe(txt, noms) { const t = ' ' + sansAcc(txt) + ' ', mot = r => new RegExp('(?<![a-z0-9])(?:' + r + ')(?![a-z0-9])'); for (const n of noms) if (t.includes(' ' + sansAcc(n) + ' ')) return n; for (const [nom, r] of MATIERES) if (mot(r).test(t)) return noms.find(n => mot(r).test(sansAcc(n))) || nom; return '' }
  const controle = txt => /(?<![a-z0-9])(controles?|ds|dst|eval(uation)?s?|interros?|interrogation|examens?|exam|partiel|brevet blanc|bac blanc|oral|test)(?![a-z0-9])/.test(sansAcc(txt));
  /* les fiches : une boîte par carte (Leitner). Sue : on la revoit plus tard. Ratée : retour au début. */
  const DELAIS = [1, 3, 7, 15, 30], lisFiches = t => t.split(/\r?\n/).map(x => /^\s*(.+?)\s*(?:\t|=|\s:\s|: | – | - )\s*(.+?)\s*$/.exec(x)).filter(Boolean).map(m => ({ q: m[1].slice(0, 200), r: m[2].slice(0, 300), b: 0, le: '' })), aRevoir = (p, j) => p.l.filter(c => !c.le || c.le <= j);
  const repond = (c, su, j) => { if (su) { c.le = plus(j, DELAIS[Math.min(c.b || 0, 4)]); c.b = Math.min(5, (c.b || 0) + 1) } else { c.b = 0; c.le = j } };
  function comprend(phrase, auj) {
    let s = ' ' + phrase.trim().normalize('NFC') + ' ', p = [...s].map(c => sansAcc(c)[0] || ' ').join(''); s = [...s].join('');
    const o = { type: 'note', nom: '', date: '', chaque: false, de: '', a: '' }, B = '(?<![a-z0-9])', F = '(?![a-z0-9])', avant = "(?:(?:pour|avant|le|la|ce|d'ici)\\s+)*", J = JOURS.join('|');
    const coupe = (re, f) => { const m = re.exec(p); if (!m) return null; const v = f(m); if (v === null) return null; s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); p = p.slice(0, m.index) + ' ' + p.slice(m.index + m[0].length); return v };
    const H = '(\\d{1,2}) ?(?:h|:|heures?) ?(\\d{2})?', h = (a, b) => +a < 24 && (+b || 0) < 60 ? hhmm(+a * 60 + (+b || 0)) : null;
    const deuxH = coupe(new RegExp(B + '(?:de |entre )?' + H + ' ?(?:-|–|a|et|jusqu\'a) ?' + H + F), m => { const a = h(m[1], m[2]), b = h(m[3], m[4]); return a && b && b > a ? [a, b] : null });
    if (deuxH) { [o.de, o.a] = deuxH; o.type = 'activite' } else { const x = coupe(new RegExp(B + '(?:a |vers |des )?' + H + F), m => h(m[1], m[2])); if (x) o.de = x; else if (coupe(new RegExp(B + '(?:a )?midi' + F), () => 1)) o.de = '12:00' }
    const date = (j, m, a) => { const y = a || +auj.slice(0, 4), d = new Date(y, m - 1, j, 12); if (d.getMonth() !== m - 1 || d.getDate() !== j) return null; return !a && iso(d) < auj ? iso(new Date(y + 1, m - 1, j, 12)) : iso(d) };
    const MS = MOIS.map(sansAcc), MO = MS.map(x => x + (x.length > 4 ? '|' + x.slice(0, x === 'juillet' ? 5 : 4) : '')).join('|'), proch = n => plus(auj, (n - sem(auj) + 7) % 7 || 7);
    const ch = coupe(new RegExp(B + '(?:(?:tous )?les (' + J + ')s|chaque (' + J + ')|le (' + J + '))' + F + '(?! \\d)'), m => { if (m[3] && !deuxH) return null; return JOURS.indexOf(m[1] || m[2] || m[3]) });
    if (ch !== null) { o.chaque = true; o.type = 'activite'; o.date = ch === sem(auj) ? auj : proch(ch) }
    else o.date = coupe(new RegExp(B + avant + '(?:(?:' + J + ')\\s+)?(\\d{1,2})(?:er)?\\s+(' + MO + ')' + F), m => date(+m[1], MS.findIndex(x => x.startsWith(m[2])) + 1))
      || coupe(new RegExp(B + avant + '(?:(?:' + J + ')\\s+)?(\\d{1,2})/(\\d{1,2})' + F), m => date(+m[1], +m[2]))
      || coupe(new RegExp(B + avant + 'apres[- ]demain' + F), () => plus(auj, 2)) || coupe(new RegExp(B + avant + 'demain(?: matin| soir)?' + F), () => plus(auj, 1)) || coupe(new RegExp(B + avant + "(?:aujourd'hui|ce soir)" + F), () => auj)
      || coupe(new RegExp(B + avant + '(' + J + ')(?: prochain)?' + F), m => proch(JOURS.indexOf(m[1]))) || '';
    o.nom = s.replace(/\s+/g, ' ').replace(/^[\s,:;.\-–]+|[\s,:;\-–]+$/g, '').replace(/\s(?:à|a|de|le|pour)$/i, '').trim(); if (o.nom) o.nom = o.nom[0].toUpperCase() + o.nom.slice(1);
    return o;
  }

  /* ---------- lire un emploi du temps .ics ---------- */
  function dateIcs(v, p) { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(v.trim()); if (!m || !m[4]) return null;
    if (m[7]) return new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])); return new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) }
  const net = s => s.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  function propre(s) { let n = net(s).split(/\s+-\s+|\s*[|\u2022]\s*/)[0].replace(/\s+/g, ' ').trim(); const q = sansAcc(n), M = MATIERES.find(([, re]) => new RegExp('^(?:' + re + ')$').test(q.replace(/ ?lv ?[abc123]$/, ''))); if (M) return M[0]; if (n.length > 4 && n === n.toUpperCase()) n = n[0] + n.slice(1).toLowerCase(); return n.slice(0, 40) || 'Cours' }
  function lisIcs(txt) {
    const L = txt.replace(/\r\n?/g, '\n').replace(/\n[ \t]/g, '').split('\n'), dates = {}, annules = {}; let v = null, n = 0;
    const ajoute = (d, f, v) => { if (iso(d) !== iso(f) || f <= d) return; const j = iso(d), c = { de: hhmm(d.getHours() * 60 + d.getMinutes()), a: hhmm(f.getHours() * 60 + f.getMinutes()), nom: propre(v.nom), ou: v.ou || '' }; (dates[j] = dates[j] || []).some(x => x.de === c.de && x.nom === c.nom) || (dates[j].push(c), n++) };
    for (const x of L) { if (x === 'BEGIN:VEVENT') { v = { nom: '', ex: [] }; continue } if (!v) continue;
      if (x === 'END:VEVENT') { const annule = /annul|absent|deplace/i.test(sansAcc(v.nom)) || v.st === 'CANCELLED'; if (v.d && v.f && annule && iso(v.d) === iso(v.f)) { const j = iso(v.d); (annules[j] = annules[j] || []).push({ de: hhmm(v.d.getHours() * 60 + v.d.getMinutes()), a: hhmm(v.f.getHours() * 60 + v.f.getMinutes()), nom: propre(v.nom.replace(/[([]?\s*(?:cours |prof\.? |professeure? |enseignante? )?(?:annul|absent|d[ée]plac)[a-zé]*\s*[)\]]?\s*[:,–-]?\s*/i, ' ').trim()) || 'Cours', ou: v.ou || '' }) } if (v.d && v.f && !annule) { const r = v.rr && Object.fromEntries(v.rr.split(';').map(y => y.split('='))); if (r && r.FREQ === 'WEEKLY') { const pas = 7 * (+r.INTERVAL || 1), fin = r.UNTIL ? (dateIcs(r.UNTIL) || dateIcs(r.UNTIL + 'T235900')) : null, K = Math.min(+r.COUNT || 53, 53); for (let k = 0; k < K; k++) { const d = new Date(v.d), f = new Date(v.f); d.setDate(d.getDate() + k * pas); f.setDate(f.getDate() + k * pas); if (fin && d > fin) break; if (!v.ex.includes(+d)) ajoute(d, f, v) } } else ajoute(v.d, v.f, v) } v = null; continue }
      const i = x.search(/:(?=(?:[^"]*"[^"]*")*[^"]*$)/); if (i < 0) continue; const k = x.slice(0, i).split(';')[0].toUpperCase(), val = x.slice(i + 1);
      if (k === 'DTSTART') v.d = dateIcs(val); else if (k === 'DTEND') v.f = dateIcs(val); else if (k === 'SUMMARY') v.nom = val; else if (k === 'LOCATION') v.ou = net(val).slice(0, 30); else if (k === 'STATUS') v.st = val; else if (k === 'RRULE') v.rr = val; else if (k === 'EXDATE') v.ex.push(...val.split(',').map(y => +dateIcs(y))) }
    const js = Object.keys(dates).sort(); return { dates, annules, n, plage: js.length ? [js[0], js[js.length - 1]] : null };
  }

  /* ---------- les rappels des 4 prochaines semaines, pour l'agenda du téléphone : ils sonnent même appli fermée ---------- */
  function ecrisIcs(E, auj, mnt) {
    const ev = [], ech = s => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, ' '), plie = l => { const o = []; let c = ''; for (const ch of l) { if (new TextEncoder().encode(c + ch).length > 73) { o.push(c); c = ' ' } c += ch } o.push(c); return o.join('\r\n') }, tampon = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    for (let i = 0; i < 28; i++) { const j = plus(auj, i), vus = {}; for (const r of rappels(E, j)) { if (!i && r.h <= (mnt || 0) || r.h > 1439) continue; const t = j.replace(/-/g, '') + 'T', n = vus[r.k] = (vus[r.k] || 0) + 1;
      ev.push('BEGIN:VEVENT', `UID:${j}-${r.k}${r.k === 'note' ? r.id : n}@pandodo`, 'DTSTAMP:' + tampon, `DTSTART:${t}${hhmm(r.h).replace(':', '')}00`, `DTEND:${t}${hhmm(Math.min(1439, r.h + 5)).replace(':', '')}00`, 'SUMMARY:' + ech('🐼 ' + r.titre), 'DESCRIPTION:' + ech(r.txt), 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:' + ech(r.titre), 'END:VALARM', 'END:VEVENT') } }
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pandodo//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Pandodo', ...ev, 'END:VCALENDAR'].map(plie).join('\r\n') + '\r\n';
  }

  racine.PLAN = { iso, jourDe, plus, ecart, sem, lundi, annee, lettre, JOURS, MOIS, hm, hhmm, min, dure, quand, DEFAUT, enVacances, conge, periodes, ferie, ACADEMIES, coursDu, epreuvesDu, avanceDu, routeDu, fixeDu, busApres, trajetDu, autreMaison, porte, deja, partiAvant, tombes, allerDu, activitesDu, communs, grille, matiereDe, controle, lisFiches, aRevoir, repond, ouEst, journee, suite, calcul, peutPartir, parti, aDeux, cache, prochains, ATTENTE, dureeDe, noteDuree, soiree, defi, maPart, DEFI, trous, manques, semaineType, creneaux, decale, teintes, paquet, ouvrePaquet, reveil, lever, dodoDu, ecole, calme, aRendre, phrase, PHRASES, sautesDu, cleCours, rappels, changements, comprend, propre, MATIERES: ORDRE, lisIcs, ecrisIcs };
  if (typeof module !== 'undefined') module.exports = racine.PLAN;
})(typeof window !== 'undefined' ? window : globalThis);
