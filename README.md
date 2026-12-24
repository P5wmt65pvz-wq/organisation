# Pandodo (nom provisoire)

Une appli web pour organiser ses journées de collégien ou de lycéen. On note un devoir comme on le dirait
(« contrôle de maths jeudi, 1h »), elle le place dans la semaine, et un panda le rappelle au bon moment.

Pas de serveur, pas de compte, pas de dépendance : tout reste dans le navigateur de l'appareil.

## Ce qu'elle fait

- **Aujourd'hui** : une seule chose à faire en grand, puis le fil de la journée (cours, travail, sac, dodo).
- **Devoirs** : ajout en une phrase ; un contrôle est coupé en petites séances étalées jusqu'à la veille.
- **Semaine** : le travail prévu par jour, les horaires, les activités, les vacances, l'import d'un `.ics` (Pronote, si l'établissement l'autorise).
- **Travailler** : un minuteur plein écran, un bambou qui pousse, un conseil de méthode.
- **Rappels** : matin, après les cours, avant chaque séance, sac, coucher.

## La limite des rappels

Un site sans serveur ne peut pas sonner quand il est fermé. Donc :

1. page ouverte : le panda parle ; page ouverte mais derrière une autre : notification (si elle est autorisée) ;
2. page fermée : « Les mettre dans mon agenda » crée un fichier `.ics` avec alarmes, que l'agenda du téléphone fait sonner.
   Ces rappels ont des heures fixes : à refaire quand les horaires changent. **Pas encore essayé sur un vrai téléphone.**
3. de vraies notifications, appli fermée, demanderaient un petit serveur.

L'appli ne peut pas bloquer le téléphone : un site n'en a pas le droit.

## Les fichiers

| Fichier | Rôle |
| --- | --- |
| `plan.js` | Les calculs : planning, journée, rappels, lecture d'une phrase, `.ics`. Sans écran. |
| `app.js` | Les écrans, le minuteur, l'envoi des rappels. |
| `style.css`, `ciel.js` | L'habillage ; le ciel suit l'heure. |
| `persos.js`, `persos/`, `mascotte/` | Le panda et ses mouvements. |
| `sw.js` | Hors connexion. **Changer le numéro de `pandodo-v1` à chaque mise en ligne.** |

Les données sont dans `localStorage`, clé `pandodo.etat`.

## Essayer

    python3 -m http.server     # puis http://localhost:8000
    node tests/plan.cjs        # les calculs
    node tests/ecran.cjs       # un vrai navigateur (demande playwright)

`?quand=2027-01-11T17:25` fait croire à l'appli qu'il est cette heure-là : pratique pour voir un rappel.

## Avant de mettre en ligne

Écrire les mentions légales, et essayer les rappels d'agenda sur un iPhone et un Android.
