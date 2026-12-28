/* Emporter son Pandodo : tout tient dans l'adresse, après le « # », la partie que le navigateur n'envoie jamais au serveur.
   - iPhone, iPad, Mac : l'appli posée sur l'écran d'accueil a sa propre mémoire, séparée de Safari (WebKit, bogue 181849 ; Apple, support 104996). Sans rien faire, elle s'ouvrirait vide.
     On recharge donc la page avec « ?installe » : un manifeste sans adresse de départ (installe.webmanifest) et ses affaires dans l'adresse. Safari retient l'adresse de la page, et l'icône s'ouvre avec tout dedans.
   - Dans Instagram, TikTok, Snapchat… : rien ne s'installe et rien ne prévient. On le dit, et on donne de quoi sortir sans rien perdre.
   Si l'icône s'ouvre vide quand même : « Copier mon Pandodo » d'un côté, « Coller » de l'autre. */
{
const { $, H, P, ic, toast, PLUS, auj, iphone, installee, maquette, b64, flux, oct, fermer } = APP, PG = window.PAGES, UA = navigator.userAgent;
const mac = /Macintosh/.test(UA) && !navigator.maxTouchPoints && /Version\/[\d.]+ Safari\//.test(UA), separe = iphone || mac, LONG = 40000, REPRIS = 'pandodo.repris';
/* les applis qui ouvrent les liens chez elles (repérage d'après inapp-spy, licence MIT). Une appli installée n'a pas « Safari » dans son nom non plus : on l'écarte d'abord */
const CHEZ = [['Instagram', /\bInstagram/i], ['TikTok', /musical_ly|Bytedance/i], ['Snapchat', /Snapchat/i], ['Facebook', /\bFB[\w_]+\/|\bFacebook/i], ['WhatsApp', /\b(WAiOS|WA4A)\//i], ['X', /\bTwitter/i]];
const chez = maquette || installee ? '' : (CHEZ.find(x => x[1].test(UA)) || [/(iPhone|iPod|iPad)(?!.*Safari\/)|Android.*wv\)/.test(UA) ? 'une autre appli' : ''])[0], nav = iphone ? 'Safari' : 'ton navigateur';

/* ---------- mettre dans l'adresse, relire ---------- */
const plein = () => APP.E.pret && !APP.E.demo, texte = sans => { const E = { ...APP.E }; for (const k of sans) delete E[k]; return COPIE.ecris({ nom: PROFILS.moi().nom, le: auj(), etat: E, lumiere: localStorage.getItem('pandodo.lumiere') || '' }) };
async function serre(sans = []) { const u = new TextEncoder().encode(texte(sans)); if (window.CompressionStream) try { return 'z' + b64(await flux(u, new CompressionStream('deflate-raw'))) } catch (e) { } return 'j' + b64(u) }
/* trop long pour une icône : les fiches restent, et on le dit */
async function pourIcone() { const r = await serre(); return r.length < LONG ? [r, ''] : [await serre(['fiches']), 'fiches'] }
/* relire sans se laisser gonfler : au-delà de 4 Mo dépliés, on arrête */
async function deplie(u) { const r = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), l = []; let n = 0; for (; ;) { const { done, value } = await r.read(); if (done) return new Blob(l).text(); if ((n += value.length) > 4e6) { r.cancel(); throw Error('trop gros') } l.push(value) } }
async function relis(r) { try { const u = oct(r.slice(1)); return COPIE.lis(r[0] === 'z' ? await deplie(u) : new TextDecoder().decode(u)) } catch (e) { return null } }
const marque = r => { let h = 2166136261; for (let i = 0; i < r.length; i++) h = Math.imul(h ^ r.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + r.length }, q = new URLSearchParams(location.search), pour = q.has('installe'); q.delete('installe'); const propre = location.pathname + (String(q) && '?' + q);

/* ---------- une adresse avec un Pandodo dedans ---------- */
async function arrive(boot) {
  const h = location.hash; if (!h.startsWith('#reprise=')) { if (boot && pour) { if (installee && !plein()) APP.page('reprise'); else if (!installee) etapes(''); history.replaceState(null, '', propre + h) } return }
  const r = h.slice(9), bon = /^[zj][\w-]{20,400000}$/.test(r);
  /* toujours dans Safari, chez soi : on montre comment faire, et l'adresse reste en place le temps de toucher « Partager » */
  if (boot && pour && !installee && separe && plein()) { const [n, manque] = await pourIcone(); if (n !== r && !sessionStorage.getItem('pandodo.pose')) { sessionStorage.setItem('pandodo.pose', '1'); history.replaceState(null, '', location.pathname + location.search + '#reprise=' + n); return location.reload() } sessionStorage.removeItem('pandodo.pose'); return etapes(manque, true) }
  history.replaceState(null, '', propre); const deja = localStorage.getItem(REPRIS) === marque(r); if (boot && installee && (plein() || deja)) return; // l'icône rouvre toujours la même adresse : elle ne sert qu'une fois
  const c = bon && await relis(r); if (!c) return installee && !plein() ? APP.page('reprise', 'Je n’ai pas réussi à lire tes affaires.') : toast('Ce lien est abîmé. Recopie-le en entier.');
  if (installee && !plein()) { localStorage.setItem(REPRIS, marque(r)); sessionStorage.setItem('pandodo.suite', '1'); return APP.repose(c.etat, {}, c.lumiere, 'Tout a suivi.') }
  APP.montreCopie(c) }
addEventListener('hashchange', () => arrive(false));

/* ---------- l'écran d'accueil ---------- */
let propose = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); propose = e });
const liste = l => `<ol class="etapes">${l.map(x => `<li><span>${x}</span></li>`).join('')}</ol>`, secours = () => `<details class="moi"><summary>L’icône s’ouvre vide ?</summary><p>Copie ton Pandodo ici. Puis, dans l’appli, touche <b>Je l’ai déjà rempli</b>.</p><button type="button" class="btn large creux" data-copiemoi>Copier mon Pandodo</button></details>`;
function etapes(manque, suit) { const E = APP.E, reste = [manque && 'tes fiches', E.style.fond === 'photo' && 'ta photo de fond', E.reveil.musique && 'ta musique'].filter(Boolean);
  montre(mac ? 'Dans ton Dock' : 'Sur ton écran d’accueil', liste(iphone ? ['Touche <b>Partager</b>, le carré avec une flèche. Tu ne le vois pas ? Touche d’abord les <b>trois points</b>.', 'Choisis <b>Sur l’écran d’accueil</b>. Si tu vois <b>Ouvrir comme web app</b>, laisse-le activé, puis touche <b>Ajouter</b>.', 'Ouvre-moi depuis la nouvelle icône : c’est là que je pourrai te prévenir.'] : mac ? ['Dans la barre tout en haut de l’écran, ouvre le menu <b>Fichier</b>.', 'Choisis <b>Ajouter au Dock</b>, puis <b>Ajouter</b>. Il faut macOS 14 ou plus récent.', 'Ouvre-moi depuis le Dock.'] : ['Ouvre le menu de ton navigateur, souvent <b>⋮</b> en haut à droite.', 'Choisis <b>Installer</b> ou <b>Ajouter à l’écran d’accueil</b>.', 'Ouvre-moi depuis ma nouvelle icône.'])
    + (suit ? `<p class="aide">Tout ce que tu as rempli suit${reste.length ? `, sauf ${reste.join(' et ').replace(' et ', reste.length > 2 ? ', ' : ' et ')}` : ''}.${PROFILS.tous().length > 1 ? ' Seulement ton profil : pour les autres, enregistre leur copie.' : ''}</p>${secours()}` : ''), 'J’ai compris') }
