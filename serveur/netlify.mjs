/* Le branchement sur Netlify : le rangement (Blobs) et l'envoi des notifications (Web Push). La clé d'envoi se crée toute seule la première fois. */
import { getStore } from '@netlify/blobs';
import * as webpush from 'web-push';
import { Refus } from './relais.mjs';

export const boite = () => { const s = getStore({ name: 'pandodo', consistency: 'strong' }); return { lis: k => s.get(k, { type: 'json' }), mets: (k, v) => s.setJSON(k, v), ote: k => s.delete(k), liste: async p => (await s.list({ prefix: p })).blobs.map(b => b.key), unique: (k, v) => s.setJSON(k, v, { onlyIfNew: true }) } };
export async function cles(b) { let c = await b.lis('cle'); if (!c) { await b.unique('cle', webpush.generateVAPIDKeys()); c = await b.lis('cle') } return c }
/* un rappel ne vaut plus rien après un quart d'heure ; un cours annulé attend douze heures que le téléphone se rallume (il est éteint à l'école), et le plus récent remplace l'autre. Pareil pour un lien qui ne répond plus, sans réveiller le téléphone */
export const envoi = m => m.k === 'change' || m.k === 'lien' ? { TTL: 43200, urgency: m.muet || m.k === 'lien' ? 'normal' : 'high', topic: m.k + (m.qui || '') } : { TTL: 900, urgency: 'high' };
export async function facteur(b) {
  const c = await cles(b), site = process.env.URL || 'https://example.com';
  return async (sub, m) => { try { await webpush.sendNotification(sub, JSON.stringify(m), { ...envoi(m), vapidDetails: { subject: site, publicKey: c.publicKey, privateKey: c.privateKey }, timeout: 8000 }); return 'ok' } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) return 'parti'; console.error('envoi refusé', e.statusCode || e.name); return 'rate' } };
}
export const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export async function corps(q, max) { const t = await q.text(); if (t.length > max) throw new Refus('trop gros'); try { return JSON.parse(t) || {} } catch (e) { throw new Refus('forme') } }
export const abri = f => async q => { try { return await f(q) } catch (e) { if (e instanceof Refus) return json({ erreur: e.message }, 400); console.error(e.name); return json({ erreur: 'panne' }, 500) } };
