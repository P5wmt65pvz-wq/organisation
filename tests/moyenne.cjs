/* Les notes : node tests/moyenne.cjs */
const A = require('node:assert'), M = require('../moyenne.js'); let n = 0; const ok = (nom, f) => { try { f(); n++ } catch (e) { console.log('RATÉ', nom, '\n', e.message); process.exitCode = 1 } };
const N = (v, c = 1, sur = 20) => ({ v, sur, c }), proche = (a, b) => A.ok(Math.abs(a - b) < 1e-9, a + ' ≠ ' + b);
ok('lire une note', () => { A.deepEqual(M.lis('14,5'), { v: 14.5, sur: 20 }); A.deepEqual(M.lis(' 7 / 10 '), { v: 7, sur: 10 }); for (const t of ['', 'abs', '21', '12/10', '-3', '5/0', '1e3', '12,345']) A.equal(M.lis(t), null, t) });
ok('moyennes pondérées', () => { const l = [{ nom: 'a', coef: 1, notes: [N(10), N(16, 2)] }, { nom: 'b', coef: 3, notes: [N(5, 1, 10)] }, { nom: 'vide', coef: 5, notes: [] }]; proche(M.matiere(l[0]), 14); proche(M.generale(l), 11); A.equal(M.matiere(l[2]), null); A.equal(M.generale([]), null) });
ok('et si : l’original ne bouge pas', () => { const l = [{ nom: 'a', coef: 1, notes: [N(10)] }], r = M.avec(l, 0, N(16)); proche(M.generale(r), 13); proche(M.generale(l), 10) });
ok('mentions aux seuils', () => { A.deepEqual([11.99, 12, 13.99, 14, 16, 18].map(M.mention), ['', 'Assez bien', 'Assez bien', 'Bien', 'Très bien', 'Félicitations']); A.equal(M.mention(null), '') });
ok('note à viser : elle suffit, et un dixième de moins ne suffit pas', () => { for (const m of [8, 10, 12.37, 14, 15.5]) for (const [s] of M.MENTIONS) { const b = M.besoin(m, s); if (b === null) A.ok(.4 * m + .6 * 20 < s); else if (b) { A.ok(.4 * m + .6 * b >= s - 1e-6); A.ok(.4 * m + .6 * (b - .1) < s) } } A.equal(M.besoin(14, 14), 14); A.equal(M.besoin(5, 16), null) });
ok('écriture', () => { A.equal(M.fr(13.456, 2), '13,46'); A.equal(M.fr(null), '–'); A.ok(M.generale(M.EXEMPLE()) > 13) });
console.log(n + ' essais sur les notes réussis');
