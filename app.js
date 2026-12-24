/* Pandodo : les écrans. Les calculs sont dans plan.js, le panda dans mascotte/. */
{
const $ = i => document.getElementById(i), H = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const P = PLAN, { hm, dure, min, hhmm, plus, sem } = P, CLE = 'pandodo.etat', calme = matchMedia('(prefers-reduced-motion:reduce)').matches, maj = s => s && s[0].toUpperCase() + s.slice(1);

/* ---------- l'état : un seul objet, sur cet appareil ---------- */
let E = P.DEFAUT(), vue = 'jour', choisi = '', avant = null, muet = false;
try { const s = JSON.parse(localStorage.getItem(CLE)); if (s && s.v) E = { ...E, ...s, regl: { ...E.regl, ...s.regl }, rappels: { ...E.rappels, ...s.rappels } } } catch (e) { }
function garde() { try { localStorage.setItem(CLE, JSON.stringify(E)) } catch (e) { if (!muet) { muet = true; toast('Ce navigateur refuse de garder tes données.') } } }
addEventListener('storage', e => { if (e.key === CLE && e.newValue) { try { E = { ...E, ...JSON.parse(e.newValue) }; peint() } catch (x) { } } });
const auj = () => P.iso(maint()), mnt = () => { const d = maint(); return d.getHours() * 60 + d.getMinutes() }, T = id => E.taches.find(t => t.id === id), arr5 = m => Math.ceil(m / 5) * 5;
const jourE = () => E.jour.j === auj() ? E.jour : (E.jour = { j: auj() });
/* l'heure de début se fige dès qu'elle est passée, sinon le planning glisserait sans fin */
function calcule() { const j = auj(), plan = P.planning(E, j, jourE().debut || 0); return { j, plan, fil: P.journee(E, j, j, mnt(), plan) } }
const change = f => { avant = JSON.stringify(E); f(); garde(); peint() };

let tt; function toast(txt, annule) { const t = $('toast'); t.textContent = txt; if (annule) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annuler'; b.onclick = () => { E = JSON.parse(avant); garde(); peint(); t.classList.remove('on') }; t.append(b) } t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), annule ? 6000 : 3500) }

/* ---------- aujourd'hui ---------- */
const ligne = (x, m, i) => { const p = m !== null && (x.fait || x.a <= m && x.k !== 'travail' && x.k !== 'dodo'), la = m !== null && !x.fait && x.de <= m && m < x.a && x.k !== 'sac';
  const nom = x.k === 'travail' ? x.t.mat : x.nom, d = x.k === 'travail' ? [x.t.quoi || (x.t.type === 'controle' ? 'Révisions' : 'Devoirs'), dure(x.min)].join(' · ') : x.k === 'sac' ? '' : x.k === 'dodo' ? '' : 'jusqu’à ' + hm(x.a) + (x.ou ? ' · ' + x.ou : '');
  return `<li class="k-${x.k}${p ? ' passe' : ''}${la ? ' la' : ''}"><time datetime="${hhmm(x.de)}">${hm(x.de)}</time><i></i><div><b>${H(nom)}</b>${d ? `<small>${H(d)}</small>` : ''}</div>${x.k === 'travail' && m !== null ? `<button type="button" class="coche" ${x.fait ? 'disabled' : `data-coche="${i}"`} aria-pressed="${!!x.fait}" aria-label="${H(nom)} : ${x.fait ? 'fait' : 'marquer comme fait'}"><span>${ic('check')}</span></button>` : ''}</li>` };

function situation(C) { // ce qu'il faut faire maintenant : une seule chose
  const m = mnt(), w = C.fil.filter(x => x.k === 'travail' && !x.fait), c = C.fil.filter(x => (x.k === 'cours' || x.k === 'activite')), la = c.find(x => x.de <= m && m < x.a), suite = c.find(x => x.de > m), fait = C.fil.some(x => x.fait), n = m < min(E.regl.dodo) ? w[0] : null;
  if (la) { const p = c.find(x => x.de >= la.a); return { quand: 'En ce moment', titre: la.nom, plus: `Jusqu’à ${hm(la.a)}.${p ? ` Ensuite : ${p.nom} à ${hm(p.de)}.` : n ? ` Ensuite, on souffle, et on travaille à ${hm(n.de)}.` : ' Après, tu es libre.'}`, calme: 1 } }
  if (n && (!suite || n.de < suite.de)) { const d = n.de - m, quand = d > 60 ? 'Prochaine chose, à ' + hm(n.de) : d > 0 ? `Dans ${d} min` : d > -10 ? 'C’est l’heure' : 'On s’y met ?';
    return { quand, titre: n.t.mat, plus: `${n.t.quoi || (n.t.type === 'controle' ? 'Révisions du contrôle' : 'Devoirs')}, ${dure(n.min)}. ${n.t.type === 'controle' ? 'Contrôle' : 'Pour'} ${P.quand(n.t.pour, C.j)}.`, n, tard: d <= 5 } }
  if (suite) return { quand: suite.de - m <= 60 ? `Dans ${suite.de - m} min` : 'Prochaine chose, à ' + hm(suite.de), titre: suite.nom, plus: suite.k === 'cours' && c.indexOf(suite) === 0 ? 'Premier cours de la journée.' : `Jusqu’à ${hm(suite.a)}.`, calme: 1 };
  if (m >= min(E.regl.dodo) - 15) return { quand: 'Il est tard', titre: 'Au lit !', plus: 'Le reste attendra demain, même moi je ferme un œil.', calme: 1 };
  if (jourE().stop) return { quand: 'Ce soir', titre: 'Pause', plus: 'J’ai tout replacé sur les prochains jours.', calme: 1, rep: 1 };
  if (fait) return { quand: 'Aujourd’hui', titre: 'C’est fini !', plus: 'Tu as tout fait. La soirée est à toi.' };
  return { quand: 'Aujourd’hui', titre: 'Rien à faire', plus: E.taches.some(t => P.reste(E, t) && t.pour >= C.j) ? 'Le travail est déjà placé sur les prochains jours.' : 'Un devoir ou un contrôle à venir ? Note-le, je m’occupe du planning.', calme: 1, vide: 1 };
}
function peintJour(C) {
  const s = situation(C), b = $('phare'), m = mnt();
  b.className = 'carte phare' + (s.calme ? ' calme' : ''); C.s = s;
  b.innerHTML = `<p class="quand">${H(s.quand)}</p><h2>${H(s.titre)}</h2><p class="plus">${H(s.plus)}</p>` + (s.n ? `<div class="rangee"><button type="button" class="btn encre" data-go>Commencer</button><button type="button" class="lien" data-tard>Dans 30 min</button><button type="button" class="lien" data-stop>Pas ce soir</button></div>` : s.rep ? '<div class="rangee"><button type="button" class="lien" data-reprend>Finalement, je travaille</button></div>' : '');
  $('fil').innerHTML = C.fil.map((x, i) => ligne(x, m, i)).join('');
  const d = C.plan.serre, o = $('deborde'); o.hidden = !d.length || !!jourE().stop; if (!o.hidden) { const t = T(d[0].t); o.innerHTML = `<p><b>Ça déborde.</b> Il manque ${dure(d[0].min)} pour ${H(t.mat)} (${P.quand(t.pour, C.j)}).</p><button type="button" class="lien" data-extra>Travailler 15 min de plus ce soir</button>` }
}

/* ---------- devoirs ---------- */
function peintDevoirs(C) {
  const j = C.j, vis = E.taches.filter(t => t.type === 'controle' ? t.pour >= j : !t.fait || t.pour >= j).sort((a, b) => a.pour < b.pour ? -1 : 1), g = {};
  vis.forEach(t => (g[t.pour] = g[t.pour] || []).push(t));
  const seances = t => Object.keys(C.plan.jours).sort().filter(d => C.plan.jours[d].some(x => x.t === t.id)).map(d => d === j ? 'ce soir' : d === plus(j, 1) ? 'demain' : P.quand(d, j));
  $('listeD').innerHTML = vis.length ? Object.entries(g).map(([d, l]) => `<div class="groupe"><h2>${maj(P.quand(d, j))}</h2><ul class="fil">${l.map(t => { const q = seances(t), r = P.reste(E, t); return `<li class="${t.fait ? 'fait' : ''}"><button type="button" class="coche" data-fini="${t.id}" aria-pressed="${!!t.fait}" aria-label="${H(t.mat)} : ${t.fait ? 'fait' : 'marquer comme fait'}"><span>${ic('check')}</span></button><button type="button" class="ouvre" data-modif="${t.id}"><b>${H(t.mat)}${t.type === 'controle' ? '<span class="eti">Contrôle</span>' : ''}</b><small>${H([t.quoi, t.fait ? '' : r ? (q.length ? 'On s’y met ' + (q.length > 3 ? q.slice(0, 2).join(', ') + ` et ${q.length - 2} autres fois` : q.join(', ')) : 'pas de place trouvée') : 'révisé'].filter(Boolean).join(' · '))}</small></button></li>` }).join('')}</ul></div>`).join('')
    : '<div class="carte" style="margin-top:8px"><h2>Rien de noté</h2><p style="margin-top:8px">Écris « contrôle de maths jeudi, 1h » : je découpe les révisions et je les place dans ta semaine.</p></div>';
}

/* ---------- semaine ---------- */
function peintSemaine(C) {
  const j = C.j; if (!choisi || choisi < j || choisi > plus(j, 6)) choisi = j;
  $('sept').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => { const d = plus(j, i), t = (C.plan.jours[d] || []).reduce((n, x) => n + x.min, 0), ct = E.taches.some(x => x.type === 'controle' && x.pour === d); return `<button type="button" data-j="${d}" class="${d === choisi ? 'on' : ''}" aria-pressed="${d === choisi}" aria-label="${P.JOURS[sem(d)]} ${P.jourDe(d).getDate()}${t ? ', ' + dure(t) + ' de travail' : ''}${ct ? ', contrôle' : ''}">${maj(P.JOURS[sem(d)].slice(0, 3))}<b>${P.jourDe(d).getDate()}</b><small>${t ? t + '′' : ''}${ct ? ' !' : ''}</small></button>` }).join('');
  const l = choisi === j ? C.fil : P.journee(E, choisi, j, 0, C.plan), ct = E.taches.filter(t => t.type === 'controle' && t.pour === choisi);
  $('jTitre').textContent = maj(P.quand(choisi, j)) + (ct.length ? ' : contrôle, ' + ct.map(t => t.mat).join(', ') : ''); $('filJ').innerHTML = l.map(x => ligne(x, null)).join('');
  const L = E.plage && E.plage[1] >= j, ho = i => { const c = E.cours.filter(c => c.j === i).sort((a, b) => min(a.de) - min(b.de)); return c.length ? `${hm(min(c[0].de))} à ${hm(min(c[c.length - 1].a))}` : 'pas cours' };
  $('edt').innerHTML = (L ? `<p>Importé jusqu’au ${P.jourDe(E.plage[1]).getDate()} ${P.MOIS[P.jourDe(E.plage[1]).getMonth()]}. Tes horaires habituels prennent le relais ensuite.</p>` : '') + [0, 1, 2, 3, 4, 5].map(i => `<div class="horaire"><b>${P.JOURS[i]}</b><span>${ho(i)}</span></div>`).join('')
    + (E.activites.length ? E.activites.map(a => `<div class="horaire"><b>${H(a.nom)}</b><span>${P.JOURS[a.j]}, ${hm(min(a.de))} à ${hm(min(a.a))}</span></div>`).join('') : '')
    + (P.enVacances(E, j) ? `<p style="margin-top:14px"><b>Vacances.</b> Les cours reprennent ${P.quand(E.vacances, j)}.</p>` : '')
    + '<button type="button" class="btn large" id="goHeures">Changer mes horaires</button><button type="button" class="btn large" id="goIcs">Importer un fichier .ics</button><input type="file" id="ficIcs" accept=".ics,text/calendar" hidden><p class="aide">Dans Pronote, l’emploi du temps peut s’exporter en fichier iCal si ton établissement l’autorise. Il donne tes matières et les cours qui changent.</p>';
}

function peint() {
  if (!E.nom) return; const C = calcule(), d = maint(); $('date').textContent = `${P.JOURS[sem(C.j)]} ${d.getDate()} ${P.MOIS[d.getMonth()]}`;
  $('salut').textContent = (d.getHours() < 5 || d.getHours() > 17 ? 'Bonsoir ' : 'Salut ') + E.nom; const act = document.activeElement, cle = act && act.dataset && Object.entries(act.dataset)[0];
  if (vue === 'jour') peintJour(C); else if (vue === 'devoirs') peintDevoirs(C); else peintSemaine(C); peint.C = C;
  if (cle && !act.isConnected) { const k = cle[0].replace(/[A-Z]/g, c => '-' + c.toLowerCase()), n = document.querySelector(`main [data-${k}="${CSS.escape(cle[1])}"]`); if (n) n.focus({ preventScroll: true }) }
}
function va(v) { vue = v; document.querySelectorAll('.vue').forEach(x => x.classList.toggle('on', x.id === 'v-' + v)); document.querySelectorAll('nav button').forEach(b => { const o = b.dataset.v === v; b.classList.toggle('on', o); o ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current') }); scrollTo(0, 0); peint() }

/* une séance faite : on la note ; un devoir dont tout le temps est passé est coché */
function note(t, m, j, de) { if (m > 0) E.seances.push({ t: t.id, j, de: Math.max(0, de), min: m }) }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
  if (D.v) va(D.v);
  else if ('ajout' in D) ouvreAjout();
  else if ('ferme' in D) b.closest('dialog').close();
  else if ('go' in D) { const n = situation(calcule()).n; n && commence(n) }
  else if ('tard' in D) { change(() => { const n = situation(calcule()).n; jourE().debut = arr5(Math.max(mnt(), n ? n.de : 0) + 30) }); const n = situation(peint.C).n; bulle(n ? `D’accord. ${maj(hm(n.de))}, je te rappelle.` : 'C’est trop tard pour ce soir : je l’ai replacé.') }
  else if ('stop' in D) { change(() => { jourE().stop = true }); toast('Reporté aux prochains jours.', 1) }
  else if ('reprend' in D) change(() => { const J = jourE(); delete J.stop; J.debut = arr5(mnt()) });
  else if ('extra' in D) { change(() => { const J = jourE(); J.extra = (J.extra || 0) + 15 }); bulle('Un quart d’heure de plus. Pas une minute après.') }
  else if (D.coche) { const x = peint.C.fil[+D.coche]; change(() => { note(x.t, x.min, auj(), Math.max(0, mnt() - x.min)); if (x.t.type !== 'controle' && !P.reste(E, x.t)) T(x.t.id).fait = true }); bravo(); toast('Bien joué.', 1) }
  else if (D.fini) { const t = T(D.fini), f = !t.fait; change(() => { T(D.fini).fait = f }); if (f) { bravo(); toast('C’est coché.', 1) } }
  else if (D.modif) ouvreAjout(T(D.modif));
  else if (D.j) { choisi = D.j; peint() }
  else if (b.id === 'goRegl') ouvreRegl();
  else if (b.id === 'goHeures') ouvreHeures();
  else if (b.id === 'goIcs') $('ficIcs').click();
});
document.addEventListener('change', async e => { if (e.target.id !== 'ficIcs' || !e.target.files[0]) return; const f = e.target.files[0]; if (f.size > 5e6) return toast('Ce fichier est trop gros.'); const r = P.lisIcs(await f.text()); if (!r.n) return toast('Je ne trouve aucun cours dans ce fichier.'); change(() => { E.dates = r.dates; E.plage = r.plage }); toast(`${r.n} cours importés.`, 1) });
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d && !d.classList.contains('plein')) d.close() }));

