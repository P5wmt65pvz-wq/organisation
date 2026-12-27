/* La copie de son Pandodo : un fichier à garder, et de quoi le relire sans rien croire sur parole. Chaque champ est vérifié (forme, taille, bornes) ; ce qui n'est pas connu est laissé de côté.
   COPIE.ecris({ nom, le, etat, fichiers, lumiere }) rend le texte ; COPIE.lis(texte) rend la même chose, propre, ou null. Marche aussi dans Node, pour les essais. */
(racine => {
  const non = undefined, T = (max, re) => v => typeof v === 'string' && v.length <= max && (!re || re.test(v)) ? v : non, N = (a, b) => v => typeof v === 'number' && v >= a && v <= b ? v : non, I = (a, b) => v => Number.isInteger(v) && v >= a && v <= b ? v : non, B = v => typeof v === 'boolean' ? v : non, U = (...l) => v => l.includes(v) ? v : non;
  const estO = v => !!v && typeof v === 'object' && !Array.isArray(v), L = (f, max) => v => Array.isArray(v) ? v.slice(0, max).map(x => f(x)).filter(x => x !== non) : non, nul = f => v => v === null ? null : f(v);
  /* un objet : ses champs connus ; s'il manque un champ obligatoire, on laisse tomber l'objet entier */
  const O = (s, ...oblige) => v => { if (!estO(v)) return non; const o = {}; for (const k in s) { const x = Object.prototype.hasOwnProperty.call(v, k) ? s[k](v[k]) : non; if (x !== non) o[k] = x; else if (oblige.includes(k)) return non } return o };
  const D = (re, f, max) => v => estO(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => re.test(k) && !/^(__proto__|constructor|prototype)$/.test(k)).slice(0, max).map(([k, x]) => [k, f(x)]).filter(x => x[1] !== non)) : non;

  const jour = /^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, J = T(10, jour), Jv = v => v === '' ? v : J(v), H = T(5, /^([01]\d|2[0-3]):[0-5]\d$/), Hv = v => v === '' ? v : H(v), id = T(24, /^[\w-]+$/), mot = T(20, /^(?!constructor$)[a-z]*$/), couleur = T(7, /^#[0-9a-f]{6}$/i), nomme = v => { const x = T(80)(v); return x === non || !x.trim() ? non : x }, minutes = N(0, 720);
  const daté = { nom: nomme, ou: T(60), de: H, a: H }, C = O({ ...daté, j: I(0, 6), s: U('A', 'B', '') }, 'nom', 'j', 'de', 'a'), lieu = O({ p: T(300), nom: T(200) }, 'p', 'nom'), parJour = D(jour, L(O(daté, 'nom', 'de', 'a'), 30), 500), signe22 = T(22, /^[\w-]{22}$/);
  const ETAT = O({
    v: U(2), nom: T(60), cours: L(C, 200), dates: parJour, annules: parJour, plage: nul(v => Array.isArray(v) && J(v[0]) && J(v[1]) ? [v[0], v[1]] : non), lien: v => v === '' ? v : T(1000, /^(https|webcals?):\/\/\S+$/i)(v), maj: N(0, 9e15), nouveau: L(O({ j: J, txt: T(300) }, 'j', 'txt'), 20),
    activites: L(O({ ...daté, j: I(0, 6), date: J, trajet: minutes, prep: minutes }, 'nom', 'de', 'a'), 80), notes: L(O({ id, txt: nomme2(300), j: Jv, pour: Jv, h: Hv, fait: B }, 'id', 'txt'), 400), zone: U('', 'A', 'B', 'C', 'non'),
    moy: O({ l: L(O({ nom: nomme, coef: N(0, 50), notes: L(O({ v: N(0, 200), sur: N(1, 200), c: N(0, 50), d: J }, 'v', 'sur'), 200) }, 'nom', 'coef', 'notes'), 40), exam: T(12, /^[a-z0-9]*$/), vise: N(0, 20) }), vacances: Jv, semA: Jv,
    bus: nul(O({ de: lieu, vers: lieu }, 'de', 'vers')), fixe: nul(O({ h: L(H, 20), marche: minutes, route: minutes }, 'h', 'marche', 'route')), deux: nul(O({ ref: J, trajet: minutes }, 'ref', 'trajet')),
    potes: L(O({ nom: nomme, cours: L(C, 200), semA: Jv, duo: O({ id: signe22, cle: signe22, cote: U('a', 'b'), depuis: J, lui: L(J, 200), vu: N(0, 9e15), venu: U(1), fini: U('pris', 'fini') }, 'id', 'cle', 'cote', 'depuis', 'lui') }, 'nom', 'cours'), 20), fiches: L(O({ nom: nomme, l: L(O({ q: nomme2(500), r: nomme2(800), b: I(0, 10), le: Jv }, 'q', 'r'), 600) }, 'nom', 'l'), 60),
    style: O({ panda: B, anim: B, vibre: B, penche: B, verre: B, unico: B, theme: mot, accent: v => mot(v) === non ? couleur(v) : v, teinte: mot, carte: mot, fond: mot, police: mot, mat: D(/^.{1,80}$/, couleur, 80), mot: B, mur: O({ quoi: mot, fond: mot, sem: mot }) }),
    regl: O({ prep: minutes, trajet: minutes, avance: minutes, trajets: D(/^[0-6]$/, minutes, 7), midi: B, sac: H, dodo: H, nuit: minutes, soir: H, phrase: H, tot: N(1, 60) }), rappels: D(/^[a-z]{1,12}$/, B, 20),
    reveil: O({ mode: U('auto', 'fixe'), fixe: H, libre: Hv, sauf: L(J, 60), fois: I(0, 10), pause: I(1, 30), son: mot, monte: B, mission: mot, niveau: I(1, 3) }), sautes: D(jour, L(T(100), 20), 60), tenue: D(/^[a-z]{1,12}$/, mot, 12), absences: L(O({ id, j: J, l: L(O({ nom: nomme, de: H, a: H, ok: B }, 'nom', 'de', 'a'), 20) }, 'id', 'j', 'l'), 100),
    cantine: O({ jours: L(I(0, 6), 7), lundi: Jv }), signe: T(100), jeu: O({ niveau: T(10, /^\w*$/), chrono: B, son: B, records: D(/^.{1,100}$/, I(0, 1e5), 200), defi: D(/^.{1,100}$/, O({ j: J, n: I(0, 1e5) }, 'j', 'n'), 200) }), matins: O({ total: I(0, 1e5), serie: I(0, 1e5), record: I(0, 1e5), dernier: Jv, jours: L(J, 200) }, 'total', 'serie', 'dernier'), levers: L(O({ j: J, s: N(0, 1e6) }, 'j', 's'), 60), panda: I(0, 30), photo: O({ cadre: mot, panda: U('coin', 'visage', 'sans') }), debut: U('vu'), visite: U(1), vuNeuf: Jv,
  }, 'v');
  function nomme2(max) { return v => typeof v === 'string' && v.trim() && v.length <= max ? v : non }
  const FICHIERS = ['fond', 'cantine', 'objet'], IMAGE = /^data:(image\/(?:jpeg|png|webp|gif|heic));base64,([A-Za-z0-9+/]+={0,2})$/;
  const COPIE = {
    FICHIERS, etat: ETAT,
    ecris: ({ nom, le, etat, fichiers, lumiere }) => { const e = { ...etat }; for (const k of ['alerte', 'vuServeur', 'envoyes', 'temps', 'routes', 'demo', 'vide']) delete e[k]; return JSON.stringify({ pandodo: 1, nom: nom || '', le, lumiere: lumiere || '', etat: e, fichiers: fichiers || {} }) },
    lis(t) { let v; try { v = JSON.parse(String(t).trim()) } catch (e) { return null } if (!estO(v) || v.pandodo !== 1) return null; const etat = ETAT(v.etat); if (!etat) return null; const fichiers = {}; for (const k of FICHIERS) { const x = estO(v.fichiers) && typeof v.fichiers[k] === 'string' && v.fichiers[k].length < 1.2e7 && IMAGE.exec(v.fichiers[k]); if (x) fichiers[k] = { type: x[1], b64: x[2] } }
      return { nom: T(40)(v.nom) || '', le: J(v.le) || '', lumiere: U('', 'matin', 'jour', 'soir', 'nuit')(v.lumiere) || '', etat, fichiers } },
  };
  racine.COPIE = COPIE; if (typeof module !== 'undefined') module.exports = COPIE;
})(typeof window !== 'undefined' ? window : globalThis);
