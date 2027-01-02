/* La météo du trajet : la tuile de l'accueil, la page, la ville. Ce qu'il faut mettre se voit sur le panda. Les calculs et les phrases sont dans meteo.js. */
{
const { $, H, P, ic, past, inter, toast, auj, mnt, maj, maquette, iphone, PLUS } = APP, { hm, plus } = P, W = METEO, CLE = 'pandodo.meteo', DIX = 6e5, SITE = 'https://open-meteo.com/';
const clef = v => v ? v.lat + ',' + v.lon : '', heureDe = t => { const d = new Date(t); return hm(d.getHours() * 60 + d.getMinutes()) };

/* ---------- les prévisions, gardées sur cet appareil : { cle: la ville, le: quand, l: voir METEO.lis } ---------- */
let M = null, panne = false, court = false, essai = 0; try { const x = JSON.parse(localStorage.getItem(CLE)); if (x && x.cle && x.l && typeof x.l === 'object') M = x } catch (e) { }
const lues = () => M && M.cle === clef(APP.E.ville) && M.l[auj()] ? M.l : null;
/* demande quand c'est l'heure ; « force » : on a tiré pour rafraîchir, le réseau revient, ou on vient de choisir sa ville */
async function demande(force) {
  const E = APP.E, d = APP.maint(), t = +d, v = E.ville, l = lues(); if (!v || court || maquette) return; const x = l && W.prochain(E, l, auj(), mnt()), presse = !!x && x.j === auj() && (x.sens === 'aller' ? x.pars : x.fin) - mnt() < 120;
  if (panne ? !force && t - essai < DIX : l && !W.aFaire(E, d, presse) && !(force && t - M.le > DIX)) return;
  court = true; essai = t; const avant = JSON.stringify(E.temps);
  try { const n = await W.regarde(E, d); if (E !== APP.E || E.ville !== v) return; panne = false; M = { cle: clef(v), le: t, l: n }; try { localStorage.setItem(CLE, JSON.stringify(M)) } catch (e) { } if (JSON.stringify(E.temps) === avant) APP.range(); else APP.garde() }
  catch (e) { panne = true; E.vuTemps = 0 } finally { court = false; APP.peint() }
}
PLUS.tic.push(demande); if (APP.E.pret) demande(); // le premier tour de l'appli est passé avant que ce fichier n'arrive

/* ---------- la ville ---------- */
function choisis(v) { if (APP.pageOuverte() === 'ville') APP.retour(); const E = APP.E; E.ville = v; E.temps = {}; E.vuTemps = 0; panne = false; essai = 0; mot = ''; vues = null; APP.garde(); if (maquette) M = { cle: clef(v), le: +APP.maint(), l: exemple() }; else demande(true); APP.peint() }
/* on a choisi un arrêt de bus près de chez soi : la ville est connue, inutile de la redemander */
PLUS.arret = async x => { if (APP.E.ville || maquette || !isFinite(x.lat)) return; const v = await TRAJET.centre(x); if (!APP.E.ville) choisis(v) };
let mot = '', vues = null, pour = '', ct;
const liste = () => vues === null ? '' : vues === 0 ? `<p class="aide">${maquette ? 'La recherche marchera une fois l’appli en ligne.' : 'Je n’arrive pas à chercher. Tu as du réseau ?'}</p>` : vues.length ? vues.map((x, i) => `<button type="button" data-ville="${i}">${H(x.nom)}${x.ou ? `<small>${H(x.ou)}</small>` : ''}</button>`).join('') : '<p class="aide">Je ne trouve pas. Écris le nom d’une commune, en entier.</p>';
const pageVille = () => `<form autocomplete="off"><label for="mVille">Ta ville</label><input type="text" id="mVille" maxlength="60" enterkeyhint="search" placeholder="Son nom en entier" value="${H(mot)}"></form><div class="trouve" id="mListe" aria-live="polite">${liste()}</div><p class="aide">Le service météo reçoit ta ville, jamais ton adresse.</p>${maquette ? '<button type="button" class="btn large creux" data-exemple>Voir un exemple</button>' : ''}`;

/* ---------- les mots ---------- */
const degre = m => W.deg(m.t), trait = m => [W.ciel(m), m.eau && m.p !== null && `${m.p} % de risque`, m.v >= 40 && `rafales à ${m.v} km/h`, Math.abs(m.t - m.r) >= 3 && `ressenti ${W.deg(m.r)}`].filter(Boolean).join(', '), petit = t => t[0].toLowerCase() + t.slice(1);
const quel = j => j === auj() ? 'aujourd’hui' : j === plus(auj(), 1) ? 'demain' : P.JOURS[P.sem(j)];

/* ---------- la tuile de l'accueil ---------- */
PLUS.tuiles.push((j, m) => {
  const E = APP.E, l = lues(), t = (i, c, b, s) => `<button type="button" class="tuile" data-page="meteo">${past(i, c)}<b>${b}</b><small>${H(s)}</small></button>`; if (!E.ville) return E.rappels.meteo ? t('eclaircie', 'orange', 'Météo', 'Dis-moi ta ville') : '';
  if (!l) return t('nuage', 'gris', 'Météo', panne ? 'Pas de réponse' : 'Je regarde…'); const x = W.prochain(E, l, j, m), q = x ? x[x.sens] : W.moment(l, j, m); return q ? t(...W.image(q), degre(q), !x ? W.ciel(q) : x.j === j ? `${W.ciel(q)} au ${x.sens === 'aller' ? 'départ' : 'retour'}` : `${maj(quel(x.j))}, ${petit(W.ciel(q))}`) : '' });
PLUS.ciel = lues;
/* leur licence demande un lien à côté de chaque prévision montrée */
PLUS.credit = () => lues() && !maquette ? `<a href="${SITE}" target="_blank" rel="noopener">Météo : Open-Meteo.com</a>` : '';

/* ---------- ça va glisser : partir un peu plus tôt, en un geste. L'heure du réveil, le bus et les alertes suivent (P.coursDu) ---------- */
function glisse(j, court) { const E = APP.E, l = lues(), t = l && W.trajets(E, l, j), n = (E.large || {})[j]; if (!t || !(t.aller && t.aller.glisse) && !n || j === auj() && mnt() > t.pars) return ''; const q = quel(j);
  if (n) return court ? '' : `<div class="carte soirC">${past('pieds', 'vert')}<div><b>Départ à ${hm(t.pars)}</b><small>${n} min plus tôt ${H(q)}</small></div><button type="button" class="btn petit creux" data-large="0" data-j="${j}">Remettre l’heure d’avant</button></div>`;
  return `<div class="carte soirC">${past('neige', 'rose')}<div><b>Ça peut glisser</b><small>${H(maj(q))} au départ, ${degre(t.aller)}</small></div><button type="button" class="btn petit" data-large="10" data-j="${j}">Partir 10 min plus tôt, à ${hm(t.pars - 10)}</button></div>` }
const soir0 = PLUS.soir; PLUS.soir = () => { const l = lues(), x = l && W.prochain(APP.E, l, auj(), mnt()); return (x && x.sens === 'aller' && (x.j === auj() || x.j === plus(auj(), 1) && mnt() >= 960) ? glisse(x.j, true) : '') + soir0() };
document.addEventListener('click', e => { const b = e.target.closest('[data-large]'); if (!b) return; const j = b.dataset.j, n = +b.dataset.large; APP.change(() => { const L = APP.E.large = Object.fromEntries(Object.entries(APP.E.large || {}).filter(([k]) => k >= auj())); if (n) L[j] = n; else delete L[j] }); const k = P.calcul(APP.E, j), v = P.lever(APP.E, j); if (k) toast(`${maj(quel(j))}, départ à ${hm(k.pars)}${v === null ? '' : `, réveil à ${hm(v)}`}.`, true) });

/* ---------- la page ---------- */
let vu = ''; // le jour touché ; vide : celui du prochain trajet
const FONDS = { bruine: 'pluie', pluie: 'pluie', orage: 'pluie', neige: 'neige', verglas: 'neige' };
/* ce qu'on montre d'un jour : partir, ou rentrer s'il est déjà parti ; sans cours, le temps de maintenant, ou de 15 h les autres jours */
function deJour(j) { const E = APP.E, l = lues(), m = mnt(), t = W.trajets(E, l, j), ici = j === auj(), fini = ici && t && m > t.fin + 20, rentre = !!t && !fini && ici && m > t.pars + 5; return { j, ici, rentre, t: t && !fini ? t : null, q: t && !fini ? rentre ? t.retour : t.aller : W.moment(l, j, ici ? m : 900) } }
function montre() { const l = lues(), x = W.prochain(APP.E, l, auj(), mnt()); return deJour(vu >= auj() && l[vu] ? vu : x ? x.j : auj()) }
function jours(j0) { return `<div class="sept" role="group" aria-label="Quel jour ?">${[0, 1, 2, 3, 4, 5, 6].map(i => { const j = plus(auj(), i), { q } = deJour(j); if (!q) return ''; const [n, c] = W.image(q), nom = maj(P.JOURS[P.sem(j)]); return `<button type="button" data-jourm="${j}" aria-pressed="${j === j0}"><small>${i ? `${nom.slice(0, 3)}<span class="sr">${nom.slice(3)}</span>` : 'Auj<i aria-hidden="true">.</i><span class="sr">ourd’hui</span>'}</small>${past(n, c)}<b>${degre(q)}</b><span class="sr">${H(W.ciel(q))}</span></button>` }).join('')}</div>` }
function heures(j) { const l = lues(), o = []; for (let h = j === auj() ? Math.floor(mnt() / 60) : 6; h <= 22; h++) { const q = W.moment(l, j, h * 60, h * 60 + 60); if (q) { const [n, c] = W.image(q); o.push(`<li><small>${h} h</small>${past(n, c)}<span class="sr">${H(W.ciel(q))}</span><b>${degre(q)}</b><em>${q.eau && q.p !== null ? q.p + ' %' : ''}</em></li>`) } } return o.length ? `<section><p class="titre">Heure par heure</p><ol class="carte rail heuresM" tabindex="0" aria-label="Heure par heure">${o.join('')}</ol></section>` : '' }
const ligne = (m, b) => { const [i, c] = W.image(m); return `<li>${past(i, c)}<span><b>${b}</b><small>${H(trait(m))}</small></span><strong>${degre(m)}</strong></li>` };
const reglages = () => `<section><div class="groupe">${APP.lp('ville', 'maison', 'bleu', APP.E.ville.nom, 'Changer de ville')}${inter('id="mRap"', 'cloche', 'orange', 'Dans mes rappels', APP.E.rappels.meteo, 'Pluie, gel, neige, grand vent')}<a class="rl" data-ch href="https://vigilance.meteofrance.fr/" target="_blank" rel="noopener">${past('attention', 'rose')}<span><b>Vigilance Météo-France</b><small>Orange ou rouge : vérifie que ton car roule</small></span>${ic('droite')}</a></div></section>`;
/* la ville : sa propre page, et ce que montre la météo tant qu'on ne l'a pas dite */
const V = { titre: 'Ta ville', corps: pageVille,
  clic(e, b) { const z = b.dataset; if (z.ville) { choisis(vues[+z.ville]); APP.repage() } if ('exemple' in z) { choisis({ nom: 'Exemple', lat: 0, lon: 0 }); APP.repage() } },
  tape(e, t) { if (t.id !== 'mVille') return; mot = t.value; clearTimeout(ct); const v = mot.trim(); if (v.length < 2) { vues = null; $('mListe').innerHTML = ''; return } ct = setTimeout(async () => { let l; try { l = await TRAJET.villes(v) } catch (x) { l = 0 } if (mot.trim() !== v) return; vues = l; pour = v; if ($('mListe')) $('mListe').innerHTML = liste() }, 450) },
  envoie() { if (vues && vues.length && pour === mot.trim()) V.clic(null, { dataset: { ville: '0' } }) },
  apres() { const i = $('mVille'); if (i && !iphone && document.activeElement !== i) i.focus({ preventScroll: true }) }, ferme() { mot = ''; vues = null; clearTimeout(ct) } };
PAGES.ville = V;
PAGES.meteo = { ...V, titre: 'La météo',
  corps() { const E = APP.E, l = lues(); if (!E.ville) return pageVille();
    if (!l) return `<div class="repos"><img src="${persoImg('panda')}" alt="" width="320" height="320"><b>${panne ? 'Le service météo ne répond pas' : 'Je regarde le ciel…'}</b><small>${panne ? 'Je réessaie dans dix minutes.' : H(E.ville.nom)}</small></div>${panne ? '<button type="button" class="btn large" data-encore>Réessayer maintenant</button>' : ''}${reglages()}`;
    const { j, t, q, rentre, ici } = montre(), c = q && W.ciel(q), f = q && FONDS[q.g], fin = rentre ? null : t && t.retour, L = q ? W.prends(q, fin) : [], ecart = t && !rentre && t.retour ? t.retour.r - t.aller.r : 0;
    return `${q ? `<div class="phare cielM" data-g="${q.g}"${q.nuit && !q.eau ? ' data-nuit' : ''}>${f ? `<div class="fond" data-fond="${f}" aria-hidden="true">${GOUTS.scene(f, .55)}</div>` : q.g === 'soleil' ? '' : GOUTS.deco('nuages')}<div><p class="sur">${H(E.ville.nom)}${maquette ? '. Exemple, pas la vraie météo' : ''}</p><b class="gros">${degre(q)}</b><h3>${H(c)}</h3><p>${t ? rentre ? `quand tu rentres, à ${hm(t.fin)}` : `quand tu pars ${ici ? '' : H(quel(j)) + ' '}à ${hm(t.pars)}` : ici ? 'en ce moment' : `${H(quel(j))} vers 15 h`}</p></div><div id="mVue" role="img" aria-label="Le panda s’habille pour ce temps"></div></div>` : ''}
    ${jours(j)}${glisse(j)}
    ${L.length ? `<section><p class="titre">Quoi mettre</p><ul class="mets">${L.map(([r, i, n]) => `<li>${r ? HABITS.vignette(r, i) : ic(i)}<b>${H(n)}</b></li>`).join('')}</ul>${ecart >= 8 ? `<p class="aide">Il fera ${W.deg(t.retour.t)} au retour : mets plusieurs couches.</p>` : ''}</section>` : ''}
    ${t ? `<section><ol class="carte vientL">${rentre || !t.aller ? '' : ligne(t.aller, `Tu pars à ${hm(t.pars)}`)}${t.retour ? ligne(t.retour, `Tu rentres à ${hm(t.fin)}`) : ''}</ol></section>` : ''}${heures(j)}${reglages()}
    <p class="aide">Météo : <a href="${SITE}" target="_blank" rel="noopener">Open-Meteo.com</a>, licence <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>, résumée par Pandodo${maquette ? '' : ` à ${heureDe(M.le)}`}. C’est une prévision : elle peut se tromper.</p>` },
  clic(e, b) { const z = b.dataset; V.clic(e, b); if (z.jourm) { vu = z.jourm; APP.repage() } if ('encore' in z) { demande(true); APP.repage() } },
  change(e, t) { if (t.id === 'mRap') APP.change(() => { APP.E.rappels.meteo = t.checked }) },
  apres(d) { if ($('mVille')) return V.apres(); habille(); const s = d.querySelector('.sept [aria-pressed=true]'); if (s) { const r = s.parentElement; r.scrollLeft = s.offsetLeft - r.clientWidth / 2 + s.clientWidth / 2 } },
  ferme() { vu = ''; V.ferme() } };

/* ---------- le panda, habillé pour ce temps : sa tenue à lui, plus ce qu'il faut. Une image par tenue ---------- */
const images = {}, CADRE = [-9, -31, 140]; // de près : le bonnet, le parapluie et le sac y tiennent juste
/* l'atelier est prêt après le premier portrait : la suite se fait d'un trait, personne d'autre ne voit la tenue changer */
APP.enTenue = async (tenue, humeur) => { await APP.portrait('', CADRE, 480); HABITS.mets(tenue); try { return await APP.portrait(humeur, CADRE, 480) } finally { HABITS.mets(APP.E.tenue) } };
async function habille() { const z = $('mVue'); if (!z || !lues()) return; const { q, t, rentre } = montre(); if (!q) return; const mis = Object.fromEntries(W.prends(q, rentre ? null : t && t.retour).filter(x => x[0]).map(x => [x[0], x[1]])), tenue = { ...HABITS.nettoie(APP.E.tenue), ...(t ? { dos: 'sac' } : {}), ...mis }, h = q.g === 'soleil' ? 'joie' : '', k = JSON.stringify([tenue, APP.E.panda || 0, h]);
  try { if (!images[k]) images[k] = await APP.enTenue(tenue, h); if ($('mVue')) $('mVue').replaceChildren(images[k]) }
  catch (e) { const i = new Image(); i.alt = ''; i.src = persoImg('panda', h); if ($('mVue')) $('mVue').replaceChildren(i) } }

/* ---------- l'aperçu, sans réseau : une semaine inventée, et dite comme telle ---------- */
function exemple() { const l = {}, S = [[3, 61, 70, 1.2], [6, 3, 10, 0], [-2, 73, 80, .6], [1, 0, 0, 0], [9, 2, 15, 0], [12, 80, 45, .4], [14, 1, 0, 0], [8, 45, 5, 0]]; S.forEach(([t, c, p, mm], i) => { l[plus(auj(), i)] = Array.from({ length: 24 }, (_, h) => { const x = t + Math.round(5 * Math.sin(Math.max(0, h - 7) / 14 * Math.PI)), matin = h < 12; return [x, x - 2, matin ? p : Math.round(p / 3), matin ? mm : 0, matin ? c : c > 50 ? 2 : c, 18, h > 7 && h < 18 ? 1 : 0] }) }); return l }
}