/* ---------- noter un devoir ---------- */
let edite = null, touche = {}, duree = 30; const DUREES = [15, 30, 45, 60, 90, 120, 180];
$('mats').innerHTML = P.MATIERES.map(m => `<option value="${H(m)}">`).join('');
$('aDuree').innerHTML = DUREES.map(d => `<button type="button" data-d="${d}">${dure(d)}</button>`).join('');
const type = () => document.querySelector('#fAjout [name=type]:checked').value, metType = v => document.querySelector(`#fAjout [value=${v}]`).checked = true;
function vuAjout() { const j = auj(), v = $('aPour').value;
  $('aJours').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(i => plus(j, i)).map(d => `<button type="button" data-p="${d}" aria-pressed="${d === v}">${maj(P.quand(d, j) === 'demain' ? 'demain' : P.JOURS[sem(d)].slice(0, 3) + ' ' + P.jourDe(d).getDate())}</button>`).join('');
  document.querySelectorAll('#aDuree button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === duree)); const n = v ? P.ecart(j, v) : 0;
  $('aAide').textContent = type() !== 'controle' ? (duree > 45 ? 'Si c’est long, je le coupe sur plusieurs soirs.' : '') : !v ? 'Je couperai les révisions en petites séances.' : n > 1 ? 'Je coupe en petites séances étalées jusqu’à la veille : on retient mieux qu’en une seule fois.' : 'C’est tout près : une séance courte, et une bonne nuit.' }
function ouvreAjout(t) { edite = t || null; touche = {}; $('fAjout').reset(); $('aT').textContent = t ? 'Modifier' : 'Noter un devoir'; $('aPhraseB').hidden = !!t; $('aSuppr').hidden = !t; duree = t ? t.duree : 30; $('aPour').min = t && t.pour < auj() ? t.pour : auj(); metType(t ? t.type : 'devoir'); $('aMat').value = t ? t.mat : ''; $('aQuoi').value = t ? t.quoi : ''; $('aPour').value = t ? t.pour : plus(auj(), 1); vuAjout(); $('dAjout').showModal(); if (!t) $('aPhrase').focus() }
$('aPhrase').addEventListener('input', () => { const o = P.comprend($('aPhrase').value, auj()); if (!touche.type) metType(o.type); if (!touche.mat) $('aMat').value = o.mat; if (!touche.quoi) $('aQuoi').value = o.quoi; if (!touche.pour) $('aPour').value = o.pour || plus(auj(), 1); if (!touche.duree) duree = o.duree || (o.type === 'controle' ? 60 : 30); vuAjout() });
for (const [i, k] of [['aMat', 'mat'], ['aQuoi', 'quoi'], ['aPour', 'pour']]) $(i).addEventListener('input', () => { touche[k] = 1; vuAjout() });
document.querySelectorAll('#fAjout [name=type]').forEach(r => r.addEventListener('change', () => { touche.type = 1; if (!touche.duree && !edite) duree = type() === 'controle' ? 60 : 30; vuAjout() }));
$('aJours').addEventListener('click', e => { const p = e.target.dataset.p; if (p) { touche.pour = 1; $('aPour').value = p; vuAjout(); $('aJours').querySelector('[aria-pressed=true]')?.focus() } });
$('aDuree').addEventListener('click', e => { if (e.target.dataset.d) { touche.duree = 1; duree = +e.target.dataset.d; vuAjout() } });
$('aPhrase').addEventListener('keydown', e => { if (e.key === 'Enter' && !$('aMat').value) { e.preventDefault(); $('aMat').focus() } });
$('fAjout').addEventListener('submit', e => { e.preventDefault(); const o = { type: type(), mat: $('aMat').value.trim(), quoi: $('aQuoi').value.trim(), pour: $('aPour').value, duree }; if (!o.mat || !o.pour) return; let id = edite && edite.id;
  change(() => { if (id) Object.assign(T(id), o); else { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); E.taches.push({ id, ...o }); const J = jourE(), m = mnt(); if (!J.debut && m > min(E.regl.debut)) J.debut = arr5(m) } }); $('dAjout').close();
  const js = Object.keys(peint.C.plan.jours).filter(d => peint.C.plan.jours[d].some(x => x.t === id)).sort(); bulle(!js.length ? 'Noté, mais je n’ai pas trouvé de place.' : js.length > 1 ? `Noté ! ${js.length} petites séances, la première ${js[0] === auj() ? 'ce soir' : P.quand(js[0], auj())}.` : `Noté ! On s’y met ${js[0] === auj() ? 'ce soir' : P.quand(js[0], auj())}.`) });
