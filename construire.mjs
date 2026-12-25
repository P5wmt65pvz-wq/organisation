/* Copie dans site/ les seuls fichiers à publier (ni le serveur, ni les essais). */
import { cpSync, mkdirSync, rmSync } from 'node:fs';
rmSync('site', { recursive: true, force: true }); mkdirSync('site');
for (const f of ['index.html', 'style.css', 'ciel.js', 'plan.js', 'moyenne.js', 'trajet.js', 'veille.js', 'photo.js', 'persos.js', 'app.js', 'sw.js', 'manifest.webmanifest', 'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-512-masque.png', 'mascotte', 'persos', 'polices', 'lecture']) cpSync(f, 'site/' + f, { recursive: true });
