/* Pandodo : l'écran. Les calculs sont dans plan.js, le bus dans trajet.js, ce qui est partagé avec le serveur dans veille.js. */
{
const $ = i => document.getElementById(i), H = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';').replace(/(\d) (h|min)(?: (\d\d))?(?![\wé])/g, (_, a, u, b) => a + '\u00a0' + u + (b ? '\u00a0' + b : '')), ic = n => `<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const P = PLAN, { hm, dure, min, hhmm, plus } = P, CLE = 'pandodo.etat', calme = matchMedia('(prefers-reduced-motion:reduce)').matches, maj = s => s && s[0].toUpperCase() + s.slice(1), maquette = !!window.claude;
const iphone = /iP(hone|ad|od)/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1, installee = matchMedia('(display-mode:standalone)').matches || navigator.standalone === true;

/* ---------- l'état : un seul objet, sur cet appareil ---------- */
const complete = s => { const D = P.DEFAUT(); return s && s.v === 2 ? { ...D, ...s, regl: { ...D.regl, ...s.regl }, rappels: { ...D.rappels, ...s.rappels } } : D };
let E = complete(), avant = null, muet = false, jourVu = 0;
try { E = complete(JSON.parse(localStorage.getItem(CLE))) } catch (e) { }
function range() { try { localStorage.setItem(CLE, JSON.stringify(E)) } catch (e) { if (!muet) { muet = true; toast('Ce navigateur refuse de garder tes données.') } } }
let et; const garde = () => { range(); if (E.alerte) { clearTimeout(et); et = setTimeout(() => abonne(false), 1500) } }; // le serveur suit les réglages
addEventListener('storage', e => { if (e.key === CLE && e.newValue) { try { E = complete(JSON.parse(e.newValue)); peint() } catch (x) { } } });
const auj = () => P.iso(maint()), mnt = () => { const d = maint(); return d.getHours() * 60 + d.getMinutes() };
const change = f => { avant = JSON.stringify(E); f(); garde(); peint() };
let tt; function toast(txt, annule) { const t = $('toast'); t.textContent = txt; if (annule) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Annuler'; b.onclick = () => { E = JSON.parse(avant); garde(); peint(); t.classList.remove('on') }; t.append(b) } t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), annule ? 6000 : 4000) }
const ouvre = d => { if (!d.open) d.showModal(); d.scrollTop = 0 }, fermer = `<button type="button" class="rond" data-ferme aria-label="Fermer">${ic('croix')}</button>`;
addEventListener('click', e => { const f = e.target.closest('[data-ferme]'); if (f) f.closest('dialog').close(); else if (e.target.nodeName === 'DIALOG' && !e.target.classList.contains('plein')) e.target.close() });

/* ---------- l'écran ---------- */
const DESSIN = {};
const pose = (id, html) => { if (DESSIN[id] !== html) { DESSIN[id] = html; $(id).innerHTML = html } }; // ne redessine que ce qui change
function peint() {
  if (!E.pret) return; const j = auj(), m = mnt(), s = P.suite(E, j, m), r = s.route, d = P.jourDe(j); $('date').textContent = maj(P.JOURS[P.sem(j)]) + ' ' + d.getDate() + ' ' + P.MOIS[d.getMonth()];
  $('phare').className = 'carte phare' + (['pars', 'route'].includes(s.etat) ? '' : ' calme');
  pose('phare', (r && r.souci ? `<p class="souci${r.grave ? '' : ' doux'}">${H(r.souci)}</p>` : '') + `<p class="quand">${H(s.quand)}</p><h2${s.titre.length > 17 ? ' class="long"' : ''}>${H(s.titre)}</h2><p class="plus">${H(s.plus)}</p>`
    + (r && r.infos && r.infos.length ? `<p class="infos">${r.infos.map(H).join('<br>')}</p>` : '') + (r && r.autre ? `<p class="autre">Sinon : ${H(r.autre)}.</p>` : '') + (s.etat === 'note' ? `<div class="rangee"><button type="button" class="btn encre" data-fait="${H(s.id)}">C’est fait</button></div>` : '') + (s.apres.length ? `<p class="apres">${s.apres.map(H).join('<br>')}</p>` : ''));
  pose('nouveau', (E.nouveau || []).filter(x => x.j >= j).slice(0, 3).map((x, i) => `<div class="neuf"><b>${H(maj(P.quand(x.j, j)))}, ça change</b><p>${H(x.txt)}</p><button type="button" class="lien" data-vu="${H(x.j)}">J’ai vu</button></div>`).join(''));
  pose('etat', etatDuDirect(j, m)); peintJour(j, m);
}
/* ce qu'on sait, et depuis quand : jamais un horaire vieux présenté comme du direct */
function etatDuDirect(j, m) {
  const t = +maint(), o = [], h = x => { const d = new Date(x); return hm(d.getHours() * 60 + d.getMinutes()) };
  if (E.bus) { const c = P.coursDu(E, j)[0], J = c && min(c.de) > m ? j : plus(j, 1), r = E.routes[J], k = P.coursDu(E, J)[0]; if (k) { const pres = J === j && min(k.de) - P.allerDu(E, j) - m < 90;
    if (!r || !r.maj) o.push(r ? `Je n’arrive pas à joindre les horaires de bus. Je compte ${dure(E.regl.trajet)} de trajet.` : 'Je regarde les bus…'); else if (!r.dep) o.push(`Pas de bus trouvé. Je compte ${dure(E.regl.trajet)} de trajet.`);
    else if (pres && t - r.maj > 12 * 6e4) o.push(`Pas de nouvelles du bus depuis ${h(r.maj)}.`); else if (pres) o.push(r.direct ? `Bus en direct, vérifié à ${h(r.maj)}.` : 'Horaires prévus : ce réseau ne donne pas le direct.');
    o.push('<a href="https://transitous.org/sources/" target="_blank" rel="noopener">Transitous, © OpenStreetMap</a>') } }
  if (E.lien && E.maj && t - E.maj > 6 * 36e5) o.push(`Emploi du temps pas relu depuis ${t - E.maj > 864e5 ? dure(1440 * Math.floor((t - E.maj) / 864e5)).replace(/^(\d+) h$/, (_, x) => x / 24 + ' j') : h(E.maj)}.`);
  if (E.lien && E.vide) o.push('Le calendrier relu est vide : je garde l’ancien.');
  return o.join(' ');
}
const ligne = (x, m) => { const p = m !== null && x.a <= m && x.k !== 'dodo', la = m !== null && x.de <= m && m < x.a, d = [x.a > x.de && x.k !== 'prep' ? 'jusqu’à ' + hm(x.a) : '', x.ou, x.souci].filter(Boolean).join(' · '), b = `<b>${H(x.nom)}</b>${d ? `<small>${H(d)}</small>` : ''}`, i = x.k === 'activite' ? E.activites.indexOf(x.ref) : -1;
  return `<li class="k-${x.k}${p ? ' passe' : ''}${la ? ' la' : ''}"><time datetime="${hhmm(x.de)}">${hm(x.de)}</time><i></i>${i >= 0 ? `<button type="button" class="ouvre" data-act="${i}">${b}</button>` : `<div>${b}</div>`}${x.k === 'note' ? `<button type="button" class="coche" data-fait="${H(x.id)}" aria-pressed="${!!x.fait}" aria-label="${H(x.nom)} : fait"><span>${ic('check')}</span></button>` : ''}</li>` };
function peintJour(j, m) { const v = plus(j, jourVu); $('jNom').textContent = P.quand(v, j) + (jourVu > 1 && jourVu < 7 ? ' ' + P.jourDe(v).getDate() : ''); $('jAv').style.visibility = jourVu ? '' : 'hidden'; const L = P.lettre(E, v); if (L && P.coursDu(E, v).length) $('jNom').textContent += `, semaine ${L}`; pose('fil', P.journee(E, v).filter(x => E.rappels[x.k] !== false || x.k === 'libre').map(x => ligne(x, jourVu ? null : m)).join('')) }
$('jAv').addEventListener('click', () => { jourVu = Math.max(0, jourVu - 1); peint() }); $('jAp').addEventListener('click', () => { jourVu = Math.min(60, jourVu + 1); peint() });
$('nouveau').addEventListener('click', e => { const b = e.target.closest('[data-vu]'); if (b) { E.nouveau = E.nouveau.filter(x => x.j !== b.dataset.vu); garde(); peint() } });
document.querySelector('main').addEventListener('click', e => { const f = e.target.closest('[data-fait]'), a = e.target.closest('[data-act]'); if (f) { change(() => { const n = E.notes.find(n => n.id === f.dataset.fait); if (n) n.fait = !n.fait }); toast('Noté.', true) } else if (a) ouvreAjout(+a.dataset.act) });

/* ---------- ajouter : une phrase suffit ---------- */
let edite = -1; const min5 = (id, nom, v) => `<div><p class="lab" id="${id}L">${nom}</p><div class="minutes" role="group" aria-labelledby="${id}L"><button type="button" data-pas="-5" data-sur="${id}" aria-label="Moins">–</button><output id="${id}" data-v="${v}">${dure(v)}</output><button type="button" data-pas="5" data-sur="${id}" aria-label="Plus">+</button></div></div>`, val = id => +$(id).dataset.v;
addEventListener('click', e => { const b = e.target.closest('[data-pas]'); if (!b) return; const o = $(b.dataset.sur), v = Math.max(0, Math.min(180, +o.dataset.v + +b.dataset.pas)); o.dataset.v = v; o.textContent = dure(v) });
function ouvreAjout(i = -1) { edite = i; const a = E.activites[i], der = E.activites[E.activites.length - 1];
  $('fAjout').innerHTML = `<div class="haut"><h2 id="aT">${a ? 'Modifier' : 'Ajouter'}</h2>${fermer}</div>` + (a ? '' : `<label for="aPhrase">Dis-le comme tu le dirais</label><input type="text" id="aPhrase" maxlength="140" enterkeyhint="done" placeholder="Judo le mardi de 18h à 19h30">`)
    + `<div id="aSuite"${a ? '' : ' hidden'}><label for="aNom">Quoi</label><input type="text" id="aNom" maxlength="60"><div class="champs"><div class="tout"><label for="aJour">Quand</label><select id="aJour">${P.JOURS.map((j, k) => `<option value="${k}">Tous les ${j}s</option>`).join('')}<option value="date">Une seule fois</option></select></div><div class="tout" id="aDateB"><label for="aDate">Le</label><input type="date" id="aDate"></div><div><label for="aDe">De</label><input type="time" id="aDe"></div><div><label for="aA">À <small>(vide : simple rappel)</small></label><input type="time" id="aA"></div></div>
    <div class="champs" id="aTemps">${min5('aTrajet', 'Trajet', a ? a.trajet : der ? der.trajet : 15)}${min5('aPrep', 'Se préparer', a ? a.prep : der ? der.prep : 10)}</div></div><p class="erreur" id="aErr" hidden></p><button class="btn soleil large" style="margin-top:18px">${a ? 'Enregistrer' : 'Ajouter'}</button>${a ? '<button type="button" class="lien" id="aSuppr">Supprimer</button>' : ''}`;
  const vu = () => { $('aDateB').hidden = $('aJour').value !== 'date'; $('aTemps').hidden = !$('aA').value }; $('aJour').onchange = vu; $('aA').oninput = vu;
  const met = (nom, j, date, de, fin) => { $('aNom').value = nom; $('aJour').value = date ? 'date' : j; $('aDate').value = date || auj(); $('aDate').min = auj(); $('aDe').value = de; $('aA').value = fin; vu() };
  if (a) { met(a.nom, a.j, a.date, a.de, a.a); $('aSuppr').onclick = () => { change(() => E.activites.splice(edite, 1)); $('dAjout').close(); toast('Supprimé.', true) } }
  else $('aPhrase').oninput = e => { const v = e.target.value.trim(); $('aSuite').hidden = !v; $('aErr').hidden = true; if (!v) return; const c = P.comprend(v, auj()); met(c.nom, c.date ? P.sem(c.date) : 0, c.chaque ? '' : c.date || auj(), c.de, c.a) };
  ouvre($('dAjout')); if (!a) $('aPhrase').focus() }
$('goAjout').addEventListener('click', () => ouvreAjout());
$('fAjout').addEventListener('submit', e => { e.preventDefault(); const nom = $('aNom').value.trim(), une = $('aJour').value === 'date', date = $('aDate').value, de = $('aDe').value, a = $('aA').value, err = !nom ? 'Il manque le nom.' : !de ? 'Il manque l’heure.' : une && !date ? 'Il manque la date.' : a && min(a) <= min(de) ? 'La fin est avant le début.' : !a && !une ? 'Il manque l’heure de fin.' : '';
  if (err) { $('aErr').textContent = err; $('aErr').hidden = false; $('aSuite').hidden = false; return }
  change(() => { if (a) { const x = { nom, de, a, trajet: val('aTrajet'), prep: val('aPrep'), ...(une ? { date } : { j: +$('aJour').value }) }; if (edite >= 0) E.activites[edite] = x; else E.activites.push(x) } else { if (edite >= 0) E.activites.splice(edite, 1); E.notes = E.notes.filter(n => n.j >= auj()); E.notes.push({ id: Date.now().toString(36), txt: nom, j: date, h: de, fait: false }) } }); $('dAjout').close(); MA.joie(); toast(edite >= 0 ? 'Modifié.' : 'Ajouté.', true) });

/* ---------- l'emploi du temps : lien, photo ou à la main ---------- */
const fA = $('fArrivee'), dA = $('dArrivee'), retour = q => `<button type="button" class="rond" data-va="${q}" aria-label="Retour">${ic('gauche')}</button>`;
function va(q, erreur) {
  const pre = E.pret, er = erreur ? `<p class="erreur" role="alert">${H(erreur)}</p>` : '';
  const haut = (t, r) => `<div class="haut">${r ? retour(r) : pre ? '<span></span>' : ''}${pre ? fermer : ''}</div><h2 id="arT">${t}</h2>`;
  fA.innerHTML = {
    source: () => haut(pre ? 'Ton emploi du temps' : 'Où est ton emploi du temps ?') + (pre ? '' : '<p>Je te dirai quand partir.</p>') + `<div class="choix"><button type="button" data-va="lien">${ic('lien')}<span><b>École Directe ou Pronote</b><small>Se met à jour tout seul</small></span></button><button type="button" id="cPhoto">${ic('photo')}<span><b>Une photo</b><small>Ou une capture d’écran</small></span></button><button type="button" id="cMain">${ic('main')}<span><b>À la main</b><small>Juste tes heures</small></span></button></div>${iphone && !installee && !pre && !maquette ? '<p class="aide">Sur iPhone, commence par « Partager », puis « Sur l’écran d’accueil », et ouvre Pandodo depuis là. Sinon il ne pourra pas te prévenir.</p>' : ''}${er}<img class="pan" src="persos/panda-joie.webp" alt="" width="320" height="320">`,
    lien: () => haut('Colle ton lien', 'source') + `<ol class="etapes"><li>Ouvre École Directe ou Pronote, puis ton emploi du temps.</li><li>Cherche l’icône de partage ou d’export (« iCal »), et copie le lien.</li><li>Colle-le ici.</li></ol><label for="lUrl">Le lien</label><input type="text" id="lUrl" inputmode="url" autocapitalize="off" spellcheck="false" maxlength="800" placeholder="https://…" value="${H(E.lien)}">${er}<p class="aide">Jamais ton mot de passe. Le lien passe par le serveur de Pandodo pour être lu. Pas de lien chez toi ? Ton établissement ne l’a peut-être pas activé : prends une photo.</p><div class="fin"><button class="btn soleil large">Connecter</button><button type="button" class="lien" id="cIcs">J’ai un fichier .ics</button></div>`,
    trajet: () => haut('Tu y vas comment ?', pre ? '' : 'source') + `<div class="choix"><button type="button" data-va="bus">${ic('bus')}<span><b>Bus, métro, train</b><small>Je surveille les retards</small></span></button><button type="button" data-va="temps">${ic('pieds')}<span><b>À pied, vélo, voiture</b><small>Toujours le même temps</small></span></button></div>${er}`,
    bus: () => haut('Tes deux arrêts', 'trajet') + ['de', 'vers'].map(k => { const x = lieux[k]; return `<label for="b${k}">${k === 'de' ? 'Près de chez toi' : 'Ton collège ou lycée'}</label><input type="text" id="b${k}" data-lieu="${k}" maxlength="80" placeholder="${k === 'de' ? 'Un arrêt et ta ville' : 'Son nom et la ville'}" value="${H(x ? x.nom : '')}"><div class="trouve" id="b${k}T"></div>` }).join('') + `${er}<p class="aide">Choisis un arrêt plutôt que ton adresse : ces deux endroits partent chez Transitous, qui calcule les trajets.</p><div class="fin"><button class="btn soleil large">Continuer</button></div>`,
    temps: () => haut('Combien de temps ?', 'trajet') + min5('tTrajet', 'De la maison aux cours', E.regl.trajet) + '<div class="fin"><button class="btn soleil large">Continuer</button></div>',
    prep: () => haut('Et pour te préparer ?', 'trajet') + min5('tPrep', 'Du réveil à la porte', E.regl.prep) + '<div class="fin"><button class="btn soleil large">C’est bon</button></div>',
    alerte: () => haut('Je peux te prévenir ?') + `<p>Même quand Pandodo est fermé.</p>${iphone && !installee ? '<p class="aide">Sur iPhone : « Partager », « Sur l’écran d’accueil », puis ouvre Pandodo depuis là et recommence ici.</p>' : ''}${er}<p class="aide">Pour ça, ton emploi du temps, tes activités et tes arrêts sont copiés sur le serveur de Pandodo, sans ton nom. Tu peux arrêter quand tu veux : la copie est effacée.</p><img class="pan" src="persos/panda.webp" alt="" width="320" height="320"><div class="fin"><button class="btn soleil large">Oui, préviens-moi</button><button type="button" class="lien" id="cNon">Pas maintenant</button></div>`,
  }[q]();
  fA.dataset.q = q; ouvre(dA);
}
let lieux = { de: null, vers: null }; const commence = q => { lieux = { de: E.bus && E.bus.de, vers: E.bus && E.bus.vers }; va(q) };
/* après chaque étape : la suivante à l'arrivée, ou retour à l'écran */
function apres(q) { if (E.pret) { dA.close(); garde(); peint(); rafraichis(true); return toast('C’est enregistré.') } if (q === 'edt') return va('trajet'); if (q === 'trajet') return va('prep'); fini(); if ('PushManager' in window || iphone) va('alerte') ; else dA.close() }
function fini() { E.pret = true; VEILLE.dus(E, maint(), 0); garde(); peint(); vis(); rafraichis(true) }
dA.addEventListener('cancel', e => { if (!E.pret) e.preventDefault() });
fA.addEventListener('click', e => { const v = e.target.closest('[data-va]'), b = e.target.closest('button'); if (v) return va(v.dataset.va); if (!b) return; if (b.id === 'cPhoto') $('ficPhoto').click(); if (b.id === 'cMain') ouvreEdt(E.cours.length ? E.cours : [0, 1, 2, 3, 4].map(j => ({ j, de: '08:00', a: '17:00', nom: 'Cours' })), E.cours.length ? 'Ton emploi du temps' : 'Tes heures', E.cours.length ? '' : 'Le début et la fin suffisent. Change ce qui n’est pas bon.'); if (b.id === 'cIcs') $('ficIcs').click(); if (b.id === 'cNon') dA.close();
  if (b.dataset.lx) { const [k, i] = b.dataset.lx.split(':'); lieux[k] = trouves[k][+i]; $('b' + k).value = lieux[k].nom; $('b' + k + 'T').innerHTML = '' } });
let trouves = { de: [], vers: [] }, ct;
fA.addEventListener('input', e => { const k = e.target.dataset.lieu; if (!k) return; lieux[k] = null; clearTimeout(ct); const t = e.target.value.trim(), z = $('b' + k + 'T'); if (t.length < 4) return z.innerHTML = ''; ct = setTimeout(async () => { let l; try { l = await TRAJET.cherche(t) } catch (x) { l = null } if (!z.isConnected || $('b' + k).value.trim() !== t) return; trouves[k] = l || []; z.innerHTML = l === null ? `<p class="aide">${maquette ? 'La recherche marchera une fois l’appli en ligne. Pour l’aperçu, choisis « À pied ».' : 'Je n’arrive pas à chercher. Tu as du réseau ?'}</p>` : l.length ? l.map((x, i) => `<button type="button" data-lx="${k}:${i}">${H(x.nom)}<small>${H([x.arret ? 'Arrêt' : '', x.ville].filter(Boolean).join(', '))}</small></button>`).join('') : '<p class="aide">Rien trouvé. Essaie avec le nom de la ville.</p>' }, 450) });
fA.addEventListener('submit', async e => { e.preventDefault(); const q = fA.dataset.q, b = fA.querySelector('.btn'); if (b.disabled) return;
  if (q === 'lien') { const u = $('lUrl').value.trim(); if (!/^(https|webcals?):\/\/\S+\.\S+/i.test(u)) return va('lien', 'Ce n’est pas un lien entier. Il commence par https:// ou webcal://.'); b.disabled = true; b.textContent = 'Je lis…'; const r = await relis(u); if (r.erreur) { E.lien = E.lien || ''; va('lien', r.erreur); $('lUrl').value = u; return } E.cours = []; toast(r.n ? `Connecté : ${r.n} cours trouvés.` : 'Connecté. Aucun cours pour l’instant, c’est normal pendant les vacances.'); return apres('edt') }
  if (q === 'bus') { if (!lieux.de || !lieux.vers) return $(lieux.de ? 'bvers' : 'bde').focus(), toast('Choisis l’endroit dans la liste.'); E.bus = { de: { p: lieux.de.p, nom: lieux.de.nom }, vers: { p: lieux.vers.p, nom: lieux.vers.nom }, marge: 5 }; E.routes = {}; return apres('trajet') }
  if (q === 'temps') { E.regl.trajet = val('tTrajet'); E.bus = null; E.routes = {}; return apres('trajet') }
  if (q === 'prep') { E.regl.prep = val('tPrep'); return apres('prep') }
  if (q === 'alerte') { b.disabled = true; b.textContent = 'Un instant…'; const x = await abonne(true); if (x) return va('alerte', x); dA.close(); toast('C’est réglé, je te préviendrai.') } });

/* relire le lien par le serveur (un navigateur n'a pas le droit de le lire lui-même) */
const POURQUOI = { adresse: 'Ce lien n’est pas valable.', introuvable: 'Ce site n’existe pas. Vérifie le lien.', ferme: 'Le lien ne marche plus. Recopie-le depuis ton emploi du temps.', 'pas un emploi du temps': 'Ce lien ouvre une page, pas un emploi du temps. Il faut celui de l’export iCal.' };
async function demande(url, o) { return fetch(url, { ...o, headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(15000) }) }
async function relis(url) {
  let r, t; try { r = await demande('api/edt', { method: 'POST', body: JSON.stringify({ url }) }); t = await r.text() } catch (e) { return { erreur: maquette ? 'Ça marchera une fois l’appli en ligne. En attendant, essaie la photo.' : 'Pas de réponse. Tu as du réseau ?' } }
  if (!r.ok || !t.startsWith('BEGIN:VCALENDAR')) { let x = ''; try { x = JSON.parse(t).erreur } catch (e) { } return { erreur: POURQUOI[x] || (r.status === 400 ? 'École Directe ou Pronote ne répond pas. Réessaie plus tard.' : 'Ça marchera une fois l’appli en ligne. En attendant, essaie la photo.') } }
  if (E.lien !== url) { E.lien = url; E.dates = {}; E.plage = null } VEILLE.emploi(E, t, maint()); return { n: P.lisIcs(t).n };
}
$('ficIcs').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const r = P.lisIcs(f.size < 5e6 ? await f.text() : ''); if (!r.n) return va('lien', 'Je ne vois aucun cours dans ce fichier.'); E.dates = r.dates; E.plage = r.plage; E.lien = ''; E.maj = +maint(); apres('edt') });
$('ficPhoto').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const lire = t => { fA.innerHTML = `<div class="attente"><img src="persos/panda.webp" alt="" width="320" height="320"><h2 id="arT">${H(t)}</h2><p>La photo reste sur ton appareil.</p></div>` }; fA.dataset.q = 'photo'; ouvre(dA); let r; lire('Je prépare mes lunettes…'); try { r = await PHOTO.lis(f, lire) } catch (x) { r = { cours: [], raison: 'La lecture n’a pas marché sur ce navigateur.' } } PHOTO.ferme();
  if (!r.cours.length) return va('source', r.raison + ' Essaie bien à plat, avec les jours et les heures visibles, ou à la main.'); ouvreEdt(r.cours, 'C’est bien ça ?', `J’ai lu ${r.cours.length} cours. Vérifie surtout le premier et le dernier de chaque jour.`) });

/* vérifier et corriger, jour par jour */
let L = [], ab = false;
function ouvreEdt(cours, titre, aide) { L = cours.map(c => ({ s: '', ou: '', ...c })); ab = L.some(c => c.s); $('fEdt').dataset.t = titre; $('fEdt').dataset.a = aide; vuEdt(); ouvre($('dEdt')) }
function vuEdt() { const js = [0, 1, 2, 3, 4, 5], Lt = E.semA ? P.lettre(E, auj()) : 'A';
  $('fEdt').innerHTML = `<div class="haut"><h2 id="eT">${H($('fEdt').dataset.t)}</h2>${fermer}</div><p>${H($('fEdt').dataset.a)}</p>` + js.map(j => { const l = L.map((c, i) => [c, i]).filter(([c]) => c.j === j).sort((a, b) => min(a[0].de) - min(b[0].de)); return `<div class="cj"><h3>${P.JOURS[j]}</h3>${l.map(([c, i]) => `<div class="cr" data-i="${i}"><input type="time" data-c="de" aria-label="Début" value="${H(c.de)}"><input type="time" data-c="a" aria-label="Fin" value="${H(c.a)}"><button type="button" class="rond" data-ote="${i}" aria-label="Enlever ${H(c.nom)}">${ic('croix')}</button><input type="text" class="n" data-c="nom" maxlength="60" aria-label="Matière" value="${H(c.nom)}">${ab ? `<select class="ab" data-c="s" aria-label="Quelles semaines">${[['', 'Toutes les semaines'], ['A', 'Semaines A'], ['B', 'Semaines B']].map(([v, t]) => `<option value="${v}"${c.s === v ? ' selected' : ''}>${t}</option>`).join('')}</select>` : ''}</div>`).join('')}<button type="button" class="lien" data-plus="${j}">${l.length ? 'Ajouter un cours' : 'Pas cours. Ajouter ?'}</button></div>` }).join('')
    + `<label class="inter"><b>Semaines A et B</b><input type="checkbox" id="eAB"${ab ? ' checked' : ''}><span></span></label>${ab ? `<label for="eCette">Cette semaine</label><select id="eCette"><option value="A">Semaine A</option><option value="B"${Lt === 'B' ? ' selected' : ''}>Semaine B</option></select>` : ''}<p class="erreur" id="eErr" hidden></p><div class="barre"><button class="btn soleil large">C’est bon</button></div>` }
$('fEdt').addEventListener('input', e => { const r = e.target.closest('.cr'); if (r) L[+r.dataset.i][e.target.dataset.c] = e.target.value; else if (e.target.id === 'eAB') { ab = e.target.checked; if (!ab) L.forEach(c => c.s = ''); vuEdt(); $('eAB').focus() } });
$('fEdt').addEventListener('click', e => { const o = e.target.closest('[data-ote]'), p = e.target.closest('[data-plus]'); if (o) { L.splice(+o.dataset.ote, 1); vuEdt() } if (p) { const j = +p.dataset.plus, d = L.filter(c => c.j === j).sort((a, b) => min(b.a) - min(a.a))[0], h = d ? Math.min(min(d.a), 1320) : 480; L.push({ j, de: hhmm(h), a: hhmm(h + 60), nom: 'Cours', ou: '', s: '' }); vuEdt(); $('fEdt').querySelector(`[data-i="${L.length - 1}"] input`).focus() } });
$('fEdt').addEventListener('submit', e => { e.preventDefault(); const f = L.find(c => !c.de || !c.a || min(c.a) <= min(c.de)), er = !L.length ? 'Il faut au moins un cours.' : f ? `${maj(P.JOURS[f.j])}, ${f.nom || 'un cours'} : la fin est avant le début.` : ''; if (er) { $('eErr').textContent = er; $('eErr').hidden = false; $('eErr').scrollIntoView({ block: 'center' }); return }
  const la = P.lundi(auj()); E.semA = ab ? $('eCette').value === 'A' ? la : plus(la, -7) : ''; E.cours = L.map(c => ({ ...c, nom: c.nom.trim() || 'Cours' })); E.dates = {}; E.plage = null; E.lien = ''; E.nouveau = []; $('dEdt').close(); apres('edt') });

/* ---------- les alertes, appli fermée ---------- */
const oct = s => Uint8Array.from(atob((s + '==='.slice((s.length + 3) % 4)).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function abonne(neuf) { // rend '' ou ce qui a coincé
  if (maquette) return 'Ça marchera une fois l’appli en ligne.'; if (!('serviceWorker' in navigator) || !('PushManager' in window)) return iphone && !installee ? 'Ajoute d’abord Pandodo à ton écran d’accueil.' : 'Ce navigateur ne sait pas prévenir une fois fermé. Essaie avec Chrome, ou l’agenda dans les réglages.';
  try {
    if (neuf) { const p = await Notification.requestPermission(); if (p !== 'granted') return 'Les notifications sont bloquées. Autorise-les pour ce site dans ton navigateur, puis réessaie.' }
    let reg = await navigator.serviceWorker.getRegistration(); if (!reg) reg = await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
    if (!sub) { if (!neuf && Notification.permission !== 'granted') { E.alerte = false; range(); return '' } const r = await demande('api/alerte'); if (!r.ok) return 'Ça marchera une fois l’appli en ligne.'; sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: oct((await r.json()).cle) }) }
    const { cours, activites, notes, vacances, semA, lien, maj: m, bus, regl, rappels, dates, plage } = E, r = await demande('api/alerte', { method: 'POST', body: JSON.stringify({ sub: sub.toJSON(), tz: Intl.DateTimeFormat().resolvedOptions().timeZone, etat: { cours, activites, notes, vacances, semA, lien, maj: m, bus, regl, rappels, dates, plage } }) });
    if (!r.ok) { let x = ''; try { x = (await r.json()).erreur } catch (e) { } return x === 'complet' ? 'Il n’y a plus de place pour l’instant.' : 'Le serveur ne répond pas. Réessaie plus tard.' } E.alerte = true; E.vuServeur = +maint(); range(); return '';
  } catch (e) { return 'Ça n’a pas marché. Réessaie dans un moment.' }
}
async function desabonne() { E.alerte = false; range(); try { const reg = await navigator.serviceWorker.getRegistration(), s = reg && await reg.pushManager.getSubscription(); if (s) { const r = await demande('api/alerte', { method: 'DELETE', body: JSON.stringify({ endpoint: s.endpoint }) }); await s.unsubscribe(); if (!r.ok) throw 0 } return true } catch (e) { return false } }

/* ---------- réglages ---------- */
const RAPPELS = [['reveil', 'Debout'], ['depart', 'Départ pour les cours'], ['activite', 'Activités'], ['libre', 'Temps libre'], ['sac', 'Sac pour demain'], ['dodo', 'Dodo']];
function ouvreRegl() { const src = E.lien ? ['Connecté par lien', E.maj ? 'relu ' + P.quand(P.iso(new Date(E.maj)), auj()).replace('en retard', 'il y a plus d’un jour') : ''] : E.plage ? ['Fichier importé', 'jusqu’au ' + P.jourDe(E.plage[1]).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })] : [`${E.cours.length} cours par semaine`, ''];
  $('dRegl').innerHTML = `<div class="haut"><h2 id="rT">Réglages</h2>${fermer}</div>
  <button type="button" class="rl" data-r="source"><span><b>Emploi du temps</b><small>${H(src.filter(Boolean).join(', '))}</small></span><span>Changer</span></button>${E.cours.length ? '<button type="button" class="rl" data-r="edt"><span><b>Corriger un cours</b></span><span>Ouvrir</span></button>' : ''}
  <button type="button" class="rl" data-r="trajet"><span><b>Trajet</b><small>${H(E.bus ? E.bus.de.nom + ' → ' + E.bus.vers.nom : dure(E.regl.trajet))}</small></span><span>Changer</span></button>
  ${E.activites.map((a, i) => `<button type="button" class="rl" data-r="act" data-i="${i}"><span><b>${H(a.nom)}</b><small>${a.date ? P.quand(a.date, auj()) : 'le ' + P.JOURS[a.j]}, ${hm(min(a.de))}</small></span><span>Modifier</span></button>`).join('')}
  ${min5('rPrep', 'Du réveil à la porte', E.regl.prep)}
  <h3>Me prévenir</h3><label class="inter"><span class="x"><b>Même appli fermée</b></span><input type="checkbox" id="rAlerte"${E.alerte ? ' checked' : ''}><span></span></label><p class="erreur" id="rErr" hidden></p>
  ${RAPPELS.map(([k, t]) => `<label class="inter"><span class="x">${t}</span><input type="checkbox" data-rap="${k}"${E.rappels[k] ? ' checked' : ''}><span></span></label>`).join('')}
  <div class="champs"><div><label for="rSac">Sac à</label><input type="time" id="rSac" data-h="sac" value="${E.regl.sac}"></div><div><label for="rDodo">Dodo à</label><input type="time" id="rDodo" data-h="dodo" value="${E.regl.dodo}"></div></div>
  <label for="rVac">Vacances jusqu’au <small>(jour de la reprise)</small></label><input type="date" id="rVac" min="${auj()}" value="${H(E.vacances >= auj() ? E.vacances : '')}">
  <h3>Mes données</h3><button type="button" class="lien" id="rAgenda">Mettre les rappels dans mon agenda</button><p class="mention">${E.alerte ? 'Une copie sans ton nom est sur le serveur de Pandodo, pour te prévenir. Elle s’efface si tu coupes les alertes, ou après 60 jours sans ouvrir l’appli.' : 'Tout est gardé sur cet appareil.'} ${E.bus ? 'Tes deux arrêts partent chez Transitous pour calculer le trajet.' : ''} Pas de compte, pas de publicité, pas de mesure d’audience.</p><button type="button" class="lien" id="rEfface">Tout effacer</button>`;
  ouvre($('dRegl')) }
$('goRegl').addEventListener('click', () => { if (E.pret) ouvreRegl() });
$('dRegl').addEventListener('close', () => { const o = $('rPrep'); if (o && val('rPrep') !== E.regl.prep) { E.regl.prep = val('rPrep'); garde(); peint() } });
$('dRegl').addEventListener('change', async e => { const t = e.target; if (t.dataset.rap) { E.rappels[t.dataset.rap] = t.checked; garde(); peint() } if (t.dataset.h && t.value) { E.regl[t.dataset.h] = t.value; garde(); peint() } if (t.id === 'rVac') { E.vacances = t.value; garde(); peint(); rafraichis(true) }
  if (t.id === 'rAlerte') { t.disabled = true; $('rErr').hidden = true; const x = t.checked ? await abonne(true) : await desabonne() ? '' : 'Alertes coupées ici. Le serveur n’a pas répondu : la copie s’effacera au prochain envoi.'; t.disabled = false; t.checked = !!E.alerte; if (x) { $('rErr').textContent = x; $('rErr').hidden = false } } });
$('dRegl').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = b.dataset.r; if (r) { $('dRegl').close(); if (r === 'act') ouvreAjout(+b.dataset.i); else if (r === 'edt') ouvreEdt(E.cours, 'Ton emploi du temps', ''); else commence(r) } if (b.id === 'rAgenda') agenda();
  if (b.id === 'rEfface') { if (!b.dataset.sur) { b.dataset.sur = 1; b.textContent = 'Touche encore pour tout effacer'; return } const f = () => { E = P.DEFAUT(); range(); location.reload() }; E.alerte ? desabonne().then(f) : f() } });
async function agenda() { const t = P.ecrisIcs(E, auj(), mnt()), f = new File([t], 'pandodo.ics', { type: 'text/calendar' }); try { if (iphone && navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f] }) } catch (e) { if (e.name === 'AbortError') return } const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = 'pandodo.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Ouvre le fichier pour l’ajouter. Il vaut 4 semaines, heures fixes.') }

/* ---------- le temps qui passe ---------- */
const vibre = v => { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(v) };
async function sonne(titre, txt) { if (!window.Notification || Notification.permission !== 'granted') return; const o = { body: txt, icon: 'icone-192.png', badge: 'icone-192.png', tag: 'pandodo', renotify: true, lang: 'fr' }; try { const r = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration(); if (r) await r.showNotification(titre, o); else new Notification(titre, o) } catch (e) { } }
const annonce = r => { if (document.hidden) { if (!E.alerte) sonne('🐼 ' + r.titre, r.txt) } else { bulle(r.txt, 9000, r.titre); vibre(80) } };
let occupe = false, dernierM = -1, essaiLien = 0;
async function rafraichis(force) { // relire l'emploi du temps (15 min) et regarder le bus (trajet.js dit quand)
  if (occupe || !E.pret) return; occupe = true; try {
    const t = +maint(); if (E.lien && !maquette && (force || t - Math.max(E.maj, essaiLien) > 15 * 6e4)) { essaiLien = t; const u = E.lien, r = await relis(u); if (!r.erreur) garde() }
    const a = E.bus && await VEILLE.bus(E, maint()); if (E.bus) range(); if (a) annonce(a); peint();
  } finally { occupe = false } }
function tic() { if (!E.pret) return; const m = mnt(); if (m !== dernierM) { dernierM = m; CIEL.applique(); peint() } if (!dA.open) { const l = VEILLE.dus(E, maint(), 20); if (l.length) { range(); annonce(l[l.length - 1]) } } rafraichis() }
document.addEventListener('visibilitychange', () => { if (!document.hidden) tic() }); addEventListener('online', () => rafraichis(true));

/* ---------- le panda ---------- */
const DIRE = { tenu: ['Hé ! Pose-moi !', 'Je vole !'], lance: ['Wouhouuu !'], secoue: ['Ça tourne…'], agrippe: ['Je tiens bon !'], pend: ['La vue est belle, d’ici.'], mange: ['Crounch, crounch.', 'C’est mon goûter. Un des goûters.'], dodo: ['Je recharge…'], reveille: ['Hein ? Déjà ?'] };
let libreA = 0, bt; function bulle(txt, ms, titre) { const b = $('coBulle'); if ($('compagnon').hidden) return; b.textContent = txt; if (titre) { const g = document.createElement('b'); g.textContent = titre; b.prepend(g) } b.classList.add('on'); clearTimeout(bt); const d = ms || 2200 + txt.length * 55; MA.parle(Math.min(4000, txt.length * 45)); bt = setTimeout(() => b.classList.remove('on'), d) }
const MA = vieMascotte($('compagnon'), $('coBtn'), $('coSvg'), { calme, occupe: () => !!document.querySelector('dialog[open]'), sol: () => $('sol').getBoundingClientRect().top + 14, bords: () => [] /* il reste sur l'herbe : rien d'important n'est caché */, depart: () => innerWidth * .75,
  suit: (x, y) => { const b = $('coBulle').classList; b.toggle('droite', x > innerWidth / 2); b.toggle('cote', y < 190); $('coBulle').style.setProperty('--place', Math.round(Math.max(x, innerWidth - x) - 48) + 'px') },
  dit: (q, tout) => { const l = DIRE[q], t = Date.now(); if (!l || !tout && (t < libreA || $('coBulle').classList.contains('on'))) return; if (!tout) libreA = t + 90000; bulle(l[Math.floor(Math.random() * l.length)]) } });
const vis = () => { $('compagnon').hidden = false; MA.habille('panda', 0, 1) };
$('coBtn').addEventListener('click', () => { if (MA.glisse()) return; const s = P.suite(E, auj(), mnt()); bulle(s.etat === 'rien' ? 'Rien de prévu. Repose-toi.' : `${s.titre}. ${s.plus}`) });

/* ---------- départ ---------- */
if ('serviceWorker' in navigator && !maquette && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
if (navigator.storage && navigator.storage.persist && !maquette) navigator.storage.persist().catch(() => { });
if (E.pret) { peint(); vis(); tic(); if (E.alerte && +maint() - (E.vuServeur || 0) > 864e5) abonne(false) } else va('source');
setInterval(tic, 10000);
}
