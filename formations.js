/* « Chercher une formation » (Avenir) : celles de Parcoursup, avec leur taux d'accès officiel. La liste arrive une fois par notre serveur (serveur/formations.mjs) et reste sur l'appareil : ensuite, elle sert même sans réseau.
   Chercher se fait ici (recherche.js) : ce qu'il écrit ne part nulle part. Un taux est toujours celui du ministère, jamais un calcul à nous, et jamais « ses chances ». */
{
const { $, H, P, ic, past, maj, maquette, iphone, change, toast, vibre } = APP, PG = window.PAGES, C = CHERCHE, SAC = 'pandodo-parcoursup', QUINZE = 15 * 864e5;
const CARTE = 'https://dossier.parcoursup.fr/Candidat/carte', JEU = 'https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-parcoursup', LPS = 'https://www.service-public.gouv.fr/particuliers/actualites/A18890', REGLES = 'https://www.service-public.gouv.fr/particuliers/vosdroits/F23476';
const garni = () => { if (maquette && !D) D = C.ouvre(exemple()) };
const nbr = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f'), s = n => n > 1 ? 's' : '', dehors = 'target="_blank" rel="noopener noreferrer"';

/* ---------- la liste : celle gardée ici d'abord, puis la nouvelle si la nôtre a plus de quinze jours ---------- */
let D = null, lu = 0, court = false, panne = false;
const coffre = async f => { try { return await f(await caches.open(SAC)) } catch (e) { return null } };
async function charge(force) {
  if (maquette || court) return; court = true; panne = false; const t = +APP.maint();
  if (!D) await coffre(async c => { const r = await c.match('liste'); if (r && (D = C.ouvre(await r.json()))) { lu = +r.headers.get('x-le') || 0; montre() } });
  if (!D || force || Math.abs(t - lu) > QUINZE) try {
    const r = await fetch('api/formations', { signal: AbortSignal.timeout(30000) }), o = r.ok && await r.json(), d = o && C.ouvre(o); if (!d) throw new Error('réponse');
    if (!D || D.s !== d.s || D.m !== d.m || D.nb !== d.nb) D = d; lu = t; coffre(c => c.put('liste', new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json', 'x-le': String(t) } })));
  } catch (e) { panne = !D }
  court = false; montre();
}

/* ---------- ce qu'il cherche ---------- */
let mot = '', genre = '', tri = '', vues = {}, r = null, clef = '', dessin = '', neuve = true, ct;
const ici = () => APP.E.ville, ordre = () => tri === 'pres' && !ici() ? '' : tri, demande = () => !!(mot.trim() || genre);
/* la même question ne se repose pas : la page se redessine souvent */
function trouve() { const k = JSON.stringify([mot, genre, ordre(), ici(), D.s, D.m, D.nb]); if (k !== clef) { r = C.cherche(D, mot, { genre, tri: ordre(), ici: ici() }); clef = k } return r }
/* combien on en montre : vingt, ou dix par groupe s'il y en a plusieurs (sinon le premier cache les autres) ; vues : là où il a touché « En voir plus » */
const montres = (x, g) => Math.min(g.l.length, vues[g.t] || (x.g.length > 1 ? 10 : 20));
const anneau = t => `<span class="tx"${t === 100 ? ' data-cent' : ''} style="--p:${t || 0}" aria-hidden="true">${t === null ? '?' : `${t}<i>%</i>`}</span>`, loin = d => d < 1e4 ? `${nbr(Math.max(1, Math.round(d)))}\u00a0km` : '';
/* « INSA Lyon, Villeurbanne », mais pas « Université de Tours, Tours » */
const ou = f => C.nu(f.ecole).includes(C.nu(f.ville.replace(/ \d+(er|e|ème)$/, ''))) ? f.ecole : [f.ecole, f.ville].filter(Boolean).join(', ');
const jumelle = f => [f.court, f.plus, f.ecole, f.ville].join('|');
/* de : d'où compter les kilomètres ; memes : combien se lisent pareil (on ajoute alors les places) ; tete : le nom que presque toutes portent, déjà écrit au-dessus. C'est alors l'école qui compte */
function ligne(f, de, memes, tete) { const fin = [de && loin(C.km(de, D, f.i)), memes.get(jumelle(f)) > 1 && f.places !== null && `${nbr(f.places)}\u00a0place${s(f.places)}`], q = tete ? [ou(f), [f.court.startsWith(tete + ', ') ? maj(f.court.slice(tete.length + 2)) : f.court !== tete && f.court, f.plus].filter(Boolean).join(', '), fin] : [f.court, f.plus, [ou(f), ...fin]], x = q[2].filter(Boolean).join(', ');
  return `<button type="button" class="rl fo" data-page="formation" data-arg="${f.k}">${anneau(f.taux)}<span><b>${H(q[0])}</b>${q[1] ? `<small class="plusF">${H(q[1])}</small>` : ''}${x ? `<small>${H(x)}</small>` : ''}<span class="sr">${f.court === tete ? H(tete) + '. ' : ''}${f.taux === null ? 'Taux d’accès non publié.' : `Taux d’accès : ${f.taux} %.`}</span></span>${ic('droite')}</button>` }
const IDEES = ['BTS MCO', 'BUT informatique', 'Licence de droit', 'Infirmier', 'STAPS', 'Prépa ECG', 'Psychologie', 'DN MADE'];
const quoi = () => `<details class="groupe passe2"><summary><span>Le taux d’accès, c’est quoi ?</span>${ic('droite')}</summary><div class="dedans"><p>Sur tous les candidats, la part de ceux qui étaient assez bien classés pour recevoir une proposition.</p><p>À 100 %, tout le monde pouvait l’avoir. À 10 %, un candidat sur dix.</p><p>Il change chaque année, et il ne dit pas tes chances à toi : ton dossier compte plus que lui.</p></div></details>`;
/* « à Lyon », « au Havre », « aux Ulis » */
const aVille = v => /^Le /.test(v) ? 'au ' + v.slice(3) : /^Les /.test(v) ? 'aux ' + v.slice(4) : 'à ' + v;
/* la phrase lue à voix haute : combien, et ce qu'on a compris */
function dit() {
  if (!D || !demande()) return ''; const x = trouve(), n = x.g.length, lus = x.change.map(c => `J’ai lu « ${c[1]} ».`).join(' '), non = x.inconnu.length ? `Je ne connais pas « ${x.inconnu.join(' ')} ».` : '';
  const t = !n ? mot.trim() ? non ? '' : 'Je ne trouve pas.' : 'Rien dans ce genre.' : x.manque === 'ville' ? `Rien ${aVille(x.ville)}. Voici les plus proches.` : x.manque === 'mots' ? 'Rien avec tous ces mots. Voici ce qui s’en approche.' : x.dans ? `${nbr(x.dans)} formation${s(x.dans)} ${aVille(x.ville)}${x.autour ? `, et ${nbr(x.autour)} autour` : ''}.` : `${nbr(x.n)} formation${s(x.n)}.`;
  return [lus, non, t].filter(Boolean).join(' ');
}
const TRIS = [['pres', 'Près de toi'], ['voeux', 'Demandées'], ['taux', 'Taux d’accès']];
function liste() {
  if (!D) return panne ? `<div class="repos"><img src="${persoImg('panda')}" alt="" width="320" height="320"><b>La liste n’arrive pas</b><small>Tu as du réseau ?</small></div><button type="button" class="btn large" data-relis>Réessayer</button><p class="aide">En attendant : <a href="${CARTE}" ${dehors}>la carte officielle de Parcoursup</a>.</p>`
    : `<div class="repos"><img src="${persoImg('panda')}" alt="" width="320" height="320"><b>J’apporte la liste…</b><small>Une seule fois : après, elle marche sans réseau.</small></div>`;
  if (!demande()) return `<p class="titre">Par exemple</p><div class="puces">${IDEES.map(x => `<button type="button" data-idee="${x}">${x}</button>`).join('')}</div>${quoi()}`;
  const x = trouve(), tout = x.g.reduce((a, g) => a + g.l.length, 0), vus = x.g.map(g => ({ t: g.t, plus: g.l.length > montres(x, g), l: g.l.slice(0, montres(x, g)).map(i => C.fiche(D, i)) })), F = vus.flatMap(g => g.l), compte = f => F.reduce((m, x) => m.set(f(x), (m.get(f(x)) || 0) + 1), new Map()), memes = compte(jumelle), un = [...compte(f => f.court)].sort((a, b) => b[1] - a[1])[0] || [], tete = F.length > 2 && un[1] >= F.length * .6 ? un[0] : '';
  const app = x.altern ? `<a class="rl seule" href="${CARTE}" ${dehors}>${past('attention', 'orange')}<span><b>En apprentissage ?</b><small>Elles n’ont pas de taux officiel, donc pas ici. Cherche-les sur la carte de Parcoursup.</small></span>${ic('droite')}</a>` : '';
  if (!tout) return `${app}<p class="aide">Écris le diplôme, la matière ou la ville : « BTS tourisme Nantes ». Ou regarde sur <a href="${CARTE}" ${dehors}>la carte officielle</a>.</p>`;
  return `${tout > 1 ? `<div class="segment" role="group" aria-label="Dans quel ordre ?">${TRIS.map(([k, t]) => `<button type="button" data-tri="${k}" aria-pressed="${k === x.tri}">${t}</button>`).join('')}</div>` : ''}${app}${F.slice(0, 5).some(f => f.fin) ? sante() : ''}${tete ? `<p class="foC">${H(tete)}</p>` : ''}
  ${vus.map((g, k) => `${g.t ? `<p class="titre">${H(g.t)}</p>` : ''}<div class="groupe">${g.l.map(f => ligne(f, x.tri === 'pres' ? ici() : /alentours$/.test(g.t) ? x.depuis : null, memes, tete)).join('')}</div>${g.plus ? `<button type="button" class="btn large creux" data-plus="${k}">En voir plus${g.t ? `<span class="sr"> : ${H(g.t)}</span>` : ''}</button>` : ''}`).join('')}`;
}
/* le PASS et la L.AS s'arrêtent : service-public.gouv.fr, 3 novembre 2026 (décret du 23 octobre 2026) */
const sante = () => `<a class="rl seule" href="${LPS}" ${dehors}>${past('attention', 'orange')}<span><b>Ça change à la rentrée 2027</b><small>La licence portail santé remplace le PASS et la L.AS. Ces chiffres datent d’avant.</small></span>${ic('droite')}</a>`;
const datee = m => { const d = P.jourDe(m); return `${d.getDate() === 1 ? '1er' : d.getDate()} ${P.MOIS[d.getMonth()]} ${d.getFullYear()}` };
const source = () => !D ? '' : maquette ? '<p class="aide">Exemple : ces formations et ces chiffres sont inventés.</p>' : `<p class="aide sources">Chiffres officiels de Parcoursup ${D.s}${D.m ? `, mis à jour le ${datee(D.m)}` : ''} : <a href="${JEU}" ${dehors}>ministère de l’Enseignement supérieur</a>, Licence Ouverte. Les formations en apprentissage n’y sont pas.</p>`;
/* seule la liste change pendant qu'il écrit : le champ garde le doigt */
function montre(premier) {
  const q = APP.pageOuverte(), z = $('foL'); if (q !== 'formation' && q !== 'formations') return; if (q === 'formation' || !z) return APP.repage();
  const h = liste(); if (h !== dessin) z.innerHTML = dessin = h; const d = dit(); if ($('foD').textContent !== d) $('foD').textContent = d; $('foS').innerHTML = source(); if (premier !== undefined) { const b = z.querySelectorAll('.fo')[premier]; if (b) b.focus({ preventScroll: true }) }
}
PG.formations = { titre: 'Formations',
  corps() { garni(); return `<form autocomplete="off"><label for="foM">Un diplôme, une matière, une ville</label><input type="text" id="foM" maxlength="80" enterkeyhint="search" placeholder="BTS MCO Lyon" value="${H(mot)}"></form>
  <div class="puces rail" role="group" aria-label="Quel genre ?">${C.GENRES.map(([k, t]) => `<button type="button" data-genre="${k}" aria-pressed="${k === genre}">${t}</button>`).join('')}</div>
  <p class="aide" id="foD" role="status">${H(dit())}</p><div class="foL" id="foL">${dessin = liste()}</div><div id="foS">${source()}</div>` },
  tape(e, t) { if (t.id !== 'foM') return; mot = t.value; vues = {}; clearTimeout(ct); ct = setTimeout(montre, 150) },
  envoie() { clearTimeout(ct); montre(); if (matchMedia('(pointer:coarse)').matches) $('foM').blur() },
  clic(e, b) { const z = b.dataset; if ('genre' in z) { genre = z.genre; vues = {}; APP.repage() } if (z.idee) { mot = z.idee; vues = {}; APP.repage() } if (z.tri) { tri = z.tri; vues = {}; if (tri === 'pres' && !ici()) APP.page('ville'); else APP.repage() } if ('plus' in z) { const x = trouve(), k = +z.plus, n = montres(x, x.g[k]), avant = x.g.slice(0, k).reduce((a, g) => a + montres(x, g), 0); vues[x.g[k].t] = n + 30; montre(avant + n) } if ('relis' in z) { charge(true); montre() } },
  apres() { if (!neuve) return; neuve = false; charge(); if (!iphone && !demande()) $('foM').focus({ preventScroll: true }) },
  ferme() { clearTimeout(ct); neuve = true } };

/* ---------- une formation ---------- */
const clair = f => f.taux === null ? `Son taux d’accès n’a pas été publié en ${f.an}.` : f.taux === 0 ? `En ${f.an}, presque aucun candidat n’était assez bien classé pour recevoir une proposition.` : f.taux === 100 ? `En ${f.an}, tous les candidats, ou presque, pouvaient recevoir une proposition.` : `En ${f.an}, sur 100 candidats, ${f.taux} ${f.taux > 1 ? 'étaient' : 'était'} assez bien classé${s(f.taux)} pour recevoir une proposition.`;
const info = (i, c, t, x) => `<div class="rl info">${past(i, c)}<span><b>${t}</b><small>${x}</small></span></div>`, vers = (u, i, c, t, x) => `<a class="rl" href="${u}" ${dehors}>${past(i, c)}<span><b>${t}</b><small>${x}</small></span>${ic('droite')}</a>`;
const mien = k => APP.E.avenir.voeux.find(v => +v.cod === +k), bacs = f => { const l = [['Bac général', f.gen], ['Bac techno', f.tec], ['Bac pro', f.pro]].filter(x => x[1] !== null); return l.length === 3 && l.some(x => x[1]) ? `<p class="titre">De quel bac ?</p><ul class="carte parts">${l.map(([t, n]) => `<li><span>${t}</span><span class="barreau" aria-hidden="true"><i style="--p:${n / 100}"></i></span><b>${n} %</b></li>`).join('')}</ul><p class="aide">Parmi les terminales qui pouvaient recevoir une proposition.</p>` : '' };
/* le nom écrit sur Parcoursup, quand le nôtre a des mots en moins */
const BANAL = new Set('services production agricole maritime formation des de du d e et la le ecoles ecole superieures art management portail parcours licence premiere annee l1'.split(' ')), autreNom = f => { const c = new Set(C.nu(f.court).split(' ')); return C.nu(f.nom).split(' ').some(m => !c.has(m) && !BANAL.has(m)) };
const laFiche = () => { const i = D ? C.rang(D, APP.PAGE_ARG()) : undefined; return i === undefined ? null : C.fiche(D, i) };
PG.formation = { titre: 'La formation',
  corps() {
    garni(); const f = laFiche(); if (!f) return D ? `<div class="repos"><img src="${persoImg('panda')}" alt="" width="320" height="320"><b>Je ne la trouve plus</b><small>Elle n’est pas dans la dernière liste officielle.</small></div><div class="groupe">${vers(CARTE, 'loupe', 'bleu', 'La carte officielle', 'Celles de cette année, sur Parcoursup')}</div>` : liste();
    const v = mien(f.k), n = f.court.length, d = ici() ? loin(C.km(ici(), D, f.i)) : '';
    return `<div class="uncours foT"${n > 45 ? ` data-long="${n > 110 ? 2 : 1}"` : ''} style="--c:#3D6FD6"><p>${H(f.ecole)}</p><b>${H(f.court)}</b>${f.plus ? `<p>${H(f.plus)}</p>` : ''}<p>${H([f.ville, f.dep !== f.ville.replace(/ \d+(er|e|ème)$/, '') && f.dep].filter(Boolean).join(', '))}${d ? H(`, à ${d} de ${ici().nom}`) : ''}</p></div>
    <div class="carte foX">${anneau(f.taux)}<div><b>${f.taux === null ? 'Pas de taux d’accès' : `${f.taux} % de taux d’accès`}</b><p>${clair(f)}</p></div></div><p class="aide">Ce n’est pas ta chance à toi : ça dépend de ton dossier.</p>
    ${v ? `<div class="groupe">${APP.lp('voeu', 'check', 'vert', 'Dans tes vœux', 'Tes notes, tes dates, sa réponse', v.id)}</div>` : `<button type="button" class="btn large" data-ajoute>${ic('plus')}Ajouter à mes vœux</button>`}
    ${f.places !== null || f.voeux !== null ? `<div class="bento chiffres">${f.places !== null ? `<div class="carte">${past('sac', 'vert')}<b>${nbr(f.places)}</b><small>place${s(f.places)} en ${f.an}</small></div>` : ''}${f.voeux !== null ? `<div class="carte">${past('potes', 'violet')}<b>${nbr(f.voeux)}</b><small>candidat${s(f.voeux)} en ${f.an}</small></div>` : ''}</div>` : ''}
    ${bacs(f)}<p class="titre">Bon à savoir</p><div class="groupe">${f.fin ? vers(LPS, 'attention', 'orange', 'Elle change à la rentrée 2027', 'La licence portail santé remplace le PASS et la L.AS. Ces chiffres datent d’avant.') : ''}${f.select ? vers(REGLES, 'cadenas', 'orange', 'Elle choisit ses élèves', 'Formation sélective : elle peut répondre non.') : vers(REGLES, 'check', 'vert', 'Elle ne répond jamais non', 'Non sélective : c’est oui, oui avec un accompagnement, ou en attente.')}${f.public === null ? '' : f.public ? info('diplome', 'bleu', 'Établissement public', 'Le prix exact est sur sa fiche officielle.') : info('diplome', 'violet', 'Établissement privé', 'Regarde bien le prix sur sa fiche officielle.')}${vers(f.lien || CARTE, 'lien', 'rose', f.lien ? 'Sa fiche officielle' : 'La carte officielle', 'Critères, prix, portes ouvertes, débouchés')}</div>
    ${autreNom(f) ? `<p class="aide">Son nom sur Parcoursup : ${H(f.nom)}</p>` : ''}${source()}` },
  clic(e, b) { if ('relis' in b.dataset) { charge(true); return montre() } if (!('ajoute' in b.dataset)) return; const f = laFiche(), l = APP.E.avenir.voeux; if (!f || mien(f.k)) return; if (l.length >= 40) return toast('40 formations, c’est le maximum ici.');
    const v = { id: Date.now().toString(36), nom: f.court.slice(0, 80).trim(), ou: ou(f).slice(0, 80).trim(), e: 0, note: '', cod: String(f.k), an: f.an }; if (f.taux !== null) v.tx = f.taux; change(() => l.push(v)); vibre(20); APP.repage(); toast('Dans tes vœux.', ['Voir', () => APP.page('voeu', v.id)]) },
  apres() { if (neuve) { neuve = false; charge() } }, ferme() { neuve = true } };

/* ---------- l'aperçu, sans réseau : des formations inventées, et dites comme telles ---------- */
function exemple() {
  const L = [['BTS - Services - Management Commercial Opérationnel', 'Lycée des Bambous', 'BTS', 42, 30, 640, 1, 35, 38, 27], ['BTS - Services - Tourisme', 'Lycée de la Clairière', 'BTS', 31, 24, 510, 1, 48, 44, 8], ['BUT - Informatique', 'IUT des Bambous', 'BUT', 18, 90, 2300, 1, 74, 26, 0], ['BUT - Techniques de commercialisation', 'IUT des Bambous', 'BUT', 37, 110, 1900, 1, 62, 37, 1], ['Licence - Droit', 'Université de la Forêt', 'Licence', 64, 600, 3400, 0, 88, 10, 2], ['Licence - Psychologie', 'Université de la Forêt', 'Licence', 29, 280, 4100, 0, 85, 13, 2], ['Licence - Sciences et Techniques des Activités Physiques et Sportives', 'Université de la Forêt', 'Licence', 47, 320, 2800, 0, 80, 18, 2], ['D.E Infirmier', 'IFSI de la Forêt', 'IFSI', 33, 120, 3900, 1, 58, 39, 3], ['CPGE - ECG', 'Lycée de la Rivière', 'CPGE', 71, 48, 900, 1, 100, 0, 0], ['DN MADE - Graphisme', 'Lycée de la Clairière', 'Autre formation', 12, 15, 780, 1, 52, 42, 6]];
  const u = l => [...new Set(l)], N = u(L.map(x => x[0])), E = u(L.map(x => x[1])), T = u(L.map(x => x[2])), c = i => L.map(x => x[i]), z = v => L.map(() => v);
  return { s: 2025, m: '', N, E, V: [['Bambouville', 'Exemple', 'Exemple']], D: [''], T, C: ['Public'], k: z(1), n: L.map(x => N.indexOf(x[0])), e: L.map(x => E.indexOf(x[1])), v: z(0), d: z(0), t: L.map(x => T.indexOf(x[2])), c: z(0), x: c(3), p: c(4), q: c(5), f: c(6), g: c(7), h: c(8), i: c(9), a: z(20), o: z(20) };
}
}
