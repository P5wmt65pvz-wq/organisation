/* La vitrine (onglet Panda, partie Style) : tout ce qui change l'allure de l'appli. Rien à acheter, rien à débloquer.
   Les listes sont dans gouts.js, les dessins dans gouts.css. */
{
const { $, H, ic, inter, toast, change, range, peint, PLUS, feuille, iphone, vis } = APP, G = GOUTS, dB = $('dBloc');
const LUMIERES = [['', 'Suit l’heure', '#1D5FD0', '#B04A1E'], ['matin', 'Matin', '#A83A78', '#B04A1E'], ['jour', 'Jour', '#1D5FD0', '#0B7470'], ['soir', 'Soir', '#6F3BB5', '#B2375F'], ['nuit', 'Nuit', '#3037A0', '#6A38A8']];
const lumiere = () => { try { return localStorage.getItem('pandodo.lumiere') || '' } catch (e) { return '' } };
const coche = `<span class="coche2">${ic('check')}</span>`, choisi = x => ` aria-pressed="${!!x}"`;
const vit = (k, v, nom, vu, mis, c = '', x = '', sous = '') => `<button type="button" class="vit ${c}" data-gout="${k}:${v}"${choisi(mis)}${x}>${coche}${vu}<b>${nom}</b>${sous ? `<small>${sous}</small>` : ''}</button>`;
const rond = (k, v, nom, fond, mis, c = '') => `<button type="button" class="${c}" data-gout="${k}:${v}"${choisi(mis)}><i style="background:${fond}">${ic('check')}</i><span>${nom}</span></button>`;
const degr = (a, b) => `linear-gradient(135deg,${a},${b})`, rail = h => `<div class="rail">${h}</div>`, bouge = v => v ? 'Ça bouge' : '';
let photo = ''; // l'adresse de la photo de fond, si elle est chargée

/* ce qui se choisit, famille par famille : [nom, icône, ce qui est mis, combien, aperçu, le choix]. La page Style montre les familles ; chacune ouvre sa page */
const nomDe = (l, k) => (l.find(x => x[0] === (k || '')) || l[0])[1], CIELR = 'conic-gradient(from 210deg,#1D5FD0,#6F3BB5,#B04A1E,#A83A78,#1D5FD0)', cartes = h => `<div class="grilleG">${h}</div>`;
const carteV = (k, c = '') => `<span aria-hidden="true" class="vu phare mini ${c}" data-carte="${k}">${G.deco(k)}<small>Je pars à</small>7 h 10</span>`, fondV = k => k === 'photo' ? `<span aria-hidden="true" class="vu ciel ma"${photo ? ` style="background-image:url(${photo})"` : ''}>${photo ? '' : ic('photo')}</span>` : `<span aria-hidden="true" class="vu ciel"><span class="fond" data-fond="${k}">${G.scene(k, .45)}</span></span>`;
const FAMILLES = {
  accent: { t: 'Boutons', i: 'main', mis: s => G.estHex(s.accent) ? 'À moi' : nomDe(G.ACCENTS, s.accent), n: () => G.ACCENTS.length + 1, vu: () => '<span aria-hidden="true" class="vu ciel boutonV"><i>Je pars !</i></span>',
    choix: s => { const cu = G.estHex(s.accent); return `<div class="carte ronds">${G.ACCENTS.map(([k, t, c]) => rond('accent', k, t, c, (s.accent || '') === k)).join('')}<label data-on="${!!cu}"><i class="roue">${cu ? ic('check') : ''}</i><span>À moi</span><input type="color" id="goAccent" value="${cu ? s.accent : '#7fd4ff'}" aria-label="À moi : ma propre couleur${cu ? ', choisie' : ''}"></label></div><p class="aide">« À moi » : n’importe quelle couleur. Je l’éclaircis s’il faut, pour que le texte se lise.</p>` } },
  teinte: { t: 'Grande carte', i: 'goutte', mis: s => nomDe(G.COULEURS, s.teinte), n: () => G.COULEURS.length, vu: () => carteV('unie'),
    choix: s => { const ct = nomDe(G.COULEURS, s.teinte); return `<div class="carte ronds">${G.COULEURS.map(([k, t, a, b]) => rond('teinte', k, t, k ? degr(a, b) : CIELR, ct === t, 'degr')).join('')}</div>` } },
  carte: { t: 'Dessin', i: 'bambou', mis: s => nomDe(G.CARTES, s.carte), n: () => G.CARTES.length, vu: s => carteV(s.carte || ''), choix: s => cartes(G.CARTES.map(([k, t, v]) => vit('carte', k, t, carteV(k), (s.carte || '') === k, 'repos2', '', bouge(v))).join('')) },
  fond: { t: 'Fond', i: 'photo', mis: s => s.fond === 'photo' ? 'Ma photo' : nomDe(G.FONDS, s.fond), n: () => G.FONDS.length + 1, vu: s => fondV(s.fond || ''),
    choix: s => cartes(`<label class="vit" id="goPhoto" data-on="${s.fond === 'photo'}">${coche}${fondV('photo')}<b>Ma photo</b><small>${s.fond === 'photo' ? 'La changer' : 'Elle reste ici'}</small><input class="sr" type="file" id="goFic" accept="image/*"></label>` + G.FONDS.map(([k, t, v]) => vit('fond', k, t, fondV(k), (s.fond || '') === k, 'repos2', '', bouge(v))).join('')) },
  police: { t: 'Écriture', i: 'message', mis: s => nomDe(G.POLICES, s.police), n: () => G.POLICES.length, vu: () => '<span aria-hidden="true" class="vu ecritV">Aa<small>7 h 10</small></span>', choix: s => cartes(G.POLICES.map(([k, t]) => vit('police', k, t, '<span aria-hidden="true" class="vu">7 h 10<small>Maths, B204</small></span>', (s.police || '') === k, 'ecrit', ` data-police="${k}"`)).join('')) },
  lumiere: { t: 'Ambiance', i: 'soleil', mis: () => nomDe(LUMIERES, lumiere()), n: () => LUMIERES.length, vu: () => { const [, , a, b] = LUMIERES.find(x => x[0] === lumiere()) || LUMIERES[0]; return `<span aria-hidden="true" class="vu lumV" style="background:${lumiere() ? degr(a, b) : CIELR}">${ic('soleil')}</span>` }, choix: () => `<div class="carte ronds">${LUMIERES.map(([k, t, a, b]) => rond('lumiere', k, t, degr(a, b), lumiere() === k, 'degr')).join('')}</div><p class="aide">Sinon, elle change toute seule : rose le matin, bleue le jour, violette le soir.</p>` },
  mat: { t: 'Matières', i: 'livre', mis: s => { const n = Object.keys(s.mat || {}).length; return n ? `${n} à ta façon` : 'Couleurs de départ' }, n: () => 0, vu: () => `<span aria-hidden="true" class="vu ciel matV">${(APP.noms.length ? APP.noms.slice(0, 4).map(APP.teinteMat) : G.PALETTE.slice(0, 4)).map(c => `<i style="background:${c}"></i>`).join('')}</span>`,
    choix: () => APP.noms.length ? `<div class="matieres">${APP.noms.map((n, i) => `<button type="button" data-matc="${i}"><i style="--c:${APP.teinteMat(n)}"></i><span>${H(n)}</span></button>`).join('')}</div>` : '<p class="aide">Tes matières arrivent avec ton emploi du temps.</p>' },
};
const famille = (a, i, t, vu, b, x) => `<button type="button" class="famille" ${a}><small class="cap">${ic(i)}${t}</small>${vu}<b>${b}</b><small>${x}</small></button>`;
PLUS.style = () => { const s = APP.E.style;
  const APER = { '': 'background:linear-gradient(#10305E,#0C3F52);color:#FFF8E6', clair: 'background:linear-gradient(#DCEBFF,#D3EFE4);color:#17203A', mono: 'background:#0A0A0A;color:#F7F7F7', auto: 'background:linear-gradient(105deg,#10305E 50%,#DCEBFF 0);color:#FFB43D' };
  return `<div class="cote large2"><p class="titre">Thème</p><div class="themes">${G.THEMES.map(([k, t]) => vit('theme', k, t, `<span aria-hidden="true" class="vu" style="${APER[k]}">Aa</span>`, (s.theme || '') === k)).join('')}</div></div>
  <div class="cote large2"><p class="titre deuxT">Mon style<small>Tout est à toi</small></p><div class="familles">${Object.entries(FAMILLES).map(([k, f]) => famille(`data-page="gout" data-arg="${k}"`, f.i, f.t, f.vu(s), H(f.mis(s)), f.n() ? f.n() + ' au choix' : `${APP.noms.length} matière${APP.noms.length > 1 ? 's' : ''}`)).join('')}${famille('data-page="mur"', 'cadenas', 'Verrouillé', `<span aria-hidden="true" class="vu ciel murV">${ic('jours')}</span>`, 'Écran verrouillé', 'Ma semaine en image')}</div>
  <button type="button" class="surprise" data-surprise><span class="pastille">${ic('des')}</span><span><b>Surprends-moi</b><small>Un style au hasard, en un clic</small></span></button></div>
  <div class="cote large2"><p class="titre">À l’écran</p><div class="groupe">${inter('data-sty="panda"', 'panda', 'vert', 'Le panda se promène', s.panda)}${inter('data-sty="anim"', 'balle', 'orange', 'Les dessins bougent', s.anim !== false, 'Coupe si ton téléphone rame')}${matchMedia('(pointer:coarse)').matches ? inter('data-sty="penche"', 'tourne', 'violet', 'Il glisse quand je penche', s.penche !== false, 'Et il décolle si tu secoues') : ''}${inter('data-sty="mot"', 'message', 'vert', 'Le mot du panda', s.mot !== false, 'Une phrase par jour, sur l’accueil')}${inter('data-sty="verre"', 'goutte', 'bleu', 'Effet verre', s.verre)}${inter('data-sty="unico"', 'jauge', 'gris', 'Icônes d’une seule couleur', s.unico)}${inter('data-sty="vibre"', 'cloche', 'rose', 'Vibrations', s.vibre, iphone ? 'L’iPhone ne permet pas aux sites de vibrer' : '')}</div><button type="button" class="lien" data-origine>Remettre le style de départ</button></div>`;
};
/* la page d'une famille : l'aperçu reste en haut, le choix défile dessous */
const TITRESG = { accent: 'Couleur des boutons', teinte: 'Couleur de la grande carte', carte: 'Dessin de la grande carte', fond: 'Fond', police: 'Écriture', lumiere: 'Ambiance', mat: 'Couleur de mes matières' };
PAGES.gout = { titre: k => TITRESG[k], corps(k) { const s = APP.E.style; return `${k === 'mat' ? '' : `<div class="apercuG" aria-hidden="true">${fondV(s.fond || '')}<div class="phare mini" data-carte="${s.carte || ''}">${G.deco(s.carte)}<small>Prochain départ</small>7 h 10</div><i>Je pars !</i></div>`}${FAMILLES[k].choix(s)}` }, clic(e) { touche(e) }, change(e) { choisitFic(e) }, tape(e) { glisseCoul(e) } };

const page = $('p-panda'), foyer = q => { const x = page.querySelector(q); if (x) x.focus({ preventScroll: true }) };
/* on garde la position des rangées : redessiner ne doit pas les ramener au début */
function repeint(foc) { if (APP.pageOuverte()) return peint(); const r = [...page.querySelectorAll('.rail')].map(x => x.scrollLeft); peint(); page.querySelectorAll('.rail').forEach((x, i) => { x.scrollLeft = r[i] || 0 }); if (foc) foyer(foc) }
const auHasard = l => l[Math.floor(Math.random() * l.length)][0];
function touche(e) { const z = q => e.target.closest(`[data-${q}]`), g = z('gout'), m = z('matc'), s = APP.E.style;
  if (g) { const [k, v] = g.dataset.gout.split(':'); if (k === 'lumiere') { try { localStorage.setItem('pandodo.lumiere', v) } catch (x) { } CIEL.applique() } else { s[k] = v; range() } repeint(`[data-gout="${k}:${v}"]`) }
  if (z('surprise')) { change(() => { s.theme = auHasard([[''], [''], ['clair']]); for (const [k, l] of [['accent', G.ACCENTS], ['teinte', G.COULEURS], ['carte', G.CARTES], ['fond', G.FONDS], ['police', G.POLICES.slice(0, 3)]]) s[k] = auHasard(l) }); repeint('[data-surprise]'); APP.vibre(20); toast('Ça te va ?', true) }
  if (z('origine')) { change(() => { APP.E.style = { ...APP.P.DEFAUT().style, panda: s.panda, vibre: s.vibre } }); try { localStorage.removeItem('pandodo.lumiere') } catch (x) { } CIEL.applique(); repeint('[data-origine]'); toast('Style de départ.', true) }
  if (m) { const n = APP.noms[+m.dataset.matc]; if (n) choisitMat(n) } }
page.addEventListener('click', touche);
page.addEventListener('change', e => { const k = e.target.dataset.sty; if (k && k !== 'panda' && k !== 'vibre') repeint(`[data-sty="${k}"]`) });
function glisseCoul(e) { if (e.target.id === 'goAccent') { APP.E.style.accent = e.target.value; range(); G.applique(APP.E.style); G.garde(APP.E.style) } }
function choisitFic(e) { if (e.target.id === 'goAccent') repeint('#goAccent'); if (e.target.id === 'goFic') { const f = e.target.files[0]; e.target.value = ''; if (f) poseMaPhoto(f) } }

/* une matière, sa couleur : 16 toutes faites, ou la sienne (assombrie s'il le faut : le texte dessus est blanc) */
function choisitMat(n) { const c = APP.teinteMat(n).toLowerCase(), perso = (APP.E.style.mat || {})[n];
  feuille('mat', n, `<div class="ronds nus">${G.PALETTE.map(x => `<button type="button" class="degr" data-teinte="${x}"${choisi(x.toLowerCase() === c)} aria-label="Couleur ${x}"><i style="background:${x}">${ic('check')}</i></button>`).join('')}<label><i class="roue"></i><input type="color" id="goMat" value="${c}" aria-label="Ma propre couleur"></label></div>`, perso ? '<button type="button" class="lien" data-teinte="">Remettre sa couleur de départ</button>' : ''); dB.dataset.mat = n }
APP.couleurMat = choisitMat; const poseMat = c => { const n = dB.dataset.mat; change(() => { const m = { ...APP.E.style.mat }; if (c) m[n] = G.enBloc(c); else delete m[n]; APP.E.style.mat = m }); repeint() };
dB.addEventListener('click', e => { const b = e.target.closest('[data-teinte]'); if (b) { poseMat(b.dataset.teinte); dB.close() } });
dB.addEventListener('change', e => { if (e.target.id === 'goMat') { poseMat(e.target.value); dB.close() } });

/* ma photo en fond : réduite, gardée sur l'appareil, et assombrie juste assez pour que les textes restent lisibles */
async function poseMaPhoto(f) { try {
    const im = await createImageBitmap(f), k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .8)); await COFFRE.mets('fond', b); change(() => { APP.E.style.fond = 'photo' }); await chargePhoto(); repeint('#goFic'); toast('Joli fond !', true)
  } catch (e) { toast('Je n’arrive pas à lire cette image. Essaie un JPEG ou un PNG.') } }
