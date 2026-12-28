/* Qui prévenir, et quand. « boite » est le rangement (Netlify Blobs en ligne, un simple objet dans les essais) :
   a/<id> = l'abonné ; t/<heure>/<id> = « va le voir à cette heure-là ». Une fiche t/ en double ne gêne pas : chaque rappel n'est dit qu'une fois. */
import { createHash } from 'node:crypto';
import P from '../plan.js';
import VEILLE from '../veille.js';
import { lisLien, Refus } from './relais.mjs';

export const PLACES = 100, OUBLI = 100 * 864e5; // le gratuit a une limite : 100 abonnés ; oublié après 100 jours sans ouvrir l'appli (les grandes vacances en durent soixante)
const SERVICES = /^(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
/* un abonné = un appareil et, s'ils sont plusieurs à s'en servir, un profil (une étiquette au hasard, jamais son nom) */
export const idDe = (s, qui) => createHash('sha256').update(s + (qui ? '|' + qui : '')).digest('hex').slice(0, 32); const profil = q => typeof q === 'string' && /^[a-z0-9]{1,8}$/.test(q) ? q : '';
const fiche = (t, id) => `t/${String(t).padStart(15, '0')}/${id}`, S = (v, n) => typeof v === 'string' ? v.slice(0, n) : '', L = (v, n) => Array.isArray(v) ? v.slice(0, n).filter(x => x && typeof x === 'object') : [], N = (v, a, b, d) => Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : d;
const H = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '08:00', J = v => /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) ? v : '';

