/* Les formations de Parcoursup et leur taux d'accès officiel : les données ouvertes du ministère de l'Enseignement supérieur (Licence Ouverte).
   Le fichier du ministère pèse une dizaine de mégaoctets. On n'en garde que l'utile, rangé par colonnes (dix fois moins lourd), et netlify/functions/formations.mjs
   le fait garder une semaine par le réseau. La recherche se fait sur l'appareil (recherche.js) : ce que l'élève écrit n'arrive jamais ici. */
import { Refus, lis } from './relais.mjs';

const JEU = 'https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr-esr-parcoursup';
export const CHAMPS = ['session', 'cod_aff_form', 'g_ea_lib_vx', 'ville_etab', 'dep_lib', 'region_etab_aff', 'lib_for_voe_ins', 'fil_lib_voe_acc', 'detail_forma', 'fili', 'select_form', 'contrat_etab', 'capa_fin', 'voe_tot', 'taux_acces_ens', 'part_acces_gen', 'part_acces_tec', 'part_acces_pro', 'g_olocalisation_des_formations', 'lien_form_psup'];
/* il y en a plus de 14 000 : en dessous de 5 000, la réponse est coupée ou a changé de forme, et on n'en fait rien */
export const ASSEZ = 5000;
const mot = (s, n) => typeof s === 'string' ? s.replace(/[\s\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n) : '';
const titre = (s, n) => mot(mot(s, n + 40).replace(/(?: -)+ - /g, ' - ').replace(/^[:– -]+|[:– -]+$/g, '').replace(/^(Licence - )?Portail Portail /i, '$1Portail '), n);
const nu = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/* un nombre entier entre 0 et max ; -1 quand il n'est pas publié (jamais 0 : ce serait faux) */
const nb = (x, max) => { const n = typeof x === 'string' && x.trim() ? Number(x.replace(',', '.')) : typeof x === 'number' ? x : NaN; return n >= 0 && n <= max ? Math.round(n) : -1 };
/* où c'est, au millième de degré (une centaine de mètres) ; [0, 0] quand on ne sait pas */
function lieu(g) { const [a, o] = (Array.isArray(g) ? g : typeof g === 'string' ? g.split(',') : g ? [g.lat, g.lon] : []).map(Number); return Math.abs(a) <= 90 && Math.abs(o) <= 180 ? [Math.round(a * 1e3), Math.round(o * 1e3)] : [0, 0] }
const dico = () => { const l = [], m = new Map(); return { l, i(s, k = s) { let i = m.get(k); if (i === undefined) { m.set(k, i = l.length); l.push(s) } return i } } };

/* ce que le nom ne dit pas : la filière très détaillée (« ECG - Mathématiques approfondies + HGG », quand le nom s'arrête à « CPGE - ECG ») et la précision de l'école */
function plus(n, r) { const a = ` ${nu(n)} `, neuf = x => !!nu(x) && !a.includes(` ${nu(x)} `), d = titre(r.detail_forma, 200), f0 = titre(r.fil_lib_voe_acc, 200), f = f0.toLowerCase().startsWith(n.toLowerCase() + ' ') ? titre(f0.slice(n.length), 200) : f0, l = neuf(f) ? f.split(' - ').filter(x => neuf(x) && !` ${nu(d)} `.includes(` ${nu(x)} `)) : []; if (neuf(d)) l.push(...d.split(' - ').filter(neuf)); return l.join(' - ') }

/* rend { s: session, N: noms, E: écoles, V: [[ville, département, région]], D: précisions, T: types, C: statuts, et une colonne par information : une ligne = le même rang dans chacune }.
   k: numéro (écart avec le précédent), n, e, v, d, t, c: rangs dans les listes, x: taux, p: places, q: candidats, f: 1 sélective + 2 a une fiche officielle, g h i: parts des bacs général, techno, pro, a o: lieu */
export function range(l) {
  if (!Array.isArray(l)) throw new Refus('forme');
  const an = r => +String(r && r.session).slice(0, 4) || 0, s = l.reduce((m, r) => Math.max(m, an(r)), 0), vus = new Set(), N = dico(), E = dico(), V = dico(), D = dico(), T = dico(), C = dico(); D.i('');
  const L = l.filter(r => r && an(r) === s).map(r => [nb(r.cod_aff_form, 1e7), titre(r.lib_for_voe_ins, 300), r]).filter(([k, n]) => k > 0 && n && !vus.has(k) && vus.add(k)).sort((a, b) => a[0] - b[0]); if (L.length < ASSEZ || s < 2018) throw new Refus('forme');
  const o = { s, N: N.l, E: E.l, V: V.l, D: D.l, T: T.l, C: C.l, k: [], n: [], e: [], v: [], d: [], t: [], c: [], x: [], p: [], q: [], f: [], g: [], h: [], i: [], a: [], o: [] }; let avant = 0;
  for (const [k, n, r] of L) {
    const z = [mot(r.ville_etab, 60).replace(/ (\d+)(er|e|ème) Arrondissement$/i, ' $1$2'), mot(r.dep_lib, 40), mot(r.region_etab_aff, 40)], [a, x] = lieu(r.g_olocalisation_des_formations), lien = /[?&]g_ta_cod=(\d+)/.exec(r.lien_form_psup || '');
    o.k.push(k - avant); avant = k; o.n.push(N.i(n)); o.e.push(E.i(mot(r.g_ea_lib_vx, 140))); o.v.push(V.i(z, z.join('|'))); o.d.push(D.i(plus(n, r))); o.t.push(T.i(mot(r.fili, 40))); o.c.push(C.i(mot(r.contrat_etab, 60)));
    o.x.push(nb(r.taux_acces_ens, 100)); o.p.push(nb(r.capa_fin, 1e5)); o.q.push(nb(r.voe_tot, 1e6)); o.f.push((/^formation sélective/i.test(mot(r.select_form, 40)) ? 1 : 0) + (lien && +lien[1] === k ? 2 : 0));
    o.g.push(nb(r.part_acces_gen, 100)); o.h.push(nb(r.part_acces_tec, 100)); o.i.push(nb(r.part_acces_pro, 100)); o.a.push(a); o.o.push(x);
  }
  /* presque toutes ont un taux : si la plupart n'en ont plus, c'est que le ministère a changé ses colonnes, et mieux vaut ne rien montrer */
  if (o.x.filter(x => x >= 0).length < L.length / 2) throw new Refus('forme'); return o;
}
async function demande(u, { va = fetch, site = '' }, max, temps) {
  let r; try { r = await va(u, { signal: AbortSignal.timeout(temps), headers: { accept: 'application/json', 'user-agent': `Pandodo (${site ? '+' : ''}${site || 'site'})` } }) } catch (e) { throw new Refus('injoignable') } if (!r.ok) throw Object.assign(new Refus('injoignable'), { statut: r.status });
  try { return JSON.parse(await lis(r, max)) } catch (e) { throw e instanceof Refus ? e : new Refus('forme') }
}
/* la licence demande de dire de quand datent les données : si la date n'arrive pas, la liste sert quand même.
   Une seule colonne renommée fait refuser toute la demande (400) : on ne redemande alors que celles qui existent encore, et range() juge s'il en reste assez */
export async function formations(o = {}) {
  const jeu = demande(JEU, o, 5e6, 15000).catch(() => null), tout = c => demande(`${JEU}/exports/json?select=${c.join(',')}`, o, 4e7, 40000);
  const l = await tout(CHAMPS).catch(async e => { const m = e.statut === 400 && await jeu, ont = m && Array.isArray(m.fields) ? m.fields.map(c => c && c.name) : [], reste = CHAMPS.filter(c => ont.includes(c)); if (!reste.length || reste.length === CHAMPS.length) throw e; return tout(reste) }), m = await jeu;
  const le = /^20\d\d-\d\d-\d\d/.exec(m && m.metas && m.metas.default && m.metas.default.modified || ''); return { ...range(l), m: le ? le[0] : '' };
}