$('aSuppr').addEventListener('click', () => { const id = edite.id; change(() => { E.taches = E.taches.filter(t => t.id !== id); E.seances = E.seances.filter(s => s.t !== id) }); $('dAjout').close(); toast('Supprimé.', 1) });

/* ---------- horaires, activités, vacances ---------- */
const lignes = () => [0, 1, 2, 3, 4, 5].map(i => { const c = E.cours.filter(c => c.j === i), de = c.length ? c.map(x => x.de).sort()[0] : i === 5 ? '08:00' : '08:00', a = c.length ? c.map(x => x.a).sort().pop() : i === 2 || i === 5 ? '12:00' : '17:00', o = c.length || !E.nom && i < 5; return `<div class="ligneH${o ? '' : ' non'}"><label><input type="checkbox" id="h${i}" ${o ? 'checked' : ''}>${maj(P.JOURS[i])}</label><input type="time" id="h${i}d" value="${de}" aria-label="${P.JOURS[i]}, début"><input type="time" id="h${i}f" value="${a}" aria-label="${P.JOURS[i]}, fin"></div>` }).join('');
const litH = () => { E.cours = [0, 1, 2, 3, 4, 5].filter(i => $('h' + i).checked && $(`h${i}d`).value && $(`h${i}f`).value > $(`h${i}d`).value).map(i => ({ j: i, de: $(`h${i}d`).value, a: $(`h${i}f`).value, nom: 'Cours' })) };
document.addEventListener('change', e => { if (/^h\d$/.test(e.target.id)) e.target.closest('.ligneH').classList.toggle('non', !e.target.checked) });
let acts = [];
function ouvreHeures() { acts = E.activites.map(a => ({ ...a }));
  $('fHeures').innerHTML = `<div class="haut"><h2 id="hT">Mes horaires</h2><button type="button" class="rond" data-ferme aria-label="Fermer">${ic('croix')}</button></div>${lignes()}<h3>Sport, musique, autre</h3><div id="hActs"></div><button type="button" class="lien" id="hPlus">Ajouter une activité</button><h3>Vacances</h3><label for="hVac">Les cours reprennent le <small>(vide si tu as cours)</small></label><input type="date" id="hVac" min="${auj()}" value="${H(E.vacances >= auj() ? E.vacances : '')}"><button class="btn soleil large" style="margin-top:18px">Enregistrer</button>${E.plage ? '<button type="button" class="lien" id="hOubli">Oublier l’emploi du temps importé</button>' : ''}`;
  vuActs(); if (!$('dHeures').open) $('dHeures').showModal() }
