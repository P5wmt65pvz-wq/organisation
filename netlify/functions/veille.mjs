/* Chaque minute : qui faut-il prévenir ? Et une fois par nuit, un coup de balai dans les séries à deux et les petits groupes abandonnés. */
import { tour } from '../../serveur/garde.mjs';
import { menage } from '../../serveur/duo.mjs';
import { balaie } from '../../serveur/salon.mjs';
import { boite, facteur } from '../../serveur/netlify.mjs';

const site = process.env.URL || 'site en essai';
export default async () => { const b = boite(); await tour(b, await facteur(b), Date.now(), { fetch: (u, o) => fetch(u, { ...o, headers: { 'user-agent': `Pandodo (${site})` } }) }); const d = new Date(); if (d.getUTCHours() === 2 && d.getUTCMinutes() === 17) { await menage(b); await balaie(b) } };
export const config = { schedule: '* * * * *' };
