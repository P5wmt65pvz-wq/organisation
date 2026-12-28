# Pandodo (nom provisoire)

Un emploi du temps qui te dit **quand partir**, pour collégiens et lycéens : « Pars à 7 h 32 ».
Cinq onglets : Cours (la semaine), Travail (devoirs, notes, fiches), Accueil au centre (le prochain départ, les 7 prochains jours, « Pourquoi 7 h 35 ? »), Panda (ses couleurs, le style, les matins), Potes (la grille des pauses en commun).
Il recalcule si un cours saute ou si le bus a un problème, et il prévient.

## Ce qu'il fait

- **Emploi du temps** : lien iCal d'École Directe ou de Pronote (relu tout seul), photo ou capture (lue sur l'appareil), fichier `.ics`, QR code de quelqu'un de la classe, ou à la main.
- **Avec son identifiant École Directe** : construit et essayé, mais **fermé** tant qu'on ne l'ouvre pas (plus bas, « La connexion à École Directe »).
- **À la main** : une grille de la semaine. On choisit une matière, on touche ses cases ; toucher une heure à gauche la change et décale les suivantes (récréation). Ou « Juste mes heures » : le début et la fin de chaque jour.
- **Trajet** : bus, métro, train avec retards, suppressions, travaux et trajet de rechange ; un car à heures fixes ; ou un temps fixe à pied, à vélo, en voiture.
- **La météo du trajet** : le temps au départ et au retour, quoi mettre (le panda s'habille pareil), sept jours, heure par heure. S'il neige ou s'il gèle sur un sol mouillé : « Partir 10 min plus tôt », en un geste, et le réveil, le bus et les alertes suivent. Les phrases n'arrivent dans les rappels que si elles changent quelque chose.
- **Le resto U** (étudiants) : le menu du Crous, jour par jour, midi et soir, à côté de sa pause. Le resto se cherche par nom ou par ville ; les plus proches sont triés sur l'appareil. Les jours où on y mange, le plat du midi est sur l'accueil.
- **Les jours différents** : un autre trajet certains jours, deux maisons (une semaine sur deux ou certains jours, avec un jour échangé), le midi à la maison.
- **Le portail** : arriver avant qu'il ferme, ou juste quand il ouvre. Il compte pour la première heure du matin seulement.
- **Quand ça change en route** : un premier cours annulé après le départ ne fait plus rien sonner, et l'accueil montre le cours d'après (« Je suis encore chez moi » remet tout). Un lien qui ne répond plus depuis un jour est signalé une fois ; en attendant, la semaine habituelle prend la suite.
- **Vacances et jours fériés** : zones A, B et C, dates officielles 2026-2027 et 2027-2028 (`VACANCES` dans `plan.js`, **à compléter chaque année**).
- **Activités** : « Judo le mardi de 18h à 19h30 », avec trajet et préparation. Le temps libre est ce qui reste vraiment.
- **Cours** : les cours avec leur salle, la récréation, la pause de midi, et les cours marqués annulés dans le calendrier, barrés. On touche un cours pour dire qu'il n'a pas lieu, noter un devoir, ou le cacher (l'option des autres). Choisir une date, glisser d'un jour à l'autre, tirer pour relire, et un fond d'écran verrouillé avec la semaine.
- **Fiches** : une par ligne, « question = réponse ». Une fiche sue revient après 1, 3, 7, 15 puis 30 jours ; une fiche ratée repart à zéro. Elles restent sur l'appareil.
- **La traversée** : un jeu de calcul, des tables au lycée, ou avec ses propres fiches. Une erreur montre la bonne réponse et l'explique, tout de suite et à la fin de la partie.
- **Au travail** : un chrono par devoir ; à force, l'appli sait combien de temps prendra la soirée.
- **Contrôles** : « Contrôle de SVT jeudi » retrouve l'heure et la salle dans l'emploi du temps.
- **« Mon matin »** : debout, pars, arrive, cours, de haut en bas. Chaque durée se change sur place.
- **« Je pars ! »** : chaque matin à l'heure compte et donne des couleurs au panda ; le mois et le record sont gardés. Rien à acheter, pas de pub.
- **À faire** : « Exercice 12 pour jeudi », rappelé la veille à 18 h.
- **Notes**, écrites à la main : moyenne avec coefficients, « Et si j'avais… », et la note à viser aux épreuves pour une mention. Elles ne quittent jamais l'appareil.
- **Un exemple** pour regarder sans rien remplir : tout y est inventé, et l'écran le dit.
- **Potes** : chacun envoie son emploi du temps par un lien, l'appli compare. Sans compte. C'est la semaine habituelle, pas les cours annulés.
- **Série à deux** : elle monte chaque matin où les deux sont partis à l'heure ; un matin raté passe, deux de suite la remettent à zéro. Le serveur ne garde que des dates.
- **Défi à plusieurs** (deux à huit, une semaine, trois façons de jouer) et **Devine ma note** : tout passe par le serveur fermé à clé (AES-GCM), et la clé reste dans le lien, après le « # ».
- **Le réveil** : il suit les cours, même pendant la nuit ; plusieurs matins se coupent d'un doigt ; mode nuit avec écran allumé, dix sonneries dont sa propre musique, des missions pour l'arrêter.
- **Mon bilan du mois** : il se propose tout seul la première semaine du mois suivant.
- **Photo du matin** et **carte du mois** : fabriquées sur l'appareil, jamais envoyées par nous. Six cadres, et le panda pour cacher son visage.
- **Le lien à envoyer** (pote ou classe) : il contient les cours (après le « # », donc jamais reçu par le serveur). Ni nom, ni arrêts, ni activités.
- **Demande-moi** : « maths », « je finis quand ? », « vacances », un pote, une salle. Réponses tirées de l'emploi du temps, sans IA ni réseau (`demande.js`) ; et la liste de tout ce que l'appli sait faire (`guide.js`).
- **Réglages** : une page, une recherche, des parties ; une visite en 8 étapes qui éclaire les vrais boutons, et où on fait les gestes soi-même.
- **Plusieurs profils** sur le même appareil (6 au plus), sans mot de passe. **Une copie** dans un fichier, à reprendre ailleurs ; chaque champ est vérifié à la lecture (`copie.js`).
- **Une idée, un souci ?** : un formulaire de l'hébergeur (Netlify Forms), sans compte.
- **Rappels** : debout, départ, activités, temps libre ; sac et dodo si on veut. **Rien ne sonne pendant les cours** (téléphone interdit au collège, et au lycée depuis la rentrée 2026) : ce qui tombe là attend la sortie, un cours annulé arrive en silence.
- **Ma semaine sur papier** : une feuille A4 ou des cartes à découper, avec l'heure de départ de chaque jour.
- **Avenir** : selon la classe, les dates officielles du brevet, du bac, du CAP, de Parcoursup et de Mon Master, à noter d'un coup ou une par une ; le compte à rebours ; un carnet de vœux qui calcule le dernier jour pour répondre à une proposition. Rien n'est envoyé à Parcoursup. Une date pas encore publiée est annoncée comme telle.
- **Chercher une formation** : celles de Parcoursup, avec leur taux d'accès officiel, leurs places et les bacs de ceux qui y entrent. On écrit comme on parle (« staps », « bts mco lyon », avec des fautes) ; sans rien dans la ville, on voit les plus proches. La liste arrive une fois, la recherche se fait sur l'appareil. « Ajouter à mes vœux » la range dans le carnet.
- **Un jour d'épreuve** : l'épreuve remplace les cours, le réveil et le départ suivent avec 30 minutes d'avance (réglable), la convocation et la pièce d'identité sont rappelées la veille et le matin, et rien ne sonne pendant l'épreuve.
- **Dormir assez** : la durée de la nuit qui vient, et un mot si elle passe sous 8 heures (repère de Santé.fr).
- **iPhone et Mac** : l'appli posée sur l'écran d'accueil (ou le Dock) a sa propre mémoire, séparée de Safari. Pandodo met donc tout ce qu'on a rempli dans l'adresse que l'icône retient, après le « # » : rien ne passe par le serveur, et l'icône s'ouvre remplie. Si elle s'ouvrait vide : « Copier mon Pandodo », puis « Coller ».
- **Ouvert dans Instagram, TikTok, Snapchat** : l'appli le voit, le dit, et donne de quoi sortir dans un vrai navigateur sans rien perdre.
- **Installé sur l'écran d'accueil** : il s'ouvre sans réseau, montre le nombre de devoirs pour demain, et sur Android il reçoit ce qu'on lui partage (photo, lien, `.ics`, phrase) et a des raccourcis.
- **Même appli fermée**, si on l'accepte : un petit serveur envoie les notifications.

## Ce qui n'est pas encore vérifié

- Le chemin **Pronote** vient de l'aide d'Index Éducation, mais ses menus changent selon les versions. Le lien iCal d'**École Directe** : décrit par des sources non officielles, jamais essayé sur un vrai compte. L'établissement peut ne pas l'activer.
- La **connexion avec l'identifiant École Directe** : essayée avec un faux École Directe, écrit d'après des documentations non officielles. Jamais avec le vrai, ni avec un vrai compte.
- Les notifications et la relecture sur le **vrai serveur** : essayées avec un faux rangement et de faux envois, pas encore en ligne.
- La note à viser est une **estimation** : contrôle continu 40 %, épreuves 60 %, avec une moyenne simple à la place des vrais coefficients d'examen. Seuils 12, 14, 16 et 18 : Code de l'éducation, art. D334-11 pour le bac ; pour le brevet 2027, seuls des sites non officiels ont été lus.
- **L'icône qui s'ouvre remplie sur iPhone** : déduit du code de WebKit (sans `start_url`, l'adresse de la page est retenue) et essayé avec un faux iPhone dans Chromium, pas sur un vrai. Le secours « Copier / Coller » est là pour ça.
- Les **heures** des épreuves viennent de L'Étudiant et du CIDJ (les jours, de Service-Public) : à comparer avec les annexes du Bulletin officiel. L'appli répète que seule la convocation fait foi.
- « Partager » vers Pandodo et les raccourcis : essayés dans Chromium, pas sur un vrai Android. L'impression depuis l'appli installée sur iPhone : si elle ne marche pas, « Enregistrer l'image » reste.
- La **météo** : essayée avec de fausses réponses, écrites d'après la documentation d'Open-Meteo ; pas encore avec le vrai service. Les repères pour s'habiller sont les nôtres.
- Les **menus des restos U** : essayés avec de fausses réponses, écrites d'après le code public de CROUStillant ; pas encore avec le vrai service. En ligne, regarder l'en-tête `Cache-Status` de `/api/resto` : le réseau doit garder la réponse.
- Les **formations** : essayées avec des données inventées, et avec une copie publique des mêmes données (14 252 formations, session 2025) qui n'est pas dans ce dépôt ; pas encore avec le vrai service du ministère. En ligne, regarder `Cache-Status` et `content-encoding` de `/api/formations`. Le ministère ne calcule pas de taux pour l'apprentissage : la page le dit.
- De vrais téléphones, une vraie photo d'emploi du temps. Sur iPhone, l'appli doit être ajoutée à l'écran d'accueil.
- Le temps réel des bus dépend des réseaux : le 24/12/2026 au soir, présent à Bordeaux, Lyon, Poitiers, Paris, Nantes, Rennes, Toulouse ; absent à Lille, Marseille, Agen, Limoges, Niort. Sans direct, l'appli le dit et montre les horaires prévus.

## Gratuit

Hébergement prévu : Netlify, formule gratuite (300 crédits par mois pour tout le compte ; à la limite le site se met en pause, rien n'est facturé).
Une mise en ligne coûte 15 crédits : regrouper les changements. `veille.mjs` tourne chaque minute : regarder la consommation la première semaine,
et passer à `*/2 * * * *` si besoin. 100 appareils au plus (`PLACES` dans `serveur/garde.mjs`).

[Transitous](https://transitous.org/api/) est gratuit pour les projets non commerciaux ; au-delà d'environ 720 demandes par jour il faut les prévenir.
Un élève qui prend le bus en fait une cinquantaine. **Si Pandodo devient payant, il faudra une autre source.**

[Open-Meteo](https://open-meteo.com/en/terms) est gratuit sans clé pour un site non commercial, **sans abonnement ni publicité**, jusqu'à 10 000 demandes par jour ; son lien doit rester à côté des prévisions.
Il freine plus vite les hébergeurs partagés comme Netlify : c'est le téléphone qui demande (toutes les 3 heures), et le serveur seulement un quart d'heure avant le réveil, appli fermée.

[CROUStillant](https://croustillant.menu/) est gratuit et sans clé pour un usage **non commercial**, 200 demandes par minute au plus. Il faut le citer avec un lien, et dire dans chaque demande quelle application appelle et où la joindre :
c'est l'adresse du site, prise dans la variable `URL` de Netlify (`serveur/resto.mjs`). Un navigateur ne peut pas envoyer cette signature, d'où le passage par notre serveur, qui garde chaque menu une heure et la liste un jour.

Les données de [Parcoursup](https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr-esr-parcoursup) sont libres (Licence Ouverte), à condition de citer le ministère et la date de mise à jour : c'est écrit sous la liste.
Notre serveur les relit une fois par semaine pour tout le monde (`serveur/formations.mjs`), et la nouvelle session arrive toute seule quand le ministère la publie.

## Les données

Sur l'appareil (`localStorage`, clé `pandodo.etat`). La liste des formations est à part (cache `pandodo-parcoursup`, relue au bout de quinze jours). Si les alertes sont activées, une copie sans le nom est gardée dans Netlify Blobs ;
elle est effacée quand on les coupe, ou après 100 jours sans ouvrir l'appli (les grandes vacances en durent une soixantaine). Une série à deux : deux listes de dates, effacées quand l'un arrête ou après 120 jours. Un défi : un mot chiffré par personne, illisible pour le serveur, effacé après 21 jours. Aucun mot de passe n'est gardé. Le lien d'emploi du temps n'est jamais écrit dans les journaux.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `plan.js` | La journée, l'heure de départ, les rappels, les changements, la phrase tapée, le `.ics`. Sans écran. |
| `meteo.js`, `dehors.js` | La météo : lire, résumer, quoi mettre, quand redemander (sans écran) ; la tuile et la page. |
| `connexion.js` | Se connecter avec son identifiant École Directe (fermé par défaut). |
| `resto.js` | Le resto U : le choisir, son menu, la tuile du midi. |
| `moyenne.js` | Les moyennes, « et si », les mentions. Sans écran. |
| `trajet.js` | Le bus : quel trajet, quel problème, quand redemander. |
| `veille.js` | Ce que l'appli et le serveur font tous les deux. |
| `qr/` | Le QR code de l'emploi du temps, dessiné sur l'appareil (QR Code Generator for JavaScript, MIT). |
| `photo.js`, `lecture/` | La lecture d'une photo ([Tesseract](https://github.com/naptha/tesseract.js), Apache 2.0). |
| `app.js`, `index.html`, `style.css`, `ciel.js` | L'écran ; le ciel suit l'heure. |
| `coffre.js` | Les profils, et les fichiers trop gros pour l'état (IndexedDB). |
| `pages.js`, `pages.css` | Les pages entières : `PAGES.nom = { titre, corps, clic… }`. |
| `gouts.js`, `gouts.css`, `vitrine.js`, `garderobe.js` | Le style et la garde-robe. |
| `jours.js`, `mur.js`, `papier.js`, `lecon.js` | Choisir une date, glisser, tirer pour relire ; le fond d'écran ; la semaine à imprimer ; la fiche d'un cours et les cours cachés. |
| `entrees.js` | Raccourcis de l'icône, « Partager » depuis une autre appli, le chiffre sur l'icône, le passage à une nouvelle version. |
| `travail.js`, `bilan.js` | Le chrono des devoirs, le temps de la soirée ; le bilan du mois. |
| `dates.js`, `avenir.js` | Les dates officielles des examens et de l'orientation, avec leurs sources (**à refaire chaque année**) ; les pages Avenir, épreuve et vœux. |
| `recherche.js`, `formations.js` | Chercher une formation : comprendre les mots, les villes et les fautes (sans écran) ; la page et la fiche. |
| `ecole.js`, `calcul.js`, `traversee.js` | Absences, messages, cantine, fiches à échanger, le jeu. |
| `reveil.js`, `sons.js`, `prevenir.js` | Le réveil, ses sons, les rappels. |
| `salon.js` | Le défi à plusieurs et « Devine ma note » : le chiffrement et l'écran. |
| `potes.js`, `comptes.js`, `copie.js` | Photo, série à deux, lien reçu ; profils ; copie de sauvegarde. |
| `reprise.js`, `installe.webmanifest` | Emporter son Pandodo dans l'adresse : l'icône de l'iPhone et du Mac, la sortie d'Instagram et compagnie. Le manifeste est la copie de `manifest.webmanifest` sans `start_url` (`tests/listes.cjs` le vérifie). |
| `demande.js`, `guide.js` | Les réponses, le catalogue, la visite, la boîte à idées. |
| `serveur/`, `netlify/functions/` | Relire le lien, garder les abonnés, prévenir chaque minute, la série à deux, les petits groupes, les menus des restos U, la liste des formations, l'entrée à École Directe. |
| `persos.js`, `persos/`, `mascotte/` | Le panda et ses couleurs. |
| `sw.js` | L'appli s'ouvre depuis le téléphone, et reçoit les notifications. Le numéro `pandodo-v…` est calculé tout seul par `construire.mjs`. Un fichier ajouté va aussi dans `index.html`, `sw.js` et `construire.mjs` (`tests/listes.cjs` le vérifie). |
| `images/`, `outils/images.cjs` | L'aperçu quand on partage le lien, les captures de l'installation, les icônes des raccourcis. **À refaire quand le style change.** |
| `404.html`, `robots.txt` | La page d'un mauvais lien ; ce que les moteurs de recherche peuvent lire. |

## La connexion à École Directe

**Fermée par défaut.** Le site ne montre alors aucune case de mot de passe, et le serveur refuse (`serveur/connexion.mjs`, `netlify/functions/connexion.mjs`).

Une fois ouverte, l'élève tape son identifiant et son mot de passe **une fois** ; le serveur entre à sa place, prend le lien iCal, et oublie tout. Si le lien n'existe pas ou ne s'ouvre pas, il rend les cours des quatre semaines qui viennent. École Directe peut poser une question (« Quelle est ton année de naissance ? ») : le mot de passe reste alors dans la mémoire de la page, trois minutes au plus.

Ce qui protège : rien n'est écrit, ni rangé, ni noté dans un journal ; le mot de passe n'est jamais dans une adresse ; le serveur ne parle qu'à `api.ecoledirecte.com`, sous le nom de Pandodo ; il ne répond qu'à notre page ; dix essais par adresse toutes les trois minutes. Dans l'aperçu, les cases sont bloquées.

**Avant d'ouvrir, à savoir :**

- École Directe ne propose pas d'accès officiel aux autres applis. Je n'ai trouvé ni autorisation ni interdiction écrite ; elle peut changer ou bloquer du jour au lendemain. Le lien et la photo restent là pour ça.
- Demander un mot de passe d'élève est une vraie responsabilité, surtout avec des mineurs. Les mentions le disent, et demandent l'accord d'un parent avant 15 ans.
- Le premier essai se fait avec **son propre compte**, sur le site en ligne, jamais avec celui d'un autre.

**Pour ouvrir** : dans Netlify, « Environment variables », ajouter `CONNEXION` avec la valeur `oui`, puis remettre en ligne. Le bouton, les mentions et le serveur s'ouvrent ensemble. **Pour fermer** : enlever la variable et remettre en ligne.

**Pronote par mot de passe n'est pas fait** : chaque région a son propre portail de connexion, et les échanges sont chiffrés à sa façon ; les bibliothèques libres qui savent le faire sont sous une licence (GPL) qui obligerait tout le site à la suivre. Le lien iCal marche déjà et n'a pas besoin de mot de passe.

## Essayer

    npm install
    npm test                   # calculs, serveur, vrai navigateur (demande playwright)
    python3 -m http.server     # puis http://localhost:8000 (sans le serveur : ni lien, ni alertes)

`?quand=2027-01-11T07:25` fait croire à l'appli qu'il est cette heure-là. `tests/exemple-photo.png` est un emploi du temps inventé.

## Avant de mettre en ligne

Les mentions légales (`mentions.html`) n'affichent pas l'identité de l'éditeur, ce que la loi permet à un particulier **si l'hébergeur la connaît** : le compte Netlify doit porter la vraie identité. Relire la page si l'hébergeur ou les données changent.

La boîte à idées : dans Netlify, « Forms », « Enable form detection », **puis remettre en ligne**, et s'envoyer un message pour vérifier (« Form notifications » pour recevoir un e-mail). Effacer les messages au plus tard au bout de six mois : c'est promis dans les mentions.

Puis essayer sur un vrai téléphone : le lien, une photo, une notification appli fermée.
