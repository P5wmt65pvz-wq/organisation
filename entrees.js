/* Entrer sans passer par l'accueil : raccourcis de l'icône, « Partager » depuis une autre appli, fichier ouvert avec Pandodo. Et le chiffre sur l'icône, et le passage à une nouvelle version. */
{
const { $, P, toast, PLUS, onglet, segment, auj } = APP;

/* une photo, c'est un emploi du temps à lire ; un .ics aussi. Rien n'est remplacé avant qu'il ait dit oui */
function ouvreFichier(f) { if (/calendar/.test(f.type) || /\.ics$/i.test(f.name)) return APP.lisIcsF(f); if (/^image\//.test(f.type)) return APP.lisPhoto(f); toast('Je sais lire une photo ou un fichier .ics.') }
/* un lien de l'appli s'ouvre, un lien d'emploi du temps se connecte, une phrase devient un devoir à noter */
function ouvreTexte(t) { const u = (/https?:\/\/\S+|webcals?:\/\/\S+/i.exec(t) || [''])[0]; let l = null; try { l = u && new URL(u) } catch (e) { } if (l && l.origin === location.origin && l.hash) { location.hash = l.hash; return location.reload() }
  if (u) { APP.commence('lien'); return APP.connecte(t) } if (t.trim() && APP.E.pret) { APP.versFaire(); $('fTxt').value = t.trim().replace(/\s+/g, ' ').slice(0, 200) } }
async function recu() { let f, t; try { const c = await caches.open('pandodo-recu'); f = await c.match('fichier'); t = await c.match('texte'); await caches.delete('pandodo-recu') } catch (e) { } if (f) return ouvreFichier(new File([await f.blob()], decodeURIComponent(f.headers.get('x-nom') || ''), { type: f.headers.get('content-type') || '' })); if (t) ouvreTexte(await t.text()) }
const VA = { cours: () => onglet('cours'), devoir: () => APP.versFaire(), notes: () => { onglet('notes'); segment('t', 'notes') }, nuit: () => APP.chevet() }, q = new URLSearchParams(location.search), va = q.get('va');
if (va) { q.delete('va'); history.replaceState(null, '', location.pathname + (String(q) && '?' + q) + location.hash); if (va === 'recu') recu(); else if (Object.hasOwn(VA, va) && APP.E.pret) setTimeout(VA[va], 60) }
if (window.launchQueue) launchQueue.setConsumer(async p => { if (p.files && p.files[0]) ouvreFichier(await p.files[0].getFile()) });

/* le chiffre sur l'icône : seulement si les rappels appli fermée sont allumés, sinon il resterait faux jusqu'à la prochaine ouverture */
const chiffre = () => { if (!navigator.setAppBadge) return; const n = APP.E.alerte ? P.aRendre(APP.E, auj()) : 0; (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => { }) }; PLUS.peint.push(chiffre); chiffre();

/* une nouvelle version est prête : on y passe quand l'appli n'est plus à l'écran et que rien n'est ouvert */
if ('serviceWorker' in navigator && !APP.maquette) { let neuf = false; const avant = navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { neuf = !!avant }); document.addEventListener('visibilitychange', () => { if (document.hidden && neuf && !document.querySelector('dialog[open]')) location.reload() }) }
}
