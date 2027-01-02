/* La mascotte vivante (rendu : pantin.js). Elle marche, saute, s'accroche aux cartes, grimpe, danse, roule,
   fait ses exercices, s'endort, se laisse attraper, secouer, lancer… et le dit. Une seule boucle d'images, arrêtée dès que rien ne se voit.
   Sans WebGL : la même mascotte en image fixe, déplacée et penchée. */
window.vieMascotte = function (boite, bouton, dessin, opt) {
  const K = .84, COTE = 248, MARGE = 74, DESSUS = 92 /* de la place au-dessus : accrochée, sa tête dépasse du bord */, L = 84, G = 1900, R0 = PANTIN.REPOS; let HAUT = 100 * K;
  const alea = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.max(a, Math.min(b, v)), tire = l => l[Math.floor(Math.random() * l.length)];
  const e = { x: 60, y: 0, vx: 0, vy: 0, sens: 1, etat: 'chute', t: 0, fin: 0, ap: null, ang: 0, vang: 0, but: 0, suite: null, h: 0, vh: 0 };
  let prets = [], id = '', nom = '', teinte = 0, forme = 1, P = Object.assign({}, R0), rafle = 0, avant = 0, cligne = 2, traine = 0, tz = 0, tenu = null, aGlisse = false, pas = 0, oy = 0, vu = 0;
  let parleJusqua = 0, secoue = 0, dernierSens = 0, chutes = 0, tourne = 0, guide = null, perche = 0, regard = null, humeurImg = '';

  /* ---- le dessin : canvas 3D quand il est prêt, image en attendant ou à défaut ---- */
  const cv = document.createElement('canvas'), im = document.createElement('img'); im.alt = ''; im.draggable = false; dessin.append(im, cv);
  let at = null, pret = false, echelle = 1, un = 0, lents = 0, mesures = 0, demi = false;
  function taille() { const c = COTE * K, d = Math.min(devicePixelRatio || 1, 2.5) * echelle; cv.width = cv.height = Math.max(96, Math.round(c * d)) }
  function prepare() {
    if (at !== null) return; if ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 2) echelle = .75;
    taille(); at = PANTIN.atelier(cv) || false; if (!at) return;
    cv.addEventListener('webglcontextlost', () => { at = false; pret = false; montre() });
  }
  function montre() { cv.style.opacity = pret ? 1 : 0; im.style.opacity = pret ? 0 : 1 }
  function charge() { prepare(); if (!at) return montre(); at.prepare(nom, i => { if (i !== nom) return; pret = !!at && at.peau(i); montre(); demande() }) }

  /* ---- décor : étoiles quand elle est sonnée, z quand elle dort ---- */
  const deco = document.createElement('span'); deco.className = 'co-deco'; deco.innerHTML = '<i></i><i></i><i></i>'; boite.append(deco);
  let decoEtat = ''; const ecl = window.ECLATS ? ECLATS(boite, 300) : null, ombre = document.createElement('span'); ombre.className = 'co-ombre'; boite.prepend(ombre);
  /* ce qui part d'elle : ses éclats à elle, à la hauteur voulue (0 le sol, 1 le haut de la tête), un peu devant */
  const seme = (n, haut, force, devant) => ecl && ecl.jette(id, e.x + e.sens * (devant || 0), e.y - e.h - haut * 78 * K, n, force), poudre = (n, force, sens) => ecl && ecl.poussiere(e.x, e.y, n, sens, force);
  const decore = d => { if (d !== decoEtat) { decoEtat = d; deco.className = 'co-deco ' + d; [...deco.children].forEach((x, i) => x.textContent = d === 'zzz' ? 'z' : d === 'etoiles' ? '★' : '') } };

  const sol = () => { const y = opt.sol(); return y > innerHeight * .25 && y < innerHeight + 5 ? y - 2 : innerHeight - 8 };
  const MARGE_X = () => quatre() ? 56 : assise() ? 52 : 34, G0 = () => Math.max(MARGE_X(), opt.gauche ? opt.gauche() : 0); /* téléphone couché : elle reste à droite de la règle, là où il n'y a pas de texte */
  /* un choc : le corps s'écrase, dépasse, puis se pose (ressort), au lieu de changer de taille d'un coup */
  const Pv = { sx: 0, sy: 0 }, choc = (sy, sx) => { Pv.sy += (sy - 1) * 36; Pv.sx += (sx - 1) * 36 };
  const X = v => { const m = guide ? 52 : MARGE_X(); return borne(v, guide ? m : G0(), innerWidth - m) };
  /* une carte penchée : la hauteur de son bord juste sous la patte, pas celle de son coin le plus haut */
  const pentes = new WeakMap(), ligne = (el, r, x) => { let p = pentes.get(el); if (p === undefined) { p = 0; const st = getComputedStyle(el), t = st.transform, q = parseFloat(st.rotate); if (t && t !== 'none' && !(el instanceof SVGElement)) { const m = new DOMMatrixReadOnly(t); p = Math.atan2(m.b, m.a) } if (q) p += q * Math.PI / 180; if (Math.abs(p) > .15) p = 0; pentes.set(el, p) }
    return p ? r.top + r.height / 2 - el.offsetHeight / 2 / Math.cos(p) + (borne(x, r.left, r.right) - r.left - r.width / 2) * Math.tan(p) : r.top };
  /* accrochée, tout son corps pend devant la carte, jamais à côté : ses pattes sont du côté où elle regarde, son corps derrière elles */
  const CORPS = 90, tient = (l, r, x, sens) => r - l < CORPS + 14 ? (l + r) / 2 + sens * 30 : sens > 0 ? borne(x, l + CORPS, r - 14) : borne(x, l + 14, r - CORPS);
  function bords() { const s = sol(), l = [];
    for (const el of opt.bords()) { const r = el.getBoundingClientRect(); if (r.width > 90 && r.top > HAUT * .7 && r.top < s - HAUT * .9) l.push({ el, g: r.left + 18, d: r.right - 18, y: r.top, debout: el.dataset.appui === 'debout' }) } /* « debout » : on y marche, mais il n'y a rien à attraper (le sol du décor) */
    return l }
  /* dessinée assise : pas de marche ni de galipette, elle avance en petits bonds. Sur ses quatre pattes : elle marche, court, s'agrippe aux cartes (betes.js), à son rythme (ALLURE) */
  const quatre = () => !!PANTIN.pattes && PANTIN.pattes(id), bete = () => assise() || quatre(), ALLURE = { tortue: .65, panda: .8, mouton: .8, chat: 1.05, cerbere: 1.1 }, train = () => quatre() ? ALLURE[id] || 1 : 1; let chemin = 0, avantSens = 1;
  const assise = () => !!PANTIN.assis && PANTIN.assis(id), BONDS = { marche: 1, course: 1, equilibre: 1 }, SANS = { roule: 1, pirouette: 1, pompes: 1, jacks: 1, boxe: 1, karate: 1 };
  const COURT = { marche: 1, course: 1, equilibre: 1 };
  /* elle démarre et s'arrête en douceur ; après un demi-tour, elle attend d'être tournée */
  function avance(v, dt) { if (e.ap && e.g < e.d) e.but = borne(e.but, e.g, e.d); if (!quatre()) return e.x += e.sens * v * dt; v *= train(); if (e.pause > 0) { e.pause -= dt; return } const but = Math.min(v, Math.sqrt(2 * 300 * Math.max(0, (e.but - e.x) * e.sens)) + 12); e.va = (e.va || 0) + borne(but - (e.va || 0), -900 * dt, 380 * dt); e.x += e.sens * e.va * dt }
  function va(etat, duree) { if (assise() && BONDS[etat]) etat = 'sautille'; else if (bete() && SANS[etat] && !(quatre() && etat === 'pompes')) { etat = 'coucou'; duree = 1.9 } if (!COURT[etat]) e.va = 0; if (etat !== 'chute') e.agrippe = null; e.etat = etat; e.t = 0; e.fin = duree || 0; e.n = 0 }
  function hauteurAppui() { if (!e.ap) return sol(); if (!e.ap.isConnected) return null; const r = e.ap.getBoundingClientRect();
    if (!r.width || r.top < (perche ? HAUT - 6 : HAUT * .45) || r.top > sol() - 14) return null; e.g = r.left + Math.min(18, r.width / 4); e.d = r.right - Math.min(18, r.width / 4); return ligne(e.ap, r, e.x) }
  function tombe(vx, vy) { e.lache = e.ap; e.tl = .35; e.ap = null; e.vx = vx || 0; e.vy = vy || 0; e.haut = e.y; va('chute') }
  const dit = (quoi, tout) => opt.dit && opt.dit(quoi, tout);

  /* le geste préféré de chacun, en plus de la vie commune */
  const FAVORIS = { panda: ['mange', 'mange', 'dodo'], tortue: ['numero', 'numero', 'assis', 'dodo'], fennec: ['numero', 'numero', 'coucou', 'danse'], cerbere: ['numero', 'numero', 'course', 'colere'], mouton: ['numero', 'numero', 'colere', 'sautille'], chat: ['numero', 'numero', 'glisse', 'etire2'], braise: ['flambe', 'flambe', 'course'], pepin: ['roule', 'roule', 'pirouette'], bloc: ['pompes', 'jacks'], patate: ['boxe', 'boxe', 'sautille', 'karate'], nuage: ['flotte', 'flotte', 'sautille'], bulle: ['flotte', 'cherche', 'sautille'], glacon: ['glisse', 'glisse', 'danse'], roi: ['rugit', 'rugit', 'coucou'] };
  /* ---- décider quoi faire ensuite ---- */
  const DUREE = { tortue: 3, fennec: 2.6, mouton: 2.8, chat: 2.3, cerbere: 3 };
  let sac = [], pose = 0; const BOUGE = ['marche', 'sautille', 'course', 'equilibre', 'saute', 'roule'];
  function decide() {
    if (guide) return suitGuide();
    if (!sac.length) { sac = ['marche', 'sautille', 'saute', 'marche', 'course', 'saute', 'danse', 'sautille', 'marche', 'saute', 'equilibre', 'pompes', 'marche', 'pirouette', 'saute', 'course', 'roule', 'boxe', 'sautille', 'saute', 'jacks', 'marche', 'assis', 'cherche', 'saute', 'coucou']; if (assise()) sac = ['sautille', 'saute', 'mange', 'assis', 'sautille', 'saute', 'coucou', 'cherche', 'sautille', 'mange', 'danse', 'saute', 'glisse', 'repos', 'sautille', 'dodo']; else if (quatre()) sac = ['marche', 'saute', 'marche', 'assis', 'saute', 'course', 'saute', 'cherche', 'marche', 'saute', 'coucou', 'marche', 'saute', 'danse', 'sautille', 'saute', 'repos', 'marche', 'pompes', 'saute', 'glisse', 'saute', 'dodo']; else if (Math.random() < .5) sac.push('dodo'); for (let i = sac.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[sac[i], sac[j]] = [sac[j], sac[i]] } }
    /* la prise a glissé : elle s'y remet, et cette fois elle tient */
    if (e.encore) { const el = e.encore, b = bords().find(k => k.el === el); e.encore = null; if (b && e.ap !== el) return vise(b, false) }
    /* jamais deux gestes sur place à la suite : elle se balade toujours entre les deux */
    let quoi = Math.random() < .22 ? tire(FAVORIS[id] || ['danse']) : sac.pop(); if (pose && !BOUGE.includes(quoi)) { if (!sac.includes(quoi)) sac.unshift(quoi); quoi = tire(assise() ? ['sautille', 'saute'] : ['marche', 'marche', 'saute', 'course']) } pose = !BOUGE.includes(quoi);
    if (quoi === 'mange' && window.HABITS && HABITS.tient()) quoi = 'assis'; /* la patte est prise : pas de goûter */
    const g = e.ap ? e.g : G0(), dr = e.ap ? e.d : innerWidth - 34;
    if (['marche', 'sautille', 'course', 'equilibre'].includes(quoi)) { e.but = X(alea(g, dr)); if (Math.abs(e.but - e.x) < 70) e.but = X(e.x - g > dr - e.x ? g + alea(0, 20) : dr - alea(0, 20)); e.sens = e.but > e.x ? 1 : -1; e.pas0 = pas = 0; return va(quoi) }
    if (quoi === 'saute') { const l = bords().filter(b => b.el !== e.ap && Math.abs(b.y - e.y) > 40), m = l.filter(b => !b.debout); if (l.length) return vise(tire(m.length && Math.random() < .8 ? m : l)); return va('danse', 3) }
    if (quoi === 'roule') { const place = e.sens > 0 ? dr - e.x : e.x - g; if (place < 130) e.sens *= -1; if ((e.sens > 0 ? dr - e.x : e.x - g) < 130) return va('pirouette', .8); dit('roule'); return va('roule', .95) }
    if (quoi === 'dodo') { dit('dodo'); return va('etire', 1.7) }
    if (['danse', 'pompes', 'assis', 'cherche', 'jacks', 'boxe', 'flambe', 'flotte', 'glisse', 'rugit', 'karate', 'mange'].includes(quoi) && Math.random() < .5) dit(quoi);
    va(quoi, { danse: 4, pompes: alea(3.6, 5), assis: alea(3, 5), pirouette: .8, cherche: 3.2, jacks: 3.4, coucou: 1.9, boxe: 3.2, flambe: 2.4, flotte: 4.5, glisse: 1.5, rugit: 1.9, karate: 2.6, mange: 4.6, repos: 1.5, colere: 1.4, etire2: 1.3, numero: DUREE[id] || 2 }[quoi]);
  }
  function suitGuide() { const r = guide.getBoundingClientRect(); if (!r.width) return va('repos', .5); const bx = X(borne(e.x, r.left + 24, r.right - 24)), surNav = r.top > sol() - 20;
    if (surNav) { if (e.ap) { e.sens = r.left + r.width / 2 > e.x ? 1 : -1; e.suite = () => tombe(e.sens * 120, -260); return va('elan', .2) } const but = X(r.left + r.width / 2); if (Math.abs(but - e.x) > 12) { e.but = but; e.sens = but > e.x ? 1 : -1; return va('marche') } return va('montre', 2.4) }
    /* perchée sur une fenêtre ouverte : elle s'assoit au bord, regarde, salue ; elle danse si on essaie une musique */
    if (perche && e.ap === guide) { if (opt.musique && opt.musique()) return va('danse', 3); const q = tire(['assis', 'assis', 'coucou', 'repos', 'cherche']); return va(q, { assis: alea(3.5, 6), coucou: 1.9, repos: alea(1, 2), cherche: 3 }[q]) }
    if (e.ap === guide) { if (Math.abs(bx - e.x) > 10) { e.but = bx; e.sens = bx > e.x ? 1 : -1; return va('marche') } return va(Math.random() < .6 ? 'montre' : 'repos', 2) }
    vise({ el: guide, g: r.left + Math.min(18, r.width / 4), d: r.right - Math.min(18, r.width / 4), y: r.top }, true) }
  function vise(b, droit) { const sur = droit === false; droit = droit || assise() || b.debout || (!sur && bete() && Math.random() < .15); const rate = !droit && !sur && bete() && !guide && Math.random() < .25; /* saut en cloche : la main arrive pile sur le bord (ou les pieds, si « droit ») */
    const m = Math.min(46, (b.d - b.g) / 2); let bx = X(Math.random() < .5 ? b.g + alea(0, m) : b.d - alea(0, m)); if (!droit) bx = tient(Math.max(4, b.g - 18), Math.min(innerWidth - 4, b.d + 18), bx, bx > e.x ? 1 : -1); const y0 = ligne(b.el, b.el.getBoundingClientRect(), bx), by = droit ? y0 : y0 + prise(), monte = Math.max(30, e.y - by + 34), v = Math.sqrt(2 * G * monte), T = v / G + Math.sqrt(2 * Math.max(4, by - (e.y - monte)) / G);
    e.sens = bx > e.x ? 1 : -1; va('elan', quatre() ? id === 'chat' ? .52 : id === 'tortue' ? .4 : .3 : .26); e.suite = () => { poudre(3, .7, e.sens); e.ap = null; e.vx = (bx - e.x) / T; e.vy = -v; e.cible = { el: b.el, x: bx, T, droit, rate }; va('saut') } }
  /* hauteur des mains levées au-dessus des pieds, en pixels */
  const prise = () => (104 - (pret ? at.portee() : 14)) * K;
  /* tenue ou lâchée : le bord qu'elle peut attraper, juste au-dessus de ses pattes ou un peu plus bas */
  function aPortee() { if (!pret || guide) return null; const m = e.y - prise(); let r = null, n = 1e9;
    for (const b of bords()) { if (b.debout) continue; const d = ligne(b.el, b.el.getBoundingClientRect(), e.x) - m; if (d < -62 || d > prise() + 110 || e.x < b.g - 36 || e.x > b.d + 36) continue; if (Math.abs(d) < n) { n = Math.abs(d); r = { el: b.el, x: X(borne(e.x, b.g, b.d)), d } } }
    return r }
  function sAgrippe(b) { if (assise()) b.d -= prise(); /* elle se pose : ce sont ses pieds qui visent le bord */ e.agrippe = b; e.vx = borne((b.x - e.x) * 5, -160, 160); e.vy = b.d < -8 ? -Math.sqrt(2 * G * (12 - b.d)) : Math.max(0, Math.min(e.vy, 260)); e.lancee = false }
  function accroche(el, x) { const r = el.getBoundingClientRect(), g = Math.max(4, r.left), d = Math.min(innerWidth - 4, r.right); if (x < g + CORPS && e.sens > 0) e.sens = -1; else if (x > d - CORPS && e.sens < 0) e.sens = 1; /* trop près d'un coin : elle se retourne pour que son corps reste devant la carte */
    e.ap = el; e.x = tient(g, d, x, e.sens); e.y = ligne(el, r, e.x) + HAUT; /* tout de suite, sinon le corps descend d'un coup à l'image suivante */ e.h = 0; e.ang = borne(e.vx * .05, -20, 20); e.vang = borne(e.vx * .8, -190, 190); e.vx = e.vy = 0; e.rate = null; va('pend', alea(1.6, 4)); if (Math.random() < .3) dit('pend') }
  /* en quittant une prise, le corps reste où on le voit */
  function quittePrise() { if (!pret) return; const d = at.decal(); e.x += d[0] * K; e.y += d[1] * K }

  /* ---- une image ---- */
  function image(t) {
    rafle = 0; if (boite.hidden || document.hidden) return; if (opt.occupe()) { setTimeout(vit, 700); return }
    const brut = (t - avant) / 1000, dt = borne(brut || .016, .001, .034); avant = t; e.t += dt;
    const c = Object.assign({}, R0), T = e.t, px = e.x, py = e.y; if (e.sens !== avantSens) { avantSens = e.sens; e.pause = .17; e.va = 0 } const s = e.sens; let h = '', calmeYeux = false;
    const lac = P.yaw * Math.PI / 180, cl = Math.cos(lac), sl = Math.sin(lac);
    /* membre posé dans le repère du corps : i = côté, j = hauteur depuis le sol, k = devant (1 = un rayon) */
    const debout = !['roule', 'sonne', 'assis', 'dodo'].includes(e.etat) ? .32 : 0;
    const met = (n, i, j, k) => { if (n[0] === 'h') j += debout; c[n + 'x'] = 50 + (i * cl + k * sl) * 30; c[n + 'z'] = (k * cl - i * sl) * 30; c[n + 'y'] = 104 - j * 30 };
    const mains = (i, j, k) => { met('hl', -i, j, k); met('hr', i, j, k) }, pieds = (i, j, k) => { met('fl', -i, j, k); met('fr', i, j, k) };
    if (e.tl > 0) e.tl -= dt; else e.lache = null;
    let ya = null; if (!['chute', 'saut', 'tenu'].includes(e.etat)) { ya = hauteurAppui(); if (ya === null) { if (perche && e.ap) { perche = 0; guide = null; opt.lache && opt.lache() } const c = guide && guide.getBoundingClientRect(); if (c && c.width && c.top < sol() - 20) { e.ap = null; e.y = borne(e.y, HAUT, sol()); e.h = 0; vise({ el: guide, g: c.left + 18, d: c.right - 18, y: c.top }, true); const f = e.suite; e.suite = null; f() } else tombe() } }
    const pend = e.etat === 'pend' || e.etat === 'grimpe';
    if (ya !== null && !pend) { e.y = ya; if (e.ap && (e.x < e.g - 14 || e.x > e.d + 14)) e.x = borne(e.x, e.g, e.d); else if (!e.ap) e.x = X(e.x) }
    const saute2 = v => { e.vh = v }, vol = () => { e.vh -= G * dt; e.h = Math.max(0, e.h + e.vh * dt); if (e.h <= 0 && e.vh < 0) { const f = e.vh; e.vh = 0; if (f < -120) { choc(.82, 1.14); if (f < -330) poudre(2, .5) } return true } return false };
    c.yaw = s * 24; mains(1.22, .52, .2); pieds(.4, .24, .1);
    if (e.h > 0 && !['sautille', 'pirouette', 'joie', 'flotte'].includes(e.etat)) vol(); /* interrompue en l'air : elle retombe */
    switch (e.etat) {
      case 'repos': { if (quatre() && regard && t - regard.t < 1200 && T > .25 && Math.abs(regard.x - e.x) > 46 && (regard.x - e.x) * s < 0) e.sens = -s; const b = Math.sin(t / 420); c.cy += b * .9; c.sy = 1 + b * .02; c.sx = 1 - b * .015; mains(1.22, .52 + b * .05, .2); c.yaw = s * 20 + Math.sin(T * .9 + e.fin * 9) * 12;
        if (regard && t - regard.t < 2500) { const dx = regard.x - e.x, dy = regard.y - (e.y - 34 * K); c.yaw = borne(dx * .28, -55, 55); c.pit = borne(dy * .05, -16, 14) } else c.lx = Math.sin(T * 1.7 + e.fin) * .06; if (T > e.fin) decide(); break }
      case 'marche': { pas += dt * 12; avance(quatre() ? 66 : 82, dt); const a = Math.sin(pas), k = Math.cos(pas); c.yaw = s * 58; c.pit = 6;
        met('fl', -.4, .27 + Math.max(0, k) * .3, a * .48); met('fr', .4, .27 + Math.max(0, -k) * .3, -a * .48); met('hl', -1.02, .8 + Math.abs(a) * .12, -a * .62); met('hr', 1.02, .8 + Math.abs(a) * .12, a * .62);
        c.cy -= Math.abs(k) * 3.4; c.r = a * 4; if ((e.but - e.x) * s <= 0) va('repos', guide ? .1 : alea(.15, .9)); break }
      case 'course': { pas += dt * 19; avance(165, dt); if (quatre() && e.va > 90 && (e.pou = (e.pou || 0) - dt) < 0) { e.pou = .2; poudre(1, .5, s) } const a = Math.sin(pas), k = Math.cos(pas); c.yaw = s * 66; c.pit = 16; met('fl', -.38, .3 + Math.max(0, k) * .42, a * .62); met('fr', .38, .3 + Math.max(0, -k) * .42, -a * .62); met('hl', -.98, .95 + a * .1, -a * .7); met('hr', .98, .95 - a * .1, a * .7); c.cy -= 2 + Math.abs(k) * 5; c.r = a * 3; h = 'joie'; if ((e.but - e.x) * s <= 0) { choc(.86, 1.14); poudre(3, .7, -s); va('repos', alea(.4, 1)) } break }
      case 'sautille': { if (e.ap && e.g < e.d) e.but = borne(e.but, e.g, e.d); const bond = v => { saute2(v); e.vb = assise() ? Math.min(125, Math.max(0, (e.but - e.x) * s) * G / (2 * v)) : 105 }; /* assise, elle retombe pile où elle va */ if (!e.n) { e.n = 1; bond(300) } if (e.h > 0 || e.vh > 0) e.x += s * e.vb * dt; const pose = vol(); if (pose) { e.n++; if ((e.but - e.x) * s <= (assise() ? 6 : 0)) { e.h = 0; va('repos', guide ? .1 : alea(.2, .9)); break } bond(e.n % 3 ? 300 : 400) } const u = borne(e.h / 26, 0, 1); c.yaw = s * 46; c.sy = 1 + u * .09; c.sx = 1 - u * .05; mains(1.1, .6 + u * .95, .2); pieds(.4, .27 - u * .12, .1 - u * .3); h = e.n % 3 ? '' : 'joie'; break }
      case 'equilibre': { pas += dt * 7; avance(46, dt); const a = Math.sin(pas), k = Math.cos(pas), v = Math.sin(T * 3.1) * 8; c.yaw = s * 50; c.r = v; met('fl', -.2, .27 + Math.max(0, k) * .2, a * .42); met('fr', .2, .27 + Math.max(0, -k) * .2, -a * .42); met('hl', -1.5, 1.15 + v * .03, 0); met('hr', 1.5, 1.15 - v * .03, 0); h = Math.abs(v) > 6.5 ? 'oh' : ''; if ((e.but - e.x) * s <= 0) va('coucou', 1.1); break }
      case 'boxe': { const a = T * 9, g = Math.max(0, Math.sin(a)), d = Math.max(0, -Math.sin(a)); c.yaw = s * 34 + (g - d) * 16; c.cy -= Math.abs(Math.cos(a)) * 3; met('hl', -.7, 1.05, .8 + g * .9); met('hr', .7, 1.05, .8 + d * .9); met('fl', -.45, .27, .3); met('fr', .45, .27, -.2); h = 'effort'; if (T > e.fin) va('joie'); break }
      case 'numero': { const n = v => T >= v && T - dt < v; c.yaw = s * 24; e.graine = (e.graine || 0) - dt; const pluie = (a, b, d, ...x) => { if (T > a && T < b && e.graine <= 0) { e.graine = d; seme(...x) } };
        if (id === 'tortue') { h = T > .78 && T < 2.4 ? 'joie' : T < .75 ? 'effort' : ''; if (n(.78)) { seme(9, .8, 1.15); choc(1.14, .92) } pluie(.9, 1.9, .16, 1, .85, .6) }
        else if (id === 'fennec') { h = T > .4 && T < 2.3 ? 'joie' : ''; if (n(.62)) { seme(6, .35, 1.1, 6); choc(1.1, .95) } pluie(.8, 2, .14, 1, .4, .9, 6) }
        else if (id === 'mouton') { h = T < 1.12 ? 'effort' : T < 1.7 ? 'oh' : 'joie'; pluie(.35, 1.05, .15, 1, .6, .55); if (n(1.13)) { seme(13, .55, 1.35); e.vh = 330; e.h = .1; choc(1.2, 1.1) } }
        else if (id === 'chat') { h = T < .95 ? '' : 'joie'; calmeYeux = T < .95; if (n(.95)) { e.vh = 420; e.h = .1; e.vb = X(e.x + s * 92) - e.x; if (e.ap) e.vb = borne(e.x + e.vb, e.g, e.d) - e.x } if (T > .95 && e.h > 0) { e.x += e.vb / .44 * dt; if (e.vh - G * dt < 0 && e.h + e.vh * dt <= 0) { seme(11, .05, 1.1, 14); poudre(4, .8) } } }
        else if (id === 'cerbere') { h = T > 2.5 ? 'joie' : ''; pluie(.5, 2.4, .07, 1, .95, 1.1, alea(-22, 26)) }
        else { h = 'joie'; pluie(.2, 1.6, .16, 1, .7, .8) }
        if (T > e.fin) va('repos', 1); break }
      case 'elan': c.cy = 72; c.sy = .8; c.sx = 1.17; c.yaw = s * 40; mains(1.15, .5, -.6); c.ly = .08; h = 'effort'; if (T > e.fin) { const f = e.suite; e.suite = null; f ? f() : decide() } break;
      case 'saut': case 'chute': {
        e.vy += G * dt; e.x += e.vx * dt; e.y += e.vy * dt; if (e.haut === undefined || e.y < e.haut) e.haut = e.y; const lim = X(e.x); if (lim !== e.x) { if (Math.abs(e.vx) > 380) { choc(1.2, .74); dit('mur') } e.x = lim; e.vx *= -.55; e.sens *= -1 }
        const u = borne(e.vy / 900, -1, 1), bat = Math.sin(T * 26); c.sy = 1 + Math.abs(u) * .16; c.sx = 1 - Math.abs(u) * .1; c.yaw = s * 40; c.pit = -u * 14; c.r = borne(e.vx * .03, -24, 24);
        if (e.etat === 'saut') { mains(.9, 2.1, .4); h = 'joie' } else { met('hl', -1.15, 1.75 + bat * .35, .2); met('hr', 1.15, 1.75 - bat * .35, .2); h = u > .3 ? 'oh' : '' }
        pieds(.42, .12 - u * .1, -.25 * u);
        if (e.etat === 'saut') { const q = e.cible, r = q.el.isConnected && q.el.getBoundingClientRect(); if (T >= q.T) { const l = r ? ligne(q.el, r, q.x) : 0, y = r ? l + (q.droit ? 0 : prise()) : 0; if (r && r.width && Math.abs(y - e.y) < (perche && q.droit ? 400 : 44)) { /* une fenêtre qui grandit pendant son saut : elle atterrit quand même dessus */ if (q.droit) { e.y = l; e.ap = q.el; e.vx = e.vy = 0; choc(.76, 1.2); poudre(4, .8); va('recu', .3); if (perche === 1) { perche = 2; opt.arrive && opt.arrive() } } else { accroche(q.el, q.x); if (q.rate) { e.rate = q.el; e.fin = .75 } } } else { e.haut = e.y; va('chute') } } break }
        /* un bord à portée : elle ne se laisse pas tomber, elle l'attrape avec ses pattes */
        if (e.agrippe) { const b = e.agrippe, k = b.el.isConnected && b.el.getBoundingClientRect(), m = e.y - prise(), l = k && k.width ? ligne(b.el, k, e.x) : 0, d = k && k.width ? m - l : 999; if (assise() && k && k.width) { /* dessinée assise : elle se rattrape en se posant sur le bord */ if (e.vy >= 0 && e.y >= l - 3 && e.y < l + 60) { e.y = l; e.ap = b.el; e.vx = e.vy = 0; e.agrippe = null; e.lancee = false; choc(.76, 1.2); poudre(4, .8); dit('agrippe', true); va('recu', .3); break } if (e.y > l + 60 && e.vy > 0) e.agrippe = null } else if (Math.abs(d) < 14 || (e.vy >= 0 && d > -14 && d < 70)) { const v = e.vy; accroche(b.el, borne(e.x + s * 34, k.left + 14, k.right - 14)); e.fin = alea(2, 3.6); e.vang += borne(v * .25, 40, 150) * s; choc(1.13, .9); poudre(3, .6); dit('agrippe', true); break } if (d > 70 && e.vy > 0) e.agrippe = null }
        const y0 = sol(); let pose = null;
        if (e.vy > 0) { if (e.y >= y0) pose = { y: y0, el: null }; else if (!guide) for (const k of bords()) if (k.el !== e.lache && !(e.agrippe && e.agrippe.el === k.el) && py <= k.y + 3 && e.y >= k.y && e.x > k.g - 14 && e.x < k.d + 14) { pose = { y: k.y, el: k.el }; break } }
        /* lancée doucement, elle se rattrape au passage une fois sur deux */
        if (pose && pose.el && pose.el.dataset.appui !== 'debout' && e.lancee && pret && quatre() && !assise() && e.vy < 900 && Math.random() < .5) { e.agrippe = { el: pose.el, x: e.x }; e.lancee = false; pose = null }
        if (pose) { const f = e.vy, tete = tourne > 2.5; e.y = pose.y; e.ap = pose.el; e.vy = e.vx = 0; e.haut = undefined; choc(1 - Math.min(.46, f / 2100), 1 + Math.min(.38, f / 2600)); if (f > 260) poudre(f > 900 ? 7 : 4, Math.min(1.5, f / 700)); P.cy = 60 + Math.min(16, f / 65);
          if (guide) va('recu', .25); else if (tete) { dit('vertige', true); va('sonne', 2.6) } else if (f > 1050 && (e.lancee || Math.random() < .2)) { chutes++; dit(chutes > 2 ? 'encore' : 'mal', true); va('sonne', 2.2) } else { if (e.lancee) dit('ouf', true); va('recu', .4) } e.lancee = false; tourne = 0 }
        break }
      case 'recu': if (T > e.fin) va('repos', guide ? .1 : alea(.3, 1)); break;
      case 'sonne': { c.cy = 76; c.sy = .92; c.sx = 1.08; const a = T * 5; c.yaw = Math.sin(a) * 26; c.r = Math.cos(a) * 9; met('fl', -.58, .16, 1.25); met('fr', .58, .16, 1.25); mains(1.2, .32, .1); if (T > .9) met('hr', .8, 2.1, .35); h = 'mal'; if (T > e.fin) { chutes = Math.max(0, chutes - .4); va('repos', 1) } break }
      case 'pend': case 'grimpe': { /* pendue au bord par les deux mains : elle se balance, fait ses tractions, puis se hisse */
        const W = e.etat === 'pend', r = e.ap.getBoundingClientRect(), haut = ligne(e.ap, r, e.x); e.y = haut + HAUT; e.vang += (-e.ang * 34 - e.vang * 2) * dt; e.ang += e.vang * dt; c.yaw = s * 30; c.r = -e.ang; pendantes(c, -e.ang * 1.5, Math.sin(T * 4) * 3);
        tract = W ? .5 - .5 * Math.cos(Math.max(0, T - .5) * 4.2) : borne(tract + dt / .22, 0, 1); h = !W || tract > .35 ? 'effort' : ''; if (!W) c.sy = .95;
        if (W && e.rate) { h = 'oh'; e.y += borne((T - .3) / .45, 0, 1) ** 2 * 16 } /* ses pattes glissent… */ if (T > e.fin) { quittePrise(); if (W && e.rate) { e.encore = e.rate; e.rate = null; dit('rate', true); tombe(e.vang * .3, 40) } else if (W && Math.random() < .12) tombe(e.vang * .6, 0); else if (W) { e.fin = .3; e.etat = 'grimpe'; e.t = 0; e.y = haut + HAUT } else { e.ap = null; e.lache = null; e.ang = 0; e.haut = e.y; e.vx = 0; e.vy = -Math.sqrt(2 * G * Math.max(20, e.y - haut + 20)); P.cy = c.cy; va('chute') } }
        break }
      case 'pompes': { const k = .5 - .5 * Math.cos(T * 5), a = 52 + k * 9; c.yaw = s * 46; c.r = s * a; c.cx = 50 - s * 6; c.cy = 79 + k * 8; c.sx = .86; c.flx = 50 - s * 48; c.frx = 50 - s * 30; if (s < 0) [c.flx, c.frx] = [c.frx, c.flx]; c.fly = c.fry = 97; h = k > .25 ? 'effort' : ''; if (T > e.fin) { P.r *= .5; va('coucou', 1.4) } break }
      case 'jacks': { const k = .5 - .5 * Math.cos(T * 9), o = Math.abs(Math.sin(T * 9)); c.yaw = s * 8; c.cy -= o * 9; mains(1.25 - k * .35, .5 + k * 1.75, .1); pieds(.32 + k * .38, .27 + o * .3, .05); h = 'joie'; if (T > e.fin) va('repos', 1.5); break }
      case 'danse': { const a = T * 7, b = Math.sin(a), o = Math.abs(Math.cos(a)); c.yaw = b * 34 + (T > 1.8 && T < 2.5 ? (T - 1.8) / .7 * 360 : T >= 2.5 ? 360 : 0); c.cy -= o * 6; c.cx += b * 4; c.r = b * 9; c.sy = 1 + (o - .5) * .1; met('hl', -1.1, b > 0 ? 2.0 : .7, .35); met('hr', 1.1, b > 0 ? .7 : 2.0, .35); met('fl', -.45, .27 + Math.max(0, b) * .35, .1); met('fr', .45, .27 + Math.max(0, -b) * .35, .1); h = 'joie'; if (T > e.fin) { P.yaw -= 360; va('repos', 1.2) } break }
      case 'pirouette': { if (!e.n) { e.n = 1; saute2(470) } vol(); const k = borne(T / .62, 0, 1); c.yaw = s * 24 + s * 360 * (k * k * (3 - 2 * k)); mains(1.2, 1.5, 0); pieds(.3, .1, -.1); h = 'joie'; if (T > e.fin) { P.yaw -= s * 360; e.h = 0; va('coucou', 1.1) } break }
      case 'roule': { const k = borne(T / e.fin, 0, 1); e.x += s * 130 * dt; if (X(e.x) !== e.x) e.x = X(e.x); c.yaw = s * 76; c.pit = 360 * k; c.cy = 75; const a = k * 2 * Math.PI, f = (n, i, b) => met(n, i, .97 + Math.cos(b) * .92, Math.sin(b) * .92); f('hl', -.6, a + 1); f('hr', .6, a + 1); f('fl', -.36, a + 2.5); f('fr', .36, a + 2.5); h = 'joie'; if (T > e.fin) { P.pit -= 360; va('sonnette', 1) } break }
      case 'sonnette': c.yaw = Math.sin(T * 9) * 14 * (1 - T); c.r = Math.sin(T * 9) * 8 * (1 - T); h = T < .7 ? 'oh' : 'joie'; if (T > e.fin) va('repos', 1); break;
      case 'assis': { const a = Math.sin(T * 3.2); c.cy = 76; c.yaw = s * 30; c.r = Math.sin(T * 1.6) * 4; met('fl', -.56, .14 + a * .09, 1.25); met('fr', .56, .14 - a * .09, 1.25); mains(1.25, .28, .1); c.lx = Math.sin(T * .8) * .05; h = T % 4 > 2.6 ? 'joie' : ''; if (T > e.fin) { choc(1.12, .94); va('repos', 1) } break }
      case 'cherche': { const g = T < 1.5 ? -1 : 1; c.yaw = g * 62; c.pit = 8; c.cy -= 1; c.sy = 1.04; met(g < 0 ? 'hl' : 'hr', g * .72, 1.62, .78); calmeYeux = true; if (T > e.fin) va('repos', 1); break }
      case 'montre': { const cote = e.x < innerWidth / 2 ? 1 : -1; c.yaw = cote * 14; const a = Math.sin(T * 8) * 3; c[cote > 0 ? 'hrx' : 'hlx'] = 50 + cote * 46; c[cote > 0 ? 'hry' : 'hly'] = 96 + a; c.r = cote * 5; c.cy -= Math.abs(Math.sin(T * 4)) * 2.5; h = T % 2 > 1.2 ? 'joie' : ''; if (T > e.fin) va('repos', .8); break }
      case 'etire': { const k = Math.sin(borne(T / e.fin, 0, 1) * Math.PI); c.sy = 1 + k * .13; c.sx = 1 - k * .07; c.cy -= k * 4; mains(1.17 - k * .2, .63 + k * 1.6, .2); h = 'baille'; if (T > e.fin) va('dodo', alea(4, 6)); break }
      case 'dodo': { const q = Math.sin(T * 1.9); c.yaw = s * 14; c.pit = 9 + q * 3; c.r = s * (11 + q * 3); c.cy = 77 - q; c.sy = .95 + q * .035; c.sx = 1.03 - q * .015; met('fl', -.58, .16, 1.25); met('fr', .58, .16, 1.25); mains(1.16, .22, .3); h = 'dodo'; if (T > e.fin) { choc(1.16, .93); dit('reveil'); va('etire2', 1.1) } break }
      /* ---- le geste de chacun ---- */
      case 'flambe': { const k = Math.max(0, Math.sin(T * 5.2)); c.sy = .94 + k * .24; c.sx = 1.05 - k * .13; c.cy -= k * 5; c.yaw = s * 10 + Math.sin(T * 26) * 3; mains(1.15, .5 + k * 1.3, .2); h = k > .4 ? 'joie' : 'effort'; if (T > e.fin) va('repos', .8); break }
      case 'flotte': { const f = T < e.fin - .5; if (f) { e.h += (34 + Math.sin(T * 2.4) * 9 - e.h) * Math.min(1, dt * 3.4); e.vh = 0; e.x += s * 34 * dt; const x = X(e.x); if (x !== e.x || (e.ap && (e.x < e.g || e.x > e.d))) { e.x = e.ap ? borne(x, e.g, e.d) : x; e.sens *= -1 } } else { e.h = Math.max(0, e.h - 70 * dt); e.vh = 0 } c.yaw = s * 26; c.r = Math.sin(T * 2.4) * 7; const a = Math.sin(T * 6) * .16; mains(1.35, .95 + a, 0); pieds(.36, .12 + a * .4, -.25); h = 'joie'; if (T > e.fin && e.h <= 0) va('recu', .3); break }
      case 'glisse': { const v = 250 * Math.max(0, 1 - T / e.fin), mur = e.ap ? [e.g, e.d] : [G0(), innerWidth - MARGE_X()]; e.x += e.sens * v * dt; if (e.x < mur[0] || e.x > mur[1]) { e.x = borne(e.x, mur[0], mur[1]); e.sens *= -1 } c.yaw = s * 52; c.r = -s * 12 * (v / 250); c.cy += 2; mains(1.4, .95 + Math.sin(T * 13) * .14, 0); met('fl', -.42, .24, -.35); met('fr', .42, .24, .5); h = 'joie'; if (T > e.fin) va('repos', .8); break }
      case 'rugit': { const k = borne((T - .35) / .15, 0, 1) * borne((e.fin - T) / .25, 0, 1); c.yaw = s * 12 + k * Math.sin(T * 44) * 3; c.pit = -k * 12; c.sy = 1 + k * .1 - (T < .35 ? .1 : 0); c.sx = 1 + k * .05; mains(1.2, .5 + k * 1.25, .3); pieds(.46, .24, .1); h = k > .3 ? 'rugit' : ''; if (T > e.fin) va('coucou', 1.1); break }
      case 'karate': { const n = T % 1.3, k = borne(n / .16, 0, 1) * borne((.62 - n) / .2, 0, 1); c.yaw = s * (34 - k * 22); c.r = -s * k * 20; met('hl', -.75, 1.05, .8); met('hr', .75, .95, .8); if (s > 0) met('fr', .5 + k * 1.2, .24 + k * .75, .15); else met('fl', -.5 - k * 1.2, .24 + k * .75, .15); h = k > .2 ? 'effort' : ''; if (T > e.fin) va('joie'); break }
      case 'mange': { c.yaw = s * 22; if (T > .7 && T < e.fin - .6 && (e.graine = (e.graine || 0) - dt) < 0) { e.graine = .42; seme(1, .5, .6, 14) } h = T > .4 && T < e.fin - .5 ? 'mange' : ''; if (T > e.fin) va(Math.random() < .4 ? 'coucou' : 'repos', 1.6); break }
      case 'etire2': { const k = Math.sin(borne(T / e.fin, 0, 1) * Math.PI); c.sy = 1 + k * .12; mains(1.1, .63 + k * 1.5, .1); h = 'joie'; if (T > e.fin) va('repos', 1.5); break }
      case 'coucou': { const a = Math.sin(T * 15) * .28; c.yaw = s * 12; met(s > 0 ? 'hr' : 'hl', s * (1.2 + a), 1.95, .3); c.r = -s * 6; c.cy -= Math.abs(Math.sin(T * 7.5)) * 3; h = 'joie'; if (T > e.fin) va('repos', alea(1, 2)); break }
      case 'joie': { if (!e.n) { e.n = 1; saute2(430); if (bete()) seme(6, .5, 1) } if (vol() && T < .95) { e.n++; saute2(430) } mains(1.05, 2.05, .2); if (e.h > 3) pieds(.5, .1, -.1); c.sy = 1.05; c.yaw = e.n > 1 ? s * 20 + 360 * borne((T - .47) / .42, 0, 1) : s * 20; h = 'joie'; if (T > 1.25 && e.h <= 0) { if (P.yaw > 200) P.yaw -= 360; e.h = 0; va('repos', 1.3) } break }
      case 'colere': { c.yaw = Math.sin(T * 30) * 8; c.cy -= Math.abs(Math.sin(T * 16)) * 4; mains(.95, .8, .75); met('fl', -.43, .27 + Math.max(0, Math.sin(T * 16)) * .3, .1); met('fr', .43, .27 + Math.max(0, -Math.sin(T * 16)) * .3, .1); h = 'mal'; if (T > e.fin) va('repos', 1); break }
      case 'tenu': { const nx = bete() ? borne(tenu.x, 52, innerWidth - 52) : tenu.x, ny = tenu.y + HAUT - 6; e.vx = e.vx * .7 + ((nx - e.x) / dt) * .3; e.vy = e.vy * .7 + ((ny - e.y) / dt) * .3; e.x = nx; e.y = ny; e.vang += (-e.ang * 60 - e.vang * 3 - e.vx * 1.1) * dt; e.ang = borne(e.ang + e.vang * dt, -80, 80);
        const v = Math.abs(e.vx), d = Math.sign(e.vx), pres = aPortee(); e.tend = (e.tend || 0) + ((pres && v < 520 ? 1 : 0) - (e.tend || 0)) * Math.min(1, dt * 12); if (v > 420 && d !== dernierSens) { dernierSens = d; secoue += 1 } secoue = Math.max(0, secoue - dt * 1.1); if (secoue > 5) { secoue = 2; tourne = 3; dit('secoue', true) } tourne = Math.max(0, tourne - dt * .25);
        c.r = -e.ang; c.yaw = s * 30 * (tourne > 2.5 && T * 3 % 2 < 1 ? -1 : 1); { const j = Math.sin(T * 12) * 5; pendantes(c, -e.ang * 1.35, j); mains(1.15, .75 + Math.sin(T * 10) * .16, .1) } h = tourne > 2.5 ? 'mal' : v > 500 ? 'oh' : e.tend > .5 ? 'effort' : T % 3 > 1.6 ? 'joie' : ''; break }
    }
    chemin += Math.abs(e.x - px) / K; if (quatre() && ['marche', 'course', 'equilibre', 'dodo', 'assis', 'coucou'].includes(e.etat)) c.r = c.pit = 0; if (quatre() && e.etat === 'pompes') { c.r = 0; c.cx = 50; c.cy = R0.cy; c.sx = 1 }
    if (bete()) { if (!['tenu', 'pend', 'grimpe'].includes(e.etat)) e.x = X(e.x); if (['assis', 'dodo', 'sonne'].includes(e.etat)) c.cy = 60; if (quatre() && e.etat === 'elan') { c.sy = .93; c.sx = 1.05 } if (!['cherche', 'montre'].includes(e.etat)) c.yaw = s * 24; P.yaw = (P.yaw + 540) % 360 - 180 }
    /* le corps rattrape la pose voulue : c'est ce qui rend tout souple */
    const vif = ['pend', 'grimpe', 'tenu', 'roule', 'pompes'].includes(e.etat), q = 1 - Math.exp(-dt * 17), qm = vif ? 1 - Math.exp(-dt * 42) : 1 - Math.exp(-dt * 20), qy = 1 - Math.exp(-dt * (['danse', 'pirouette', 'joie', 'roule'].includes(e.etat) ? 34 : 9));
    traine = traine * .86 + borne((e.x - px) * -.09, -.7, .7) * .14; tz = tz * .86 + borne((e.y - py) * .05 - (e.vh > 0 ? .3 : 0), -.5, .5) * .14;
    for (const k of ['sx', 'sy']) { Pv[k] += ((c[k] - P[k]) * 500 - 17 * Pv[k]) * dt; P[k] = borne(P[k] + Pv[k] * dt, .55, 1.5) }
    for (const k in c) if (k in P && k !== 'sx' && k !== 'sy') P[k] += (c[k] - P[k]) * (k === 'yaw' ? qy : k === 'pit' ? (vif ? .9 : q) : k[0] === 'h' || k[0] === 'f' || k === 'cx' || k === 'cy' ? qm : q);
    P.px = traine; P.pz = tz;
    cligne -= dt; if (cligne < -.12) cligne = Math.random() < .2 ? .12 : alea(1.6, 4.6); const cil = cligne < 0 ? .1 : 1;
    decore(e.etat === 'sonne' ? 'etoiles' : e.etat === 'dodo' ? 'zzz' : '');
    /* bouche : suit les paroles */
    let bou = null; if (t < parleJusqua && h !== 'dodo') { const a = Math.abs(Math.sin(t / 74) * Math.sin(t / 193 + 1)); bou = [1.05, .16 + a * .95, h === 'mal' || h === 'oh' ? 1 : 0] }
    if (h === 'rugit') { bou = [1.5, 1.5 + Math.sin(T * 40) * .12, 1]; h = 'mal' }
    if (h === 'baille') { bou = [.8, Math.sin(borne(T / e.fin, 0, 1) * Math.PI) * 1.25, 1]; h = T > .3 ? 'dodo' : '' }
    un++; if (!demi || un % 2) peins(h, cil, bou, calmeYeux);
    if (pret && brut < .2) { mesures++; if (brut > .024) lents++; if (mesures >= 70) { if (lents > 35) { if (echelle > .6) { echelle *= .75; taille(); peins(h, cil, bou, calmeYeux) /* changer de taille efface la toile : on redessine tout de suite */ } else demi = true } mesures = lents = 0 } }
    place(dt); demande(e.etat === 'dodo' ? 60 : 0);
  }
  /* jambes qui suivent le corps penché de a degrés (pendantes, ou tendues derrière) ; j : elles s'agitent */
  let tract = 0;
  function pendantes(c, a, j) { a *= Math.PI / 180; const ca = Math.cos(a), sa = Math.sin(a); for (const [n, x, d] of [['fl', -12, j], ['fr', 12, -j]]) { c[n + 'x'] = c.cx + (x + d) * ca - 38 * sa; c[n + 'y'] = c.cy + (x + d) * sa + (38 - Math.abs(d) * .6) * ca } }
  let om = 0;
  function peins(h, cil, bou, droit) {
    if (pret) { const barre = e.etat === 'pend' || e.etat === 'grimpe', tenue = e.etat === 'tenu', haut = 104 - HAUT / K; at.dessine(P, h, cil, [-MARGE, -DESSUS, COTE], { etat: e.etat, T: e.t, h: e.h, chemin, tient: barre ? 'mains' : tenue ? 'tete' : '', prise: tenue ? haut + 7 : haut, mange: e.etat === 'mange' ? borne(e.t / .5, 0, 1) * borne((e.fin - e.t) / .5, 0, 1) : 0, voix: bou ? bou[1] : 0, eveil: e.etat === 'cherche' || e.etat === 'recu' || e.etat === 'coucou' || (regard && performance.now() - regard.t < 2500), tire: tract, tend: tenue ? e.tend || 0 : 0, qui: id, guette: id === 'chat' && e.fin > .5, vy: e.vy, wx: e.x / K, wy: (e.y - e.h) / K, versY: regard && performance.now() - regard.t < 2500 ? borne(regard.y - (e.y - 40), -200, 200) : undefined, sol: e.etat === 'pompes', pose: !barre && !tenue && e.etat !== 'saut' && e.etat !== 'chute', tete: bou ? Math.sin(performance.now() / 95) * 3.2 * bou[1] : 0 }); return }
    const k = h === 'joie' ? 'joie' : h === 'effort' || h === 'mal' ? 'effort' : ''; if (humeurImg !== nom + k + teinte) { humeurImg = nom + k + teinte; im.src = persoImg(id, k, tenue(teinte, forme)); im.style.filter = persoFiltre(id, teinte) }
    const y = P.yaw * Math.PI / 180; im.style.transform = 'translate(' + ((P.cx - 50) * K).toFixed(1) + 'px,' + ((P.cy - 59) * K).toFixed(1) + 'px) rotate(' + (P.r + P.pit * Math.sin(y)).toFixed(1) + 'deg) scale(' + (P.sx * (e.sens < 0 ? -1 : 1)).toFixed(3) + ',' + P.sy.toFixed(3) + ')';
  }
  function place(dt) { boite.style.transform = 'translate3d(' + (e.x - L / 2).toFixed(1) + 'px,' + (e.y - e.h - 104 * K).toFixed(1) + 'px,0)';
    /* l'ombre reste au sol quand elle saute, et s'efface quand plus rien ne la porte */
    const vole = ['saut', 'chute', 'tenu', 'pend', 'grimpe'].includes(e.etat), cible = vole ? 0 : 1 - borne(e.h / 90, 0, .7); om += (cible - om) * (dt ? 1 - Math.exp(-dt * (vole ? 30 : 16)) : 1); ombre.style.transform = 'translate(0,' + e.h.toFixed(1) + 'px) scale(' + ((.7 + .3 * om) * (quatre() ? 1 : .86) * P.sx).toFixed(3) + ')'; ombre.style.opacity = om.toFixed(2);
    if (ecl && dt) ecl.image(dt, e.x - 150, e.y - e.h - 40 * K - 150); if (opt.suit) opt.suit(e.x, e.y - e.h, e.etat === 'pend' || e.etat === 'grimpe') }
  function demande(ms) { if (opt.calme) return vit(); /* « réduire les animations » : une pose, jamais de boucle */ if (rafle) return; rafle = 1; if (ms) setTimeout(() => { requestAnimationFrame(image) }, ms); else requestAnimationFrame(image) }
  function immobile() { if (guide) { const r = guide.getBoundingClientRect(); e.x = X(r.right - 40); e.y = Math.min(sol(), Math.max(HAUT, r.top)) } else { e.x = X(opt.gauche && opt.gauche() ? innerWidth * .66 : 44); e.y = sol() } P = Object.assign({}, R0, { yaw: 14 }); peins('', 1, null); place() }
  function vit() { if (!id || boite.hidden) return; if (opt.calme) return immobile(); if (!vu) { vu = 1; e.x = X(opt.depart ? opt.depart() : innerWidth * .2); e.y = -10; va('chute') } demande() }

  /* ---- le téléphone : penché, elle glisse du côté qui descend ; secoué, elle décolle (les bords de l'écran l'arrêtent). Sur iPhone, Safari veut un accord, demandé une seule fois, quand on touche la créature. ---- */
  const suitPente = () => !opt.penche || opt.penche(); let accord = 0; bouton.addEventListener('click', () => { if (accord || opt.calme || !suitPente()) return; accord = 1; for (const C of [window.DeviceMotionEvent, window.DeviceOrientationEvent]) if (C && C.requestPermission) C.requestPermission().catch(() => { }) });
  let penche = 0, repit = 0; const LIBRE = ['repos', 'assis', 'marche', 'course', 'sautille', 'cherche', 'coucou', 'mange', 'danse', 'etire', 'dodo', 'equilibre'], dispo = () => pret && !opt.calme && suitPente() && !guide && !tenu && !boite.hidden && !document.hidden && LIBRE.includes(e.etat) && performance.now() > repit;
  addEventListener('deviceorientation', ev => { if (ev.gamma === null || Math.abs(ev.beta) > 100) return; const a = ((screen.orientation && screen.orientation.angle) || 0) % 360, g = a === 90 ? ev.beta : a === 270 ? -ev.beta : a === 180 ? -ev.gamma : ev.gamma; if (Math.abs(g) < 32) { penche = 0; return } if (!penche) penche = performance.now(); if (performance.now() - penche > 260 && dispo()) { e.h = 0; e.sens = g > 0 ? 1 : -1; const bord = g > 0 ? innerWidth - MARGE_X() : G0(); repit = performance.now() + 1700; if (Math.abs(bord - e.x) > 30) { va('glisse', 1.5); demande() } } });
  addEventListener('devicemotion', ev => { const q = ev.acceleration; if (!q || q.x === null) return; const n = Math.hypot(q.x, q.y, q.z); if (n > 17 && dispo()) { repit = performance.now() + 2600; e.h = 0; const c = q.x > 0 ? -1 : 1; e.sens = c; tombe(c * Math.min(620, 150 + n * 14), -Math.min(900, 380 + n * 16)); dit('secoue', true); demande() } });

  /* ---- le doigt ---- */
  bouton.addEventListener('pointerdown', ev => { if (opt.calme || ev.button) return; aGlisse = false; oy = { x: ev.clientX, y: ev.clientY }; bouton.setPointerCapture(ev.pointerId) });
  bouton.addEventListener('pointermove', ev => { if (!oy) return; if (!aGlisse) { if (Math.hypot(ev.clientX - oy.x, ev.clientY - oy.y) < 8) return; aGlisse = true; const dort = e.etat === 'dodo'; e.ap = null; e.vx = e.vy = e.vang = e.ang = e.h = 0; secoue = 0; tenu = {}; va('tenu'); dit(dort ? 'reveille' : 'tenu', true); bouton.classList.add('tenu') } tenu.x = ev.clientX; tenu.y = ev.clientY });
  const lache = () => { oy = 0; bouton.classList.remove('tenu'); if (tenu && e.etat === 'tenu') { tenu = null; quittePrise(); e.x = X(e.x); const vx = borne(e.vx, -1100, 1100), vy = borne(e.vy, -1300, 900), pres = Math.hypot(vx, vy) < 520 && aPortee(); e.tend = 0; tombe(vx, vy); if (pres) { sAgrippe(pres); demande(); return } e.lancee = true; if (Math.hypot(vx, vy) > 700) dit('lance', true); if (Math.abs(vx) > 30) e.sens = vx > 0 ? 1 : -1 } };
  bouton.addEventListener('pointerup', lache); bouton.addEventListener('pointercancel', lache);
  addEventListener('pointermove', ev => { regard = { x: ev.clientX, y: ev.clientY, t: performance.now() } }, { passive: true });
  addEventListener('pointerdown', ev => { regard = { x: ev.clientX, y: ev.clientY, t: performance.now() } }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) vit() }); addEventListener('resize', vit);
  const libre = () => !['pend', 'grimpe', 'saut', 'chute', 'tenu', 'elan'].includes(e.etat);
  return {
    habille(i, t, st) { teinte = t || 0; forme = st || 1; const n = i + '-' + (st || 1); if (n !== nom) { id = i; nom = n; HAUT = PANTIN.TAILLE[st || 1] * K; pret = false; charge() } if (at) at.colore(teintDe(id, teinte)); if (ecl) ecl.habille(id, teintDe(id, teinte)[3] || null); if (!at) prets = ['', 'joie', 'effort'].map(k => { const x = new Image(); x.src = persoImg(id, k, tenue(teinte, forme)); x.decode && x.decode().catch(() => {}); return x }); vit() }, vit, membres: () => at && at.longueurs ? at.longueurs() : null,
    joie() { if (opt.calme || !id) return; if (!libre()) { if (e.etat === 'pend') { e.vang += 260; e.fin = e.t + 1.6 } return } e.h = 0; va('joie'); demande() },
    fache() { if (!opt.calme && libre()) { va('colere', 1.4); demande() } },
    parle(ms) { parleJusqua = performance.now() + ms },
    perche(el) { perche = el ? 1 : 0; guide = el || null; if (opt.calme) { if (el && opt.arrive) opt.arrive(); /* la fenêtre glisse encore ? on se replace quand elle est arrivée */ if (el) { const f = () => guide === el && vit(); Promise.allSettled(el.getAnimations().map(a => a.finished)).then(f); setTimeout(f, 450) } return vit() } if (libre()) va('repos', .05); else if (el && e.etat !== 'tenu') tombe(e.vx * .3, Math.max(0, e.vy)); vit() }, perchee: () => !!perche,
    guide(el) { perche = 0; guide = el || null; if (opt.calme) return vit(); if (libre() || !guide) { if (libre()) va('repos', .05) } vit() },
    glisse: () => aGlisse, etat: () => e.etat, vivante: () => pret, ou: () => ({ x: e.x, y: e.y - e.h }),
    force(s, d) { e.but = X(e.x + (e.x > innerWidth / 2 ? -1 : 1) * 190); e.sens = e.but > e.x ? 1 : -1; va(s, d || 3) }, vise() { const l = bords(); if (l.length) vise(l[l.length - 1], bete() ? false : undefined); return l.length }, bords: () => bords().map(b => ({ g: b.g, d: b.d, y: b.y, debout: b.debout }))
  };
};
