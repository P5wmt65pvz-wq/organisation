/* Copie dans site/ les seuls fichiers à publier (ni le serveur, ni les essais). */
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
/* « node construire.mjs autre-dossier » : pour les essais, sans toucher à site/ */
const D = process.argv[2] || 'site'; rmSync(D, { recursive: true, force: true }); mkdirSync(D);
for (const f of ['index.html', 'mentions.html', 'style.css', 'pages.css', 'gouts.css', 'gouts.js', 'ciel.js', 'coffre.js', 'plan.js', 'dates.js', 'moyenne.js', 'copie.js', 'demande.js', 'trajet.js', 'meteo.js', 'veille.js', 'photo.js', 'persos.js', 'sons.js', 'app.js', 'pages.js', 'connexion.js', 'vitrine.js', 'garderobe.js', 'ecole.js', 'calcul.js', 'traversee.js', 'reveil.js', 'prevenir.js', 'dehors.js', 'resto.js', 'potes.js', 'comptes.js', 'reprise.js', 'jours.js', 'mur.js', 'papier.js', 'avenir.js', 'recherche.js', 'formations.js', 'lecon.js', 'travail.js', 'salon.js', 'bilan.js', 'guide.js', 'entrees.js', 'sw.js', '404.html', 'robots.txt', 'images', 'manifest.webmanifest', 'installe.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-512-masque.png', 'mascotte', 'persos', 'polices', 'lecture', 'qr']) cpSync(f, D + '/' + f, { recursive: true });
const change = (f, g) => writeFileSync(D + '/' + f, g(readFileSync(D + '/' + f, 'utf8')));
/* se connecter avec son mot de passe d'École Directe : fermé, sauf avec CONNEXION=oui (README). Le bouton et les mentions disent toujours la même chose que le serveur */
const OUVERT = process.env.CONNEXION === 'oui'; if (OUVERT) change('index.html', t => t.replace('</head>', '<meta name="connexion" content="oui">\n</head>'));
change('mentions.html', t => t.replace(/<(li|p) data-connexion="(oui|non)"(?: hidden)?>(.*?)<\/\1>\n/gs, (_, b, q, x) => q === (OUVERT ? 'oui' : 'non') ? `<${b}>${x}</${b}>\n` : ''));
/* l'image et l'adresse montrées quand on partage le lien : il faut l'adresse entière, connue seulement en ligne (Netlify donne URL) */
const URL_ = (process.env.URL || '').replace(/\/$/, ''); if (/^https:\/\/[\w.-]+$/.test(URL_)) change('index.html', t => t.replace('</head>', `<link rel="canonical" href="${URL_}/">\n<meta property="og:url" content="${URL_}/">\n<meta property="og:image" content="${URL_}/images/partage.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta property="og:image:alt" content="Pandodo : ton emploi du temps te dit quand partir">\n</head>`));
/* l'empreinte de tout ce qui part en ligne : le moindre changement donne une nouvelle version à l'appli installée */
const h = createHash('sha256'); for (const f of readdirSync(D, { recursive: true, withFileTypes: true }).filter(f => f.isFile()).map(f => f.parentPath + '/' + f.name).sort()) h.update(f.slice(D.length)).update(readFileSync(f));
change('sw.js', t => t.replace(/pandodo-v[\w-]+/, 'pandodo-v' + h.digest('hex').slice(0, 12)));
