/* La garde-robe (onglet Panda) : on touche un objet, le panda le porte. Tout est à toi dès le départ ; seules les couleurs se gagnent, avec les matins à l'heure.
   Les objets et la façon de les dessiner sont dans mascotte/habits.js. */
{
const { $, H, ic, toast, change, peint, PLUS } = APP, page = $('p-panda');
/* cinq familles, toutes visibles d'un coup ; une famille peut avoir plusieurs étagères */
const FAMILLES = { pelage: ['Couleur', ['pelage']], tete: ['Tête', ['tete', 'yeux'], ['tete', 'bonnet']], haut: ['Corps', ['haut', 'cou', 'dos'], ['haut', 'marin']], main: ['Patte', ['main'], ['main', 'crayon']], pieds: ['Pieds', ['pieds'], ['pieds', 'pluie']] };
const ETAGERES = { tete: 'Sur la tête', yeux: 'Sur les yeux', haut: 'Habits', cou: 'Autour du cou', dos: 'Sur le dos', main: 'Dans la patte', pieds: 'Aux pieds' };
let rayon = 'tete', essai = null; const vignettes = {}, vignette = (r, id) => vignettes[r + id] = vignettes[r + id] || HABITS.vignette(r, id);

/* ---------- le portrait : le panda tel qu'il est habillé, dans la même toile que la mascotte ---------- */
let at = null, toile = null, attend = null; const LARGE = [-34, -64, 172], SERRE = [-13, -19, 126];
function atelier() { return attend = attend || new Promise((ok, non) => { toile = document.createElement('canvas'); toile.width = toile.height = 600; at = PANTIN.atelier(toile, true); if (!at) return non(Error('sans WebGL')); at.prepare('panda-1', () => { at.peau('panda-1'); ok(at) }) }) }
async function portrait(humeur, cadre, cote = 600, info = {}, coul = null) { await atelier(); if (toile.width !== cote) toile.width = toile.height = cote; at.colore(teintDe('panda', coul === null ? APP.E.panda || 0 : coul)); at.dessine({ ...PANTIN.REPOS }, humeur, 1, cadre, info); const c = document.createElement('canvas'); c.width = c.height = cote; c.getContext('2d').drawImage(toile, 0, 0); return c }
APP.portrait = portrait; APP.CADRES = { LARGE, SERRE };
/* plusieurs gestes d'un coup, pour le jeu : { nom: [dessin, geste, corps, humeur, œil ouvert, détails] } */
APP.poses = async (liste, cadre, cote) => { await atelier(); toile.width = toile.height = cote; const im = {}; try { for (const k in liste) { const [nom, etat, q, h, cil, info] = liste[k]; at.peau(nom); at.colore(teintDe('panda', APP.E.panda || 0)); at.dessine({ ...PANTIN.REPOS, ...q }, h, cil, cadre, { etat, T: 0, h: 0, chemin: 0, ...info }); const c = im[k] = document.createElement('canvas'); c.width = c.height = cote; c.getContext('2d').drawImage(toile, 0, 0) } } finally { at.peau('panda-1') } return im };

/* les autres images du panda, un peu partout dans l'appli, portent la même tenue */
let vu = '';
async function habilleImages() { const E = APP.E, cle = JSON.stringify([HABITS.nettoie(E.tenue), E.panda || 0]); if (cle === vu) return; vu = cle; const nu = cle === '[{},0]', t = HABITS.nettoie(E.tenue), cadre = t.main || t.dos || ['sorcier', 'toque', 'fete', 'bois', 'champignon', 'pousse', 'diplome'].includes(t.tete) ? LARGE : t.tete ? [-20, -33, 140] : SERRE;
  try { for (const h of ['', 'joie']) { let u = ''; if (!nu) { const c = await portrait(h, cadre, 384), b = await new Promise(r => c.toBlob(r)); if (vu !== cle) return; u = URL.createObjectURL(b) } const avant = persoImg('panda', h), v = PORTRAITS[h]; if (u) PORTRAITS[h] = u; else delete PORTRAITS[h]; for (const i of document.querySelectorAll('img')) if (i.getAttribute('src') === avant) i.src = persoImg('panda', h); if (v) setTimeout(() => URL.revokeObjectURL(v), 4e3) } } catch (e) { /* sans WebGL : les images d'origine restent */ } }

/* ---------- le panda qui porte chaque objet : dessiné un par un, quand la page est calme, et gardé ---------- */
const portes = {}, CADRE = { tete: [-6, -34, 104], yeux: [4, -8, 84], cou: [-6, -4, 104], haut: [-10, -6, 112], dos: LARGE, main: LARGE, pieds: [-8, 0, 112], pelage: SERRE }, clePorte = (r, id) => `${r}:${id}:${r === 'pelage' ? '' : APP.E.panda || 0}`;
let attente = 0;
function peintPortes() { clearTimeout(attente); const z = [...page.querySelectorAll('.habit[data-attend]')].find(b => { const r = b.getBoundingClientRect(); return r.width && r.bottom > -200 && r.top < innerHeight + 300 }); if (!z || !APP.PLUS.pandaVu()) return; attente = setTimeout(async () => { const [r, id] = z.dataset.attend.split(':'), k = clePorte(r, id); delete z.dataset.attend;
  try { await atelier(); if (!portes[k]) { const c = document.createElement('canvas'); c.width = c.height = 300; /* d'un seul trait : personne ne voit la tenue changer */ try { HABITS.mets(r === 'pelage' ? {} : { [r]: id }); toile.width = toile.height = 300; at.colore(teintDe('panda', r === 'pelage' ? +id : APP.E.panda || 0)); at.dessine({ ...PANTIN.REPOS }, '', 1, CADRE[r], {}); c.getContext('2d').drawImage(toile, 0, 0) } finally { HABITS.mets(APP.E.tenue) } portes[k] = c.toDataURL('image/webp', .86) }
    const v = z.querySelector('.porteV'); if (v) v.innerHTML = `<img src="${portes[k]}" alt="" width="150" height="150">` } catch (e) { return /* sans WebGL : l'objet seul, en dessin */ } peintPortes() }, 40) }
PLUS.pandaVu = () => APP.vue === 'panda' && APP.sP === 'panda'; addEventListener('scroll', () => { if (PLUS.pandaVu()) peintPortes() }, { passive: true });

/* ---------- la page : la scène et les familles restent en haut, les objets défilent dessous ---------- */
PLUS.panda = M => { const t = APP.E.tenue || {}, R = HABITS.RAYONS, mis = Object.keys(R).filter(r => t[r] && R[r][t[r]]).map(r => R[r][t[r]][0]);
  const chip = r => { const [nom, l, v] = FAMILLES[r]; return `<button type="button" data-rayon="${r}" aria-pressed="${r === rayon}">${v ? vignette(...v) : '<i class="rondP"></i>'}<span>${nom}</span>${l.some(x => t[x]) ? '<em></em>' : ''}</button>` };
  const image = (r, id, sinon) => { const k = portes[clePorte(r, id)]; return `<span class="porteV">${k ? `<img src="${k}" alt="" width="150" height="150">` : sinon}</span>` }, attend = (r, id) => portes[clePorte(r, id)] ? '' : ` data-attend="${r}:${id}"`;
  const objet = r => id => { const p = t[r] === id; return `<button type="button" class="habit" data-habit="${id}" data-ray="${r}" aria-pressed="${p}"${attend(r, id)}>${image(r, id, vignette(r, id))}<b>${R[r][id][0]}</b><span class="mettre">${p ? `${ic('check')}Porté` : 'Mettre'}</span></button>` };
  const pel = ([p, i]) => { const reste = p.n - M.total, ici = i === (APP.E.panda || 0); return `<button type="button" class="habit pel${essai === i ? ' essaie' : ''}" data-pelage="${i}" aria-pressed="${ici}"${attend('pelage', i)}>${image('pelage', i, `<i style="background:rgb(${(p.c || [40, 44, 48]).join()})"></i>`)}<b>${p.nom}</b><span class="mettre${reste > 0 ? ' ferme' : ''}">${reste > 0 ? `${ic('cadenas')}Encore ${reste} matin${reste > 1 ? 's' : ''}` : ici ? `${ic('check')}Porté` : 'Mettre'}</span></button>` };
  const L = PELAGES.map((p, i) => [p, i]), etagere = (titre, l, c = '') => l.length ? `<p class="titre etat2 ${c}">${titre}</p><div class="etagere" role="group" aria-label="${titre}">${l.join('')}</div>` : '';
  return `<div class="atelierP"><div class="phare scene"><button type="button" class="rondS" data-hasard aria-label="Une tenue au hasard">${ic('des')}</button>${mis.length ? `<button type="button" class="rondS d" data-nu aria-label="Tout enlever">${ic('croix')}</button>` : ''}<div id="pVue" role="img" aria-label="Ton panda${mis.length ? ' avec : ' + H(mis.join(', ')) : ''}"></div>${essai !== null ? `<p class="aEssai">À l’essai : ${H(PELAGES[essai].nom)}</p>` : `<p>${mis.length ? mis.map((x, i) => `<span>${H(x)}${mis[i + 1] ? ' ·' : ''}</span>`).join(' ') : 'Habille-le ! Tout est déjà à toi.'}</p>`}</div><div class="rayons" role="group" aria-label="Rayon">${Object.keys(FAMILLES).map(chip).join('')}</div></div>
  <div class="cote garde">${rayon === 'pelage' ? etagere('À toi', L.filter(([p]) => p.n <= M.total).map(pel)) + etagere('À gagner', L.filter(([p]) => p.n > M.total).map(pel), 'gagner') + '<p class="aide">Les couleurs se gagnent : touche « Je pars ! » le matin, à l’heure.</p>' : FAMILLES[rayon][1].map(r => etagere(ETAGERES[r], Object.keys(R[r]).map(objet(r)))).join('') + (rayon === 'main' ? '<p class="aide">Il le tient quand il s’assoit. Sans rien, il garde son bambou.</p>' : '')}</div>` };

/* la scène : on ne refait l'image que si la tenue, la couleur ou l'humeur a changé */
let cleV = '', gai = 0;
PLUS.scene = async () => { habilleImages(); const z = $('pVue'); if (!z) { cleV = ''; return } const k = JSON.stringify([HABITS.nettoie(APP.E.tenue), APP.E.panda || 0, gai, essai]); if (z.firstChild && cleV === k) return peintPortes(); cleV = k;
  try { const c = await portrait(gai ? 'joie' : '', LARGE, 640, {}, essai); if (cleV !== k || !$('pVue')) return; $('pVue').replaceChildren(c); peintPortes() } catch (e) { const i = new Image(); i.alt = ''; i.src = persoImg('panda', 'joie'); if ($('pVue')) $('pVue').replaceChildren(i) } };
let fini; const content = () => { gai = 1; clearTimeout(fini); fini = setTimeout(() => { gai = 0; PLUS.scene() }, 1600) };

function repeint(q) { const y = scrollY; peint(); if (scrollY !== y) scrollTo(0, y); const f = q && page.querySelector(q); if (f) f.focus({ preventScroll: true }) }
const porte = (t, q, annule) => { essai = null; content(); const f = () => { APP.E.tenue = HABITS.nettoie(t) }; if (annule) change(f); else { f(); APP.range() } APP.vis(); APP.vibre(12); repeint(q) };
page.addEventListener('click', e => { const z = q => e.target.closest(`[data-${q}]`), r = z('rayon'), h = z('habit'), p = z('pelage'), t = { ...APP.E.tenue };
  if (r) { rayon = r.dataset.rayon; essai = null; peint(); PLUS.scene(); const g = page.querySelector('.garde'), a = page.querySelector('.atelierP'); if (g && a && getComputedStyle(a).position === 'sticky' && innerWidth < 960) { const y = scrollY + g.getBoundingClientRect().top - a.offsetHeight - 14; if (scrollY > y) scrollTo(0, y) } const b = page.querySelector(`[data-rayon="${rayon}"]`); if (b) b.focus({ preventScroll: true }) }
  if (h) { const id = h.dataset.habit, y = h.dataset.ray; if (t[y] === id) delete t[y]; else t[y] = id; porte(t, `[data-habit="${id}"]`) }
  if (p && PELAGES[+p.dataset.pelage].n > (APP.E.matins || { total: 0 }).total) { /* pas encore gagnée : il l'essaie, sans la garder */ essai = essai === +p.dataset.pelage ? null : +p.dataset.pelage; repeint(`[data-pelage="${p.dataset.pelage}"]`); return PLUS.scene() }
  if (p) { APP.E.panda = +p.dataset.pelage; porte(t, `[data-pelage="${p.dataset.pelage}"]`) }
  if (z('nu')) { porte({}, '[data-hasard]', true); toast('Tout est rangé.', true) }
  if (z('hasard')) { const n = {}, un = o => { const l = Object.keys(o); return l[Math.floor(Math.random() * l.length)] }, R = HABITS.RAYONS; n.tete = un(R.tete); for (const [k, chance] of [['yeux', .4], ['cou', .5], ['haut', .6], ['dos', .3], ['main', .7], ['pieds', .6]]) if (Math.random() < chance) n[k] = un(R[k]); if (n.haut) delete n.dos; porte(n, '[data-hasard]', true); toast('Ça lui va bien ?', true) } });
habilleImages(); if (APP.E.pret) { APP.vis(); peint() }
}