export function abonnement(s) { let u; try { u = new URL(s.endpoint) } catch (e) { throw new Refus('abonnement') } if (u.protocol !== 'https:' || u.port || !SERVICES.test(u.hostname) || s.endpoint.length > 1000 || !s.keys || !/^[\w-]{80,100}=*$/.test(s.keys.p256dh) || !/^[\w-]{20,30}=*$/.test(s.keys.auth)) throw new Refus('abonnement'); return { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } } }
/* on ne garde que ce qui sert à prévenir, à la bonne forme */
export function etat(e) {
  const D = P.DEFAUT(), c = x => ({ de: H(x.de), a: H(x.a), nom: S(x.nom, 60), ou: S(x.ou, 30) }), lieu = x => x && S(x.p, 200) ? { p: S(x.p, 200), nom: S(x.nom, 100) } : null, r = e.regl || {}, de = e.bus && lieu(e.bus.de), vers = e.bus && lieu(e.bus.vers);
  const o = { ...D, cours: L(e.cours, 150).map(x => ({ ...c(x), j: N(x.j, 0, 6, 0), s: x.s === 'A' || x.s === 'B' ? x.s : '' })), activites: L(e.activites, 60).map(x => ({ ...c(x), j: N(x.j, 0, 6, 0), ...(J(x.date) ? { date: x.date } : {}), trajet: N(x.trajet, 0, 240, 0), prep: N(x.prep, 0, 240, 0) })), notes: L(e.notes, 100).map(x => ({ id: S(x.id, 20), txt: S(x.txt, 140), j: J(x.j), pour: J(x.pour), h: H(x.h), fait: !!x.fait, ...(x.ech ? { ech: true } : {}) })), vacances: J(e.vacances), zone: ['A', 'B', 'C', 'non'].includes(e.zone) ? e.zone : '', semA: J(e.semA), lien: S(e.lien, 800), maj: N(e.maj, 0, 9e15, 0), bus: de && vers ? { de, vers } : null,
    regl: { prep: N(r.prep, 0, 240, 45), trajet: N(r.trajet, 0, 240, 20), avance: N(r.avance, 0, 60, 5), trajets: Object.fromEntries(Object.entries(r.trajets || {}).filter(([k, v]) => /^[0-6]$/.test(k) && v !== null).map(([k, v]) => [k, N(v, 0, 240, 20)])), midi: !!r.midi, sac: H(r.sac), dodo: H(r.dodo), nuit: N(r.nuit, 0, 720, 0), soir: H(r.soir), phrase: H(r.phrase), tot: N(r.tot, 1, 30, 5), examen: N(r.examen, 0, 120, 30) } };
  const v = e.reveil || {}; o.reveil = { mode: v.mode === 'fixe' ? 'fixe' : 'auto', fixe: H(v.fixe), libre: v.libre ? H(v.libre) : '', sauf: (Array.isArray(v.sauf) ? v.sauf : []).filter(J).slice(0, 60) };
  for (const j of Object.keys(e.sautes || {}).filter(J).slice(0, 60)) if (Array.isArray(e.sautes[j])) o.sautes[j] = e.sautes[j].map(x => S(x, 70)).slice(0, 12); for (const j of Object.keys(e.epreuves || {}).filter(J).slice(0, 60)) { const l = L(e.epreuves[j], 8).map(x => ({ ...c(x), k: S(x.k, 24), seul: !!x.seul, conv: !!x.conv })); if (l.length) o.epreuves[j] = l }
  for (const j of Object.keys(e.temps || {}).filter(J).slice(0, 10)) o.temps[j] = S(e.temps[j], 90); o.vuTemps = N(e.vuTemps, 0, 9e15, 0); const w = e.ville; if (w && S(w.nom, 60) && Math.abs(w.lat) <= 90 && Math.abs(w.lon) <= 180) o.ville = { nom: S(w.nom, 60), lat: +w.lat, lon: +w.lon }; for (const j of Object.keys(e.large || {}).filter(J).slice(0, 10)) o.large[j] = N(e.large[j], 0, 60, 0); o.caches = L(e.caches, 60).map(x => ({ nom: S(x.nom, 60), ...(Number.isInteger(x.j) ? { j: N(x.j, 0, 6, 0), de: H(x.de) } : {}) }));
  if (e.deux && J(e.deux.ref)) o.deux = { ref: P.lundi(e.deux.ref), trajet: N(e.deux.trajet, 0, 240, 20), ...(Array.isArray(e.deux.jours) ? { jours: e.deux.jours.slice(0, 7).map(x => N(x, 0, 6, 0)) } : {}), ...(Array.isArray(e.deux.sauf) ? { sauf: e.deux.sauf.filter(J).slice(0, 60) } : {}) };
  if (e.portail) o.portail = { ouvre: H(e.portail.ouvre), ferme: H(e.portail.ferme), cale: e.portail.cale === 'ouvre' ? 'ouvre' : 'ferme' };
  if (e.deja && J(e.deja.j)) o.deja = e.deja.non ? { j: e.deja.j, non: true } : { j: e.deja.j, debout: N(e.deja.debout, 0, 1439, 0), pars: N(e.deja.pars, 0, 1439, 0), arrive: N(e.deja.arrive, 0, 1439, 0), de: N(e.deja.de, 0, 1439, 0) };
  if (e.fixe && Array.isArray(e.fixe.h)) { const h = e.fixe.h.slice(0, 20).filter(x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x)); if (h.length) o.fixe = { h, marche: N(e.fixe.marche, 0, 120, 5), route: N(e.fixe.route, 0, 240, 20), attente: N(e.fixe.attente, 0, 600, P.ATTENTE) } }
  for (const k in D.rappels) o.rappels[k] = !!(e.rappels || {})[k]; const js = Object.keys(e.dates || {}).filter(J).slice(0, 400); if (js.length) { for (const j of js) o.dates[j] = L(e.dates[j], 20).map(c); if (Array.isArray(e.plage) && J(e.plage[0]) && J(e.plage[1])) o.plage = [e.plage[0], e.plage[1]] } return o;
}
const zone = z => { try { new Intl.DateTimeFormat('fr', { timeZone: z }); return S(z, 60) || 'Europe/Paris' } catch (e) { return 'Europe/Paris' } };

export async function inscris(boite, corps, t = Date.now()) {
  const sub = abonnement(corps.sub || {}), qui = profil(corps.qui), id = idDe(sub.endpoint, qui), v = await boite.lis('a/' + id); if (!v && (await boite.liste('a/')).length >= PLACES) throw new Refus('complet');
  const E = etat(corps.etat || {}); if (v) { E.envoyes = v.E.envoyes; if (v.E.lien && v.E.lien === E.lien) { if (v.E.maj > E.maj) { E.dates = v.E.dates; E.plage = v.E.plage; E.maj = v.E.maj } if (v.E.panne && v.E.panne.fin > E.maj) { E.panne = v.E.panne; if (v.E.secours) E.secours = v.E.secours } } if (v.E.deja && !(E.deja && E.deja.j >= v.E.deja.j)) E.deja = v.E.deja; if (JSON.stringify(v.E.bus) === JSON.stringify(E.bus)) E.routes = v.E.routes }
  else { process.env.TZ = zone(corps.tz); VEILLE.dus(E, new Date(t), 0) } // ce qui est déjà passé aujourd'hui ne sonne pas
  await boite.mets('a/' + id, { sub, qui, tz: zone(corps.tz), vu: t, E, mem: {}, ...(E.panne && v.dit ? { dit: 1 } : {}) }); await boite.mets(fiche(t, id), 1); return id;
}
export async function oublie(boite, endpoint, qui) { await boite.ote('a/' + idDe(String(endpoint), profil(qui))) }

