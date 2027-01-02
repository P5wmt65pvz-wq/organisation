/* Le resto U : le menu du Crous, jour par jour, à côté de la pause de midi. On le choisit une fois ; les jours où on y mange, il se relit tout seul.
   Les menus viennent de CROUStillant, en passant par notre serveur (serveur/resto.mjs) : il ne reçoit que le numéro du resto. Les plus proches sont triés ici, sur l'appareil. */
{
const { $, H, P, ic, past, auj, mnt, maj, plat, maquette, iphone, PLUS } = APP, { hm, plus } = P, PG = window.PAGES, CLE = 'pandodo.resto', SITE = 'https://croustillant.menu/', EURO = 'https://www.service-public.gouv.fr/particuliers/actualites/A18811', DIX = 6e5;

/* ---------- le menu, gardé sur cet appareil : { c: numéro du resto, le: quand, h: horaires, m: les jours } ---------- */
const lit = x => x && Number.isInteger(x.c) && Array.isArray(x.m) && x.m.every(d => d && typeof d.j === 'string') ? x : null;
let M = null, panne = false, court = false, essai = 0; try { M = lit(JSON.parse(localStorage.getItem(CLE))) } catch (e) { }
const bon = () => M && APP.E.resto && M.c === APP.E.resto.c ? M : null, jours = () => { const v = bon(); return v ? v.m.filter(d => d.j >= auj()) : [] }, duJour = j => jours().find(d => d.j === j);
/* demande quand ça sert : la page est ouverte, ou il y mange aujourd'hui ou demain. Trois heures entre deux lectures, dix minutes après une panne */
async function demande(force) {
  const r = APP.E.resto, t = +APP.maint(), v = bon(), encore = () => APP.E.resto && APP.E.resto.c === r.c; if (!r || court || maquette || !force && APP.pageOuverte() !== 'resto' && !APP.mange(auj()) && !APP.mange(plus(auj(), 1))) return;
  if (panne ? !force && Math.abs(t - essai) < DIX : v && Math.abs(t - v.le) < (force ? DIX : 18 * DIX)) return;
  court = true; essai = t; try { const q = await fetch('api/resto?r=' + r.c, { signal: AbortSignal.timeout(20000) }), x = q.ok && lit(await q.json()); if (!x || x.c !== r.c) throw new Error('réponse'); if (encore()) { M = { ...x, le: t }; panne = false; try { localStorage.setItem(CLE, JSON.stringify(M)) } catch (e) { } } }
  catch (e) { if (encore()) panne = true } finally { court = false; if (APP.E.resto && !encore()) demande(true); APP.peint() }
}
PLUS.tic.push(demande); if (APP.E.pret) demande(); // le premier tour de l'appli est passé avant que ce fichier n'arrive

/* ---------- ce qu'on en dit ---------- */
/* en grand, les plats principaux ; sinon ceux d'une catégorie qui y ressemble ; sinon la première ligne */
const plats = c => c.l.filter(x => !x.i), grands = l => { const a = l.flatMap(plats), b = a.filter(x => x.p), c = l.filter(c => /plat|grill|tradi|v[ée]g|pizza|p[âa]te|monde/i.test(c.n)).flatMap(plats); return b.length ? b : c.length ? c : a.slice(0, 1) };
const enBref = l => (grands(l)[0] || l[0].l[0]).n, quel = j => j === auj() ? 'Aujourd’hui' : j === plus(auj(), 1) ? 'Demain' : maj(P.JOURS[P.sem(j)]), dit = x => x.j === auj() ? { matin: 'Ce matin', midi: 'Ce midi', soir: 'Ce soir' }[x.s] : `${quel(x.j)} ${x.s}`;
const pause = j => { const t = P.trous(APP.E, j, 25).find(t => t.a > 690 && t.de < 840); return !t ? '' : t.soir ? `Tu finis à ${hm(t.de)}.` : `Ta pause : de ${hm(t.de)} à ${hm(t.a)}.` };
/* le jour et le service à montrer : le prochain repas, ou ce qu'il a touché */
let vu = '', sv = '';
function montre() { const l = jours(), m = mnt(), a = l.find(d => d.j === auj()), d = l.find(d => d.j === vu) || (a && (a.midi && m < 870 || a.soir && m < 1260) ? a : l.find(d => d.j > auj()) || a); if (!d) return null; const s = sv && d[sv] ? sv : d === a && m >= 870 && d.soir ? 'soir' : ['midi', 'soir', 'matin'].find(s => d[s]); return s ? { j: d.j, d, s, l: d[s] } : null }
const manque = () => bon() ? 'Pas de menu publié' : panne ? 'Pas de réponse' : 'Je regarde…', tuile = x => APP.tuile('resto', 'couverts', 'vert', '', 'Resto U', x);
PLUS.tuiles.push((j, m) => { if (!APP.E.resto || !APP.mange(j) || m < 600 || m >= 840) return ''; const d = duJour(j); return tuile(d && d.midi ? enBref(d.midi) : manque()) });
PLUS.resto = j => { if (!APP.E.resto) return ''; const d = duJour(j); return tuile(d && d.midi && mnt() < 840 ? enBref(d.midi) : APP.E.resto.n) };
/* pour « Demande-moi » : « on mange quoi ? » */
PLUS.repas = () => { if (!APP.E.resto) return null; const x = montre(); if (!x) return { t: bon() ? 'Pas de menu publié' : 'Le menu n’est pas encore arrivé', x: APP.E.resto.n }; const g = grands(x.l); return { t: `${dit(x)} : ${enBref(x.l)}`, x: g.length > 1 ? 'Ou ' + g.slice(1, 3).map(p => p.n).join(', ') : APP.E.resto.n } };

/* ---------- choisir son resto ---------- */
let mot = '', tous = null, cours2 = false, vus = []; const MOTS = ['resto', 'ru', 'restaurant', 'universitaire', 'crous', 'u'];
async function charge() { if (tous !== null || cours2 || maquette) return; cours2 = true; try { const q = await fetch('api/resto', { signal: AbortSignal.timeout(20000) }), x = q.ok && await q.json(); if (!x || !Array.isArray(x.l)) throw new Error('réponse'); tous = x.l.filter(x => x && Number.isInteger(x.c) && typeof x.n === 'string').map(x => ({ ...x, z: String(x.z || ''), k: plat(x.n + ' ' + (x.z || '')).replace(/[^a-z0-9]+/g, ' ') })) } catch (e) { tous = 0 } cours2 = false; montreL() }
const km = (v, x) => { if (!x.a && !x.o) return 1 / 0; const r = Math.PI / 180, a = Math.sin((x.a - v.lat) * r / 2) ** 2 + Math.cos(v.lat * r) * Math.cos(x.a * r) * Math.sin((x.o - v.lon) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(a)) };
function liste() {
  vus = []; if (maquette) return '<button type="button" class="btn large creux" data-exemple>Voir un exemple</button>'; const v = APP.E.ville, w = plat(mot).split(/[^a-z0-9]+/).filter(Boolean), q = w.some(m => !MOTS.includes(m)) ? w.filter(m => !MOTS.includes(m)) : w; if (!w.length && !v) return '<button type="button" data-page="ville">Voir les plus proches<small>Dis-moi ta ville</small></button>';
  if (tous === null) return '<p class="aide">Je cherche…</p>'; if (tous === 0) return '<p class="aide">Je n’arrive pas à chercher. Tu as du réseau ?</p><button type="button" class="btn large creux" data-relis>Réessayer</button>';
  const l = tous.filter(x => q.every(m => x.k.includes(m))).map(x => [x, v ? km(v, x) : 0]).filter(x => w.length || x[1] < 40).sort((a, b) => a[1] - b[1] || a[0].k.localeCompare(b[0].k)), max = w.length ? 12 : 6; vus = l.slice(0, max).map(x => x[0]);
  return vus.length ? `${w.length ? '' : `<p class="titre">Près de ${H(v.nom)}</p>`}${l.slice(0, max).map(([x, d], i) => `<button type="button" data-r="${i}">${H(x.n)}<small>${H([x.z, v && d < 40 && `${Math.max(1, Math.round(d))} km du centre`].filter(Boolean).join(', '))}</small></button>`).join('')}${w.length && l.length > max ? '<p class="aide">Il y en a d’autres : écris un mot de plus.</p>' : ''}` : `<p class="aide">${w.length ? 'Je ne trouve pas. Écris un mot de son nom, ou la ville.' : `Aucun resto U à moins de 40 km de ${H(v.nom)}. Écris son nom.`}</p>`;
}
const montreL = () => { if ($('rListe')) $('rListe').innerHTML = liste() };
const choix = () => `<form autocomplete="off"><label for="rMot">Ton resto U</label><input type="text" id="rMot" maxlength="60" enterkeyhint="search" placeholder="Son nom, ou la ville" value="${H(mot)}"></form><div class="trouve" id="rListe" aria-live="polite">${liste()}</div><p class="aide">Le service des menus reçoit le numéro du resto, rien sur toi.</p>${APP.E.resto ? '<button type="button" class="lien" data-ote>Ne plus suivre ce resto</button>' : ''}`;
const suite = () => { if (APP.pageOuverte() === 'restos') APP.retour(); else APP.repage() };
function choisis(x) { mot = vu = sv = ''; panne = false; essai = 0; APP.change(() => { APP.E.resto = { c: x.c, n: x.n, z: x.z }; APP.jyVais() }); if (maquette) M = exemple(); else demande(true); suite() }
/* sa propre page, et ce que montre celle du menu tant qu'il n'a pas choisi */
const C = PG.restos = { titre: 'Choisir mon resto', corps: choix,
  clic(e, b) { const z = b.dataset; if (z.r) choisis(vus[+z.r]); if ('exemple' in z) choisis({ c: 1, n: 'Resto U', z: '' }); if ('relis' in z) { tous = null; montreL(); charge() } if ('ote' in z) { M = null; APP.change(() => { APP.E.resto = null }); APP.toast('Resto oublié.', true); suite() } },
  tape(e, t) { if (t.id === 'rMot') { mot = t.value; montreL() } },
  envoie() { if (vus.length) choisis(vus[0]) },
  apres() { const i = $('rMot'); if (!i) return; charge(); if (!iphone && document.activeElement !== i) i.focus({ preventScroll: true }) }, ferme() { mot = ''; vus = [] } };

/* ---------- la page ---------- */
const carte = l => `<section class="carte menuR">${l.map(c => `<p class="titre">${H(c.n || 'Au menu')}</p><ul>${c.l.map(x => `<li${x.i ? ' data-info' : ''}>${H(x.n)}${x.v ? ' <em>végé</em>' : ''}</li>`).join('')}</ul>`).join('')}</section>`;
const puce = (j, j0) => { const n = maj(P.JOURS[P.sem(j)]); return `<button type="button" data-jourr="${j}" aria-pressed="${j === j0}"><small>${j === auj() ? 'Auj<i aria-hidden="true">.</i><span class="sr">ourd’hui</span>' : `${n.slice(0, 3)}<span class="sr">${n.slice(3)}</span>`}</small><b>${P.jourDe(j).getDate()}</b></button>` };
const heureDe = t => { const d = new Date(t), j = P.iso(d); return (j === auj() ? 'à ' : j === plus(auj(), -1) ? 'hier à ' : `le ${d.getDate()} ${P.MOIS[d.getMonth()]} à `) + hm(d.getHours() * 60 + d.getMinutes()) };
PG.resto = { titre: 'Le resto U',
  corps() { const r = APP.E.resto; if (!r) return choix(); const v = bon(), x = montre(), g = x ? grands(x.l).map(p => p.n) : [], n = x && enBref(x.l), ou = g.slice(1, 3).join(', '), k = g.length - 1;
    return `${x ? `<div class="phare restoM"${n.length > 26 ? ' data-long' : ''}><div><p class="sur">${maquette ? 'Exemple, pas un vrai menu' : H(r.n)}</p><h3>${H(n)}</h3>${k > 0 ? `<p>ou ${ou.length < 45 ? H(ou) : k > 1 ? k + ' autres plats' : 'un autre plat'}</p>` : ''}<p class="quand">${dit(x)}. ${x.s === 'midi' ? pause(x.j) : ''}</p></div><div id="rVue" role="img" aria-label="Le panda, en chef de cuisine"></div></div>
    ${jours().length > 1 ? `<div class="sept joursR" role="group" aria-label="Quel jour ?">${jours().slice(0, 7).map(d => puce(d.j, x.j)).join('')}</div>` : ''}${x.d.midi && x.d.soir ? `<div class="segment" role="group" aria-label="Midi ou soir">${['midi', 'soir'].map(s => `<button type="button" data-rs="${s}" aria-pressed="${s === x.s}">${maj(s)}</button>`).join('')}</div>` : ''}${carte(x.l)}`
      : `<div class="repos grand"><img src="${persoImg('panda')}" alt="" width="320" height="320"><b>${v ? 'Pas de menu publié' : panne ? 'Le menu n’arrive pas' : 'Je regarde le menu…'}</b><small>${v ? 'Le Crous ne l’a pas encore mis en ligne, ou le resto est fermé.' : panne ? 'Je réessaie dans dix minutes.' : H(r.n)}</small></div>${panne && !v ? '<button type="button" class="btn large" data-encore>Réessayer maintenant</button>' : ''}`}
    ${v && v.h && v.h.length ? `<section><p class="titre">Horaires</p><ul class="carte horaires">${v.h.map(h => `<li>${H(h)}</li>`).join('')}</ul></section>` : ''}
    <section>${APP.jyMange()}</section>
    <div class="groupe"><a class="rl" data-ch href="${EURO}" target="_blank" rel="noopener">${past('check', 'vert')}<span><b>Le repas à 1 €</b><small>Pour tous les étudiants, avec un compte Izly actif</small></span>${ic('droite')}</a>${APP.lp('restos', 'loupe', 'bleu', 'Changer de resto', [r.n, r.z].filter(Boolean).join(', '))}${APP.lp('cantine', 'photo', 'orange', 'Plutôt la cantine', 'Le menu en photo')}</div>
    <p class="aide">${maquette ? 'Menu inventé pour l’exemple.' : `Menus : <a href="${SITE}" target="_blank" rel="noopener">CROUStillant.menu</a>, d’après ce que publient les Crous${v ? `, relus ${heureDe(v.le)}` : ''}. ${panne && v ? 'Je n’arrive pas à les relire pour l’instant. ' : ''}Ça peut changer.`} Une allergie ? Demande toujours sur place.</p>` },
  clic(e, b) { if (!APP.E.resto) return C.clic(e, b); const z = b.dataset; if (z.jourr) { vu = z.jourr; APP.repage() } if (z.rs) { sv = z.rs; APP.repage() } if ('encore' in z) { demande(true); APP.repage() } if (z.cj) PG.cantine.clic(e, b) },
  tape: C.tape, envoie: C.envoie, apres() { if (!APP.E.resto) return C.apres(); demande(); cuisine() }, ferme() { C.ferme(); vu = sv = '' } };

/* le panda en cuisine : sa tenue, une toque, et la carte de cantine */
let chef = null, cleC = ''; async function cuisine() { const z = $('rVue'); if (!z) return; const t = { ...HABITS.nettoie(APP.E.tenue), tete: 'toque', cou: 'carte' }, k = JSON.stringify([t, APP.E.panda || 0]); try { if (cleC !== k) { chef = await APP.enTenue(t, 'joie'); cleC = k } if ($('rVue')) $('rVue').replaceChildren(chef) } catch (e) { const i = new Image(); i.alt = ''; i.src = persoImg('panda', 'joie'); if ($('rVue')) $('rVue').replaceChildren(i) } }

/* ---------- l'aperçu, sans réseau : une semaine inventée, et dite comme telle ---------- */
function exemple() { const L = [['Poulet rôti', 'Lasagnes de légumes'], ['Poisson pané', 'Curry de pois chiches'], ['Bœuf aux carottes', 'Tarte aux poireaux'], ['Saucisse et lentilles', 'Pâtes aux champignons'], ['Pizza au jambon', 'Pizza aux légumes']]; return { c: 1, le: +APP.maint(), h: ['Du lundi au vendredi, de 11 h 30 à 13 h 30'], m: [0, 1, 2, 3, 4, 5, 6].map(i => plus(auj(), i)).filter(j => P.sem(j) < 5).map(j => { const [a, b] = L[P.sem(j)]; return { j, midi: [{ n: 'Entrées', l: [{ n: 'Carottes râpées', v: 1 }, { n: 'Soupe du jour', v: 1 }] }, { n: 'Plats', l: [{ n: a, p: 1 }, { n: b, p: 1, v: 1 }] }, { n: 'Desserts', l: [{ n: 'Yaourt' }, { n: 'Fruit de saison' }] }] } }) } }
if (maquette && APP.E.resto) M = exemple();
}
