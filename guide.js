/* Se repérer : demander quelque chose au panda, tout ce qu'il sait faire, la visite qui montre du doigt, et la boîte à idées. */
{
const { $, H, P, ic, past, toast, change, PLUS, onglet, segment, maquette, auj, mnt, maj, installee, iphone, calme } = APP, PG = window.PAGES, plat = DEMANDE.plat;

/* ---------- ce que Pandodo sait faire. [icône, couleur, titre, explication, ouvre, mots en plus, depuis quand]
   Une nouveauté = une date ici : elle porte « Nouveau » pour ceux qui étaient là avant. ---------- */
const travail = q => () => { onglet('notes'); segment('t', q) }, panda = q => () => { APP.sP = q; if (APP.vue === 'panda') APP.peintPanda(); else onglet('panda'); APP.vis() }, page = (n, arg) => ({ page: n, arg }), regl = ou => () => APP.ouvreRegl(ou), N1 = '2026-12-27', N2 = '2026-12-28', N3 = '2026-12-29';
const FONCTIONS = [
  ['Partir à l’heure', [
    ['maison', 'vert', 'L’heure où tu pars', 'Trajet, préparation, bus en retard et cours annulés déjà comptés', () => onglet('accueil'), 'depart partir bus trajet retard'],
    ['montre', 'rose', 'Régler mon matin', 'Temps pour te préparer, trajet, avance', () => APP.ouvreMatin(), 'preparation trajet velo marche avance bus car'],
    ['cadenas', 'orange', 'Le portail a ses heures', 'Arriver avant qu’il ferme, ou juste quand il ouvre', () => APP.ouvreMatin('mPort'), 'portail grille porte fermeture ouverture retard surveillant', N2],
    ['bus', 'bleu', 'Mes bus changent selon le jour', 'Un car à heures fixes, avec d’autres horaires le mercredi', () => APP.commence('fixe'), 'car scolaire horaire mercredi samedi ligne arret', N3],
    ['lien', 'bleu', 'Skolengo : par capture d’écran', 'Une image de ta semaine, et tes cours sont là', () => APP.commence('source'), 'skolengo ent capture photo emploi du temps', N3],
    ['jauge', 'violet', 'Des notes en couleurs', 'Pour les collèges sans notes sur 20', travail('notes'), 'competence niveau acquis insuffisant fragile satisfaisant couleur', N3],
    ['maison', 'violet', 'Deux maisons', 'Une semaine sur deux ou certains jours, et un jour échangé', page('reveil', 'deux'), 'parent parents garde alternee papa maman mere pere separes', N2],
    ['reveil', 'rose', 'Le réveil', 'Il suit tes cours : prof absent, tu dors plus', page('reveil'), 'sonnerie alarme lever mission'],
    ['jours', 'violet', 'Couper des réveils', 'Un matin ou plusieurs, d’un doigt. Le reste ne bouge pas', page('reveil', 'main'), 'desactiver enlever eteindre grasse matinee vacances jour sauf', N2],
    ['cloche', 'violet', 'Me réveiller avec ma musique', 'Un MP3 de ton téléphone, et tu choisis où il commence', page('reveil', 'son'), 'son chanson mp3 sonnerie morceau playlist', N1],
    ['lune', 'violet', 'Le mode nuit', 'Ton téléphone devient un réveil de chevet', () => APP.chevet(), 'veille dormir horloge nuit'],
    ['lune', 'bleu', 'Dormir assez', 'L’heure du dodo suit celle de ton réveil', page('reveil', 'auto'), 'sommeil coucher fatigue nuit heures', N1],
    ['eclaircie', 'bleu', 'La météo du trajet', 'Quoi mettre, et partir plus tôt quand ça glisse', page('meteo'), 'temps pluie neige gel verglas parapluie manteau froid chaud temperature vent orage ville', N1],
    ['cloche', 'orange', 'Les rappels', 'Départ, sac, dodo, devoirs, météo : tu choisis', page('rappels'), 'notification alerte prevenir sac'],
    ['cadenas', 'gris', 'Silence à l’école', 'Rien ne sonne entre ton premier et ton dernier cours', page('rappels'), 'telephone interdit confisque portable vibreur notification muet', N1],
    ['balle', 'orange', 'Ajouter une activité', 'Sport, musique, sortie : le trajet est compté', () => APP.ouvreAjout(), 'foot danse club entrainement rendez-vous'],
  ]],
  ['Mes cours', [
    ['jours', 'bleu', 'Ma semaine', 'Salles, pauses, cours annulés. Glisse pour changer de jour', () => onglet('cours'), 'emploi du temps edt planning salle'],
    ['jours', 'orange', 'Aller à une date', 'Tout le mois, avec tes contrôles et tes vacances', page('mois'), 'calendrier jour agenda', N1],
    ['photo', 'violet', 'Mon fond d’écran', 'Ton emploi du temps sur l’écran verrouillé', page('mur'), 'widget image verrouille wallpaper', N1],
    ['imprime', 'orange', 'Ma semaine sur papier', 'Une feuille pour le mur, ou des cartes pour la trousse', page('papier'), 'imprimer imprimante feuille carte pdf telephone interdit salle', N1],
    ['croix', 'orange', 'Un cours qui n’a pas lieu', 'Touche-le dans ta journée : ton heure suit', () => onglet('cours'), 'annule absent prof sauter sauf', N1],
    ['cadenas', 'violet', 'Cacher un cours', 'L’option ou le groupe des autres ne compte plus', page('caches'), 'masquer enlever option groupe langue', N1],
    ['tourne', 'vert', 'Relire maintenant', 'Ou tire l’écran vers le bas', async () => toast(await APP.relire()), 'actualiser rafraichir recharger synchroniser mettre a jour', N1],
    ['lien', 'bleu', 'Mettre mon emploi du temps', 'Lien École Directe ou Pronote, photo, QR code, à la main', () => APP.commence('source'), 'connecter connexion identifiant mot de passe importer ent ical photo'],
    ['main', 'violet', 'Corriger un cours', 'Horaires, salles, semaines A et B', () => APP.ouvreEdt(), 'modifier changer supprimer quinzaine'],
    ['soleil', 'orange', 'Les vacances', 'Ta zone, les jours fériés, ta reprise', regl('zone'), 'ferie zone academie pont stage'],
  ]],
  ['Mon travail', [
    ['check', 'vert', 'Noter un devoir', 'Écris « Exercice 12 pour jeudi », je comprends', () => APP.versFaire(), 'controle exercice a faire agenda interro'],
    ['jauge', 'rose', 'Mes notes et ma moyenne', 'Ta moyenne, ton objectif, et la note qu’il te faut', travail('notes'), 'brevet bac mention coefficient simuler'],
    ['livre', 'violet', 'Mes fiches', 'Elles reviennent juste avant que tu les oublies', travail('fiches'), 'reviser flashcards apprendre memoriser vocabulaire'],
    ['envoi', 'violet', 'Échanger des fiches', 'Un lien, et ton pote a le paquet', travail('fiches'), 'partager paquet envoyer'],
    ['balle', 'vert', 'La traversée', 'Un jeu de calcul, ou avec tes fiches. Chaque erreur est expliquée', page('jeu'), 'jouer jeu maths calcul mental record explication'],
    ['sac', 'orange', 'Rattraper une absence', 'La liste des cours ratés, et tu coches', page('absences'), 'absent malade retard copier'],
    ['message', 'bleu', 'Des messages tout prêts', 'À un prof, à la vie scolaire, à un pote', page('messages'), 'mail mot excuse stage lettre'],
    ['montre', 'orange', 'Je m’y mets', 'Un chrono par devoir, et le temps que prendra ta soirée', page('bosse'), 'chronometre minuteur duree temps devoirs concentration pomodoro', N1],
    ['diplome', 'rose', 'Avenir', 'Brevet, bac, Parcoursup : les dates officielles, et je te préviens', page('avenir'), 'examen parcoursup orientation convocation cap master bourse resultats', N1],
    ['jours', 'rose', 'Un jour d’épreuve', 'Bac blanc, oral, partiels : réveil et départ suivent', page('epreuve'), 'examen brevet blanc concours convocation controle commun', N1],
    ['copie', 'bleu', 'Mes vœux', 'Mes formations, mes notes, et la date pour répondre', page('avenir'), 'parcoursup voeux formation ecole portes ouvertes proposition', N1],
    ['loupe', 'bleu', 'Chercher une formation', 'Celles de Parcoursup, avec leur taux d’accès officiel', page('formations'), 'parcoursup taux acces bts but licence prepa ecole orientation voeux superieur place', N1],
    ['couverts', 'vert', 'La cantine', 'Le menu en photo, et tes jours', page('cantine'), 'menu manger midi self'],
    ['couverts', 'orange', 'Le resto U', 'Le menu du Crous, jour par jour, pour les étudiants', page('resto'), 'restaurant universitaire crous menu manger midi repas euro izly etudiant ru', N1],
  ]],
  ['Mon panda', [
    ['panda', 'vert', 'Habiller le panda', 'Bonnet, lunettes, sac : tout est à toi', panda('panda'), 'tenue vetement garde-robe chapeau'],
    ['goutte', 'violet', 'Mon style', 'Couleurs, fonds, écritures, ta photo', panda('style'), 'theme couleur fond police sombre clair personnaliser'],
    ['bambou', 'vert', 'Mes matins', 'Ton mois, ta série, ton record', panda('matins'), 'serie streak record calendrier'],
    ['photo', 'rose', 'Ma carte du mois', 'Une image de tes matins à l’heure, à envoyer', page('carteM', 0), 'partager image story recap', N1],
    ['jauge', 'violet', 'Mon bilan du mois', 'Matins, travail, notes : tes chiffres à toi', page('bilan', 0), 'statistiques recap resume', N1],
  ]],
  ['Avec mes potes', [
    ['potes', 'bleu', 'Comparer nos emplois du temps', 'Qui est libre, quand, et dans quelle salle', () => onglet('potes'), 'amis libre pause ensemble'],
    ['flamme', 'orange', 'La série à deux', 'Elle monte quand vous partez tous les deux à l’heure', () => onglet('potes'), 'flamme serie ami defi', N1],
    ['photo', 'rose', 'La photo du matin', 'Six cadres, et ton panda pour cacher ta tête', page('photo'), 'selfie camera cadre story', N1],
    ['bambou', 'vert', 'Un défi à plusieurs', 'Une semaine, de deux à huit, trois façons de jouer', page('defi'), 'challenge groupe tour bambou jouer', N1],
    ['jauge', 'violet', 'Devine ma note', 'Tes potes répondent, puis tu montres. Ou pas.', page('devine'), 'controle pari jeu deviner', N1],
    ['lien', 'bleu', 'J’ai reçu un lien', 'Un emploi du temps, des fiches, une série ou un défi', page('recu'), 'coller recevoir', N1],
  ]],
  ['Sur cet appareil', [
    ['potes', 'bleu', 'Plusieurs profils', 'Ton frère, ta sœur et toi, chacun le sien', page('profils'), 'compte famille changer utilisateur', N1],
    ['copie', 'vert', 'Garder une copie', 'Pour changer de téléphone sans rien perdre', page('copie'), 'sauvegarde restaurer exporter transferer', N1],
    ['maison', 'violet', 'Sur mon écran d’accueil', 'Une vraie icône, et elle s’ouvre même sans réseau', () => APP.installe(), 'installer icone application raccourci hors connexion', N1],
    ['envoi', 'violet', 'Partager vers Pandodo', 'Sur Android, une fois installé : une photo, un lien ou un devoir', () => APP.commence('source'), 'envoyer autre appli capture fichier', N1],
    ['jours', 'orange', 'Dans mon agenda', 'Mes départs dans le calendrier du téléphone', () => APP.agenda(), 'calendrier google apple exporter'],
    ['message', 'orange', 'Une idée, un souci ?', 'Écris-moi, sans compte', page('idee'), 'bug probleme aide contact signaler', N1],
  ]],
];
/* E.vuNeuf = le jour où il a regardé pour la dernière fois (ou commencé : qui arrive n'a rien manqué). vuA le garde le temps de la lecture. */
let vuA = APP.E.vuNeuf || ''; const plates = FONCTIONS.flatMap(([, l]) => l), neuve = f => !APP.E.demo && !!f[6] && f[6] > vuA; PLUS.neuf = () => APP.E.pret && !APP.E.demo && plates.some(f => f[6] && f[6] > (APP.E.vuNeuf || ''));
const ligneF = (f, i) => `<button type="button" class="rl" data-f="${i}">${past(f[0], f[1])}<span><b>${H(f[2])}${neuve(f) ? ' <em class="neuf">Nouveau</em>' : ''}</b><small>${H(f[3])}</small></span>${ic('droite')}</button>`;
const tout = () => { let i = 0; return FONCTIONS.map(([t, l]) => `<p class="titre">${t}</p><div class="groupe">${l.map(f => ligneF(f, i++)).join('')}</div>`).join('') };
/* la réponse d'abord, puis les fonctions qui portent ce mot */
let trouve = []; function resultats(v) { trouve = DEMANDE.reponds(APP.E, auj(), mnt(), v, APP.noms, PLUS.ciel(), PLUS.repas()); const q = plat(v).split(/\s+/).filter(m => m.length > 2 || /^\d/.test(m) || v.trim().length < 3), f = plates.map((f, i) => [f, i, q.filter(m => plat(f[2]).includes(m)).length * 3 + q.filter(m => (plat(f[3]) + ' ' + (f[5] || '')).includes(m)).length]).filter(x => x[2]).sort((a, b) => b[2] - a[2]).slice(0, 5);
  return (trouve.length ? `<div class="groupe reponse">${trouve.map((r, i) => `<button type="button" class="rl" data-rep="${i}">${past(r.i, r.c)}<span><b>${H(r.t)}</b><small>${H(r.x)}</small></span>${ic('droite')}</button>`).join('')}</div>` : '') + (f.length ? `<p class="titre">Dans Pandodo</p><div class="groupe">${f.map(x => ligneF(x[0], x[1])).join('')}</div>` : '') || `<div class="repos"><img src="${persoImg('panda')}" alt="" width="320" height="320"><b>Je ne sais pas</b><small>Essaie une matière, un jour, un pote ou « vacances ».</small></div>` }
const ESSAIE = () => { const n = APP.noms; return [n[0] || 'Maths', 'Demain', 'Je finis quand ?', 'Vacances', ...(APP.E.potes[0] ? [APP.E.potes[0].nom] : [])] };
let demandeV = '';
PG.tout = { titre: 'Demande-moi', corps: a => `<label class="cherche">${ic('loupe')}<span class="sr">Ta question</span><input type="text" id="tqQ"${a === 'ecris' ? ' autofocus' : ''} maxlength="80" autocomplete="off" enterkeyhint="search" placeholder="Maths, demain, réveil…" value="${H(demandeV)}"></label><div class="puces" id="tqP" role="group" aria-label="Exemples">${ESSAIE().map(x => `<button type="button" data-essaie="${H(x)}">${H(x)}</button>`).join('')}</div><div id="tqL" aria-live="polite">${demandeV.trim() ? resultats(demandeV) : tout()}</div>`,
  apres(d, a) { if (a === 'ecris' && !demandeV) $('tqQ').focus({ preventScroll: true }); if (APP.E.vuNeuf !== auj() && APP.E.pret) { APP.E.vuNeuf = auj(); APP.range(); signale() } },
  tape(e) { if (e.target.id === 'tqQ') { demandeV = e.target.value; $('tqL').innerHTML = demandeV.trim() ? resultats(demandeV) : tout() } },
  clic(e, b) { const z = b.dataset; if (z.essaie) { demandeV = z.essaie; $('tqQ').value = demandeV; $('tqL').innerHTML = resultats(demandeV); return } if (z.f !== undefined) return ouvre(plates[+z.f][4]); if (z.rep !== undefined) { const v = trouve[+z.rep].va; ouvre(v[0] === 'page' ? page(v[1], v[2]) : () => VERS[v[0]](v[1])) } },
  ferme() { vuA = APP.E.vuNeuf || '' } };
const VERS = { accueil: () => onglet('accueil'), cours: j => { if (APP.vue !== 'cours') onglet('cours'); APP.jour(j) }, travail: q => travail(q)(), regl: ou => APP.ouvreRegl(ou), pote: i => { onglet('potes'); APP.ouvrePote(i) }, fiche: i => { travail('fiches')(); APP.ouvrePaquet(i) } };
/* une page s'ouvre par-dessus : « retour » ramène ici. Un onglet demande de fermer. */
function ouvre(f) { if (f.page) return APP.page(f.page, f.arg); demandeV = ''; $('dPage').close(); if ($('dRegl').open) $('dRegl').close(); f() }
const signale = () => $('goRegl').toggleAttribute('data-neuf', PLUS.neuf()); PLUS.peint.push(signale);

/* ---------- la visite : le vrai écran, et un projecteur sur ce dont on parle ---------- */
/* [onglet, ce qu'on éclaire, titre, texte, le geste à essayer, ce qu'il touche vraiment] */
const ETAPES = [
  ['accueil', '#phare', 'L’heure où tu pars', 'Tout est déjà compté : trajet, préparation, bus en retard.'],
  ['accueil', '#pourquoi', 'D’où elle vient', 'Quand tu voudras changer un temps, touche sa ligne.'],
  ['accueil', '.onglets [data-onglet=cours]', 'Tes onglets', 'Cours, travail, panda, potes : tout est rangé en bas.', 'Vas-y, touche l’onglet éclairé.', '.onglets [data-onglet=cours]'],
  ['cours', '#jours', 'Tes cours', 'Un cours annulé est barré, et ton heure change toute seule.', 'Vas-y, touche un jour.', '#jours button'],
  ['notes', '#p-notes>.segment', 'Ton travail', 'Devoirs, notes, fiches, et tout ce qui simplifie l’école.', 'Vas-y, touche « Notes ».', '#p-notes>.segment button'],
  ['panda', '#p-panda .scene', 'Ton panda', 'Ses habits sont déjà à toi. Ses couleurs se gagnent en partant à l’heure.', 'Vas-y, touche-le : il se change.', '#p-panda [data-hasard]'],
  ['potes', '#p-potes .btn.large', 'Tes potes', 'Envoie-leur ton emploi du temps : je trouve quand vous êtes libres.'],
  ['accueil', '#goTout', 'Demande-moi', '« Je finis quand ? », « maths », « vacances »… Et juste à côté, tes réglages.']];
const dV = $('tour'); let ici = 0, tenueV = null, bravo = 0;
/* le trou se pose autour de ce dont on parle ; la bulle dessous, sinon dessus, sinon en bas */
function cadre() { const x = document.querySelector(ETAPES[ici][1]), b = dV.querySelector('.dit'); if (!dV.open || !x || !b) return; const r = x.getBoundingClientRect(), h = innerHeight, w = innerWidth, y = Math.max(6, r.top - 8), z = Math.min(h - 6, r.bottom + 8), g = Math.max(6, r.left - 8), d = Math.min(w - 6, r.right + 8), n = b.offsetHeight, dessous = z + 14 + n < h - 8, dessus = y - 14 - n > 8;
  Object.assign(dV.querySelector('.trou').style, { left: g + 'px', top: y + 'px', width: Math.max(0, d - g) + 'px', height: Math.max(0, z - y) + 'px' }); b.style.top = (dessous ? z + 14 : dessus ? y - 14 - n : Math.max(8, h - n - 12)) + 'px'; b.style.left = Math.max(12, Math.min(w - b.offsetWidth - 12, (g + d - b.offsetWidth) / 2)) + 'px' }
function visite(n) { const t = ETAPES[n]; if (!t) return dV.close(); document.documentElement.dataset.montre = 1; if (t[0] === 'panda') APP.sP = 'panda'; if (APP.vue !== t[0]) onglet(t[0]); const x = document.querySelector(t[1]); if (!x || !x.offsetHeight) return visite(n + 1); ici = n; clearTimeout(bravo); bravo = 0; const der = n === ETAPES.length - 1;
  if (!dV.open) { tenueV = { ...APP.E.tenue }; dV.innerHTML = `<div class="trou"></div><div class="dit"><img src="${persoImg('panda', 'joie')}" alt="" width="320" height="320"><div aria-live="polite"><p class="titre" id="toN"></p><h2 id="toT"></h2><p id="toP"></p><p id="toG"></p></div><div class="suite"><button type="button" class="lien" data-tour="fin">Passer</button><button type="button" class="btn petit" id="toS"></button></div></div>`; dV.showModal() }
  $('toN').textContent = `${n + 1} sur ${ETAPES.length}`; $('toT').textContent = t[2]; $('toP').textContent = t[3]; $('toG').textContent = t[4] || ''; dV.querySelector('.trou').classList.toggle('geste', !!t[4]); $('toS').textContent = der ? 'C’est parti' : 'Suivant'; $('toS').dataset.tour = n + 1; dV.querySelector('[data-tour=fin]').style.visibility = der ? 'hidden' : '';
  const grand = x.offsetHeight > innerHeight * .5; x.scrollIntoView({ block: grand ? 'start' : 'center', behavior: 'auto' }); if (grand) scrollBy(0, -90); cadre(); requestAnimationFrame(cadre); $('toS').focus({ preventScroll: true }) }
/* on touche ce qui est éclairé : le vrai bouton réagit, puis la visite continue toute seule */
function geste(e) { const t = ETAPES[ici]; if (bravo) return; if (!t[4]) return visite(ici + 1); const loin = n => { const r = n.getBoundingClientRect(); return Math.hypot(e.clientX - (r.left + r.right) / 2, e.clientY - (r.top + r.bottom) / 2) }, n = [...document.querySelectorAll(t[5])].sort((a, b) => loin(a) - loin(b))[0]; if (n) n.click(); APP.vibre(15); $('toT').textContent = 'C’est ça !'; $('toG').textContent = ''; dV.querySelector('.trou').classList.remove('geste'); bravo = setTimeout(() => visite(ici + 1), 1100); requestAnimationFrame(cadre) }
dV.addEventListener('click', e => { if (e.target.closest('.trou')) return geste(e); const b = e.target.closest('[data-tour]'); if (b) { if (b.dataset.tour === 'fin') dV.close(); else visite(+b.dataset.tour) } }); addEventListener('resize', cadre);
dV.addEventListener('close', () => { clearTimeout(bravo); bravo = 0; dV.innerHTML = ''; if (tenueV && Object.keys(tenueV).length) APP.E.tenue = tenueV; tenueV = null; APP.vis(); delete document.documentElement.dataset.montre; if (!APP.E.demo) { APP.E.visite = 1; APP.range() } if (APP.vue !== 'accueil') onglet('accueil'); else scrollTo(0, 0); APP.peint() }); PLUS.visite = () => visite(0); addEventListener('click', e => { if (e.target.closest('[data-visite]')) visite(0) });

/* ---------- en parler, et la boîte à idées ---------- */
PLUS.parle = () => maquette ? toast('Ça marchera une fois l’appli en ligne.') : APP.partage({ text: 'Pandodo lit ton emploi du temps et te dit quand partir. Gratuit, sans compte :', url: location.origin + location.pathname }, 'Lien copié. Colle-le où tu veux.');
/* un formulaire de l'hébergeur (Netlify Forms) : ni compte, ni adresse à donner. On montre tout ce qui part. */
let genre = 'idee', texte = '', joint = true, etatI = '', erreurI = '', version = ''; if (window.caches) caches.keys().then(l => { version = (l.find(n => /^pandodo-v\d+$/.test(n)) || '').replace('pandodo-', '') }).catch(() => { });
const appareil = () => { const u = navigator.userAgent, o = iphone ? 'iPhone ou iPad' : /Android/.test(u) ? 'Android' : /CrOS/.test(u) ? 'Chromebook' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Autre appareil', n = /(Edg|SamsungBrowser|OPR|Firefox|CriOS|FxiOS|Chrome)\/(\d+)/.exec(u) || /(?:Version)\/(\d+)/.exec(u); return [o, n ? n[2] ? `${{ Edg: 'Edge', OPR: 'Opera', CriOS: 'Chrome', FxiOS: 'Firefox', SamsungBrowser: 'Samsung Internet' }[n[1]] || n[1]} ${n[2]}` : `Safari ${n[1]}` : '', installee ? 'installé' : 'dans le navigateur', `écran ${innerWidth} × ${innerHeight}`, version].filter(Boolean).join(', ') };
PG.idee = { titre: 'Une idée, un souci ?', corps: () => etatI === 'parti' ? `<div class="repos grand"><img src="${persoImg('panda', 'joie')}" alt="" width="320" height="320"><b>Bien reçu !</b><small>Merci. Je ne peux pas te répondre, puisque je ne sais pas qui tu es, mais ton message sera lu.</small></div><button type="button" class="btn large" data-fini>Retour</button>`
  : `<form><div class="segment" role="group" aria-label="C’est quoi ?">${[['idee', 'Une idée'], ['souci', 'Un souci']].map(([k, t]) => `<button type="button" data-genre="${k}" aria-pressed="${k === genre}">${t}</button>`).join('')}</div><label for="idT">${genre === 'idee' ? 'Qu’est-ce qui te simplifierait la vie ?' : 'Qu’est-ce qui ne marche pas ?'}</label><textarea id="idT" class="auto" rows="5" maxlength="1500" placeholder="${genre === 'idee' ? 'J’aimerais que…' : 'Quand je touche…, il se passe…'}">${H(texte)}</textarea>${APP.inter('id="idA"', 'loupe', 'gris', 'Joindre mon type d’appareil', joint, appareil())}${erreurI ? `<p class="erreur" role="alert">${H(erreurI)}</p>` : ''}<button class="btn large"${etatI === 'part' ? ' disabled' : ''}>${etatI === 'part' ? 'Ça part…' : 'Envoyer'}</button>${erreurI && texte ? '<button type="button" class="lien" data-copie>Copier mon message</button>' : ''}<p class="aide">Seuls ton message${joint ? ' et la ligne au-dessus' : ''} partent. N’écris ni ton nom, ni ton établissement, ni ton lien d’emploi du temps.</p></form>`,
  clic(e, b) { const z = b.dataset; if (z.genre) { genre = z.genre; APP.repage() } if ('fini' in z) APP.retour(); if ('copie' in z) navigator.clipboard.writeText(texte).then(() => toast('Copié.'), () => toast('Ton navigateur refuse de copier.')) },
  change(e) { if (e.target.id === 'idA') { joint = e.target.checked; APP.repage() } }, tape(e) { if (e.target.id === 'idT') texte = e.target.value },
  async envoie() { const t = texte.trim(); if (etatI) return; if (t.length < 5) return $('idT').focus(); if (/(?:https?|webcals?):\/\/|\bwww\./i.test(t)) { erreurI = 'Il y a un lien dans ton message. Enlève-le : celui de ton emploi du temps est secret.'; return APP.repage() } if (maquette) { erreurI = 'L’envoi marchera une fois l’appli en ligne.'; return APP.repage() }
    etatI = 'part'; erreurI = ''; $('idT').blur(); APP.repage(); let ok = false; try { const r = await fetch('/', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'souci', 'bot-field': '', genre: genre === 'idee' ? 'Une idée' : 'Un souci', message: t, appareil: joint ? appareil() : '' }).toString() }); ok = r.ok } catch (x) { } etatI = ok ? 'parti' : ''; if (ok) texte = ''; else erreurI = 'Ça n’est pas parti. Vérifie ton réseau et réessaie.'; APP.repage() },
  ferme() { etatI = etatI === 'part' ? 'part' : ''; erreurI = '' } };
}