function vuActs() { $('hActs').innerHTML = acts.map((a, i) => `<div class="champs" data-a="${i}"><div class="tout"><label for="a${i}n">Nom</label><input type="text" id="a${i}n" data-k="nom" value="${H(a.nom)}" maxlength="40" placeholder="Judo"></div><div class="tout"><label for="a${i}j">Jour</label><select id="a${i}j" data-k="j">${P.JOURS.map((n, k) => `<option value="${k}" ${k === a.j ? 'selected' : ''}>${maj(n)}</option>`).join('')}</select></div><div><label for="a${i}d">De</label><input type="time" id="a${i}d" data-k="de" value="${a.de}"></div><div><label for="a${i}f">À</label><input type="time" id="a${i}f" data-k="a" value="${a.a}"></div><button type="button" class="lien tout" data-ote="${i}">Retirer</button></div>`).join('') }
$('fHeures').addEventListener('input', e => { const k = e.target.dataset.k; if (k) acts[+e.target.closest('[data-a]').dataset.a][k] = k === 'j' ? +e.target.value : e.target.value });
$('fHeures').addEventListener('click', e => { if (e.target.id === 'hPlus') { acts.push({ nom: '', j: 2, de: '18:00', a: '19:00' }); vuActs(); $(`a${acts.length - 1}n`).focus() } else if (e.target.dataset.ote) { acts.splice(+e.target.dataset.ote, 1); vuActs() } else if (e.target.id === 'hOubli') { change(() => { E.dates = {}; E.plage = null }); $('dHeures').close(); toast('Oublié.', 1) } });
$('fHeures').addEventListener('submit', e => { e.preventDefault(); change(() => { litH(); E.activites = acts.filter(a => a.nom.trim() && a.a > a.de).map(a => ({ ...a, nom: a.nom.trim() })); E.vacances = $('hVac').value }); $('dHeures').close(); toast('C’est enregistré.', 1) });

