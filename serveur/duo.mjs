/* La série à deux : chacun dépose les dates où il est parti à l'heure, et lit celles de l'autre. Rien d'autre : ni nom, ni cours.
   d/<série>/a et d/<série>/b : un côté chacun. Le premier qui ouvre un côté le garde (il a une clé) : un lien transféré à tout un groupe ne mélange rien. */
import { createHash } from 'node:crypto';
import P from '../plan.js';
import { Refus } from './relais.mjs';

export const SERIES = 300, SILENCE = 120 * 864e5; // les grandes vacances durent deux mois : on n'oublie qu'après quatre
const sha = s => createHash('sha256').update(s).digest('hex').slice(0, 32), ID = /^[\w-]{22}$/;
function lis(c) { if (!c || !ID.test(c.id) || !ID.test(c.cle) || (c.cote !== 'a' && c.cote !== 'b')) throw new Refus('forme'); return { k: `d/${sha(c.id)}/`, moi: c.cote, lui: c.cote === 'a' ? 'b' : 'a', cle: sha(c.cle) } }
/* des dates, et seulement celles des trois derniers mois (demain compris : le serveur est à l'heure de Londres) */
const dates = (l, t) => { const fin = P.iso(new Date(t + 864e5)), de = P.iso(new Date(t - 92 * 864e5)); return [...new Set((Array.isArray(l) ? l : []).filter(j => typeof j === 'string' && /^20\d\d-\d\d-\d\d$/.test(j) && j >= de && j <= fin))].sort().slice(-70) };

/* rend { jours } : les dates de l'autre, ou null s'il n'est pas encore venu (ou s'il a arrêté) */
export async function duo(b, c, t = Date.now()) {
  const { k, moi, lui, cle } = lis(c), [M, L] = await Promise.all([b.lis(k + moi), b.lis(k + lui)]);
  if (M && M.cle !== cle) throw new Refus('pris'); if (!M && !(moi === 'a' ? c.neuf : L)) throw new Refus('fini');
  if (!M && moi === 'a' && (await b.liste('d/')).length >= SERIES * 2) throw new Refus('complet');
  const j = dates(c.jours, t); if (!M || M.j.join() !== j.join() || t - M.vu > 864e5) await b.mets(k + moi, { cle, j, vu: t });
  return { jours: L ? L.j : null };
}
export async function arrete(b, c) { const { k, moi, cle } = lis(c), M = await b.lis(k + moi); if (M && M.cle === cle) await Promise.all(['a', 'b'].map(x => b.ote(k + x))) }
/* une fois par nuit : les séries dont plus personne ne s'occupe */
export async function menage(b, t = Date.now()) { const l = await b.liste('d/'); for (let i = 0; i < l.length; i += 20) await Promise.all(l.slice(i, i + 20).map(async k => { const x = await b.lis(k); if (!x || t - x.vu > SILENCE) await b.ote(k) })) }