const montre = (titre, corps, bouton) => { $('dClasse').innerHTML = `<div class="haut"><h2 id="cT">${titre}</h2>${fermer}</div>${corps}<button type="button" class="btn large" data-ferme>${bouton}</button>`; APP.ouvre($('dClasse')) };
$('dClasse').addEventListener('close', () => { if (location.hash.startsWith('#reprise=')) history.replaceState(null, '', propre) });
/* on ne peut pas s'installer depuis une autre appli : il faut d'abord en sortir */
const sors = () => { $('dClasse').innerHTML = `<div class="haut"><h2 id="cT">Ouvre-moi dans ${nav}</h2>${fermer}</div><p>Tu es dans ${H(chez)}. D’ici, je ne peux ni te prévenir, ni aller sur ton écran d’accueil.</p>${liste([`Touche <b>Copier</b>, juste en dessous.`, `Ouvre <b>${iphone ? 'Safari' : 'Chrome, ou ton navigateur'}</b>.`, `Colle dans la barre d’adresse${plein() ? ' : tout ce que tu as rempli est dedans' : ''}.`])}<button type="button" class="btn large" data-copiemoi>Copier</button><p class="aide">Ou bien : les trois points de ${H(chez === 'une autre appli' ? 'l’appli' : chez)}, puis « Ouvrir dans le navigateur ».${plein() ? ' Mais là, il faudra tout remplir de nouveau.' : ''}</p>`; APP.ouvre($('dClasse')) };
APP.installe = PLUS.installe = async () => { if (chez) return sors(); if (propose) { const p = propose; propose = null; return p.prompt() } if (!separe || maquette || !plein()) return etapes(''); const [r] = await pourIcone(); location.replace(location.pathname + '?' + new URLSearchParams([...q, ['installe', '']]).toString().replace(/=(?=&|$)/, '') + '#reprise=' + r) };
/* copier : son Pandodo entier s'il est rempli, sinon juste l'adresse */
async function copie() { const u = location.origin + location.pathname + (plein() ? '#reprise=' + await serre() : ''), oui = () => toast(plein() && !chez ? 'Copié. Va dans l’appli et touche « Coller ».' : `Copié. Colle-le dans ${nav}.`); try { await navigator.clipboard.writeText(u); return oui() } catch (e) { } const t = document.createElement('textarea'); t.value = u; t.className = 'sr'; t.readOnly = true; $('dClasse').append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (ok) oui(); else toast('Ton navigateur refuse de copier.') }
$('dClasse').addEventListener('click', e => { if (e.target.closest('[data-copiemoi]')) copie() });
addEventListener('click', e => { if (e.target.closest('[data-sors]')) APP.installe() });