/* ---------- réglages ---------- */
const RAP = [['matin', 'Le matin', 'Ta journée en une phrase, 45 min avant les cours'], ['fin', 'Après les cours', 'Goûter, et l’heure où on s’y met'], ['travail', 'Avant de travailler', '5 min avant chaque séance'], ['sac', 'Le sac du lendemain', 'Les matières, et ce qui reste à rendre'], ['dodo', 'Le coucher', 'Un quart d’heure avant']], CH = [['semaine', 'Travail, jours d’école'], ['weekend', 'Travail, week-end'], ['debut', 'Je commence à'], ['debutWe', 'Le week-end à'], ['repas', 'Dîner'], ['sac', 'Le sac'], ['dodo', 'Dodo']];
const TEMPS = [0, 15, 30, 45, 60, 75, 90, 120, 150, 180];
function ouvreRegl() {
  $('rRappels').innerHTML = RAP.map(([k, n, d]) => `<label class="inter"><div>${n}<small>${d}</small></div><input type="checkbox" data-r="${k}" ${E.rappels[k] ? 'checked' : ''}><span></span></label>`).join('');
  $('rChamps').innerHTML = `<div class="tout"><label for="rNom">Prénom</label><input type="text" id="rNom" data-c="nom" maxlength="20" value="${H(E.nom)}"></div>` + CH.map(([k, n]) => `<div><label for="r-${k}">${n}</label>${k === 'semaine' || k === 'weekend' ? `<select id="r-${k}" data-c="${k}">${TEMPS.map(t => `<option value="${t}" ${t === E.regl[k] ? 'selected' : ''}>${t ? dure(t) : 'rien'}</option>`).join('')}</select>` : `<input type="time" id="r-${k}" data-c="${k}" value="${E.regl[k]}">`}</div>`).join('');
  etatNotif(); $('dRegl').showModal() }
