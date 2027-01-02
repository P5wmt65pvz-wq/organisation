import { inscris, oublie } from '../../serveur/garde.mjs';
import { abri, boite, cles, corps, json } from '../../serveur/netlify.mjs';

export default abri(async q => {
  const b = boite();
  if (q.method === 'GET') return json({ cle: (await cles(b)).publicKey });
  const c = await corps(q, 300000); if (q.method === 'DELETE') { await oublie(b, c.endpoint, c.qui); return json({ ok: true }) }
  await inscris(b, c); return json({ ok: true });
});
export const config = { path: '/api/alerte', method: ['GET', 'POST', 'DELETE'], rateLimit: { windowSize: 60, windowLimit: 30, aggregateBy: ['ip', 'domain'] } };
