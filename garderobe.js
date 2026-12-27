/* La garde-robe (onglet Panda) : on touche un objet, le panda le porte. Tout est à toi dès le départ ; seules les couleurs se gagnent, avec les matins à l'heure.
   Les objets et la façon de les dessiner sont dans mascotte/habits.js. */
{
const { $, H, ic, toast, change, peint, PLUS } = APP, page = $('p-panda');
const ICONES = { tete: ['tete', 'bonnet'], yeux: ['yeux', 'soleil'], cou: ['cou', 'papillon'], haut: ['haut', 'marin'], dos: ['dos', 'sac'], main: ['main', 'crayon'], pieds: ['pieds', 'pluie'] };
let rayon = 'tete'; const vignettes = {}, vignette = (r, id) => vignettes[r + id] = vignettes[r + id] || HABITS.vignette(r, id);

/* ---------- le portrait : le panda tel qu'il est habillé, dans la même toile que la mascotte ---------- */
let at = null, toile = null, attend = null; const LARGE = [-34, -64, 172], SERRE = [-13, -19, 126];
function atelier() { return attend = attend || new Promise((ok, non) => { toile = document.createElement('canvas'); toile.width = toile.height = 600; at = PANTIN.atelier(toile, true); if (!at) return non(Error('sans WebGL')); at.prepare('panda-1', () => { at.peau('panda-1'); ok(at) }) }) }
async function portrait(humeur, cadre, cote = 600, info = {}) { await atelier(); if (toile.width !== cote) toile.width = toile.height = cote; at.colore(teintDe('panda', APP.E.panda || 0)); at.dessine({ ...PANTIN.REPOS }, humeur, 1, cadre, info); const c = document.createElement('canvas'); c.width = c.height = cote; c.getContext('2d').drawImage(toile, 0, 0); return c }
APP.portrait = portrait; APP.CADRES = { LARGE, SERRE };
/* plusieurs gestes d'un coup, pour le jeu : { nom: [dessin, geste, corps, humeur, œil ouvert, détails] } */
APP.poses = async (liste, cadre, cote) => { await atelier(); toile.width = toile.height = cote; const im = {}; try { for (const k in liste) { const [nom, etat, q, h, cil, info] = liste[k]; at.peau(nom); at.colore(teintDe('panda', APP.E.panda || 0)); at.dessine({ ...PANTIN.REPOS, ...q }, h, cil, cadre, { etat, T: 0, h: 0, chemin: 0, ...info }); const c = im[k] = document.createElement('canvas'); c.width = c.height = cote; c.getContext('2d').drawImage(toile, 0, 0) } } finally { at.peau('panda-1') } return im };

/* les autres images du panda, un peu partout dans l'appli, portent la même tenue */
let vu = '';
async function habilleImages() { const E = APP.E, cle = JSON.stringify([HABITS.nettoie(E.tenue), E.panda || 0]); if (cle === vu) return; vu = cle; const nu = cle === '[{},0]', t = HABITS.nettoie(E.tenue), cadre = t.main || t.dos || ['sorcier', 'toque', 'fete', 'bois', 'champignon', 'pousse', 'diplome'].includes(t.tete) ? LARGE : t.tete ? [-20, -33, 140] : SERRE;
  try { for (const h of ['', 'joie']) { let u = ''; if (!nu) { const c = await portrait(h, cadre, 384), b = await new Promise(r => c.toBlob(r)); if (vu !== cle) return; u = URL.createObjectURL(b) } const avant = persoImg('panda', h), v = PORTRAITS[h]; if (u) PORTRAITS[h] = u; else delete PORTRAITS[h]; for (const i of document.querySelectorAll('img')) if (i.getAttribute('src') === avant) i.src = persoImg('panda', h); if (v) setTimeout(() => URL.revokeObjectURL(v), 4e3) } } catch (e) { /* sans WebGL : les images d'origine restent */ } }

/* ---------- la page ---------- */
PLUS.panda = M => { const t = APP.E.tenue || {}, R = HABITS.RAYONS, onglets = [...Object.keys(R), 'pelage'], mis = Object.keys(R).filter(r => t[r] && R[r][t[r]]).map(r => R[r][t[r]][0]);
  const chip = r => `<button type="button" data-rayon="${r}" aria-pressed="${r === rayon}">${r === 'pelage' ? '<i class="rondP"></i>' : vignette(...ICONES[r])}<span>${r === 'pelage' ? 'Couleur' : HABITS.NOMS[r]}</span>${r !== 'pelage' && t[r] ? '<em></em>' : ''}</button>`;
  const objet = id => `<button type="button" class="habit" data-habit="${id}" aria-pressed="${t[rayon] === id}">${vignette(rayon, id)}<b>${R[rayon][id][0]}</b></button>`;
  const pel = (p, i) => { const reste = p.n - M.total, ici = i === (APP.E.panda || 0); return `<button type="button" class="habit pel" data-pelage="${i}" aria-pressed="${ici}"${reste > 0 ? ' disabled' : ''}><i style="background:rgb(${(p.c || [40, 44, 48]).join()})">${reste > 0 ? ic('cadenas') : ''}</i><b>${p.nom}</b>${reste > 0 ? `<small>Encore ${reste} matin${reste > 1 ? 's' : ''}</small>` : ''}</button>` };
  return `<div class="phare scene"><button type="button" class="rondS" data-hasard aria-label="Une tenue au hasard">${ic('des')}</button>${mis.length ? `<button type="button" class="rondS d" data-nu aria-label="Tout enlever">${ic('croix')}</button>` : ''}<div id="pVue" role="img" aria-label="Ton panda${mis.length ? ' avec : ' + H(mis.join(', ')) : ''}"></div><p>${mis.length ? mis.map((x, i) => `<span>${H(x)}${mis[i + 1] ? ' ·' : ''}</span>`).join(' ') : 'Habille-le ! Tout est déjà à toi.'}</p></div>
  <div class="cote garde"><div class="rail rayons" role="group" aria-label="Rayon">${onglets.map(chip).join('')}</div><div class="etagere" role="group" aria-label="${rayon === 'pelage' ? 'Couleur' : HABITS.NOMS[rayon]}">${rayon === 'pelage' ? PELAGES.map(pel).join('') : Object.keys(R[rayon]).map(objet).join('')}</div>${rayon === 'pelage' ? '<p class="aide">Les couleurs se gagnent : touche « Je pars ! » le matin, à l’heure.</p>' : rayon === 'main' ? '<p class="aide">Il le tient quand il s’assoit. Sans rien, il garde son bambou.</p>' : ''}</div>` };

/* la scène : on ne refait l'image que si la tenue, la couleur ou l'humeur a changé */
let cleV = '', gai = 0;
PLUS.scene = async () => { habilleImages(); const z = $('pVue'); if (!z) { cleV = ''; return } const k = HABITS.v + ':' + (APP.E.panda || 0) + ':' + gai; if (z.firstChild && cleV === k) return; cleV = k;
  try { const c = await portrait(gai ? 'joie' : '', LARGE, 640); if (cleV !== k || !$('pVue')) return; $('pVue').replaceChildren(c) } catch (e) { const i = new Image(); i.alt = ''; i.src = persoImg('panda', 'joie'); if ($('pVue')) $('pVue').replaceChildren(i) } };
let fini; const content = () => { gai = 1; clearTimeout(fini); fini = setTimeout(() => { gai = 0; PLUS.scene() }, 1600) };

/* redessiner ne ramène pas les étagères au début */
function repeint(q) { const l = ['.rayons', '.etagere'].map(x => { const n = page.querySelector(x); return n ? n.scrollLeft : 0 }); peint(); ['.rayons', '.etagere'].forEach((x, i) => { const n = page.querySelector(x); if (n) n.scrollLeft = l[i] }); const f = q && page.querySelector(q); if (f) f.focus({ preventScroll: true }) }
const porte = (t, q, annule) => { content(); const f = () => { APP.E.tenue = HABITS.nettoie(t) }; if (annule) change(f); else { f(); APP.range() } APP.vis(); APP.vibre(12); repeint(q) };
page.addEventListener('click', e => { const z = q => e.target.closest(`[data-${q}]`), r = z('rayon'), h = z('habit'), p = z('pelage'), t = { ...APP.E.tenue };
  if (r) { rayon = r.dataset.rayon; peint(); const n = page.querySelector('.etagere'); if (n) n.scrollLeft = 0; const b = page.querySelector(`[data-rayon="${rayon}"]`); if (b) { b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'center' }) } }
  if (h) { const id = h.dataset.habit; if (t[rayon] === id) delete t[rayon]; else t[rayon] = id; porte(t, `[data-habit="${id}"]`) }
  if (p) { APP.E.panda = +p.dataset.pelage; porte(t, `[data-pelage="${p.dataset.pelage}"]`) }
  if (z('nu')) { porte({}, '[data-hasard]', true); toast('Tout est rangé.', true) }
  if (z('hasard')) { const n = {}, un = o => { const l = Object.keys(o); return l[Math.floor(Math.random() * l.length)] }, R = HABITS.RAYONS; n.tete = un(R.tete); for (const [k, chance] of [['yeux', .4], ['cou', .5], ['haut', .6], ['dos', .3], ['main', .7], ['pieds', .6]]) if (Math.random() < chance) n[k] = un(R[k]); if (n.haut) delete n.dos; porte(n, '[data-hasard]', true); toast('Ça lui va bien ?', true) } });
habilleImages(); if (APP.E.pret) { APP.vis(); peint() }
}