$('dRegl').addEventListener('change', e => { const { r, c } = e.target.dataset, v = e.target.value; if (r) change(() => { E.rappels[r] = e.target.checked }); else if (c === 'nom') { if (v.trim()) change(() => { E.nom = v.trim() }) } else if (c && v) change(() => { E.regl[c] = c === 'semaine' || c === 'weekend' ? +v : v; if (c === 'debut' || c === 'debutWe') delete jourE().debut }) });
function etatNotif() { const p = window.Notification ? Notification.permission : 'non'; $('rNotif').hidden = p !== 'default'; $('rNotifA').textContent = p === 'granted' ? 'Notifications autorisées. Elles arrivent tant que Pandodo reste ouvert, même derrière une autre page.' : p === 'default' ? 'Elles arrivent tant que Pandodo reste ouvert, même derrière une autre page.' : p === 'denied' ? 'Les notifications sont bloquées dans ton navigateur. L’agenda, lui, sonnera quand même.' : 'Ce navigateur n’a pas de notifications ici. L’agenda, lui, sonnera.' }
$('rNotif').addEventListener('click', async () => { try { await Notification.requestPermission() } catch (e) { } etatNotif(); if (window.Notification && Notification.permission === 'granted') sonne('Coucou !', 'C’est ici que je te parlerai.') });
$('rEfface').addEventListener('click', e => { if (!e.target.dataset.sur) { e.target.dataset.sur = 1; e.target.textContent = 'Touche encore pour tout effacer'; return } delete e.target.dataset.sur; e.target.textContent = 'Tout effacer'; E = P.DEFAUT(); garde(); $('dRegl').close(); $('compagnon').hidden = true; arrive(0) });
async function agenda() {
  if (window.claude) return toast('Disponible une fois l’appli en ligne, pas dans cet aperçu.');
  const txt = P.ecrisIcs(E, auj()), f = new File([txt], 'pandodo.ics', { type: 'text/calendar' }), ios = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  if (ios && matchMedia('(display-mode:standalone)').matches && navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch (e) { } return }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = 'pandodo.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Ouvre le fichier pandodo.ics, puis « Ajouter ».') }
$('rAgenda').addEventListener('click', agenda);

/* ---------- l'arrivée ---------- */
function arrive(n) {
  const f = $('fArrivee'), pan = h => `<img class="pan" src="persos/panda${h}.webp" alt="" width="320" height="320">`; let h;
  if (n === 0) h = `<h2 id="arT">Moi, c’est Pandodo.</h2><p>Je t’aide à organiser tes journées, et je te rappelle quoi faire au bon moment.</p><label for="arNom">Et toi ?</label><input type="text" id="arNom" maxlength="20" placeholder="Ton prénom" autocomplete="given-name" required value="${H(arrive.nom || '')}">${pan('')}<div class="fin"><button class="btn soleil large">C’est moi</button></div>`;
  if (n === 1) h = `<h2 id="arT">Tes cours</h2><p style="margin-bottom:16px">Juste le début et la fin. Tu pourras affiner plus tard.</p>${lignes()}<label for="arVac">En vacances ? Les cours reprennent le</label><input type="date" id="arVac" min="${auj()}"><div class="fin"><button class="btn soleil large">Suivant</button></div>`;
  if (n === 2) h = `<h2 id="arT">Tes soirs</h2><p class="lab" id="arL">Combien de temps veux-tu travailler, un jour d’école ?</p><div class="puces" id="arT2" role="group" aria-labelledby="arL">${[15, 30, 45, 60, 90, 120].map(t => `<button type="button" data-t="${t}" aria-pressed="${t === E.regl.semaine}">${dure(t)}</button>`).join('')}</div><label for="arDeb">Tu t’y mets vers</label><input type="time" id="arDeb" value="${E.regl.debut}" required><label for="arDodo">Tu te couches vers</label><input type="time" id="arDodo" value="${E.regl.dodo}" required>${pan('-joie')}<div class="fin"><button class="btn soleil large">C’est parti</button></div>`;
  f.innerHTML = h; f.dataset.n = n; if (!$('dArrivee').open) $('dArrivee').showModal(); $('dArrivee').scrollTop = 0 }
$('dArrivee').addEventListener('cancel', e => e.preventDefault());
$('fArrivee').addEventListener('click', e => { const t = e.target.dataset.t; if (t) { E.regl.semaine = +t; $('arT2').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === e.target)) } });
$('fArrivee').addEventListener('submit', e => { e.preventDefault(); const n = +e.target.dataset.n;
  if (n === 0) { arrive.nom = $('arNom').value.trim(); if (arrive.nom) arrive(1) } else if (n === 1) { litH(); E.vacances = $('arVac').value; arrive(2) }
  else { E.regl.debut = $('arDeb').value; E.regl.dodo = $('arDodo').value > '12:00' ? $('arDodo').value : '23:59'; E.nom = arrive.nom; rattrape(); garde(); $('dArrivee').close(); va('jour'); vis(); setTimeout(() => bulle('Note ton premier devoir, je m’occupe du reste.'), 1600) } });

