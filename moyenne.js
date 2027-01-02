/* Les notes : moyennes, « et si j'avais… », et ce qu'il faut pour une mention. Rien d'autre que des calculs (essais : tests/moyenne.cjs).
   Une matière : { nom, coef, notes: [{ v, sur, c }] }. Les notes restent sur l'appareil. */
const MOY = (() => {
  /* « 14,5 », « 7/10 », « 14.5 / 20 » ; null si ce n'est pas une note */
  function lis(t) { const m = /^\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*(?:\/\s*(\d{1,3}))?\s*$/.exec(String(t)); if (!m) return null; const v = +m[1].replace(',', '.'), sur = m[2] ? +m[2] : 20; return sur >= 1 && v <= sur ? { v, sur } : null }
  const pese = l => { let s = 0, p = 0; for (const [x, c] of l) if (x !== null && c > 0) { s += x * c; p += c } return p ? s / p : null };
  const matiere = m => pese(m.notes.map(n => [n.v / n.sur * 20, n.c]));
  const generale = l => pese(l.map(m => [matiere(m), m.coef]));
  /* la même liste avec une note en plus, sans toucher à l'originale */
  const avec = (l, i, n) => l.map((m, k) => k === i ? { ...m, notes: [...m.notes, n] } : m);
  /* Seuils du bac : Code de l'éducation, art. D334-11. Mêmes seuils annoncés pour le brevet 2027. */
  const MENTIONS = [[12, 'Assez bien'], [14, 'Bien'], [16, 'Très bien'], [18, 'Félicitations']];
  const mention = x => { let r = ''; for (const [s, n] of MENTIONS) if (x !== null && x + 1e-9 >= s) r = n; return r };
  /* contrôle continu 40 %, épreuves 60 % : la note à viser aux épreuves, arrondie au dixième du dessus. 0 : déjà gagné. null : hors de portée. */
  function besoin(moy, seuil) { const x = Math.ceil((seuil - .4 * moy) / .6 * 10 - 1e-6) / 10; return x <= 0 ? 0 : x > 20 ? null : x }
  const fr = (x, d = 1) => x === null ? '–' : x.toFixed(d).replace('.', ',');
  const EXEMPLE = () => [['Maths', [[13, 20, 2], [8.5, 10, 1], [11, 20, 2]]], ['Français', [[12, 20, 2], [14, 20, 1]]], ['Histoire-géo', [[15, 20, 1], [13.5, 20, 2]]], ['Anglais', [[16, 20, 1], [17, 20, 1]]], ['SVT', [[11, 20, 1], [14, 20, 1]]], ['EPS', [[15, 20, 1]]]].map(([nom, n]) => ({ nom, coef: 1, notes: n.map(([v, sur, c]) => ({ v, sur, c })) }));
  return { lis, matiere, generale, avec, mention, besoin, fr, MENTIONS, EXEMPLE };
})();
if (typeof module !== 'undefined') module.exports = MOY;
