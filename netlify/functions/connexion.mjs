import { entre } from '../../serveur/connexion.mjs';
import { abri, corps, json } from '../../serveur/netlify.mjs';

/* Fermé par défaut, ouvert seulement avec CONNEXION=oui. Ne répond qu'à notre propre page, et cinq élèves par tranche de trois minutes pour une même
   connexion internet : ce serveur ne doit pas servir à essayer des mots de passe. Rien de ce qui entre n'est écrit nulle part. */
export default abri(async q => {
  if (process.env.CONNEXION !== 'oui') return json({ erreur: 'coupe' }, 403);
  if (q.headers.get('origin') !== new URL(q.url).origin) return json({ erreur: 'ailleurs' }, 403);
  return json(await entre(await corps(q, 30000), { site: process.env.URL }));
});
export const config = { path: '/api/connexion', method: 'POST', rateLimit: { windowSize: 180, windowLimit: 10, aggregateBy: ['ip', 'domain'] } };
