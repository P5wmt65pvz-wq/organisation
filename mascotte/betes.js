/* Les créatures à quatre pattes : le dessin de monsieur, coupé en calques (queue, corps, têtes, expressions) et déformé en douceur, jamais redessiné.
   peint.js s'occupe de la toile et appelle BETES.place pour toutes les fiches « q4 » de peints.js (fabriquées par outils/creatures/peints/betes.py).
   Pattes : [gauche, droite, hanche, sol], dans l'ordre arrière proche, avant proche, arrière loin, avant loin. */
window.BETES = (function () {
  const RD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const VISAGE = { joie: 'joie', effort: 'effort', mal: 'effort', oh: 'oh', dodo: 'clos', compte: 'clos', mange: 'parle' };
  const NC = 26, NT = 12, NE = 5;
  const P0 = s => s.pattes.length ? s.pattes[0][3] - s.pattes[0][2] + 40 : 100;
  const taille = s => s.k || (s.k = Math.min(100 / (s.sol - s.haut), 114 / s.lar));
  /* l'ordre des calques : la queue, l'autre flanc (le reflet du corps, qu'on n'aperçoit que de face), le corps, puis chaque tête et son expression */
  const plan = s => s.plan || (s.plan = [['queue', 8], ...(s.pattes.length ? [['flanc', NC]] : []), ['corps', NC], ...(s.c.patte ? [['patte', 6]] : []), ...s.cou.flatMap((_, j) => [['tete' + j, NT], ['expr' + j, NE]])]);
  const compte = s => plan(s).reduce((n, [, N]) => n + (N + 1) * (N + 1), 0);
  function index(s) { const l = []; let o = 0; for (const [, N] of plan(s)) { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = o + j * (N + 1) + i; l.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) } o += (N + 1) * (N + 1) } return new Uint16Array(l) }

  /* le tour en volume : où va chaque point du dessin quand la créature est vue de face. Une ligne du dessin = le tour d'une boule : ses bords restent, son milieu glisse jusqu'au centre.
     Vue de face, l'image et son reflet se superposent : elle passe donc d'un côté à l'autre sans jamais s'aplatir. Rangé une fois par fiche : [x de face, bombé] par point. */
  function defaces(s) {
    if (s.deface) return s.deface; const D = s.deface = new Float32Array(compte(s) * 2); let o = 0; for (const [n, N] of plan(s)) { const j = +n.slice(4) || 0, tete = n[0] === 't' || n[0] === 'e', q = n === 'queue', R = q ? null : s.tour[tete ? 'tete' + j : 'corps'], part = tete && s.tour.tourne && s.tour.tourne[j] !== undefined ? s.tour.tourne[j] : 1, noms = n === 'flanc' ? ['corps'] : n[0] === 'e' ? ['joie', 'oh', 'effort', 'parle', 'clos'].map(m => m + j) : [n], c = s.c[noms.find(m => s.c[m])];
      for (let b = 0; b <= N; b++) for (let i = 0; i <= N; i++, o += 2) { if (!c) continue; const x = c[0] + (c[2] - c[0]) * i / N, y = c[1] + (c[3] - c[1]) * b / N; if (q) { D[o] = (x - s.qp[0]) * .5; continue }
        let a = 0; while (a < R.length - 2 && y > R[a + 1][0]) a++; const A = R[a], B = R[a + 1], v = borne((y - A[0]) / (B[0] - A[0]), 0, 1), l = k => A[k] + (B[k] - A[k]) * v, g = l(1), d = l(3), mi = (g + d) / 2, h = (d - g) / 2, sm = (l(2) - mi) / h * part, u = (x - mi) / h, w = borne(u, -1, 1), p = (w - sm) / (1 - w * sm) + (u - w) * .8;
        D[o] = p * l(4); D[o + 1] = tete ? (1 - w * w) * Math.max(0, 1 - ((y - (R[0][0] + R[R.length - 1][0]) / 2) / ((R[R.length - 1][0] - R[0][0]) / 2)) ** 2) : 0 } }
    return D }

  /* un pas : la patte posée recule en ligne droite (le pied ne glisse jamais), puis se lève et revient devant. f = où l'on en est (0 à 1), pose = part du temps au sol */
  const PAS = { marche: [.545, .56, 30, [0, .25, .5, .75]], course: [.7, .4, 44, [.02, .5, .14, .62]] };
  const allant = e => e === 'course' ? 'course' : e === 'marche' || e === 'equilibre' ? 'marche' : '';
  const os = s => s.os || (s.os = s.pattes.length ? Math.min(...s.pattes.map(p => p[3] - p[2])) : 100);

  /* ce que font les pattes : a = angle (vers l'avant si positif), l = levée, ar / av = l'arrière et l'avant qui s'abaissent, te = la tête, qu = la queue, dos = l'échine qui se bombe, gon = le ventre ou la laine qui gonfle, fl = fleur, flammes ou étoile, or = les oreilles */
  function allure(etat, ph, T, t, q, vie, info, s) {
    const A = [0, 0, 0, 0], L = [0, 0, 0, 0], r = { A, L, ar: 0, av: 0, te: 0, qu: sin(t * 2.6) * 7 * vie, ty: 0, rot: 0, dos: 0, gon: 0, fl: 0, or: 0 }, c1 = (d, p) => cos((ph - p) * d * 2 * PI), va = allant(etat);
    if (va) { const [amp, pose, haut, D] = PAS[va], S = amp * os(s);
      for (let i = 0; i < 4; i++) { const p = s.pattes[i]; if (!p) continue; const h = p[3] - p[2], f = ((ph + D[i]) % 1 + 1) % 1; let u; if (f < pose) u = 1 - 2 * f / pose; else { const g = (f - pose) / (1 - pose); u = -1 + 2 * g * g * (3 - 2 * g); L[i] = sin(PI * g) * haut } const a = Math.asin(borne(u * S / h, -.95, .95)); A[i] = a / RD; L[i] -= h * (1 - cos(a)) } }
    switch (etat) {
      /* la marche : un pied à la fois, les hanches et les épaules roulent, la tête compense */
      case 'marche': case 'equilibre': r.ar = 7 + 7 * c1(2, .03); r.av = 7 + 7 * c1(2, .28); r.rot = 1.2 * c1(2, .2); r.te = -2.6 * c1(2, .34); r.qu = 14 * c1(1, .1); r.dos = 3 * c1(2, .1); break;
      /* le galop : l'arrière pousse, l'avant reçoit, l'échine se plie puis se détend */
      case 'course': r.rot = -6.5 * c1(1, .3); r.te = 5 * c1(1, .36); r.ar = 16 + 20 * c1(1, .2) - 16; r.av = 20 * c1(1, .7); r.dos = 24 * c1(1, .9); r.qu = 18 + 13 * c1(1, .5); r.or = .12; break;
      case 'elan': { const g = info.guette ? sin(T * 34) * doux(.1, .2, T) * (1 - doux(.42, .5, T)) : 0; r.ar = 82 - 26 * (info.guette ? 1 : 0); r.av = 62 + 34 * (info.guette ? 1 : 0); r.rot = g * 3; r.te = 5; r.dos = -8; r.qu = info.guette ? g * 30 + 10 : -16; r.or = -.1; break }
      /* le bond : étiré en montant, rassemblé en haut, pattes avant tendues vers l'arrivée */
      case 'saut': { const v = borne((info.vy || 0) / 800, -1, 1), hs = 1 - Math.abs(v); A[0] = A[2] = -44 + 62 * hs + (v > 0 ? 40 * v : 0); A[1] = 46 - 14 * hs; A[3] = 54 - 14 * hs; L[0] = L[2] = 34 * hs + 12; L[1] = L[3] = 22 + 14 * hs; r.rot = v * 17; r.te = -v * 9 - 3; r.dos = 22 * hs - 10; r.qu = -v * 30 + 8; r.or = .2 * -v; break }
      case 'chute': { for (let i = 0; i < 4; i++) { A[i] = sin(t * 21 + i * 1.7) * 26; L[i] = 14 + sin(t * 21 + i * 1.7 + 1) * 14 } r.qu = 34 + sin(t * 17) * 10; r.dos = 12; r.or = -.22; break }
      /* il touche le sol : l'avant encaisse, puis l'arrière, puis tout se relève */
      case 'recu': r.av = T < .09 ? 74 : 0; r.ar = T > .04 && T < .15 ? 66 : 0; r.te = T < .1 ? 13 : -3; r.qu = T < .12 ? -20 : 14; r.or = T < .1 ? -.25 : .1; break;
      case 'sautille': case 'joie': case 'pirouette': A[0] = A[2] = -30 * q.air; A[1] = A[3] = 30 * q.air; L[1] = L[3] = 40 * q.air; L[0] = L[2] = 14 * q.air; r.te = -8 * q.air; r.ar = 26 * (1 - q.air); r.av = 26 * (1 - q.air); r.dos = -8 * q.air; r.qu = sin(t * 17) * 24; r.or = q.air * .25 - .1; break;
      /* il s'assoit et salue de la patte */
      case 'coucou': { const k = doux(0, .2, T), w = doux(.12, .3, T); r.ar = 150 * k; r.av = -10 * k; r.rot = -5 * k; A[0] = 18 * k; A[2] = 12 * k; A[1] = (72 + sin(T * 16) * 20) * w; L[1] = (34 + sin(T * 16) * 8) * w; r.te = -4 * k + sin(T * 8) * 3; r.qu = sin(t * 14) * 24; r.or = -.08; break }
      case 'assis': case 'mange': { const k = doux(0, .3, T); r.ar = 170 * k; r.av = -8 * k; A[0] = 30 * k; A[2] = 22 * k; r.rot = -4 * k; r.te = 9 * k + sin(T * .9) * 5; r.qu = sin(t * 3.4) * 18; break }
      case 'dodo': { const k = doux(0, .6, T); r.ar = 185 * k; r.av = 180 * k; A[1] = A[3] = 40 * k; A[0] = A[2] = 26 * k; r.te = 8 * k; r.ty = 10 * k; r.qu = -10 * k + sin(t * 1.3) * 4; r.gon = .035 * sin(T * 1.9); r.or = -.16; break }
      case 'sonne': r.ar = 104; r.av = 92; A[1] = A[3] = 30; A[0] = A[2] = -22; r.te = sin(T * 5) * 11; r.ty = 14; r.qu = -16; r.or = -.25; break;
      case 'etire': case 'etire2': { const k = sin(borne(T / (etat === 'etire' ? 1.7 : 1.1), 0, 1) * PI), g = k > .9 ? sin(t * 40) * .8 : 0; r.av = 108 * k; r.ar = -12 * k; A[1] = A[3] = 42 * k; A[0] = A[2] = -10 * k; r.te = -16 * k + g; r.dos = -26 * k; r.qu = 38 * k + g * 4; break }
      case 'danse': { const a = T * 7; for (let i = 0; i < 4; i++) { const v = Math.max(0, sin(a + (i === 0 || i === 3 ? 0 : PI))); L[i] = 52 * v; A[i] = 16 * sin(a) } r.ar = 18 + 26 * sin(a); r.av = 18 - 26 * sin(a); r.rot = 4 * sin(a); r.te = sin(a) * 11; r.qu = sin(a) * 32; r.or = .14 * sin(a * 2); break }
      case 'pompes': { const k = .5 - .5 * cos(T * 5); r.av = 170 * k; r.ar = 130 * k; r.te = -8 * k; r.dos = -4 * k; A[1] = A[3] = 10 * k; A[0] = A[2] = -10 * k; break }
      case 'glisse': A[0] = A[2] = -26; A[1] = A[3] = 36; r.ar = 44; r.av = 30; r.rot = -5; r.qu = 34; r.or = -.2; r.te = sin(T * 13) * 4; break;
      case 'cherche': { const k = T % 3 > 1.5 ? 1 : 0; r.te = -8 + sin(T * 3) * 7; r.av = -8; A[1] = 16 * k; L[1] = 46 * k; r.qu = 16 + sin(t * 4) * 6; r.or = .16 * Math.sign(sin(T * 4)); break }
      case 'montre': r.te = sin(T * 4) * 5; A[1] = 58; L[1] = 60; r.ar = 30; r.av = -6; r.rot = -4; r.qu = sin(t * 9) * 18; break;
      case 'colere': { const a = T * 16; L[1] = 54 * Math.max(0, sin(a)); L[3] = 54 * Math.max(0, -sin(a)); r.av = 16; r.te = 9; r.dos = 26; r.qu = 34 + sin(t * 30) * 5; r.or = -.25; r.fl = .25; break }
      case 'tenu': { const z = info.tend || 0; /* un bord tout près : elle tend les pattes avant vers lui */ for (let i = 0; i < 4; i++) { const av = i === 1 || i === 3; A[i] = sin(t * 8 + i * 1.9) * 26 * (av ? 1 - z : 1) + (av ? z * (62 + 16 * sin(t * 13 + i)) : 0); L[i] = -8 + (av ? z * 14 : 0) } } r.te = -4 + 6 * (info.tend || 0); r.dos = 14; r.qu = sin(t * 9) * 24; break;
      case 'pend': case 'grimpe': { const v = etat === 'grimpe' ? 1.5 : 1; for (const i of [0, 2]) { A[i] = 10 + sin(t * 15 * v + i * 1.6) * 38; L[i] = 22 + 22 * cos(t * 15 * v + i * 1.6) } A[1] = 0; A[3] = 22; r.te = -10; r.dos = 10 + 8 * sin(t * 7); r.qu = sin(t * 9) * 28; r.or = -.12; break }
      case 'effort': r.ar = 40; r.av = 60; r.te = 5; break;
      case 'numero': numero(r, T, t, info.qui, s); break;
      /* au repos : il respire, change d'appui, regarde autour de lui, dresse une oreille */
      default: { const n = sin(t * .73) + sin(t * 1.17 + 2) * .6; r.ar = (3 * sin(t * 2.5) + 5 * Math.max(0, n)) * vie; r.av = (3 * sin(t * 2.5 + .5) + 5 * Math.max(0, -n)) * vie; r.te = (n * 3.4 + borne((info.versY || 0) * .07, -13, 13)) * vie; r.qu = (sin(t * 2.6) * 9 + sin(t * .9) * 7) * vie; r.or = info.versY !== undefined ? .12 : 0 }
    }
    return r;
  }

  /* le numéro de chacun : une petite histoire (il se prépare, ça monte, ça éclate, il est content) */
  function numero(r, T, t, qui, s) {
    const { A, L } = r, k = (a, b) => doux(a, b, T);
    if (qui === 'tortue') { /* le lotus se referme, puis s'ouvre d'un coup */ const f = k(0, .5) * (1 - k(.75, .82)), o = k(.76, .84) * (1 - k(2, 2.7)); r.ar = 84 * f - 10 * o; r.av = 92 * f - 14 * o; r.te = 12 * f - 11 * o; r.fl = -.3 * f + .24 * o + .05 * o * sin(T * 9); r.qu = 20 * o * sin(t * 13); r.ty = 10 * f }
    else if (qui === 'fennec') { /* l'étoile s'allume, il se redresse, oreilles tendues */ const o = k(.35, .7) * (1 - k(2, 2.4)); r.te = 7 * k(0, .3) * (1 - k(.35, .6)) - 7 * o + 3 * o * sin(T * 6); r.fl = 1.15 * o + .3 * o * sin(T * 12); r.or = .1 + .3 * o * sin(T * 6); r.qu = 26 * sin(t * 9) * (.4 + o) }
    else if (qui === 'mouton') { /* il se charge comme un nuage d'orage, tremble, et l'éclair part */ const c = k(0, 1) * (1 - k(1.12, 1.18)), o = k(1.12, 1.2) * (1 - k(1.7, 2.2)); r.gon = .16 * c + .2 * o; r.rot = sin(T * 62) * 1.6 * c * c; r.te = 9 * c - 12 * o; r.ar = 34 * c - 12 * o; r.av = 40 * c - 12 * o; r.or = -.3 * c + .3 * o; r.qu = 12 * sin(t * 40) * c; if (T > 2.1) { r.rot = sin(T * 34) * 4.5 * (1 - k(2.1, 2.6)); r.te = -sin(T * 34) * 9 * (1 - k(2.1, 2.6)) } }
    else if (qui === 'chat') { /* il guette, les hanches qui frétillent, puis il bondit et le givre vole */ if (T < .95) { const c = k(0, .25), g = sin(T * 30) * k(.3, .45); r.av = 100 * c; r.ar = 14 * c + 9 * g; r.te = -9 * c; A[1] = A[3] = 34 * c; r.dos = -14 * c; r.rot = 1.6 * g; r.qu = 34 + 26 * g; r.or = .14 } else if (T < 1.5) { A[0] = A[2] = -34; A[1] = A[3] = 44; L[1] = L[3] = 26; L[0] = L[2] = 14; r.rot = -14 + 34 * k(1, 1.4); r.te = -6; r.dos = 8; r.qu = 30 } else { r.av = 60 * (1 - k(1.5, 1.9)); r.te = sin(T * 7) * 8; r.qu = 22 * sin(t * 12); r.or = .1 } }
    else if (qui === 'cerbere') { /* les trois têtes hurlent l'une après l'autre et les flammes montent */ const o = k(.4, .7) * (1 - k(2.4, 2.8)); r.ar = 44 * k(0, .3) * (1 - k(2.5, 2.8)); r.av = -12 * o; r.rot = -5 * o; r.te = 8 * k(0, .3) * (1 - k(.4, .6)) - 5 * o; r.fl = .55 * o + .1 * o * sin(T * 11); r.qu = 22 * sin(t * 10) }
    else { r.te = sin(T * 6) * 8; r.qu = sin(t * 12) * 20; r.ar = 20 + 14 * sin(T * 6); r.av = 20 - 14 * sin(T * 6) }
  }

  /* un ressort : il rejoint la pose voulue, la dépasse un peu, puis se pose (raideur, amorti) */
  const RESSORT = { qu: [13, .34], fl: [15, .3], gon: [17, .4], or: [16, .38], te: [17, .55], dos: [18, .6] };
  function ressort(o, v, n, but, dt, w, z) { v[n] += ((but - o[n]) * w * w - 2 * z * w * v[n]) * dt; o[n] += v[n] * dt }

  /* le tour de chaque tête du cerbère : la grande au milieu, puis les deux autres */
  const hurle = (j, T) => { const d = [1.15, .8, .45][j]; return doux(d, d + .16, T) * (1 - doux(d + .95, d + 1.25, T)) };
  function place(s, q, humeur, etat, info, t, V) {
    /* vers où elle regarde : 1 = de trois quarts à droite (le dessin), 0 = de face, -1 = à gauche. La tête part la première, le corps suit, la queue arrive en dernier ; chacun dépasse un peu, puis se pose */
    const cote = etat.cote || 1, dtT = info.dt || .016, regarde = borne(Math.abs(sin((q.yaw || 0) * RD)) * 2.1, .3, 1), libre = info.tient ? 0 : borne(1.6 - Math.abs(q.r || 0) / 40, 0, 1), vT = etat.vT || (etat.vT = [0, 0, 0, 0]);
    if (info.garde || !etat.Y || etat.pourT !== s && !etat.garder) { etat.Y = [cote, cote, cote]; vT.fill(0); etat.tas = 0 } etat.pourT = s;
    if (!info.garde) { const buts = [cote * (1 - (1 - regarde) * libre), cote * (1 - (1 - regarde) * .3 * libre), cote]; if (etat.avantC && etat.avantC !== cote) vT[3] -= 2.6; for (let i = 0; i < 3; i++) { const wT = [14, 12, 9.5][i], z = [.66, .7, .6][i]; vT[i] += ((buts[i] - etat.Y[i]) * wT * wT - 2 * z * wT * vT[i]) * dtT; etat.Y[i] = borne(etat.Y[i] + vT[i] * dtT, -1.14, 1.14) } vT[3] += (-etat.tas * 520 - 15 * vT[3]) * dtT; etat.tas += vT[3] * dtT } etat.avantC = cote; if (s.tour.ox) { etat.Y[0] = etat.Y[1]; vT[0] = vT[1] } /* les trois têtes du cerbère tournent d'un bloc avec lui */
    const cotes = etat.Y.map(v => v < 0 ? -1 : 1), E = etat.Y.map(v => { const e = 1 - Math.abs(v); return info.tient && e < 0 ? 0 : e }); etat.flip = cotes[1]; etat.cotes = cotes.join(); etat.tour = Math.abs(etat.Y[1]) < .62 || cotes[0] !== cotes[1] ? 1 : 0; const droit = 1 - borne(E[1], 0, 1);
    const sg = etat.flip, k = taille(s), tient = info.tient, vie = info.vie, dodo = humeur === 'dodo' ? 1 : 0, nom = info.etat || (humeur === 'effort' ? 'effort' : info.garde && humeur === 'joie' ? 'joie' : ''), T = info.T || 0, assise = !s.pattes.length, dt = info.dt || .016;
    q.air = info.garde ? 1 : borne((info.h || 0) / 14, 0, 1);
    /* la patte avance exactement comme le corps : un pas = la longueur que couvre le pied posé */
    const ch = info.chemin || 0, va = allant(nom), P1 = PAS[va || 'marche'], long = 2 * P1[0] * os(s) * k / P1[1], av = borne(ch - (etat.ch === undefined ? ch : etat.ch), 0, 12); etat.ch = ch; etat.ph = ((etat.ph || 0) + av / Math.max(8, long)) % 1;
    const but = allure(nom, etat.ph, T, t, q, vie, info, s), neuve = !etat.pose || etat.pour !== s;
    if (neuve || info.garde) { etat.pour = s; etat.pose = JSON.parse(JSON.stringify(but)); etat.vit = { ar: 0, av: 0, te: 0, qu: 0, ty: 0, rot: 0, dos: 0, gon: 0, fl: 0, or: 0, jx: 0, jz: 0 }; etat.lent = but.qu; Object.assign(etat.pose, { jx: 0, jz: 0 }) }
    const c = etat.pose, w = etat.vit;
    if (!info.garde) {
      /* en marche, la pose suit le pas à la lettre ; sinon les pattes glissent en douceur, et celle qui n'est pas à sa place se lève pour y revenir */
      const suit = va ? 1 - Math.exp(-dt * (30 + T * 500)) : 0, seau = !va && !tient && !['saut', 'chute'].includes(nom);
      for (let i = 0; i < 4; i++) { const f = va ? suit : 1 - Math.exp(-dt * (nom === 'pend' || nom === 'grimpe' || nom === 'chute' ? 34 : i === 0 || i === 3 ? 19 : 11)), e = Math.abs(but.A[i] - c.A[i]); c.A[i] += (but.A[i] - c.A[i]) * f; c.L[i] += (but.L[i] + (seau && e > 5 ? Math.min(26, e) : 0) - c.L[i]) * f }
      for (const n of ['ar', 'av', 'te', 'ty', 'rot', 'dos', 'qu', 'gon', 'fl', 'or']) { if (va && n !== 'qu' && n !== 'fl' && n !== 'gon') { const x = c[n]; c[n] += (but[n] - c[n]) * suit; w[n] = borne((c[n] - x) / dt, -400, 400); continue } const [a, z] = RESSORT[n] || [20, .62]; ressort(c, w, n, but[n], dt, a, z) }
      ressort(c, w, 'jx', q.px * sg, dt, 16, .26); ressort(c, w, 'jz', q.pz || 0, dt, 17, .26); etat.lent += (c.qu - etat.lent) * (1 - Math.exp(-dt * 9));
    }
    if (assise) c.ar = c.av = 0;
    const accroche = tient === 'mains', tenu = tient === 'tete'; etat.acc = info.garde || etat.acc === undefined ? +accroche : etat.acc + (accroche - etat.acc) * (1 - Math.exp(-dt * 13)); const acc = etat.acc;
    const px = q.px * sg, pz = q.pz || 0, jx = borne(c.jx, -.9, .9), jz = borne(c.jz, -.8, .8), creux = q.cy - 59;
    let r = (q.r * sg * (assise ? 1 : tenu ? 1 : .55) + c.rot + (assise ? 0 : -76 + 40 * (info.tire || 0)) * acc + (tenu ? 0 : borne(q.pit, -20, 20) * .35 * (1 - acc))) * RD * (Math.abs(q.r) > 60 ? 1 : droit);
    /* assise, elle tourne sur ses coudes : quand elle s'agrippe ou se hisse, son angle et sa taille partent d'où ils étaient, eux aussi */
    let kx = borne(q.sx + (assise ? creux * .004 : 0), .7, 1.4), ky = borne(q.sy - (assise ? creux * .0055 : 0), .6, 1.3);
    if (assise && info.wx !== undefined) { const ap = tient + (nom === 'grimpe'), f = Math.exp(-dt * 11), R = etat.rr || (etat.rr = [0, 0, 0]), v = [r, kx, ky]; if (etat.appuiR !== undefined && etat.appuiR !== ap && !info.garde) for (let i = 0; i < 3; i++) R[i] = etat.rVu[i] - v[i]; etat.appuiR = ap; for (let i = 0; i < 3; i++) v[i] += R[i] *= f; [r, kx, ky] = v; etat.rVu = v }
    const s0 = sin(t * (dodo ? 1.9 : 2.5)) * (dodo ? 1.2 : .7) * vie * (tient ? 0 : 1), pli = px * .1;
    const P = s.pattes, haut = assise ? s.sol : Math.min(...P.map(p => p[2])), G = s.g, W = s.lar, pivot = accroche ? P.length ? [(P[1][0] + P[1][1]) / 2 + 60, s.sol - 30] : [s.mil, s.ventre[1] - 150] /* assise, elle se retient avec les coudes */ : tenu ? s.prise : [s.mil, s.sol - (assise ? 40 : 120)];
    const tourne = (x, y, c, a) => { const C = cos(a), S = sin(a); x -= c[0]; y -= c[1]; return [c[0] + x * C - y * S, c[1] + x * S + y * C] };
    const tout = (x, y) => { const h = s.sol - y; x = s.mil + (x - s.mil) * kx + pli * h * h / 1000; y = s.sol - h * ky; return r ? tourne(x, y, pivot, r) : [x, y] };
    /* un repli = un bout qui ploie autour de sa base : oreille, flamme, fleur, pousse, étoile */
    const replis = (L, x, y, n) => { for (const [g, bx, by, ex, ey, large] of L) { const vx = ex - bx, vy = ey - by, l2 = vx * vx + vy * vy, u = ((x - bx) * vx + (y - by) * vy) / l2, lat = Math.abs((x - bx) * vy - (y - by) * vx) / Math.sqrt(l2);
      if (g === 'brille') { const d = Math.hypot(x - bx, y - by); if (d < large) { const z = 1 + (.035 * sin(t * 3.2) * vie + (humeur === 'joie' ? .09 : 0) + c.fl * .3) * doux(large, large * .5, d); x = bx + (x - bx) * z; y = by + (y - by) * z } continue }
      if (u <= 0) continue; const w = doux(0, .75, u) * doux(large, large * .6, lat); if (!w) continue;
      if (g === 'flamme') { const f = u * 3.4 - t * 9 * vie + bx * .01; x += (sin(f) * 9 + jx * 70) * w * vie; y += (sin(t * 11 + bx) * 7 * vie + jz * 30) * w * u + (y - by) * c.fl * w; continue }
      if (g === 'fleur') { const z = doux(0, .5, u) * doux(large, large * .6, lat); x = bx + (x - bx) * (1 + c.fl * 1.15 * z); y = by + (y - by) * (1 + (c.fl > 0 ? c.fl * .7 : -c.fl * .25) * z) }
      const a = g === 'oreille' ? s.coiffe ? 0 /* un chapeau tient les oreilles en place, sinon il se plierait avec elles */ : (n % 2 ? 1 : -1) * (borne(jz * .6 + Math.abs(jx) * .2 - c.or, -.34, .42)) + (sin(t * 2.9 + n) > .985 ? .16 * vie : 0) + jx * .3 : g === 'pousse' ? jx * 1.2 + sin(t * 2.3) * .09 * vie : jx * .18 + sin(t * 1.4) * .018 * vie, p = tourne(x, y, [bx, by], a * w); x = p[0]; y = p[1]; n++ } return [x, y] };
    /* le corps : chaque patte tourne à la hanche, le pied reste au sol quand le dos s'abaisse */
    const court = .85 * Math.min(1, (P0(s) - 40) / 225), sinkA = c.ar * court, sinkV = c.av * court;
    const corps0 = (x, y) => { let fx = 0, fy = 0, pied = 0;
      for (let i = 0; i < P.length; i++) { const p = P[i], w0 = doux(p[0] - 34, p[0] + 8, x) * doux(p[1] + 34, p[1] - 8, x); if (!w0) continue; const w = w0 * doux(p[2] - 40, p[2] + (p[3] - p[2]) * .72, y); pied = Math.max(pied, w0 * doux(p[2] - 60, p[3] - 22, y)); if (!w) continue; const z = tourne(x, y, [(p[0] + p[1]) / 2, p[2]], -c.A[i] * RD * w); fx += z[0] - x; fy += z[1] - y - c.L[i] * w }
      const g = Math.exp(-(((x - s.ventre[0]) / 300) ** 2 + ((y - s.ventre[1]) / 190) ** 2)); const u = borne((x - G) / W, 0, 1), y1 = y; if (c.gon) y += (y - s.ventre[1]) * c.gon * g; x += fx + (x - s.ventre[0]) * (s0 * .035 + c.gon) * g; y += fy + (sinkA * (1 - u) + sinkV * u) * (1 - pied) - c.dos * (4 * u * (1 - u) - .35) * (1 - pied) * doux(s.sol - 20, haut - 60, y1); y -= s0 * (10 * doux(s.sol - 60, haut - 200, y) + 7 * g); if (!tient && y > s.sol) y = s.sol; /* rien ne passe sous le sol */
      return s.plis.length ? replis(s.plis, x, y, 0) : [x, y] };
    /* accrochée : ses deux pattes avant tiennent le bord. La plus loin y est posée, l'autre se lève ou se baisse jusqu'à la même hauteur */
    const main = i => tout(...corps0((P[i][0] + P[i][1]) / 2, P[i][3] - 34));
    /* sa patte avant proche, découpée à part : elle quitte sa place sous le ventre et vient se poser sur le bord, juste à côté de l'autre */
    const leve = s.c.patte && acc > .03 && !tenu, pa = P[1], pl = P[3], ecart = s.ecart || 100;
    const patte = (x, y) => { const h0 = [(pa[0] + pa[1]) / 2, pa[2]], b = corps0(x, y), a = -(c.A[3] + 6) * RD, u = tourne(x, y, [h0[0], pa[3]], a), f3 = corps0((pl[0] + pl[1]) / 2, pl[3]), C = cos(r), S = sin(r), d = [-ecart * C, ecart * S], v = [u[0] - h0[0] + f3[0] + d[0], u[1] - pa[3] + f3[1] + d[1]]; return tout(b[0] + (v[0] - b[0]) * acc, b[1] + (v[1] - b[1]) * acc) };
    const corps = (x, y) => { const p = corps0(x, y); return tout(p[0], p[1]) };
    const q0 = corps0(...s.qp), aq = (-c.qu * (1 - .4 * acc) + jz * 34 - jx * 44) * RD, aL = (-etat.lent * (1 - .4 * acc) + jz * 34 - jx * 44) * RD * 1.25, bout = s.flammeQ;
    const queue = (x, y) => { const d = Math.hypot(x - s.qp[0], y - s.qp[1]), l = Math.max(60, G > 0 ? s.qp[0] - G : 60); if (bout) { const u = borne((bout[1] - y) / (bout[1] - bout[3]), 0, 1); x += sin(u * 3.4 - t * 9 * vie) * 9 * u * vie; y += sin(t * 11) * 7 * u * u * vie - (bout[1] - y) * c.fl * u * (y < bout[1] ? 1 : 0) } const dd = doux(0, l, d), p = tourne(x, y, s.qp, aq * .4 * (1 - dd) + (aq * .35 + aL * .65) * dd); return tout(p[0] + q0[0] - s.qp[0], p[1] + q0[1] - s.qp[1]) };
    /* chaque tête garde son équilibre et suit avec un léger retard ; le cerbère en a trois, qui ne bougent jamais ensemble */
    const nT = s.cou.length, tetes = s.cou.map((co, j) => { const b = corps0(co[0], Math.min(co[1], haut - 30)), d0 = [b[0] - co[0], b[1] - Math.min(co[1], haut - 30)], ph = j * 2.1, mache = humeur === 'mange' ? .5 - .5 * cos(t * 13 + ph) : 0;
      const a = borne((c.te + (nT > 1 ? sin(t * 1.7 + ph) * 2.6 * vie : 0)) * RD + (nom === 'numero' && info.qui === 'cerbere' ? -19 * RD * hurle(j, T) : 0) - r * (tenu ? .2 : .4 + .15 * acc) + jx * .34 + (info.tete || 0) * .011 * (j ? cos(ph) : 1) + sin(t * 1.25 + ph) * .017 * vie, -.46, .46), voix = (info.voix || 0), saut = nT > 1 ? sin(t * 2.6 + ph) * 3 * vie : 0;
      const f = (x, y) => { const L = s.plisT[j]; if (L.length) { const p = replis(L, x, y, j); x = p[0]; y = p[1] } const p = tourne(x, y, co, a); return tout(p[0] + d0[0], p[1] + d0[1] + jz * 14 + c.ty + saut - s0 * 5 + (mache - voix * .4) * 9) }; return f });
    const parle = info.voix > .45 && !['mal', 'oh', 'dodo', 'effort'].includes(humeur), cil = info.cil < .5, mot0 = parle ? (humeur === 'joie' ? 'joie' : 'parle') : humeur === 'mange' ? (sin(t * 13) > 0 ? 'parle' : '') : VISAGE[humeur] || (cil ? 'clos' : ''), motDe = j => nom === 'numero' && info.qui === 'cerbere' && hurle(j, T) > .4 ? 'oh' : mot0;
    let o = 0; for (const [n, N] of plan(s)) { const j = +n.slice(4) || 0, ex = n[0] === 'e', mot = ex ? motDe(j) : '', c = s.c[n === 'corps' && leve ? 'corpsA' : n === 'patte' && !leve ? '' : ex ? (mot && !(nT > 1 && parle && j !== Math.floor(t * 1.3) % nT) ? mot + j : '') : n === 'flanc' ? (E[1] > .4 ? 'corps' : '') : n], nv = (N + 1) * (N + 1) * 4; if (!c) { V.fill(0, o, o += nv); continue }
      const f = n === 'queue' ? queue : n === 'patte' ? patte : n === 'corps' || n === 'flanc' || n === 'corH' ? corps : tetes[j]; for (let b = 0; b <= N; b++) for (let i = 0; i <= N; i++) { const p = f(c[0] + (c[2] - c[0]) * i / N, c[1] + (c[3] - c[1]) * b / N); V[o++] = 50 + (p[0] - s.mil) * k; V[o++] = 104 + (p[1] - s.sol) * k; V[o++] = (c[4] + c[6] * i / N) / 1024; V[o++] = (c[5] + c[7] * b / N) / (s.hT || 512) } }
    /* tenue, elle pend sous le doigt ; accrochée, ses pattes avant sont sur le bord ; penchée, elle repose sur son point le plus bas */
    let dx = 0, dy = 0; if (tenu) { const p = tout(...s.prise); dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (accroche) { const p = P.length ? main(3) : tout(...pivot); /* la patte avant est posée sur le bord */ dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (r) { let bas = -1e9; for (const p of s.bord) bas = Math.max(bas, tout(...p)[1]); dy = -(bas - s.sol - 6) * k }
    etat.tient = tient; etat.dx = dx * sg; etat.dy = dy;
    /* on pose chaque point entre le dessin (de trois quarts) et sa place de face, puis on choisit le côté. L'attache de la tête et de la queue suit toujours le corps. De face, la tête avance vers nous et la queue s'éloigne */
    const D = defaces(s), pres = 1 + .05 * borne(E[0], 0, 1), loin = 1 - .16 * borne(E[2], 0, 1), piq = borne(-jz * .5 + (info.versY || 0) * .012 + (c.te || 0) * .02 + sin(t * .8) * .12 * vie, -1, 1) * 30, tas = etat.tas, elar = 1 - tas * .8; let o2 = 0, o3 = 0;
    for (const [n, N] of plan(s)) { const nb = (N + 1) * (N + 1), tete = n[0] === 't' || n[0] === 'e', qu = n === 'queue', j = +n.slice(4) || 0, i = tete ? 0 : qu ? 2 : 1, e = E[i], co = cotes[i], ax = tete ? s.cou[j][0] : qu ? s.qp[0] : s.mil, ay = tete ? s.cou[j][1] : s.qp[1], ox = tete && s.tour.ox ? s.tour.ox[j] || 0 : 0, base = tete || qu ? cotes[1] * ((ax - s.mil) * (1 - E[1]) + ox * E[1]) : 0, z = tete ? pres : qu ? loin : 1, ya = 104 + (ay - s.sol) * k;
      if (n === 'flanc') { const g = .55 + .45 * doux(.45, 1, E[1]); for (let a = 0; a < nb; a++, o2 += 4, o3 += 2) { V[o2] = etat.dx + 50 - co * D[o3] * g * k * elar; V[o2 + 1] = etat.dy + 104 - (104 - V[o2 + 1]) * (1 + tas) } continue }
      for (let a = 0; a < nb; a++, o2 += 4, o3 += 2) { const x = (V[o2] - 50) / k + s.mil - ax; V[o2] = etat.dx + 50 + (base + co * (x + (D[o3] - x) * e) * z) * k * elar; let y = V[o2 + 1]; if (z !== 1) y = ya + (y - ya) * z; if (tete) y += (piq * D[o3 + 1] + 12 * borne(e, 0, 1)) * k; V[o2 + 1] = etat.dy + (tient ? y : 104 - (104 - y) * (1 + tas)) } }
    /* quand le point d'appui change (il s'agrippe, se hisse, on l'attrape), le corps part d'où il était et rejoint sa place */
    if (info.wx !== undefined) { const m = (compte({ plan: [['', 8], ...(s.pattes.length ? [['', NC]] : [])] }) + ((NC + 1) * (NC + 1) >> 1)) * 4, cx = info.wx + V[m], cy = info.wy + V[m + 1]; etat.rx = (etat.rx || 0) * Math.exp(-dt * 13); etat.ry = (etat.ry || 0) * Math.exp(-dt * 13);
      const ap = tient + (nom === 'grimpe'); if (etat.appui !== undefined && etat.appui !== ap && !neuve) { etat.rx = borne(etat.cx + (etat.vx || 0) - cx, -90, 90); etat.ry = borne(etat.cy + (etat.vy || 0) - cy, -90, 90) } etat.appui = ap;
      if (Math.abs(etat.rx) + Math.abs(etat.ry) > .1) for (let i = 0; i < o2; i += 4) { V[i] += etat.rx; V[i + 1] += etat.ry }
      const nx = cx + etat.rx, ny = cy + etat.ry; if (etat.cx !== undefined) { etat.vx = borne(nx - etat.cx, -14, 14); etat.vy = borne(ny - etat.cy, -14, 14) } etat.cx = nx; etat.cy = ny }
  }
  return { place, index, compte };
})();
