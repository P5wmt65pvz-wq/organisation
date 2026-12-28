/* Le trajet en direct : quel bus prendre pour être à l'heure, et que faire s'il a un problème.
   Itinéraires et temps réel : Transitous (transitous.org), calculateur ouvert et sans compte, réservé aux projets non commerciaux
   et libres. Ne pas dépasser quelques dizaines de demandes par jour et par personne ; citer transitous.org/sources. */
(function (racine) {
  const API = 'https://api.transitous.org/api', P = racine.PLAN || (typeof require !== 'undefined' ? require('./plan.js') : null), MN = 60000;
  const heure = d => { d = new Date(d); return P.hhmm(d.getHours() * 60 + d.getMinutes()) }, hm = s => P.hm(P.min(s));
  const VEHICULE = { BUS: 'Bus', COACH: 'Car', TRAM: 'Tram', SUBWAY: 'Métro', METRO: 'Métro', SUBURBAN: 'Train', RAIL: 'Train', REGIONAL_RAIL: 'Train', REGIONAL_FAST_RAIL: 'Train', LONG_DISTANCE: 'Train', HIGHSPEED_RAIL: 'Train', FERRY: 'Bateau' };
  const va = async (url, f) => { const r = await (f || fetch)(url, { signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Error('Transitous ' + r.status); return r.json() };

  /* un arrêt ou une adresse, en France */
  async function cherche(texte, f) {
    const l = await va(`${API}/v1/geocode?language=fr&text=${encodeURIComponent(texte)}`, f), vus = new Set();
    return l.filter(m => !m.country || m.country === 'FR').map(m => ({ nom: m.name + (m.houseNumber && m.street && !m.name.includes(m.houseNumber) ? ' ' + m.houseNumber : ''), ville: ((m.areas || []).find(a => a.default) || (m.areas || []).find(a => a.adminLevel === 8) || {}).name || '', p: m.type === 'STOP' ? m.id : m.lat.toFixed(5) + ',' + m.lon.toFixed(5), arret: m.type === 'STOP', lat: m.lat, lon: m.lon })).filter(x => { const k = x.nom + x.ville + x.arret; return !vus.has(k) && vus.add(k) }).slice(0, 6);
  }
  /* une ville, pour la météo : son centre, au kilomètre près. « ou » dit laquelle quand plusieurs portent le même nom */
  const LIEU = /^(place|place_capital)_\d+$|^(city|town|village|hamlet|suburb|locality)$/, rond = x => Math.round(x * 100) / 100, loin = (a, b) => Math.hypot(a.lat - b.lat, (a.lon - b.lon) * Math.cos(a.lat * Math.PI / 180)) * 111;
  async function villes(texte, f) {
    const l = await va(`${API}/v1/geocode?language=fr&type=PLACE&text=${encodeURIComponent(texte)}`, f), vus = new Set(), zone = (m, n) => ((m.areas || []).find(a => a.adminLevel === n) || {}).name || '';
    return l.filter(m => (!m.country || m.country === 'FR') && LIEU.test(m.category || '')).map(m => ({ nom: m.name, ou: [...new Set([zone(m, 8), zone(m, 6) || zone(m, 4)])].filter(z => z && z !== m.name).join(', '), lat: rond(m.lat), lon: rond(m.lon) })).filter(x => { const k = x.nom + x.ou; return !vus.has(k) && vus.add(k) }).slice(0, 6);
  }
  /* la ville d'un arrêt : son centre s'il est à moins de 20 km, sinon l'arrêt lui-même à une dizaine de kilomètres près */
  async function centre(x, f) { const l = x.ville ? await villes(x.ville, f).catch(() => []) : [], v = l.map(v => [loin(v, x), v]).sort((a, b) => a[0] - b[0])[0]; return v && v[0] < 20 ? { nom: v[1].nom, lat: v[1].lat, lon: v[1].lon } : { nom: x.ville || x.nom, lat: Math.round(x.lat * 10) / 10, lon: Math.round(x.lon * 10) / 10 } }
  /* la réponse du calculateur, réduite à ce qui sert */
  function lis(r) {
    return (r.itineraries || []).map(i => { const t = i.legs.filter(l => VEHICULE[l.mode] || l.routeShortName || l.tripId), a = t[0]; return {
      dep: +new Date(i.startTime), arr: +new Date(i.endTime), pied: !t.length, annule: t.some(l => l.cancelled || l.from.cancelled || l.to.cancelled), direct: t.some(l => l.realTime),
      cle: a ? (a.routeShortName || a.displayName || '') + '|' + +new Date(a.scheduledStartTime) : '', nb: t.length, retard: a ? Math.round((new Date(a.startTime) - new Date(a.scheduledStartTime)) / MN) : 0,
      nom: a ? `${VEHICULE[a.mode] || 'Ligne'} ${a.routeShortName || a.displayName || ''}`.trim() : 'À pied', h: a ? heure(a.startTime) : '', prevu: a ? heure(a.scheduledStartTime) : '', arret: a ? a.from.name : '',
      infos: [...new Set(t.flatMap(l => (l.alerts || []).map(x => x.headerText || x.descriptionText)).filter(Boolean))].map(s => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140)) } });
  }
  const bons = (l, lim) => l.filter(i => !i.annule && !i.pied && i.arr <= lim).sort((a, b) => b.dep - a.dep || a.nb - b.nb);
  /* d'habitude (horaires prévus) contre maintenant (temps réel) → à quelle heure partir, et pourquoi */
  function compare(prevus, reels, lim, cible, mnt) {
    const hab = bons(prevus, lim)[0], tous = bons(reels, lim), encore = tous.filter(i => i.dep > mnt - 2 * MN), best = encore[0], mien = hab && reels.find(i => i.cle === hab.cle), autre = encore.find(i => best && i.cle !== best.cle), dit = i => `${i.nom} à ${hm(i.h)}${i.arret ? ', ' + i.arret : ''}`;
    let souci = '', grave = false; const o = { cible, dep: '', txt: '', souci: '', grave: false, autre: '', infos: [], direct: reels.some(i => i.direct), maj: mnt };
    if (!best) { const tard = reels.filter(i => !i.annule && !i.pied && i.dep > mnt - 2 * MN).sort((a, b) => a.arr - b.arr)[0]; if (!hab && !tard) return null; // rien trouvé : on garde le temps habituel
      return { ...o, grave: true, souci: tard ? `Aucun trajet n’arrive à l’heure. Le plus tôt : ${dit(tard)}, arrivée à ${heure(tard.arr).replace(':', ' h ')}.` : 'Aucun trajet trouvé en ce moment. Préviens le collège ou le lycée.', dep: tard ? heure(tard.dep) : heure(hab.dep), txt: tard ? dit(tard) + '.' : '' } }
    if (hab && best.cle !== hab.cle) { const avant = Math.round((hab.dep - best.dep) / MN), q = !mien || mien.annule ? 'ne passe pas' : mien.retard > 0 ? `a ${mien.retard} min de retard` : ''; if (q) { souci = `${/^Ligne/.test(hab.nom) ? 'La' : 'Le'} ${hab.nom[0].toLowerCase() + hab.nom.slice(1)} de ${hm(hab.prevu)} ${q}.${avant > 0 ? ` Pars ${avant} min plus tôt.` : ''}`; grave = true } }
    else if (best.retard >= 3) souci = `${best.nom} : ${best.retard} min de retard, tu arrives quand même à l’heure.`;
    return { ...o, dep: heure(best.dep), arr: heure(best.arr), txt: dit(best) + '.', souci, grave, autre: autre ? `${dit(autre)}, départ à ${hm(heure(autre.dep))}` : '', infos: best.infos.slice(0, 2) };
  }
  async function calcule(bus, j, cible, mnt, memoire, f) {
    const d = P.jourDe(j); d.setHours(0, P.min(cible) - (bus.marge || 0), 0, 0); const q = `${API}/v6/plan?fromPlace=${encodeURIComponent(bus.de.p)}&toPlace=${encodeURIComponent(bus.vers.p)}&time=${encodeURIComponent(d.toISOString())}&arriveBy=true&numItineraries=5&maxPreTransitTime=1500&maxPostTransitTime=1500&detailedLegs=false&language=fr`, k = j + cible + bus.de.p + bus.vers.p + bus.marge;
    let prevus = memoire && memoire.k === k && memoire.l; if (!prevus) { prevus = lis(await va(q + '&realtimeMode=OFF', f)); if (memoire) { memoire.k = k; memoire.l = prevus } }
    const r = compare(prevus, lis(await va(q + '&realtimeMode=REALTIME', f)), +d, cible, mnt); if (r) r.marge = bus.marge || 0; return r;
  }
  /* quand redemander : toutes les 4 min dans l'heure et demie avant le départ, sinon toutes les 3 h ; jamais plus de 2 jours à l'avance */
  function aFaire(E, auj, mnt) {
    if (!E.bus || !E.bus.de || !E.bus.vers) return null;
    for (const j of [auj, P.plus(auj, 1)]) { const c = P.coursDu(E, j)[0]; if (!c) continue; const m = mnt.getHours() * 60 + mnt.getMinutes(); if (j === auj && (m >= P.min(c.de) || P.deja(E, j))) continue; const r = E.routes[j]; if (j === auj && r && r.dep && r.cible === c.de && m >= P.min(r.dep)) continue; /* déjà parti : on ne change plus d'avis */ const dep = P.min(c.de) - P.allerDu(E, j) + (j === auj ? 0 : 1440), proche = dep - m < 90 + E.regl.prep, age = r ? (mnt - Math.max(r.maj, r.essai || 0)) / MN : 1e9; return !r || r.cible !== c.de || r.marge !== undefined && r.marge !== P.avanceDu(E, j) || age >= (proche || !r.maj ? 4 : 180) ? { j, cible: c.de } : null }
    return null;
  }
  racine.TRAJET = { cherche, villes, centre, lis, compare, calcule, aFaire };
  if (typeof module !== 'undefined') module.exports = racine.TRAJET;
})(typeof window !== 'undefined' ? window : globalThis);
