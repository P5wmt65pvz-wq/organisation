import { arrete, duo } from '../../serveur/duo.mjs';
import { abri, boite, corps, json } from '../../serveur/netlify.mjs';

export default abri(async q => { const b = boite(), c = await corps(q, 4000); if (q.method === 'DELETE') { await arrete(b, c); return json({ ok: true }) } return json(await duo(b, c)) });
export const config = { path: '/api/duo', method: ['POST', 'DELETE'], rateLimit: { windowSize: 60, windowLimit: 60, aggregateBy: ['ip', 'domain'] } };
