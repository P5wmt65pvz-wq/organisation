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

PLUS.style = () => { const s = APP.E.style, cu = G.estHex(s.accent), ct = G.COULEURS.find(c => c[0] === s.teinte) || G.COULEURS[0], noms = APP.noms;
  const APER = { '': 'background:linear-gradient(#10305E,#0C3F52);color:#FFF8E6', clair: 'background:linear-gradient(#DCEBFF,#D3EFE4);color:#17203A', mono: 'background:#0A0A0A;color:#F7F7F7', auto: 'background:linear-gradient(105deg,#10305E 50%,#DCEBFF 0);color:#FFB43D' };
  return `<div class="cote large2"><button type="button" class="surprise" data-surprise><span class="pastille">${ic('des')}</span><span><b>Surprends-moi</b><small>Un style au hasard, en un clic</small></span></button></div>
  <div class="cote large2"><p class="titre">Thème</p><div class="themes">${G.THEMES.map(([k, t]) => vit('theme', k, t, `<span aria-hidden="true" class="vu" style="${APER[k]}">Aa</span>`, (s.theme || '') === k)).join('')}</div></div>
  <div class="cote"><p class="titre">Couleur des boutons</p><div class="carte ronds">${G.ACCENTS.map(([k, t, c]) => rond('accent', k, t, c, (s.accent || '') === k)).join('')}<label data-on="${!!cu}"><i class="roue">${cu ? ic('check') : ''}</i><span>À moi</span><input type="color" id="goAccent" value="${cu ? s.accent : '#7fd4ff'}" aria-label="À moi : ma propre couleur${cu ? ', choisie' : ''}"></label></div></div>
  <div class="cote"><p class="titre">Couleur de la grande carte</p><div class="carte ronds">${G.COULEURS.map(([k, t, a, b]) => rond('teinte', k, t, k ? degr(a, b) : 'conic-gradient(from 210deg,#1D5FD0,#6F3BB5,#B04A1E,#A83A78,#1D5FD0)', ct[0] === k, 'degr')).join('')}</div></div>
  <div class="cote large2"><p class="titre">Dessin de la grande carte</p>${rail(G.CARTES.map(([k, t, v]) => vit('carte', k, t, `<span aria-hidden="true" class="vu phare mini" data-carte="${k}">${G.deco(k)}<small>Je pars à</small>7 h 10</span>`, (s.carte || '') === k, 'repos2', '', bouge(v))).join(''))}</div>
  <div class="cote large2"><p class="titre">Fond</p>${rail(`<label class="vit" id="goPhoto" data-on="${s.fond === 'photo'}">${coche}<span aria-hidden="true" class="vu ciel ma"${photo ? ` style="background-image:url(${photo})"` : ''}>${ic('photo')}</span><b>Ma photo</b><small>${s.fond === 'photo' ? 'La changer' : 'Elle reste ici'}</small><input class="sr" type="file" id="goFic" accept="image/*"></label>` + G.FONDS.map(([k, t, v]) => vit('fond', k, t, `<span aria-hidden="true" class="vu ciel"><span class="fond" data-fond="${k}">${G.scene(k, .45)}</span></span>`, (s.fond || '') === k, 'repos2', '', bouge(v))).join(''))}</div>
  <div class="cote large2"><p class="titre">Écriture</p>${rail(G.POLICES.map(([k, t]) => vit('police', k, t, `<span aria-hidden="true" class="vu">7 h 10<small>Maths, B204</small></span>`, (s.police || '') === k, 'ecrit', ` data-police="${k}"`)).join(''))}</div>
  <div class="cote"><p class="titre">Ambiance</p><div class="carte ronds">${LUMIERES.map(([k, t, a, b]) => rond('lumiere', k, t, degr(a, b), lumiere() === k, 'degr')).join('')}</div>${noms.length ? `<p class="titre">Couleur de mes matières</p><div class="matieres">${noms.map((n, i) => `<button type="button" data-matc="${i}"><i style="--c:${APP.teinteMat(n)}"></i><span>${H(n)}</span></button>`).join('')}</div>` : ''}</div>
  <div class="cote"><p class="titre">À l’écran</p><div class="groupe">${inter('data-sty="panda"', 'panda', 'vert', 'Le panda se promène', s.panda)}${inter('data-sty="anim"', 'balle', 'orange', 'Les dessins bougent', s.anim !== false, 'Coupe si ton téléphone rame')}${matchMedia('(pointer:coarse)').matches ? inter('data-sty="penche"', 'tourne', 'violet', 'Il glisse quand je penche', s.penche !== false, 'Et il décolle si tu secoues') : ''}${inter('data-sty="mot"', 'message', 'vert', 'Le mot du panda', s.mot !== false, 'Une phrase par jour, sur l’accueil')}${inter('data-sty="verre"', 'goutte', 'bleu', 'Effet verre', s.verre)}${inter('data-sty="unico"', 'jauge', 'gris', 'Icônes d’une seule couleur', s.unico)}${inter('data-sty="vibre"', 'cloche', 'rose', 'Vibrations', s.vibre, iphone ? 'L’iPhone ne permet pas aux sites de vibrer' : '')}</div><button type="button" class="lien" data-origine>Remettre le style de départ</button></div>`;
};

const page = $('p-panda'), foyer = q => { const x = page.querySelector(q); if (x) x.focus({ preventScroll: true }) };
/* on garde la position des rangées : redessiner ne doit pas les ramener au début */
function repeint(foc) { const r = [...page.querySelectorAll('.rail')].map(x => x.scrollLeft); peint(); page.querySelectorAll('.rail').forEach((x, i) => { x.scrollLeft = r[i] || 0 }); if (foc) foyer(foc) }
const auHasard = l => l[Math.floor(Math.random() * l.length)][0];
page.addEventListener('click', e => { const z = q => e.target.closest(`[data-${q}]`), g = z('gout'), m = z('matc'), s = APP.E.style;
  if (g) { const [k, v] = g.dataset.gout.split(':'); if (k === 'lumiere') { try { localStorage.setItem('pandodo.lumiere', v) } catch (x) { } CIEL.applique() } else { s[k] = v; range() } repeint(`[data-gout="${k}:${v}"]`) }
  if (z('surprise')) { change(() => { s.theme = auHasard([[''], [''], ['clair']]); for (const [k, l] of [['accent', G.ACCENTS], ['teinte', G.COULEURS], ['carte', G.CARTES], ['fond', G.FONDS], ['police', G.POLICES.slice(0, 3)]]) s[k] = auHasard(l) }); repeint('[data-surprise]'); APP.vibre(20); toast('Ça te va ?', true) }
  if (z('origine')) { change(() => { APP.E.style = { ...APP.P.DEFAUT().style, panda: s.panda, vibre: s.vibre } }); try { localStorage.removeItem('pandodo.lumiere') } catch (x) { } CIEL.applique(); repeint('[data-origine]'); toast('Style de départ.', true) }
  if (m) { const n = APP.noms[+m.dataset.matc]; if (n) choisitMat(n) } });
page.addEventListener('change', e => { const k = e.target.dataset.sty; if (k && k !== 'panda' && k !== 'vibre') repeint(`[data-sty="${k}"]`) });
page.addEventListener('input', e => { if (e.target.id === 'goAccent') { APP.E.style.accent = e.target.value; range(); G.applique(APP.E.style); G.garde(APP.E.style) } });
page.addEventListener('change', e => { if (e.target.id === 'goAccent') repeint('#goAccent'); if (e.target.id === 'goFic') { const f = e.target.files[0]; e.target.value = ''; if (f) poseMaPhoto(f) } });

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
