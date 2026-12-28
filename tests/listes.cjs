/* Un fichier ajouté doit être à trois endroits : la page, le hors connexion (sw.js), la construction. node tests/listes.cjs */
const fs = require('fs'), A = require('assert'), d = __dirname + '/../', lis = f => fs.readFileSync(d + f, 'utf8'), page = [...lis('index.html').matchAll(/(?:src|href)="([\w/.-]+\.(?:js|css|webmanifest|webp|png|woff2))"/g)].map(m => m[1]), sw = lis('sw.js'), cons = lis('construire.mjs');
/* un fichier est nommé en entier, par son nom court ('bagel', 'peint'…), ou avec tout son dossier */
const dedans = (t, f) => t.includes(`'${f}'`) || f.includes('/') && (t.includes(`'${f.split('/').pop().split('.')[0]}'`) || t.includes(`'${f.split('/')[0]}'`)); let n = 0;
for (const f of page) { A.ok(dedans(sw, f), 'sw.js : il manque ' + f); A.ok(dedans(cons, f), 'construire.mjs : il manque ' + f); A.ok(fs.existsSync(d + f), 'fichier absent : ' + f); n++ }
const ids = [...lis('index.html').matchAll(/<symbol id="i-([\w-]+)"/g)].map(m => m[1]), js = fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => [f, lis(f)]);
for (const [f, t] of js) for (const m of t.matchAll(/\bic\('([\w-]+)'\)|past\('([\w-]+)'/g)) A.ok(ids.includes(m[1] || m[2]), `${f} : icône inconnue « ${m[1] || m[2]} »`);
console.log(n + ' fichiers rangés aux trois endroits');
