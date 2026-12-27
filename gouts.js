/* Les goûts : thème, couleurs, carte du départ, fond, écriture. Tout est gratuit. Chargé dans l'en-tête, pour que l'appli s'ouvre déjà à ton style.
   Les dessins sont dans gouts.css, la page pour choisir dans vitrine.js. */
const GOUTS = (() => {
  const THEMES = [['', 'Sombre', '#1B2060', '#FFF8E6'], ['clair', 'Clair', '#E3F0FF', '#17203A'], ['mono', 'Noir et blanc', '#0A0A0A', '#F5F5F5'], ['auto', 'Auto', '', '']];
  /* la couleur des boutons, et son ombre */
  const ACCENTS = [['', 'Soleil', '#FFCB3D', '#C98F12'], ['menthe', 'Menthe', '#7CE3B1', '#2E8F63'], ['corail', 'Corail', '#FFA48C', '#B5553C'], ['ciel', 'Ciel', '#8ECBFF', '#3B7FBE'], ['lilas', 'Lilas', '#CDB2FF', '#7C5CC0'], ['mangue', 'Mangue', '#FFB14A', '#BF6E12'], ['citron', 'Citron', '#DFF45B', '#8FA21C'], ['pomme', 'Pomme', '#A5E86A', '#5A9A25'], ['lagon', 'Lagon', '#5FE0DC', '#1E8E8B'], ['bonbon', 'Bonbon', '#FFB0D9', '#B85A93'], ['peche', 'Pêche', '#FFC9A8', '#BC7A52'], ['neige', 'Neige', '#F2F4FF', '#9AA3C4']];
  /* le dégradé de la grande carte ; « '' » suit le ciel */
  const COULEURS = [['', 'Suit le ciel'], ['ocean', 'Océan', '#1550B8', '#0A6E86'], ['foret', 'Forêt', '#14694A', '#3A6B1E'], ['prune', 'Prune', '#5B2A9A', '#97306F'], ['braise', 'Braise', '#A3281E', '#A8500F'], ['framboise', 'Framboise', '#A3225C', '#6E2FA0'], ['cacao', 'Cacao', '#6B3E22', '#8A4B12'], ['encre', 'Encre', '#1D2338', '#39406A'], ['sapin', 'Sapin', '#0B5A5E', '#1C4F8F']];
  /* « vif » : ça bouge */
  const CARTES = [['', 'Feuilles', 1], ['unie', 'Toute simple'], ['nuages', 'Nuages', 1], ['vagues', 'Vagues', 1], ['lucioles', 'Lucioles', 1], ['filantes', 'Étoiles filantes', 1], ['aurore', 'Aurore', 1], ['bambous', 'Bambous'], ['montagnes', 'Montagnes'], ['arc', 'Arc-en-ciel'], ['retro', 'Soleil rayé'], ['neon', 'Néon', 1], ['ticket', 'Ticket'], ['cahier', 'Cahier']];
  const FONDS = [['', 'Le ciel'], ['uni', 'Uni'], ['pois', 'Pois'], ['carreaux', 'Grands carreaux'], ['bambous', 'Bambouseraie'], ['collines', 'Collines'], ['vichy', 'Vichy'], ['feuilles', 'Feuilles au vent', 1], ['neige', 'Neige', 1], ['pluie', 'Pluie', 1], ['bulles', 'Bulles', 1], ['filantes', 'Étoiles filantes', 1], ['lanternes', 'Lanternes', 1], ['aurore', 'Aurore', 1]];
  const POLICES = [['', 'Pandodo'], ['ronde', 'Toute ronde'], ['cahier', 'Au stylo'], ['bd', 'Bande dessinée'], ['pixel', 'Pixels'], ['machine', 'Machine à écrire'], ['chic', 'Chic'], ['lisible', 'Facile à lire']];
  const PALETTE = ['#3D6FD6', '#1E63A8', '#0B7E86', '#23804A', '#4C7A1E', '#7A6A12', '#96601A', '#B4531A', '#C0392B', '#A8403C', '#BC3C74', '#A03A9A', '#7650CE', '#5560C0', '#4A5578', '#6B4A3A'];

  /* contraste entre deux couleurs « #rrvvbb » (formule du W3C) */
  const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
  const lum = h => rvb(h).map(x => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0), contraste = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05) };
  const mele = (a, b, t) => { const x = rvb(a), y = rvb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)) };
  /* une couleur choisie à la main reste lisible : on l'éclaircit sous un texte foncé, on la fonce sous un texte blanc */
  const ajuste = (c, texte, vers) => { let r = c; for (let t = .05; contraste(r, texte) < 4.5 && t <= 1; t += .05) r = mele(c, vers, t); return r };
  const enBouton = c => ajuste(c, '#17203a', '#ffffff'), enBloc = c => ajuste(c, '#ffffff', '#000000'), estHex = c => /^#[0-9a-f]{6}$/i.test(c || '');

  const clair = matchMedia('(prefers-color-scheme:light)'), theme = s => s.theme === 'auto' ? clair.matches ? 'clair' : '' : s.theme || '';
  let vu = {}; try { vu = JSON.parse(localStorage.getItem('pandodo.look')) || {} } catch (e) { }
  function applique(s) {
    if (s) vu = s; const e = document.documentElement, d = e.dataset, t = theme(vu), a = estHex(vu.accent) ? enBouton(vu.accent) : (ACCENTS.find(x => x[0] === vu.accent) || [])[2], met = (k, v) => v ? e.style.setProperty(k, v) : e.style.removeProperty(k), c = COULEURS.find(x => x[0] === vu.teinte && x[2]);
    d.theme = t; d.accent = vu.accent || ''; d.fond = vu.fond || ''; d.police = vu.police || ''; e.toggleAttribute('data-verre', !!vu.verre); e.toggleAttribute('data-unico', !!vu.unico); e.toggleAttribute('data-fige', vu.anim === false);
    const o = t !== 'mono' && vu.accent && a; met('--soleil', o && a); met('--ombre', o && (estHex(vu.accent) ? mele(a, '#000000', .4) : ACCENTS.find(x => x[0] === vu.accent)[3])); met('--soleil-t', t === 'clair' && o && ajuste(a, '#DCEBFF', '#000000')); const g = t !== 'mono' && c; met('--c1', g && c[2]); met('--c2', g && c[3]);
    if (typeof CIEL !== 'undefined') CIEL.applique(); fond();
  }
  /* une copie du style, seule, pour l'ouverture : le reste de l'état est trop gros pour être lu si tôt */
  function garde(s) { try { const v = JSON.stringify({ theme: s.theme, accent: s.accent, teinte: s.teinte, carte: s.carte, fond: s.fond, police: s.police, verre: s.verre, unico: s.unico, anim: s.anim }); if (v !== localStorage.getItem('pandodo.look')) localStorage.setItem('pandodo.look', v) } catch (e) { } }
  /* les dessins des cartes et des fonds : du code, pas des images */
  const svg = (c, vb, d, x = '') => `<svg class="${c}" viewBox="${vb}" aria-hidden="true"${x}>${d}</svg>`, tire = g => () => (g = (g * 16807) % 2147483647) / 2147483647; // toujours le même hasard
  const FEUILLES = [[72, 12], [60, 62], [90, 78]].map(([x, y]) => svg('feuille', '0 0 30 30', '<path fill="currentColor" d="M3 27C2 13 11 3 27 3c1 14-8 24-24 24z"/>', ` style="left:${x}%;top:${y}%"`)).join('');
  const VAGUE = '<path d="M0 30C60 8 140 8 200 30S340 52 400 30S540 8 600 30S740 52 800 30V60H0z"/>', NUAGE = '<path d="M18 52a16 16 0 0 1 2-32 24 24 0 0 1 45-6 18 18 0 0 1 27 12 14 14 0 0 1 8 26z"/>', mou = ' preserveAspectRatio="none"';
  const etoiles = (n, g, h = 60) => { const t = tire(g); return Array.from({ length: n }, () => `<i class="eto" style="left:${Math.round(t() * 98)}%;top:${Math.round(t() * h)}%;--x:${Math.round(t() * 98)};--y:${Math.round(t() * 90)};opacity:${(.3 + t() * .6).toFixed(2)}"></i>`).join('') };
  const AURORE = [['#2BD7A0', '-20%', '-55%', '0s'], ['#5B7BFF', '35%', '-70%', '-4s'], ['#C25BFF', '10%', '10%', '-7s']].map(([c, x, y, r]) => `<i class="aur" style="left:${x};top:${y};animation-delay:${r};background:radial-gradient(closest-side,${c},transparent)"></i>`).join('');
  const DECOS = {
    '': FEUILLES, unie: '',
    nuages: [[8, 0], [44, -9], [70, -17]].map(([y, r], i) => svg('nua', '0 0 120 60', NUAGE, ` style="top:${y}%;animation-delay:${r}s;animation-duration:${26 + i * 7}s"`)).join(''),
    vagues: svg('vag', '0 0 800 60', VAGUE, mou) + svg('vag', '0 0 800 60', VAGUE, mou),
    lucioles: [[62, 14], [82, 34], [71, 56], [92, 70], [50, 84], [30, 92], [88, 90], [56, 38], [12, 78]].map(([x, y], i) => `<i class="luc" style="left:${x}%;top:${y}%;animation-delay:-${(i * .73).toFixed(2)}s"></i>`).join(''),
    filantes: etoiles(18, 71, 92) + [[52, 6, 0], [70, 30, -3.1]].map(([x, y, r]) => `<i class="filante" style="left:${x}%;top:${y}%;animation-delay:${r}s"></i>`).join(''),
    aurore: AURORE,
    bambous: svg('bam', '0 0 112 260', '<path d="M70 0h18v64H70zM70 69h18v88H70zM70 162h18v98H70zM38 0h12v110H38zM38 115h12v84H38zM38 204h12v56H38zM98 0h9v150h-9zM98 155h9v105h-9zM70 66C52 48 32 46 14 52c14 16 36 22 56 14zM88 160c10-18 22-24 24-24v26c-8 4-16 4-24-2zM38 112C28 98 14 94 0 96c8 14 22 20 38 16zM50 200c12-16 26-22 40-20-8 15-24 24-40 20z"/>', ' preserveAspectRatio="xMaxYMin slice"'),
    montagnes: svg('mon', '0 0 400 120', '<path d="M0 120V84L58 40 104 78 168 16 236 86 300 44 356 82 400 58V120z"/>', mou) + svg('mon', '0 0 400 120', '<path d="M0 120V70L44 96 120 34 190 92 262 50 330 98 400 40V120z"/>', mou),
    arc: svg('arc', '0 0 98 98', ['#FF8A80', '#FFC36B', '#FFF08A', '#9BE8B0', '#9CCBFF', '#D3B4FF'].map((c, i) => `<circle cx="98" cy="0" r="${93 - i * 8}" fill="none" stroke="${c}" stroke-width="8" opacity=".6"/>`).join('')),
    retro: svg('ret', '0 0 150 150', '<defs><linearGradient id="dgR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#FF7A5C"/></linearGradient></defs><g fill="url(#dgR)" opacity=".62"><path d="M75 5a70 70 0 0 1 70 66H5A70 70 0 0 1 75 5z"/><path d="M5 77h140l-3 14H8zM11 98h128l-7 12H18zM24 118h102l-12 9H36zM48 134h54l-13 7H61z"/></g>'),
    neon: '<div class="neo"><b></b></div>', ticket: '', cahier: '',
  };
  const deco = k => { const c = DECOS[k] === undefined ? '' : k || '', d = DECOS[c]; return !c ? d : c === 'unie' || c === 'cahier' ? '' : `<div class="decor" aria-hidden="true">${d}</div>` };
  const CHUTES = { feuilles: [13, 13, 9], neige: [26, 12, 8], pluie: [30, 1.1, .7], bulles: [16, 15, 10], lanternes: [9, 24, 14] };
  function scene(k, part = 1) {
    if (k === 'aurore') return AURORE.replace(/left:35%;top:-70%/, 'left:35%;top:-20%').replace(/left:10%;top:10%/, 'left:0%;top:45%').replace(/left:-20%;top:-55%/, 'left:-20%;top:-20%');
    if (k === 'filantes') return etoiles(Math.round(34 * part), 997) + [[58, 8, 0], [78, 26, -2.2], [40, 44, -4.1]].map(([x, y, r]) => `<i class="filante" style="left:${x}%;top:${y}%;animation-delay:${r}s"></i>`).join('');
    const c = CHUTES[k]; if (!c) return ''; const n = Math.max(5, Math.round(c[0] * part)), t = tire(k.length * 7919 + 13);
    return Array.from({ length: n }, (_, i) => { const d = c[1] + t() * c[2]; return `<i class="chute" style="--x:${((i + t() * .8) / n * 100).toFixed(1)};--d:${d.toFixed(1)}s;--r:-${(t() * d).toFixed(1)}s;--t:${(.55 + t() * .75).toFixed(2)}"></i>` }).join('');
  }
  /* le fond de la page ; une photo est posée par vitrine.js */
  let fait = ''; function fond() { const f = document.getElementById('fond'), k = vu.fond || ''; if (!f || fait === k) return; fait = k; f.dataset.fond = k; f.style.background = ''; f.innerHTML = scene(k) }
  if (clair.addEventListener) clair.addEventListener('change', () => applique());
  applique(); return { deco, scene, THEMES, ACCENTS, COULEURS, CARTES, FONDS, POLICES, PALETTE, contraste, mele, enBouton, enBloc, estHex, theme: () => theme(vu), applique, garde };
})();
