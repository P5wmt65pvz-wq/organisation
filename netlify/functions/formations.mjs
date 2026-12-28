import { gzipSync } from 'node:zlib';
import { formations } from '../../serveur/formations.mjs';
import { abri } from '../../serveur/netlify.mjs';

/* une seule lecture par semaine pour tout le monde, et un mois de sursis si le ministère ne répond pas. Un refus, lui, n'est jamais gardé.
   Le réseau de Netlify ne compresse pas ce que répond une fonction : on le fait ici (300 Ko au lieu de 1,2 Mo) */
export default abri(async q => {
  const t = JSON.stringify(await formations({ site: process.env.URL })), z = /\bgzip\b/.test(q.headers.get('accept-encoding') || '');
  return new Response(z ? gzipSync(t, { level: 9 }) : t, { headers: { 'content-type': 'application/json', ...(z ? { 'content-encoding': 'gzip' } : {}), vary: 'accept-encoding', 'cache-control': 'public, max-age=86400', 'netlify-cdn-cache-control': 'public, durable, max-age=604800, stale-while-revalidate=2592000', 'netlify-vary': 'query=v' } });
});
export const config = { path: '/api/formations', method: 'GET', rateLimit: { windowSize: 60, windowLimit: 300, aggregateBy: ['ip', 'domain'] } };