/* « mardi », jamais « demain » : le téléphone est peut-être éteint, la nouvelle sera lue plus tard */
const jourDit = (j, auj) => P.ecart(auj, j) < 7 ? P.JOURS[P.sem(j)] : P.quand(j, auj);
/* un élève : relit, regarde le bus, prévient. Rend l'heure du prochain passage, ou 0 s'il faut l'oublier */
async function visite(boite, id, pousse, d, outils) {
  const a = await boite.lis('a/' + id); if (!a) return 0; const E = a.E, dit = []; if (+d - a.vu > OUBLI) { await boite.ote('a/' + id); return 0 }
  if (E.lien && +d - Math.max(E.maj, a.essai || 0) > 18 * 6e4 && d.getHours() * 60 + d.getMinutes() >= 330) { a.essai = +d; try { const ch = VEILLE.emploi(E, await lisLien(E.lien, outils.lien), d); delete a.dit; if (ch.length) dit.push({ k: 'change', titre: 'Ton emploi du temps a changé', txt: ch.slice(0, 2).map(c => { const q = jourDit(c.j, P.iso(d)); return q[0].toUpperCase() + q.slice(1) + ' : ' + c.txt }).join(' '), ...(P.calme(E, P.iso(d), d.getHours() * 60 + d.getMinutes()) ? { muet: 1 } : {}) }) } catch (e) { if (!(e instanceof Refus)) throw e; if (VEILLE.panne(E, d) && !a.dit && !P.calme(E, P.iso(d), d.getHours() * 60 + d.getMinutes())) { a.dit = 1; dit.push({ k: 'lien', titre: 'Je ne lis plus ton emploi du temps', txt: 'Depuis hier, le lien ne répond plus. Je garde ce que j’avais, mais un cours annulé, je ne le verrai pas. Ouvre-moi pour le refaire.' }) } } }
  const b = await VEILLE.bus(E, d, outils.fetch, a.mem); if (b) dit.push(b); await VEILLE.ciel(E, d, outils.fetch); dit.push(...VEILLE.dus(E, d, 12)); E.nouveau = [];
  /* noter avant d'envoyer : mieux vaut un rappel perdu que deux. Et ne pas écraser un changement fait pendant ce temps */
  const v = await boite.lis('a/' + id); if (!v) return 0; const suite = VEILLE.prochain(E, d); if (v.vu !== a.vu) { v.E.envoyes = { ...v.E.envoyes, ...E.envoyes }; await boite.mets('a/' + id, v) } else await boite.mets('a/' + id, a);
  for (const r of dit) { const e = await pousse(a.sub, { k: r.k, titre: r.titre, txt: r.txt, b: P.aRendre(E, P.iso(d)), ...(r.muet ? { muet: 1 } : {}), ...(a.qui ? { qui: a.qui } : {}) }); if (e === 'parti') { await boite.ote('a/' + id); return 0 } } return suite;
}
export async function tour(boite, pousse, t = Date.now(), outils = {}) {
  const lim = fiche(t + 1000, ''), l = (await boite.liste('t/')).filter(k => k < lim).sort(), ids = [...new Set(l.map(k => k.split('/')[2]))].slice(0, 60), zones = {}; let n = 0;
  for (const id of ids) { const a = await boite.lis('a/' + id); if (a) (zones[a.tz] = zones[a.tz] || []).push(id) }
  /* le fuseau est réglé pour tout le programme : une zone après l'autre, les élèves d'une zone par dix */
  for (const z in zones) { process.env.TZ = z; for (let i = 0; i < zones[z].length; i += 10) await Promise.all(zones[z].slice(i, i + 10).map(async id => { let s = 0; try { s = await visite(boite, id, pousse, new Date(t), outils); n++ } catch (e) { s = t + 10 * 6e4; console.error('visite ratée', e.name) } if (s) await boite.mets(fiche(Math.max(s, t + 6e4), id), 1) })) }
  for (const k of l) if (ids.includes(k.split('/')[2])) await boite.ote(k); return n;
}
