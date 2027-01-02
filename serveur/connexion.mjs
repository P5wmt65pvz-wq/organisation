/* Se connecter à École Directe avec son identifiant et son mot de passe, UNE seule fois : on y prend le lien personnel de l'emploi du temps
   (celui que l'élève peut copier lui-même), puis on oublie tout. Le mot de passe traverse ce fichier, il n'y reste pas : ni journal, ni rangement,
   ni message d'erreur qui le répète. De ce que répond École Directe (nom, e-mail, notes…), rien d'autre ne sort d'ici que ce lien ou des cours.

   Fermé tant que CONNEXION ne vaut pas « oui » (README, « La connexion à École Directe »). Ce n'est pas un accès officiel : il est décrit par des
   élèves (https://github.com/Scolup/docsdirecte, https://github.com/EduWireApps/ecoledirecte-api-docs) et peut changer du jour au lendemain. On s'y
   présente sous notre nom, jamais déguisé en navigateur : si École Directe n'en veut pas, on s'arrête là. */
import P from '../plan.js';
import { Refus, lis, lisLien } from './relais.mjs';

/* le numéro de version qu'attend École Directe : trop vieux, elle répond 517 */
const API = 'https://api.ecoledirecte.com/v3/', VERSION = 'v=8.1.0', SEMAINES = 4;
const POURQUOI = { 505: 'identifiants', 518: 'identifiants', 516: 'etablissement', 535: 'etablissement', 202: 'premiere', 240: 'charte', 220: 'reponse', 517: 'forme', 522: 'forme' };
/* ce qui part dans un en-tête : des caractères simples, jamais un retour à la ligne */
const jeton = (x, max = 8000) => typeof x === 'string' && x.length <= max && /^[\x21-\x7e]+$/.test(x) ? x : '', cookies = x => typeof x === 'string' && x.length < 4000 && /^[\x20-\x7e]+$/.test(x) ? x : '';
const mot = (x, max) => { if (typeof x !== 'string' || !x.trim() || x.length > max) throw new Refus('identifiants'); return x }, uneLigne = (x, max) => (typeof x === 'string' ? x : '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max), clair = b => uneLigne(new TextDecoder().decode(Buffer.from(b, 'base64')), 200);

/* une visite, neuf secondes en tout. Les jetons changent à chaque réponse : on garde le dernier */
class Visite {
  constructor({ va = fetch, site = '' }, s) { Object.assign(this, { va, nom: site ? `Pandodo (+${site})` : 'Pandodo', fin: AbortSignal.timeout(9000), g: jeton(s.g, 400), k: cookies(s.k), t: jeton(s.t), f: jeton(s.f) }) }
  async appel(bout, corps) {
    const h = { accept: 'application/json', 'user-agent': this.nom }; for (const [n, v] of [['cookie', this.k], ['x-gtk', this.g], ['x-token', this.t], ['2fa-token', this.f]]) if (v) h[n] = v; if (corps) h['content-type'] = 'application/x-www-form-urlencoded';
    let r; try { r = await this.va(API + bout + (bout.includes('?') ? '&' : '?') + VERSION, { method: corps ? 'POST' : 'GET', headers: h, redirect: 'error', signal: this.fin, ...(corps ? { body: 'data=' + encodeURIComponent(JSON.stringify(corps)) } : {}) }) } catch (e) { throw new Refus('injoignable') }
    if (!r.ok) throw new Refus([401, 403, 429].includes(r.status) ? 'refuse' : 'injoignable');
    if (!corps) { const c = r.headers.getSetCookie().map(x => x.split(';')[0].trim()); this.k = cookies(c.join('; ')); this.g = jeton((c.find(x => x.startsWith('GTK=')) || '').slice(4), 400); if (!this.g) throw new Refus('forme'); return null }
    let x; try { x = JSON.parse(await lis(r, 4e6)) } catch (e) { throw e instanceof Refus ? e : new Refus('forme') } if (!x || !Number.isInteger(x.code)) throw new Refus('forme');
    this.t = jeton(r.headers.get('x-token')) || jeton(x.token) || this.t; this.f = jeton(r.headers.get('2fa-token')) || this.f; return x;
  }
}

/* entre({ i: identifiant, m: mot de passe }) rend { lien } ou, si ce lien n'existe pas ou ne s'ouvre pas, { ics } : les quatre semaines qui viennent.
   Sur un appareil qu'elle ne connaît pas, École Directe pose d'abord une question : { question, choix: [{ t: texte, v: valeur }], suite }. On rappelle alors
   avec les mêmes identifiants et r: { ...suite, v: la valeur choisie } : rien n'attend ici entre les deux. */
export async function entre(c, o = {}) {
  const qui = { identifiant: mot(c.i, 120).trim(), motdepasse: mot(c.m, 300), isReLogin: false, uuid: '' }, rep = c.r && typeof c.r === 'object' ? c.r : null, v = new Visite(o, rep || {}); let x;
  if (rep) { /* la valeur repart telle que reçue : mal écrite, elle peut bloquer le compte */
    if (typeof rep.v !== 'string' || !/^[A-Za-z0-9+/]{1,800}={0,2}$/.test(rep.v) || !v.t || !v.g) throw new Refus('reponse'); const { code, data: d } = await v.appel('connexion/doubleauth.awp?verbe=post', { choix: rep.v });
    if (code !== 200 || !d || typeof d.cn !== 'string' || typeof d.cv !== 'string') throw new Refus('reponse'); x = await v.appel('login.awp', { ...qui, cn: d.cn, cv: d.cv, fa: [{ cn: d.cn, cv: d.cv }] });
  } else { await v.appel('login.awp?gtk=1'); x = await v.appel('login.awp', { ...qui, fa: [] });
    if (x.code === 250) { const { code, data: d } = await v.appel('connexion/doubleauth.awp?verbe=get', {}); if (code !== 200 || !d || typeof d.question !== 'string' || !Array.isArray(d.propositions)) throw new Refus('forme');
      return { question: clair(d.question), choix: d.propositions.filter(p => typeof p === 'string' && p.length < 800).slice(0, 60).map(p => ({ t: clair(p), v: p })), suite: { g: v.g, k: v.k, t: v.t, f: v.f } } } }
  if (x.code !== 200) throw new Refus(POURQUOI[x.code] || 'refuse');
  const l = x.data && Array.isArray(x.data.accounts) ? x.data.accounts : [], e = l.find(a => a && a.typeCompte === 'E' && Number.isInteger(a.id) && a.id > 0); if (!e) throw new Refus(l.length ? 'parent' : 'forme');
  const u = await v.appel(`ical/E/${e.id}/url.awp?verbe=get`, {}).catch(() => null), a = u && u.code === 200 && u.data && u.data.url; if (typeof a === 'string' && /^ical\/E\/\d{1,12}\/[\w-]{10,600}\.ics$/.test(a) && await lisLien(API + a, { va: v.va, dns: o.dns, fin: v.fin }).then(() => 1, () => 0)) return { lien: API + a };
  const j = P.lundi(o.auj || new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })), s = await v.appel(`E/${e.id}/emploidutemps.awp?verbe=get`, { dateDebut: j, dateFin: P.plus(j, SEMAINES * 7 - 1), avecTrous: false }), ics = s.code === 200 && Array.isArray(s.data) ? calendrier(s.data) : ''; if (!ics) throw new Refus('vide'); return { ics };
}

/* des cours d'École Directe, réécrits comme le fichier qu'elle aurait donné : l'appli sait déjà le lire */
const quand = x => { const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)/.exec(x); return m ? m.slice(1, 4).join('') + 'T' + m[4] + m[5] + '00' : '' }, champ = x => uneLigne(x, 100).replace(/[\\;,]/g, '\\$&');
export function calendrier(l) {
  const o = []; for (const c of l.slice(0, 800)) { if (!c || c.typeCours !== 'COURS') continue; const de = quand(c.start_date), a = quand(c.end_date), nom = champ(c.matiere) || champ(c.text); if (de && a > de && nom) o.push('BEGIN:VEVENT', `DTSTART;TZID=Europe/Paris:${de}`, `DTEND;TZID=Europe/Paris:${a}`, `SUMMARY:${nom}`, `LOCATION:${champ(c.salle)}`, ...(c.isAnnule === true ? ['STATUS:CANCELLED'] : []), 'END:VEVENT') }
  return o.length ? ['BEGIN:VCALENDAR', 'VERSION:2.0', ...o, 'END:VCALENDAR'].join('\r\n') : '';
}
