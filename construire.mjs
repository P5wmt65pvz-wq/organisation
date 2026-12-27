/* Copie dans site/ les seuls fichiers à publier (ni le serveur, ni les essais). */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
rmSync('site', { recursive: true, force: true }); mkdirSync('site');
for (const f of ['index.html', 'mentions.html', 'style.css', 'pages.css', 'gouts.css', 'gouts.js', 'ciel.js', 'coffre.js', 'plan.js', 'moyenne.js', 'trajet.js', 'veille.js', 'photo.js', 'persos.js', 'sons.js', 'app.js', 'pages.js', 'vitrine.js', 'garderobe.js', 'reveil.js', 'prevenir.js', 'sw.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-512-masque.png', 'mascotte', 'persos', 'polices', 'lecture', 'qr']) cpSync(f, 'site/' + f, { recursive: true });
/* l'image et l'adresse montrées quand on partage le lien : il faut l'adresse entière, connue seulement en ligne (Netlify donne URL) */
const URL_ = (process.env.URL || '').replace(/\/$/, ''); if (/^https:\/\/[\w.-]+$/.test(URL_)) { const f = 'site/index.html'; writeFileSync(f, readFileSync(f, 'utf8').replace('</head>', `<meta property="og:url" content="${URL_}/">\n<meta property="og:image" content="${URL_}/icone-512.png">\n</head>`)) }
