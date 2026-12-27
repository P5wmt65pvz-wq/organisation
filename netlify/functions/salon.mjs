import { salon, sors } from '../../serveur/salon.mjs';
import { abri, boite, corps, json } from '../../serveur/netlify.mjs';

export default abri(async q => { const b = boite(), c = await corps(q, 3000); if (q.method === 'DELETE') { await sors(b, c); return json({ ok: true }) } return json(await salon(b, c)) });
export const config = { path: '/api/salon', method: ['POST', 'DELETE'], rateLimit: { windowSize: 60, windowLimit: 60, aggregateBy: ['ip', 'domain'] } };