/* ---------- le travail ---------- */
let gong = null, verrou = null; const TIC = 10;
const CONSEIL = { controle: ['Ferme ton cahier et récite à voix haute. Ce qui bloque, c’est ça qu’il faut revoir.', 'Pose-toi des questions et réponds sans regarder. C’est plus efficace que relire.', 'Refais un exercice sans la correction, puis compare.'], devoir: ['Pose ton téléphone face contre table. Je surveille l’heure.', 'Commence par le plus dur, tant que tu es frais.', 'Lis toute la consigne avant d’écrire.'] };
function commence(n) { E.focus = { t: n.t.id, min: n.min, debut: Date.now(), acc: 0, j: auj(), de: mnt() }; garde(); ouvreFocus() }
const passe = f => (f.acc + (f.pause ? 0 : Date.now() - f.debut)) / 1000;
function ouvreFocus() { const f = E.focus, t = f && T(f.t); if (!t) { E.focus = null; return } $('focus').hidden = false; document.body.style.overflow = 'hidden'; $('foQuoi').textContent = t.quoi || (t.type === 'controle' ? 'Révisions' : 'Devoirs'); $('foT').textContent = t.mat; const l = CONSEIL[t.type]; $('foC').textContent = l[Math.floor(Math.random() * l.length)];
  $('bambou').innerHTML = '<i></i>'.repeat(TIC); actions(); tourne(); clearInterval(gong); gong = setInterval(tourne, 500); veille(); $('foB').querySelector('button').focus() }
async function veille() { try { verrou = navigator.wakeLock && await navigator.wakeLock.request('screen') } catch (e) { } }
function actions(q) { $('foB').innerHTML = q ? `<p class="seul" style="font-weight:700">${H(T(E.focus.t).mat)}, c’est terminé ?</p><button type="button" class="btn soleil" data-f="oui">Oui, fini</button><button type="button" class="btn" data-f="non">Pas encore</button>` : `<button type="button" class="btn" data-f="pause">${E.focus.pause ? 'Reprendre' : 'Pause'}</button><button type="button" class="btn soleil" data-f="fin">J’ai fini</button><button type="button" class="lien seul" data-f="quitte">Arrêter sans compter</button>` }
function tourne() { const f = E.focus; if (!f) return; const s = passe(f), r = f.min * 60 - s, a = Math.abs(r); $('foM').textContent = (r < 0 ? '+' : '') + String(Math.floor((r > 0 ? Math.ceil(a) : a) / 60)).padStart(2, '0') + ':' + String((r > 0 ? Math.ceil(a) : Math.floor(a)) % 60).padStart(2, '0');
  [...$('bambou').children].forEach((x, i) => x.classList.toggle('on', s / (f.min * 60) >= (i + 1) / TIC || i === 0)); const im = 'persos/panda' + (r <= 0 ? '-joie' : f.pause ? '' : '-effort') + '.webp'; if ($('foP').getAttribute('src') !== im) $('foP').src = im; $('foTxt').textContent = r <= 0 ? 'C’est l’heure !' : f.pause ? 'En pause' : f.parti || '';
  if (r <= 0 && !f.sonne) { f.sonne = 1; garde(); vibre([90, 60, 90]); sonne('C’est l’heure !', 'Séance finie. Viens la valider, et prends 5 minutes.') } }
function ferme() { clearInterval(gong); $('focus').hidden = true; document.body.style.overflow = ''; E.focus = null; if (verrou) { verrou.release().catch(() => { }); verrou = null } }
$('foB').addEventListener('click', e => { const k = e.target.dataset.f, f = E.focus; if (!k || !f) return; const t = T(f.t);
  if (k === 'pause') { if (f.pause) { f.debut = Date.now(); f.pause = 0 } else { f.acc += Date.now() - f.debut; f.pause = 1 } garde(); actions(); tourne(); return }
  if (k === 'quitte') { ferme(); garde(); peint(); bulle('Pas grave. On réessaie quand tu veux.'); return }
  if (k === 'fin' && t.type !== 'controle') { if (!f.pause) { f.acc += Date.now() - f.debut; f.pause = 1 } garde(); actions(1); $('foB').querySelector('button').focus(); return }
  const m = Math.max(1, Math.min(300, Math.round(passe(f) / 60))); change(() => { note(t, m, f.j, f.de); if (k === 'oui') t.fait = true; else if (k === 'non' && !P.reste(E, t)) t.duree += 15; ferme() });
  const reste = peint.C ? peint.C.fil.find(x => x.k === 'travail' && !x.fait) : null; bravo(reste ? `${dure(m)} de fait ! Pause, et on reprend à ${hm(reste.de)}.` : k === 'non' ? `${dure(m)} de fait. Je replace la suite.` : `${dure(m)} de fait. C’est fini pour ce soir !`) });
