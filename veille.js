/* Ce que l'appli ouverte et le petit serveur font tous les deux : relire l'emploi du temps, regarder le bus, dire ce qui est dû.
   L'heure est toujours celle de l'élève (le serveur règle son fuseau avant d'appeler). */
(function (racine) {
  const N = typeof require !== 'undefined', P = racine.PLAN || (N ? require('./plan.js') : null), T = racine.TRAJET || (N ? require('./trajet.js') : null), W = racine.METEO || (N ? require('./meteo.js') : null), MN = 60000;
  const mins = d => d.getHours() * 60 + d.getMinutes(), cle = (j, r) => `${j}|${r.k}|${r.id}`;

  /* un texte iCal relu : range les cours, garde la trace de ce qui a changé. Un calendrier soudain vide est suspect : on garde l'ancien */
  function emploi(E, txt, d) {
    const auj = P.iso(d), neuf = P.lisIcs(txt), avant = [0, 1, 2, 3, 4, 5, 6].some(i => P.coursDu(E, P.plus(auj, i)).length);
    if (!neuf.n && avant && E.plage) { E.vide = +d; return [] }
    const ch = P.changements(E, neuf, auj, mins(d)); E.dates = neuf.dates; E.annules = neuf.annules; E.plage = neuf.plage; E.maj = +d; delete E.vide;
    if (ch.length) E.nouveau = [...(E.nouveau || []).filter(x => x.j >= auj && !ch.some(c => c.j === x.j)), ...ch]; return ch;
  }
  /* le bus : une demande si c'est le moment. Rend l'alerte à dire tout de suite, s'il y en a une */
  let memoire = {}; async function bus(E, d, f, mem) {
    const auj = P.iso(d), q = T.aFaire(E, auj, d); if (!q || P.autreMaison(E, q.j)) return null; const vieux = E.routes[q.j]; let r;
    try { r = await T.calcule({ ...E.bus, marge: P.avanceDu(E, q.j) }, q.j, q.cible, +d, mem || memoire, f) } catch (e) { E.routes[q.j] = { ...(vieux && vieux.cible === q.cible ? vieux : { cible: q.cible, dep: '', maj: 0 }), essai: +d }; return null }
    for (const j in E.routes) if (j < auj) delete E.routes[j]; E.routes[q.j] = r || { cible: q.cible, dep: '', maj: +d };
    if (r && !r.grave) E.regl.trajet = Math.max(1, P.min(q.cible) - P.min(r.dep) - P.avanceDu(E, q.j)); // le temps habituel, sans l'avance
    /* déjà debout et ça change : on prévient sans attendre le rappel du départ */
    const c = P.reveil(E, auj); return r && r.grave && q.j === auj && mins(d) > c && !(vieux && vieux.souci === r.souci) ? { k: 'bus', titre: `Pars à ${P.hm(P.min(r.dep))}`, txt: r.souci + (r.txt ? ' ' + r.txt : '') } : null;
  }
  /* le temps qu'il fera, appli fermée : un quart d'heure avant le rappel qui en parle. Sans réponse, la phrase d'avant reste */
  async function ciel(E, d, f) { const t = W.rendezVous(E, d); if (t && t - +d <= 16 * MN) try { await W.regarde(E, d, f) } catch (e) { /* le service freine ou se tait : tant pis pour cette fois */ } }
  /* les rappels à dire maintenant ; chacun une seule fois, et pas s'ils ont plus de « retard » minutes */
  function dus(E, d, retard) {
    const j = P.iso(d), m = mins(d), l = P.rappels(E, j).filter(r => r.h <= m && !E.envoyes[cle(j, r)]); for (const k in E.envoyes) if (k.slice(0, 10) < j) delete E.envoyes[k]; for (const r of l) E.envoyes[cle(j, r)] = 1; return l.filter(r => r.h >= m - retard);
  }
  /* quand revenir voir cet élève (en ms) : prochain rappel, prochaine lecture de l'emploi du temps, prochain regard sur le bus */
  function prochain(E, d) {
    const auj = P.iso(d), m = mins(d), o = [], a = (j, h) => { const x = P.jourDe(j); x.setHours(0, h, 0, 0); return +x };
    for (const j of [auj, P.plus(auj, 1)]) { const r = P.rappels(E, j).filter(r => !E.envoyes[cle(j, r)] && (j !== auj || r.h > m))[0]; if (r) { o.push(a(j, r.h)); break } }
    if (E.lien) o.push(m >= 330 && m < 1320 ? +d + 20 * MN : a(m < 330 ? auj : P.plus(auj, 1), 330));
    if (E.bus) { const j = P.coursDu(E, auj).some(c => P.min(c.de) > m) ? auj : P.plus(auj, 1), w = P.reveil(E, j); if (w !== null) { const debut = a(j, w - 90); o.push(+d >= debut ? +d + 4 * MN : Math.min(debut, +d + 180 * MN)) } }
    const t = W.rendezVous(E, d); if (t) o.push(Math.max(+d + MN, t - 15 * MN)); return Math.min(...o, +d + 720 * MN);
  }
  racine.VEILLE = { emploi, bus, ciel, dus, prochain, cle };
  if (typeof module !== 'undefined') module.exports = racine.VEILLE;
})(typeof window !== 'undefined' ? window : globalThis);