/* ---------- la première page ---------- */
PG.reprise = { titre: 'Je l’ai déjà rempli', corps: a => `${a ? `<p class="erreur" role="alert">${H(a)}</p>` : ''}<p>Sur ${iphone ? 'iPhone' : 'Mac'}, cette appli et ${iphone ? 'ton navigateur' : 'Safari'} ne partagent pas leur mémoire. Je fais passer tes affaires de l’un à l’autre :</p>${liste([`Ouvre Pandodo dans <b>${iphone ? 'le navigateur' : 'Safari'}</b>, là où tu l’as rempli.`, 'Va dans <b>Réglages</b>, <b>Mettre sur mon écran d’accueil</b>, <b>L’icône s’ouvre vide ?</b>, puis <b>Copier mon Pandodo</b>.', 'Reviens ici et touche <b>Coller</b>.'])}<button type="button" class="btn large" data-recois>Coller</button>` };
PLUS.depuis = () => chez ? `<div class="carte chez"><p><b>Tu es dans ${H(chez)}.</b> D’ici, je ne pourrai pas te prévenir.</p><button type="button" class="btn large creux" data-sors>M’ouvrir dans ${nav}</button></div>` : installee && separe ? '<button type="button" class="btn large creux deja" data-page="reprise">Je l’ai déjà rempli</button>' : '';
if (!APP.E.pret && $('dArrivee').open && $('fArrivee').dataset.q === 'source' && PLUS.depuis()) APP.va('source');
/* l'appli vient d'être posée et remplie : c'est le moment de demander si elle peut prévenir */
if (sessionStorage.getItem('pandodo.suite')) { sessionStorage.removeItem('pandodo.suite'); if (plein() && !APP.E.alerte) setTimeout(() => { if (!document.querySelector('dialog[open]')) APP.commence('alerte') }, 1800) }
APP.separe = separe; APP.chez = chez; arrive(true);
}
