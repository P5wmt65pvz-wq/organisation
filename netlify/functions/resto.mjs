import { liste, menu } from '../../serveur/resto.mjs';
import { abri } from '../../serveur/netlify.mjs';

/* le réseau garde la réponse pour tout le monde : la liste des restos un jour, un menu une heure (le service les relit quatre fois par jour). Un refus, lui, n'est jamais gardé */
export default abri(async q => {
  const c = new URL(q.url).searchParams.get('r'), o = { site: process.env.URL }, x = await (c === null ? liste(o) : menu(c, o)), s = c === null ? 86400 : 3600;
  return new Response(JSON.stringify(x), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300', 'netlify-cdn-cache-control': `public, durable, max-age=${s}, stale-while-revalidate=${s}`, 'netlify-vary': 'query=r' } });
});
/* 300 par minute : tout un campus peut partager la même adresse */
export const config = { path: '/api/resto', method: 'GET', rateLimit: { windowSize: 60, windowLimit: 300, aggregateBy: ['ip', 'domain'] } };
