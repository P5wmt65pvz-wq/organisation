/* Chaque minute : qui faut-il prévenir ? */
import { tour } from '../../serveur/garde.mjs';
import { boite, facteur } from '../../serveur/netlify.mjs';

const site = process.env.URL || 'site en essai';
export default async () => { const b = boite(); await tour(b, await facteur(b), Date.now(), { fetch: (u, o) => fetch(u, { ...o, headers: { 'user-agent': `Pandodo (${site})` } }) }) };
export const config = { schedule: '* * * * *' };