let parti = 0; document.addEventListener('visibilitychange', () => { const f = E.focus; if (document.hidden) { parti = Date.now(); return } if (f && !$('focus').hidden) { const s = (Date.now() - parti) / 1000; if (!f.pause && s > 15) { f.parti = `Te revoilà. Tu es parti ${s < 90 ? Math.round(s) + ' s' : Math.round(s / 60) + ' min'}.`; setTimeout(() => { f.parti = '' }, 9000) } veille(); tourne() } else { tic(); peint() } });
$('focus').addEventListener('keydown', e => { if (e.key !== 'Tab') return; const b = [...$('foB').querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus() });

/* ---------- les rappels ---------- */
const vibre = v => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(v) };
async function sonne(titre, txt) { if (!window.Notification || Notification.permission !== 'granted') return; const o = { body: txt, icon: 'icone-192.png', badge: 'icone-192.png', tag: 'pandodo', renotify: true, lang: 'fr' };
  try { const r = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (r) await r.showNotification(titre, o); else new Notification(titre, o) } catch (e) { } }
const cleR = (j, r) => `${j}|${r.k}|${r.k === 'travail' ? r.t + r.h : ''}`;
function duJour() { const j = auj(); return P.rappels(E, j, peint.C && peint.C.j === j ? peint.C.fil : calcule().fil) }
/* en arrivant, on ne ressort pas les rappels d'il y a des heures */
function rattrape() { const j = auj(), m = mnt(); for (const r of duJour()) if (r.h < m - 20) E.envoyes[cleR(j, r)] = 1 }
let dernierJ = auj(), dernierM = -1;
function tic() { if (!E.nom) return; const j = auj(), m = mnt(); if (j !== dernierJ) { dernierJ = j; for (const k in E.envoyes) if (k.slice(0, 10) < j) delete E.envoyes[k]; $('fil').innerHTML = ''; }
  if (m !== dernierM) { dernierM = m; CIEL.applique(); if (!document.querySelector('dialog[open]')) peint() }
  if (E.focus) return; const l = duJour().filter(r => r.h <= m && !E.envoyes[cleR(j, r)]); if (!l.length) return; for (const r of l) E.envoyes[cleR(j, r)] = 1; garde();
  const r = { ...l[l.length - 1] }; if (r.h < m - 20) return;
  if (r.k === 'travail') { const d = r.h + 5 - m; if (d < 5) r.titre = r.titre.replace(/dans 5 minutes$/, d > 0 ? `dans ${d} min` : ': c’est l’heure') } if (document.hidden) sonne('🐼 ' + r.titre, r.txt); else { bulle(r.txt, 9000, r.titre); vibre(80) } }

/* ---------- le panda ---------- */
const DIRE = { tenu: ['Hé ! Pose-moi !', 'Je vole !'], lance: ['Wouhouuu !'], secoue: ['Ça tourne…'], agrippe: ['Je tiens bon !'], pend: ['La vue est belle, d’ici.'], mange: ['Crounch, crounch.', 'C’est mon goûter. Un des goûters.'], dodo: ['Je recharge…'], reveille: ['Hein ? Déjà ?'] };
let libreA = 0, bt; function bulle(txt, ms, titre) { const b = $('coBulle'); if ($('compagnon').hidden) return; b.textContent = txt; if (titre) { const g = document.createElement('b'); g.textContent = titre; b.prepend(g) } b.classList.add('on'); clearTimeout(bt); const d = ms || 2200 + txt.length * 55; MA.parle(Math.min(4000, txt.length * 45)); bt = setTimeout(() => b.classList.remove('on'), d) }
const MA = vieMascotte($('compagnon'), $('coBtn'), $('coSvg'), { calme, occupe: () => !$('focus').hidden || !!document.querySelector('dialog[open]'), sol: () => $('sol').getBoundingClientRect().top + 14, bords: () => document.querySelectorAll('.vue.on [data-appui]'), depart: () => innerWidth * .75,
  suit: (x, y) => { const b = $('coBulle').classList; b.toggle('droite', x > innerWidth / 2); b.toggle('cote', y < 190); $('coBulle').style.setProperty('--place', Math.round(Math.max(x, innerWidth - x) - 48) + 'px') },
  dit: (q, tout) => { const l = DIRE[q], t = Date.now(); if (!l || !tout && (t < libreA || $('coBulle').classList.contains('on'))) return; if (!tout) libreA = t + 90000; bulle(l[Math.floor(Math.random() * l.length)]) } });
const vis = () => { $('compagnon').hidden = false; MA.habille('panda', 0, 1) }, bravo = txt => { MA.joie(); bulle(txt || ['Et une de moins !', 'Champion du bambou !', 'Ça, c’est fait.'][Math.floor(Math.random() * 3)]) };
$('coBtn').addEventListener('click', () => { if (MA.glisse()) return; const m = mnt(), r = duJour().find(x => x.h > m), s = situation(calcule()); bulle(s.n && s.tard ? `${s.n.t.mat}, ${dure(s.n.min)}. On y va ?` : r ? `Prochain rappel à ${hm(r.h)} : ${r.titre.replace(/ dans 5 minutes$/, '').replace(/[ !?]+$/, '').toLowerCase()}.` : 'Plus rien pour aujourd’hui. Repose-toi.') });

/* ---------- départ ---------- */
if (E.nom) { va('jour'); vis(); if (E.focus) ouvreFocus(); tic() } else arrive(0);
setInterval(tic, 10000);
if ('serviceWorker' in navigator && !window.claude && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
if (navigator.storage && navigator.storage.persist && !window.claude) navigator.storage.persist().catch(() => { });
}
