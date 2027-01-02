import { lisLien } from '../../serveur/relais.mjs';
import { abri, corps } from '../../serveur/netlify.mjs';

export default abri(async q => new Response(await lisLien((await corps(q, 2000)).url), { headers: { 'content-type': 'text/calendar; charset=utf-8', 'cache-control': 'no-store' } }));
export const config = { path: '/api/edt', method: 'POST', rateLimit: { windowSize: 60, windowLimit: 20, aggregateBy: ['ip', 'domain'] } };
