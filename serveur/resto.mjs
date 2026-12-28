/* Les menus des restos U, demandés à CROUStillant (https://croustillant.menu), un projet libre et gratuit qui relève les menus publiés par les Crous.
   Il veut savoir quelle application appelle, et un navigateur ne peut pas le dire : ça passe donc par ici. On allège la réponse, et netlify/functions/resto.mjs
   la fait garder par le réseau : tous les élèves d'un même resto ne font qu'une demande par heure. Seul le numéro du resto arrive ici, jamais qui le demande. */
import { Refus, lis } from './relais.mjs';

const API = 'https://api.croustillant.menu/v1/restaurants', L = x => Array.isArray(x) ? x : [];
const mot = (s, n) => typeof s === 'string' ? s.replace(/[\s\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n) : '', lieu = (x, b) => typeof x === 'number' && Math.abs(x) <= b ? Math.round(x * 1e3) / 1e3 : 0;
/* rend les données, ou null si le service ne connaît pas (un resto sans menu publié répond 404) */
async function demande(bout, { va = fetch, site = '' }, max) {
  let r; try { r = await va(API + bout, { signal: AbortSignal.timeout(8000), headers: { accept: 'application/json', 'user-agent': `Pandodo (${site ? '+' : ''}${site || 'site'})` } }) } catch (e) { throw new Refus('injoignable') }
  if (r.status === 404) return null; if (!r.ok) throw new Refus('injoignable');
  let x; try { x = JSON.parse(await lis(r, max)) } catch (e) { throw e instanceof Refus ? e : new Refus('forme') } if (!x || x.success !== true || !x.data) throw new Refus('forme'); return x.data;
}
/* tous les restos, pour choisir : numéro, nom, ville, et où ça se trouve */
export async function liste(o = {}) {
  const l = L(await demande('', o, 1e7)).map(x => ({ c: x && x.code, n: mot(x && x.nom, 80), z: mot(x && x.zone, 60), a: lieu(x && x.latitude, 90), o: lieu(x && x.longitude, 180) })).filter(x => Number.isInteger(x.c) && x.c > 0 && x.n);
  if (!l.length) throw new Refus('forme'); return { l };
}
/* une ligne du menu. Le service a déjà trié : un plat, une information (« fermé ce soir »), ou du remplissage qu'on laisse de côté */
function ligne(p) { const a = p && p.analyse, k = a ? a.nature : 'DISH', n = mot(a && a.libelle, 140) || mot(p && p.libelle, 140); if (k !== 'DISH' && k !== 'INFO' || !/\p{L}{2}/u.test(n)) return null; return { n, ...(k === 'INFO' ? { i: 1 } : a && a.type === 'PLAT' ? { p: 1 } : {}), ...(k === 'DISH' && a && a.vegetarien === true ? { v: 1 } : {}) } }
const jour = d => { const m = /^(\d\d)-(\d\d)-(\d{4})$/.exec(d); return m ? `${m[3]}-${m[2]}-${m[1]}` : '' }, sans = l => { const vus = new Set(); return l.filter(x => x && !vus.has(x.n.toLowerCase()) && vus.add(x.n.toLowerCase())) };
const categories = r => L(r && r.categories).slice(0, 25).map(c => ({ n: mot(c && c.libelle, 60), l: sans(L(c && c.plats).slice(0, 40).map(ligne)) })).filter(c => c.l.length);
/* le menu des jours qui viennent : m = [{ j, midi: [{ n: catégorie, l: [{ n: plat, p: plat principal, v: végétarien, i: information }] }], soir }] */
export async function menu(code, o = {}) {
  if (!/^[1-9]\d{0,6}$/.test(code || '')) throw new Refus('resto');
  const [f, m] = await Promise.all([demande('/' + code, o, 5e5), demande(`/${code}/menu`, o, 5e6)]); if (!f) throw new Refus('inconnu');
  return { c: +code, n: mot(f.nom, 80), z: mot(f.zone, 60), a: mot(f.adresse, 140), h: L(f.horaires).map(x => mot(x, 140)).filter(Boolean).slice(0, 12),
    m: L(m).map(d => { const j = jour(d && d.date), x = { j }; for (const r of L(d && d.repas)) if (r && /^(matin|midi|soir)$/.test(r.type)) { const l = categories(r); if (l.length) x[r.type] = [...(x[r.type] || []), ...l] } return x }).filter(x => x.j && Object.keys(x).length > 1).slice(0, 10) };
}
