/* Va chercher un emploi du temps iCal à la place du navigateur (qui n'en a pas le droit). Rien n'est noté dans les journaux :
   ce lien ouvre l'emploi du temps d'un élève. Refuse tout ce qui n'est pas un site public en https. */
import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

const prive = a => { a = a.toLowerCase().replace(/^::ffff:(?=\d+\.)/, ''); if (isIP(a) === 4) { const [x, y] = a.split('.').map(Number); return x === 0 || x === 10 || x === 127 || x >= 224 || x === 169 && y === 254 || x === 172 && y > 15 && y < 32 || x === 192 && (y === 168 || y === 0) || x === 100 && y > 63 && y < 128 || x === 198 && (y === 18 || y === 19) } return !/^[23]/.test(a) || a.startsWith('2002:') || a.startsWith('2001:0:') || a.startsWith('2001::') };
export class Refus extends Error { }

export async function adresse(texte, dns = lookup) {
  let u; try { u = new URL(String(texte).trim().replace(/^webcals?:/i, 'https:')) } catch (e) { throw new Refus('adresse') }
  if (u.protocol !== 'https:' || u.port || u.username || u.password || isIP(u.hostname.replace(/^\[|\]$/g, '')) || !u.hostname.includes('.')) throw new Refus('adresse');
  let l; try { l = await dns(u.hostname, { all: true }) } catch (e) { throw new Refus('introuvable') } if (!l.length || l.some(x => prive(x.address))) throw new Refus('adresse'); return u;
}
/* le corps d'une réponse, sans dépasser « max » octets */
export async function lis(r, max) { const m = []; let n = 0; try { for await (const x of r.body) { n += x.length; if (n > max) throw new Refus('trop gros'); m.push(x) } } catch (e) { throw e instanceof Refus ? e : new Refus('injoignable') } return new TextDecoder().decode(Buffer.concat(m)) }
export async function lisLien(texte, { va = fetch, dns = lookup, max = 3e6 } = {}) {
  let u = await adresse(texte, dns); const fin = AbortSignal.timeout(9000);
  for (let i = 0; i < 4; i++) {
    let r; try { r = await va(u, { redirect: 'manual', signal: fin, headers: { accept: 'text/calendar, text/plain;q=.5' } }) } catch (e) { throw new Refus('injoignable') }
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = await adresse(new URL(r.headers.get('location'), u), dns); continue }
    if (!r.ok) throw new Refus(r.status === 401 || r.status === 403 || r.status === 404 || r.status === 410 ? 'ferme' : 'injoignable');
    const t = (await lis(r, max)).replace(/^\uFEFF/, '').trimStart(); if (!t.startsWith('BEGIN:VCALENDAR')) throw new Refus('pas un emploi du temps'); return t;
  }
  throw new Refus('injoignable');
}