async function chargePhoto() { const b = await COFFRE.lis('fond').catch(() => null), f = $('fond'); if (photo) { URL.revokeObjectURL(photo); photo = '' } if (!b) return; photo = URL.createObjectURL(b); APP.photoFond = photo; const v = await voile(photo); f.style.setProperty('--ph', `url(${photo})`); f.style.setProperty('--vs', v.sombre); f.style.setProperty('--vc', v.clair) }
/* la force du voile : assez pour que le gris-bleu des petits textes passe 4,5 sur les endroits les plus clairs (ou les plus foncés en thème clair) */
function voile(u) { return new Promise(r => { const i = new Image(); i.onerror = () => r({ sombre: .7, clair: .7 }); i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, p = []; for (let k = 0; k < d.length; k += 4) p.push('#' + [d[k], d[k + 1], d[k + 2]].map(v => v.toString(16).padStart(2, '0')).join('')); const force = (fond, texte) => { for (let a = .3; a < .95; a += .05) if (p.filter(h => G.contraste(G.mele(h, fond, a), texte) < 4.5).length < 12) return a.toFixed(2); return .95 }; r({ sombre: force('#0c1433', '#c3cbee'), clair: force('#ffffff', '#434e76') }) }; i.src = u }) }
APP.apresCoffre = () => { if (APP.E.style.fond === 'photo') chargePhoto().then(() => { if (APP.vue === 'panda') repeint() }) };
APP.apresCoffre();
if (APP.E.pret) peint();
}
