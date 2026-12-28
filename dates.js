/* Les dates de l'année : Parcoursup, brevet, bac, CAP, Mon Master. Rien n'est deviné : chacune vient d'un texte officiel lu le jour noté dans LE, et ce qui n'est pas encore publié le dit.
   Une ligne : [genre, clé, jour, titre, explication, de, à]. Le genre :
     l  à faire avant ce jour (rappel une semaine avant, la veille et le jour même)      o  quelque chose qui ouvre ou qui arrive (la veille et le jour même)
     e  une épreuve, jour et heures connus                                              p  une épreuve dont la convocation donne le jour ou l'heure : jour = [premier, dernier] possibles, ou rien
     i  à savoir, sans date publiée
   Marche aussi dans Node, pour les essais et le petit serveur. */
(racine => {
  const P = typeof module !== 'undefined' ? require('./plan.js') : racine.PLAN, LE = '2026-12-28', AN = '2027';
  const BOURSE = ['o', 'bourse', '2027-03-01', 'Bourse et logement : regarde si c’est ouvert', 'L’an dernier, c’était du 1er mars au 31 mai. Les dates 2027 ne sont pas encore publiées.'];
  const G = {
    parcoursup: ['Parcoursup', [
      ['o', 'pc-ouvre', '2027-01-18', 'Parcoursup : les inscriptions ouvrent', 'Crée ton dossier et commence tes vœux.'],
      BOURSE,
      ['l', 'pc-voeux', '2027-03-11', 'Parcoursup : dernier jour pour tes vœux', '10 au plus, sans les classer.'],
      ['l', 'pc-confirme', '2027-04-01', 'Parcoursup : confirme tes vœux', 'Avant 23 h 59. Un vœu pas confirmé n’est pas examiné.'],
      ['o', 'pc-reponse', '2027-06-01', 'Parcoursup : les réponses arrivent', 'Chaque proposition a une date limite.'],
      ['l', 'pc-classe', '2027-06-07', 'Parcoursup : classe tes vœux en attente', 'C’est ouvert du 4 au 7 juin.'],
      ['o', 'pc-suite', '2027-06-10', 'Parcoursup : la phase complémentaire ouvre', 'De nouveaux vœux, s’il te manque une place.'],
      ['o', 'pc-inscris', '2027-07-06', 'Inscris-toi dans ton école', 'Si tu as accepté une formation pour de bon.'],
      ['l', 'pc-fin', '2027-07-10', 'Parcoursup : fin de la phase principale', 'La phase complémentaire dure jusqu’au 9 septembre.'],
    ]],
    brevet: ['Le brevet', [
      ['e', 'br-fr', '2027-06-24', 'Brevet : français', 'En deux parties.', '08:00', '11:15'],
      ['e', 'br-hg', '2027-06-25', 'Brevet : histoire-géo et EMC', '', '08:00', '10:00'],
      ['e', 'br-sc', '2027-06-28', 'Brevet : sciences', '', '08:00', '09:00'],
      ['e', 'br-ma', '2027-06-28', 'Brevet : maths', '', '10:00', '12:00'],
      ['p', 'br-or', '', 'Brevet : l’oral', 'Ton collège te donne le jour.'],
      ['i', 'lycee', '', 'Choisir ton lycée', 'Les demandes se font en mai, les réponses arrivent fin juin. Les dates 2027 ne sont pas encore publiées.'],
    ]],
    seconde: ['Ta seconde', [
      ['i', 'stage', '', 'La séquence d’observation', 'Les deux dernières semaines de juin. Les jours exacts ne sont pas publiés : demande à ton lycée.'],
    ]],
    premiere: ['Le bac, première partie', [
      ['e', 'ba-fr', '2027-06-15', 'Bac de français : l’écrit', '', '08:00', '12:00'],
      ['e', 'ba-ma', '2027-06-21', 'Bac de maths', '', '08:00', '10:00'],
      ['p', 'ba-or', ['2027-06-21', '2027-07-09'], 'Bac de français : l’oral', 'Entre le 21 juin et le 9 juillet.'],
    ]],
    bac: ['Le bac', [
      ['p', 'bt-tp', ['2027-06-01', '2027-06-04'], 'Bac : travaux pratiques', 'Physique-chimie, SVT : entre le 1er et le 4 juin.'],
      ['e', 'bt-ph', '2027-06-14', 'Bac : philosophie', '', '08:00', '12:00'],
      ['p', 'bt-sa', ['2027-06-16', '2027-06-18'], 'Bac : première spécialité', 'Un matin, du 16 au 18 juin.', '08:00', '12:00'],
      ['p', 'bt-sb', ['2027-06-16', '2027-06-18'], 'Bac : deuxième spécialité', 'Un autre matin, du 16 au 18 juin.', '08:00', '12:00'],
      ['p', 'bt-go', ['2027-06-21', '2027-07-02'], 'Bac : Grand oral', 'Entre le 21 juin et le 2 juillet.'],
      ['o', 'bt-re', '2027-07-06', 'Bac : les résultats', 'À partir de ce jour-là. Rattrapage jusqu’au 9 juillet.'],
    ]],
    bacpro: ['Le bac pro', [
      ['p', 'bp-ma', ['2027-05-24', '2027-06-04'], 'Bac pro : maths et physique-chimie', 'Entre le 24 mai et le 4 juin.'],
      ['p', 'bp-la', ['2027-06-03', '2027-06-03'], 'Bac pro : langue vivante A', 'Le matin.'],
      ['p', 'bp-lb', ['2027-06-04', '2027-06-04'], 'Bac pro : langue vivante B', 'Le matin.'],
      ['e', 'bp-aa', '2027-06-07', 'Bac pro : arts appliqués', '', '08:00', '10:00'],
      ['e', 'bp-fr', '2027-06-08', 'Bac pro : français', '', '08:00', '11:00'],
      ['e', 'bp-hg', '2027-06-09', 'Bac pro : histoire-géo et EMC', '', '08:00', '10:30'],
      ['e', 'bp-ps', '2027-06-14', 'Bac pro : prévention, santé, environnement', '', '08:00', '10:00'],
      ['e', 'bp-ec', '2027-06-15', 'Bac pro : économie-gestion ou économie-droit', '', '08:00', '10:00'],
      ['p', 'bp-pr', ['2027-06-21', '2027-07-09'], 'Bac pro : oral de projet', 'À partir du 21 juin.'],
      ['o', 'bp-re', '2027-07-06', 'Bac pro : les résultats', 'À partir de ce jour-là. Rattrapage jusqu’au 9 juillet.'],
    ]],
    cap: ['Le CAP', [
      ['e', 'ca-lv', '2027-05-31', 'CAP : langue vivante', '', '08:00', '09:00'],
      ['e', 'ca-ps', '2027-06-01', 'CAP : prévention, santé, environnement', '', '08:00', '09:00'],
      ['e', 'ca-fr', '2027-06-01', 'CAP : français', '', '10:00', '12:00'],
      ['e', 'ca-ma', '2027-06-02', 'CAP : maths et physique-chimie', '', '08:00', '09:30'],
    ]],
    master: ['Mon Master', [
      ['o', 'mm-offre', '2027-02-01', 'Mon Master : les formations sont en ligne', 'Tu peux préparer ton dossier.'],
      ['l', 'mm-fin', '2027-03-23', 'Mon Master : dernier jour pour candidater', 'C’est ouvert à partir du 8 février.'],
      ['o', 'mm-rep', '2027-06-03', 'Mon Master : les réponses arrivent', 'Du 3 au 14 juin.'],
      ['l', 'mm-suite', '2027-06-23', 'Mon Master : dernier jour de la phase complémentaire', 'C’est ouvert à partir du 17 juin.'],
    ]],
  };
  G.sup = ['Changer de voie, avec Parcoursup', G.parcoursup[1]]; G.techno = [G.bac[0], G.bac[1].slice(1)];
  /* pro : les épreuves passées pendant l'année (CCF) dépendent de l'établissement ; on ne les note donc jamais toutes d'un coup */
  const CLASSES = { troisieme: ['3e', ['brevet'], 'brevet'], seconde: ['2de', ['seconde']], premiere: ['1re', ['premiere'], 'bac'], generale: ['Tle générale', ['parcoursup', 'bac'], 'bac'], techno: ['Tle techno', ['parcoursup', 'techno'], 'bac'], pro: ['Tle pro', ['parcoursup', 'bacpro'], 'bac', 1], cap: ['CAP', ['cap'], '', 1], sup: ['Études sup', ['master', 'sup']], autre: ['Autre classe', []] };
  const lit = ([g, k, j, t, x, de, a]) => ({ g, k, t, x, de: de || '', a: a || '', j: typeof j === 'string' ? j : j[0] === j[1] ? j[0] : '', min: typeof j === 'string' ? j : j[0], fin: typeof j === 'string' ? j : j[1] });
  const groupes = c => (CLASSES[c] ? CLASSES[c][1] : []).map(k => ({ k, t: G[k][0], l: G[k][1].map(lit) })), cherche = k => { for (const g in G) { const x = G[g][1].find(y => y[1] === k); if (x) return lit(x) } return null };
  /* tout ce que cette classe peut noter d'un coup, à partir d'aujourd'hui */
  const aNoter = (c, j, k) => groupes(c).filter(g => !k || g.k === k).flatMap(g => g.l).filter(x => x.j && x.fin >= j && (x.g === 'l' || x.g === 'o' || x.g === 'e' && !CLASSES[c][3]));
  /* Parcoursup : jusqu'à quand répondre (23 h 59) à une proposition reçue ce jour-là. Rien quand la page officielle ne le dit pas */
  function repondre(j, c) { const d = j.slice(5), e = (a, b) => d >= a && d <= b; if (j.slice(0, 4) !== AN || !e('06-01', '07-08')) return ''; if (d < '06-03') return AN + '-06-03'; if (c === 'generale' && e('06-11', '06-18')) return AN + '-06-19'; if (c === 'pro' && e('06-08', '06-09')) return AN + '-06-10'; if (c === 'pro' && e('06-11', '06-15')) return AN + '-06-16'; return P.plus(j, 1) }
  const SOURCES = [['Parcoursup', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F23476', ['parcoursup', 'sup']], ['Brevet, bac, CAP', 'https://www.service-public.gouv.fr/particuliers/actualites/A16804', ['brevet', 'seconde', 'premiere', 'bac', 'techno', 'bacpro', 'cap']], ['Mon Master', 'https://www.service-public.gouv.fr/particuliers/actualites/A17987', ['master']], ['Bourse et logement', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F12214', ['parcoursup', 'sup']], ['Jour d’examen', 'https://www.service-public.gouv.fr/particuliers/actualites/A15729', ['brevet', 'premiere', 'bac', 'techno', 'bacpro', 'cap']]];
  racine.DATES = { LE, G, CLASSES, lit, SOURCES, groupes, cherche, aNoter, repondre }; if (typeof module !== 'undefined') module.exports = racine.DATES;
})(typeof window !== 'undefined' ? window : globalThis);
