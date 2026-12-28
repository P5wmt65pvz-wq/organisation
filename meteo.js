/* Le temps qu'il fera quand il part et quand il rentre, et quoi mettre. Marche dans la page et sur le serveur.
   Prévisions : Open-Meteo (open-meteo.com), sans compte ni clé, libre pour un usage non commercial et sans publicité, données sous licence CC BY 4.0 : leur lien doit rester à côté de chaque prévision montrée.
   On ne leur envoie que le centre de la ville, jamais une adresse. Ils freinent plus vite les hébergeurs partagés : c'est donc le téléphone qui demande, et le serveur seulement quand l'appli est fermée. */
(function (racine) {
  const P = racine.PLAN || (typeof require !== 'undefined' ? require('./plan.js') : null), API = 'https://api.open-meteo.com/v1/forecast', MN = 60000;
  /* une heure = ces sept nombres, dans cet ordre. La pluie, son risque et les rafales valent pour l'heure qui finit ; le reste pour l'instant même (leur documentation) */
  const CHAMPS = ['temperature_2m', 'apparent_temperature', 'precipitation_probability', 'precipitation', 'weather_code', 'wind_gusts_10m', 'is_day'];
  /* les codes de l'Organisation météorologique mondiale, du plus doux au plus gênant */
  const GENRES = { soleil: [0, 1], eclaircies: [2], nuages: [3], brouillard: [45, 48], bruine: [51, 53, 55], pluie: [61, 63, 65, 80, 81, 82], orage: [95, 96, 97, 99], neige: [71, 73, 75, 77, 85, 86], verglas: [56, 57, 66, 67] };
  const RANG = Object.keys(GENRES), genre = c => RANG.find(k => GENRES[k].includes(c)) || 'nuages', tombant = g => RANG.indexOf(g) > 3;
  const NOM = { soleil: 'Soleil', eclaircies: 'Éclaircies', nuages: 'Nuages', brouillard: 'Brouillard', bruine: 'Bruine', pluie: 'Pluie', orage: 'Orage', neige: 'Neige', verglas: 'Pluie verglaçante' }, PEUT = { bruine: 'Pluie possible', pluie: 'Pluie possible', orage: 'Orage possible', neige: 'Neige possible', verglas: 'Verglas possible' };

  /* ---------- demander ---------- */
  const frais = new Map(); // deux élèves de la même ville, une seule demande
  function brut(v, f) {
    const k = v.lat + ',' + v.lon, t = Date.now(); for (const [x, o] of frais) if (t - o.t > 20 * MN) frais.delete(x); if (frais.has(k)) return frais.get(k).p;
    const p = (async () => { const r = await (f || fetch)(`${API}?latitude=${v.lat}&longitude=${v.lon}&hourly=${CHAMPS.join()}&timezone=auto&timeformat=unixtime&past_days=1&forecast_days=7`, { signal: AbortSignal.timeout(10000) }); if (!r.ok) throw Error('météo ' + r.status); return r.json() })();
    frais.set(k, { t, p }); p.catch(() => frais.delete(k)); return p;
  }
  /* la réponse, rangée par jour et par heure de l'élève : { '2027-01-11': [ [température, ressenti, risque %, mm, code, rafales, jour], … 24 ] } */
  function lis(r) {
    const h = r && r.hourly, t = h && h.time, l = {}; if (!Array.isArray(t)) throw Error('météo illisible');
    t.slice(0, 400).forEach((s, i) => { const d = new Date(s * 1000), v = CHAMPS.map(k => { const x = Array.isArray(h[k]) ? h[k][i] : null; return typeof x === 'number' && isFinite(x) ? Math.round(x * 10) / 10 : null }); if (isNaN(d) || v[0] === null || v[4] === null) return; const j = P.iso(d); (l[j] = l[j] || Array(24).fill(null))[d.getHours()] = v });
    if (!Object.keys(l).length) throw Error('météo vide'); return l;
  }

  /* ---------- lire ---------- */
  const heure = (l, j, h) => h < 0 ? (l[P.plus(j, -1)] || [])[h + 24] : h > 23 ? (l[P.plus(j, 1)] || [])[h - 24] : (l[j] || [])[h];
  /* entre deux heures d'un jour (en minutes) : la température au départ, et le pire de ce qui tombe. « eau » : 0 non, 1 peut-être, 2 oui */
  function moment(l, j, a, b = a) {
    const h0 = Math.round(a / 60), x = heure(l, j, h0); if (!x) return null; const H = [], h1 = Math.floor(a / 60) + 1; for (let h = h1; h <= Math.max(h1, Math.ceil(b / 60)); h++) if (heure(l, j, h)) H.push(heure(l, j, h)); if (!H.length) H.push(x);
    const max = i => H.some(y => y[i] !== null) ? Math.max(...H.map(y => y[i] || 0)) : null, mm = max(3) || 0, p = max(2), pire = H.map(y => genre(y[4])).filter(tombant).sort((u, v) => RANG.indexOf(v) - RANG.indexOf(u))[0];
    const eau = p === null ? mm >= .2 ? 2 : mm > 0 || pire ? 1 : 0 : p >= 60 || p >= 40 && mm >= .3 ? 2 : p >= 30 || mm >= .3 ? 1 : 0, vu = genre(x[4]), g = eau ? pire || (x[0] <= 0 ? 'neige' : 'pluie') : tombant(vu) ? 'nuages' : vu;
    /* le sol : de l'eau tombée dans les douze heures d'avant, puis le gel */
    let sol = 0; for (let h = h0 - 11; h <= h0; h++) sol += (heure(l, j, h) || [])[3] || 0;
    return { t: Math.round(x[0]), r: Math.round(x[1] === null ? x[0] : x[1]), g, eau, p, mm, v: Math.round(max(5) || 0), nuit: x[6] === 0, fort: mm >= 4, glisse: eau > 0 && (g === 'neige' || g === 'verglas') || x[0] <= 0 && (sol >= .5 || x[4] === 48) };
  }
  /* un jour de cours : partir, rentrer */
  function trajets(E, l, j) {
    const k = P.calcul(E, j); if (!k) return null; const fin = Math.max(...P.coursDu(E, j).map(c => P.min(c.a))), duree = Math.max(15, k.arrive - k.pars); return { j, pars: k.pars, fin, aller: moment(l, j, k.pars, k.pars + duree), retour: moment(l, j, fin, fin + duree) };
  }
  /* le prochain trajet : partir, rentrer, ou le départ du prochain jour de cours */
  function prochain(E, l, auj, m) {
    const t = trajets(E, l, auj); if (t && m <= t.pars + 5 && t.aller) return { ...t, sens: 'aller' }; if (t && m <= t.fin + 20 && t.retour) return { ...t, sens: 'retour' };
    for (let i = 1; i < 7; i++) { const x = trajets(E, l, P.plus(auj, i)); if (x && x.aller) return { ...x, sens: 'aller' } } return null;
  }

  /* ---------- dire ---------- */
  const deg = n => (n < 0 ? '−' + -n : Math.abs(n)) + '°';
  const ciel = m => m.eau === 1 && PEUT[m.g] || (m.nuit && m.g === 'soleil' ? 'Ciel dégagé' : m.nuit && m.g === 'eclaircies' ? 'Quelques nuages' : NOM[m.g]);
  /* l'icône et sa couleur */
  const image = m => m.g === 'soleil' || m.g === 'eclaircies' ? m.nuit ? ['lune', 'violet'] : m.g === 'soleil' ? ['soleil', 'orange'] : ['eclaircie', 'orange'] : { nuages: ['nuage', 'gris'], brouillard: ['brouillard', 'gris'], bruine: ['pluie', 'bleu'], pluie: ['pluie', 'bleu'], orage: ['orage', 'violet'], neige: ['neige', 'bleu'], verglas: ['neige', 'rose'] }[m.g];
  /* pour un rappel : seulement ce qui change la tenue ou l'heure. Rien à dire les jours sans histoire */
  function phrase(a, r) {
    if (!a) return ''; const d = deg(a.t), deux = r && r.eau === 2, q = deux ? 'au départ et au retour' : 'au départ';
    if (a.glisse) return a.eau && a.g === 'neige' ? `Neige au départ, ${d} : ça peut glisser, pars un peu plus tôt.` : a.eau && a.g === 'verglas' ? `Verglas possible au départ, ${d} : marche doucement, pars plus tôt.` : `Il gèle au départ, ${d}, sur un sol mouillé : ça peut glisser.`;
    if (a.eau === 2) return a.g === 'orage' ? `Orage ${q}, ${d} : prends ton imperméable.` : a.v >= 50 ? `Pluie et vent ${q}, ${d} : capuche plutôt que parapluie.` : `Pluie ${q}, ${d} : prends ton parapluie.`;
    if (deux) return r.g === 'neige' ? 'Neige au retour : mets des chaussures qui accrochent.' : r.g === 'orage' ? 'Orage au retour : glisse un imperméable dans ton sac.' : 'Pluie au retour : glisse un parapluie dans ton sac.';
    if (a.t <= 0) return `Il gèle au départ, ${d} : bonnet et gants.`; if (a.v >= 70) return `Fort vent au départ, rafales à ${a.v} km/h : fais attention en route.`;
    if (a.g === 'brouillard') return 'Brouillard au départ : mets du clair, on te verra mieux.'; return r && r.t >= 30 ? `${deg(r.t)} au retour : prends de l’eau.` : '';
  }
  const phrases = (E, l, auj) => Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(i => { const j = P.plus(auj, i), t = trajets(E, l, j); return [j, t ? phrase(t.aller, t.retour) : ''] }).filter(x => x[1]));
  /* quoi mettre, sur le ressenti le plus froid et le plus chaud des deux trajets. Des repères à nous, pas une science. [étagère du panda, objet, ce que ça veut dire pour toi] */
  function prends(a, r) {
    const M = [a, r].filter(Boolean), l = []; if (!M.length) return l; const froid = Math.min(...M.map(m => m.r)), chaud = Math.max(...M.map(m => m.r)), E = M.filter(m => m.eau), eau = Math.max(0, ...E.map(m => m.eau)), vent = Math.max(0, ...E.map(m => m.v)), soleil = M.some(m => m.g === 'soleil' && !m.nuit), sol = M.some(m => m.glisse);
    l.push(froid <= 7 ? ['haut', 'doudoune', 'Gros manteau'] : eau ? ['haut', 'cire', 'Imperméable'] : froid <= 14 ? ['haut', 'jean', 'Veste et pull'] : froid <= 19 ? ['haut', 'sweat', 'Pull léger'] : ['haut', 'pois', 'T-shirt']);
    if (eau && vent < 50) l.push(['main', 'parapluie', eau === 2 ? 'Parapluie' : 'Parapluie, au cas où']); if (froid <= 3) l.push(['tete', 'bonnet', froid <= 0 ? 'Bonnet et gants' : 'Bonnet']); if (froid <= 7) l.push(['cou', 'echarpe', 'Écharpe']);
    if (sol) l.push(['pieds', 'pluie', 'Semelles qui accrochent']); else if (E.some(m => m.fort)) l.push(['pieds', 'pluie', 'Bottes']); if (chaud >= 26 && soleil) l.push(['tete', 'casquette', 'Casquette']); if (chaud >= 18 && soleil) l.push(['yeux', 'soleil', 'Lunettes de soleil']); if (chaud >= 28) l.push(['', 'goutte', 'Une gourde']); return l;
  }

  /* ---------- quand redemander ---------- */
  /* l'appli ouverte : toutes les trois heures, plus souvent quand on va partir. Un échec compte comme une demande */
  function aFaire(E, d, presse) { const a = (+d - (E.vuTemps || 0)) / MN; return !!E.ville && (a < -5 || a >= (presse ? 45 : 180)) } // l'horloge du téléphone peut reculer de quelques secondes ; de beaucoup, la date d'avant ne veut plus rien dire
  /* l'appli fermée : le prochain rappel qui parle du temps (le réveil, « demain en deux lignes »), ou 0 s'il n'y a rien à redemander d'ici là */
  function rendezVous(E, d) {
    if (!E.ville || !E.rappels.meteo) return 0; const auj = P.iso(d), m = d.getHours() * 60 + d.getMinutes();
    for (const j of [auj, P.plus(auj, 1)]) { const r = P.rappels(E, j).find(r => (r.k === 'reveil' || r.k === 'soir') && (j !== auj || r.h > m)); if (r) { const x = P.jourDe(j); x.setHours(0, r.h, 0, 0); return +x - (E.vuTemps || 0) > 60 * MN ? +x : 0 } } return 0;
  }
  /* demande, range la phrase de chaque jour dans l'état, et rend les prévisions */
  async function regarde(E, d, f) { const v = E.ville; E.vuTemps = +d; const l = lis(await brut(v, f)); if (E.ville === v) E.temps = phrases(E, l, P.iso(d)); return l }
  racine.METEO = { API, lis, moment, trajets, prochain, deg, ciel, image, phrase, phrases, prends, aFaire, rendezVous, regarde, oublie: () => frais.clear() };
  if (typeof module !== 'undefined') module.exports = racine.METEO;
})(typeof window !== 'undefined' ? window : globalThis);
