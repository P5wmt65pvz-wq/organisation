/* Un fichier ajouté doit être à trois endroits : la page, le hors connexion (sw.js), la construction. node tests/listes.cjs */
const fs = require('fs'), A = require('assert'), d = __dirname + '/../', lis = f => fs.readFileSync(d + f, 'utf8'), page = [...lis('index.html').matchAll(/(?:src|href)="([\w/.-]+\.(?:js|css|webmanifest|webp|png|woff2))"/g)].map(m => m[1]), sw = lis('sw.js'), cons = lis('construire.mjs');
/* un fichier est nommé en entier, par son nom court ('bagel', 'peint'…), ou avec tout son dossier */
const dedans = (t, f) => t.includes(`'${f}'`) || f.includes('/') && (t.includes(`'${f.split('/').pop().split('.')[0]}'`) || t.includes(`'${f.split('/')[0]}'`)); let n = 0;
for (const f of page) { A.ok(dedans(sw, f), 'sw.js : il manque ' + f); A.ok(dedans(cons, f), 'construire.mjs : il manque ' + f); A.ok(fs.existsSync(d + f), 'fichier absent : ' + f); n++ }
const ids = [...lis('index.html').matchAll(/<symbol id="i-([\w-]+)"/g)].map(m => m[1]), js = fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => [f, lis(f)]);
for (const [f, t] of js) for (const m of t.matchAll(/\bic\('([\w-]+)'\)|past\('([\w-]+)'/g)) A.ok(ids.includes(m[1] || m[2]), `${f} : icône inconnue « ${m[1] || m[2]} »`);
/* les deux manifestes ne diffèrent que d'une chose : l'adresse de départ (reprise.js) */
const m1 = JSON.parse(lis('manifest.webmanifest')), m2 = JSON.parse(lis('installe.webmanifest')); A.equal(m1.start_url, './'); delete m1.start_url; A.deepEqual(m2, m1, 'installe.webmanifest n’est plus la copie de manifest.webmanifest'); for (const f of ['manifest.webmanifest', 'installe.webmanifest']) { A.ok(dedans(sw, f) && dedans(cons, f), f); n++ }
/* se connecter avec son mot de passe : la page et les mentions s'ouvrent ensemble, et seulement avec CONNEXION=oui */
const os = require('os'), { execFileSync } = require('child_process'), tmp = fs.mkdtempSync(os.tmpdir() + '/pandodo-');
for (const [val, ouvert] of [[undefined, 0], ['non', 0], ['Oui', 0], ['oui', 1]]) { const env = { ...process.env }; delete env.CONNEXION; if (val) env.CONNEXION = val; execFileSync(process.execPath, ['construire.mjs', tmp + '/site'], { cwd: d, env }); const p = fs.readFileSync(tmp + '/site/index.html', 'utf8'), m = fs.readFileSync(tmp + '/site/mentions.html', 'utf8');
  A.equal(p.includes('<meta name="connexion" content="oui">'), !!ouvert, 'la page, CONNEXION=' + val); A.equal(m.includes('ne te demande jamais ton mot de passe'), !ouvert, 'les mentions, CONNEXION=' + val); A.equal((m.match(/ton identifiant École Directe/g) || []).length, ouvert ? 3 : 0); A.ok(!/data-connexion|hidden/.test(m), 'aucune phrase cachée ne reste') }
fs.rmSync(tmp, { recursive: true });
console.log(n + ' fichiers rangés aux trois endroits');
