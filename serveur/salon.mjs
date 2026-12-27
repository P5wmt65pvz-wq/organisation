/* Un petit groupe (un défi, une devinette). Chacun y dépose un mot fermé à clé, et lit ceux des autres.
   La clé est dans le lien, après le « # » : elle n'arrive jamais ici. Le serveur ne sait donc ni qui joue, ni à quoi, ni ce qui est écrit.
   s/<groupe>/<membre> : une place par appareil, à celui qui en a la clé. */
import { createHash } from 'node:crypto';
import { Refus } from './relais.mjs';

export const GROUPES = 400, PLACES = 8, TAILLE = 1200, OUBLI = 21 * 864e5; // une semaine de défi, deux pour y revenir
const sha = s => createHash('sha256').update(s).digest('hex').slice(0, 32);
function lis(c) { if (!c || !/^[\w-]{43}$/.test(c.id) || !/^[\w-]{22}$/.test(c.cle)) throw new Refus('forme'); const g = `s/${sha(c.id)}/`; return { g, moi: g + sha(c.cle) } }

/* rend { mots } : ceux des autres. neuf : j'ouvre le groupe. Sans mot : je regarde qui est là avant d'entrer. */
export async function salon(b, c, t = Date.now()) {
  const { g, moi } = lis(c), l = await b.liste(g), dedans = l.includes(moi);
  if (!l.length && !c.neuf) throw new Refus('fini');
  if (c.mot !== undefined) {
    if (typeof c.mot !== 'string' || c.mot.length > TAILLE || !/^[\w-]{20,}$/.test(c.mot)) throw new Refus('forme');
    if (!dedans && l.length >= PLACES) throw new Refus('plein');
    if (!l.length && new Set((await b.liste('s/')).map(k => k.split('/')[1])).size >= GROUPES) throw new Refus('complet');
    await b.mets(moi, { d: c.mot, vu: t });
  }
  const m = await Promise.all(l.filter(k => k !== moi).slice(0, PLACES).map(k => b.lis(k))); return { mots: m.filter(Boolean).map(x => x.d) };
}
export async function sors(b, c) { await b.ote(lis(c).moi) }
/* une fois par nuit : les mots que plus personne ne rafraîchit */
export async function balaie(b, t = Date.now()) { const l = await b.liste('s/'); for (let i = 0; i < l.length; i += 20) await Promise.all(l.slice(i, i + 20).map(async k => { const x = await b.lis(k); if (!x || t - x.vu > OUBLI) await b.ote(k) })) }
