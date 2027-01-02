/* Les pages entières (dPage) : ce qui ne tient pas dans un onglet. PAGES.nom = { titre, corps(arg), clic(e, b), change(e), tape(e), apres(d, arg), ferme() }.
   N'importe quel bouton [data-page="nom"] l'ouvre ; « Retour » revient à la page d'avant. */
{
const { $, ic, past, H } = APP, d = $('dPage'), PAGES = window.PAGES = {}; let q = '', arg, dernier = '', pile = [];
const clef = a => { if (a.id) return '#' + CSS.escape(a.id); const k = [...a.attributes].filter(x => x.name.startsWith('data-')).map(x => `[${x.name}="${CSS.escape(x.value)}"]`).join(''); return k && a.nodeName.toLowerCase() + k };
function dessine(garde) {
  const p = PAGES[q], t = typeof p.titre === 'function' ? p.titre(arg) : p.titre, h = `<div class="cadre"><div class="haut"><button type="button" class="rond" data-retour aria-label="Retour">${ic('gauche')}</button><h2 id="pgT">${H(t)}</h2><span></span></div>${p.corps(arg)}</div>`;
  if (garde && h === dernier) return; const y = d.scrollTop, a = document.activeElement, f = garde && a && d.contains(a) ? clef(a) : '', rails = garde ? [...d.querySelectorAll('.rail')].map(r => r.scrollLeft) : [];
  dernier = h; d.dataset.q = q; d.innerHTML = h; d.scrollTop = garde ? y : 0; d.querySelectorAll('.rail').forEach((r, i) => { r.scrollLeft = rails[i] || 0 }); const x = f && d.querySelector(f); if (x) x.focus({ preventScroll: true }); if (p.apres) p.apres(d, arg);
}
const quitte = () => { const p = PAGES[q]; if (p && p.ferme) p.ferme() };
/* où il en était : la hauteur, les rangées qui défilent, et ce qu'il a touché */
const ici = () => { const a = document.activeElement; return [d.scrollTop, [...d.querySelectorAll('.rail')].map(r => r.scrollLeft), a && d.contains(a) ? clef(a) : ''] };
APP.page = (n, a) => { if (!PAGES[n]) return; if (d.open && q !== n) { const x = ici(); quitte(); pile.push([q, arg, x]) } q = n; arg = a; dernier = ''; dessine(false); if (!d.open) { d.showModal(); d.scrollTop = 0 } };
const refais = () => { if (d.open) dessine(true) }; APP.repage = () => APP.apresDoigt(refais);
APP.pageOuverte = () => d.open ? q : ''; APP.PAGE_ARG = () => arg;
/* il revient de lui-même : la page est là où il l'a laissée. C'est l'appli qui revient (il a choisi, enregistré) : la page se montre depuis le haut */
const retour = () => { if (!pile.length) return d.close(); quitte(); let x; [q, arg, x] = pile.pop(); dernier = ''; dessine(false); return x };
const revient = () => { const x = retour(); if (!x) return; const f = x[2] && d.querySelector(x[2]); if (f) f.focus({ preventScroll: true }); d.scrollTop = x[0]; d.querySelectorAll('.rail').forEach((r, i) => { r.scrollLeft = x[1][i] || 0 }) };
APP.retour = () => { retour() };
d.addEventListener('cancel', e => { if (e.target === d && pile.length) { e.preventDefault(); revient() } });
d.addEventListener('close', e => { if (e.target !== d || d.open) return; /* rouverte aussitôt : ce n'est pas une fermeture */ quitte(); pile = []; q = ''; d.innerHTML = '' });
d.addEventListener('click', e => { const b = e.target.closest('button,a,[role=button]'); if (!b || b.disabled) return; if (b.hasAttribute('data-retour')) return revient(); if (!b.dataset.page && PAGES[q] && PAGES[q].clic) PAGES[q].clic(e, b) });
for (const [ev, f] of [['change', 'change'], ['input', 'tape'], ['pas', 'pas'], ['submit', 'envoie']]) d.addEventListener(ev, e => { if (ev === 'submit') e.preventDefault(); if (PAGES[q] && PAGES[q][f]) PAGES[q][f](e, e.target) });
addEventListener('click', e => { const b = e.target.closest('[data-page]'); if (b) APP.page(b.dataset.page, b.dataset.arg) });
/* une ligne qui ouvre une page */
APP.PLUS.lp = APP.lp = (p, i, c, t, s, a) => `<button type="button" class="rl" data-ch data-page="${p}"${a === undefined ? '' : ` data-arg="${H(a)}"`}>${past(i, c)}<span><b>${H(t)}</b>${s ? `<small>${H(s)}</small>` : ''}</span>${ic('droite')}</button>`;
/* quand l'état change, la page ouverte suit (sauf si on est en train d'écrire) */
APP.PLUS.peint.push(() => { const a = document.activeElement; if (d.open && !(a && d.contains(a) && /^(text|search|number|time|date|textarea|url|password|email)$/.test(a.type || ''))) dessine(true) });
}
