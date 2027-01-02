/* Se déplacer dans ses jours : le mois pour aller à une date, le doigt pour passer d'un jour ou d'un onglet à l'autre, tirer pour relire. Et le mot du panda. */
{
const { $, H, P, ic, past, toast, PLUS, auj, maj, calme, iphone, installee } = APP, PG = window.PAGES, { plus } = P;

/* ---------- le mois ---------- */
const BORNES = () => P.annee(auj());
let mois = ''; const autreMois = s => { const d = P.jourDe(mois + '-01'); return P.iso(new Date(d.getFullYear(), d.getMonth() + s, 1)).slice(0, 7) };
const du = j => { const d = P.jourDe(j); return `${d.getDate() === 1 ? '1er' : d.getDate()} ${P.MOIS[d.getMonth()]}` };
function cases() { const E = APP.E, a = auj(), v = APP.jourVu(), deb = mois + '-01', av = P.sem(deb), l = [];
  for (let i = 0; i < av; i++) l.push('<span></span>');
  for (let j = deb; j.slice(0, 7) === mois; j = plus(j, 1)) { const c = P.coursDu(E, j).length, cg = P.conge(E, j), t = E.notes.filter(n => !n.fait && (n.pour || n.j) === j), ep = P.epreuvesDu(E, j), ct = ep.length || t.some(n => P.controle(n.txt)), ac = P.activitesDu(E, j).length;
    l.push(`<button type="button" data-aller="${j}" class="${[cg ? 'cong' : c || ac ? '' : 'vide', j === a ? 'auj' : ''].join(' ').trim()}" aria-pressed="${j === v}"><span class="sr">${P.JOURS[P.sem(j)]} </span><b>${+j.slice(8)}</b><span class="sr">${H(`${du(j).replace(/^\d+/, '')}, ${cg ? cg.nom.toLowerCase() : c ? c + ' cours' : 'pas cours'}${ep.length ? ', épreuve' : ct ? ', contrôle' : t.length ? ', à rendre' : ''}`)}</span>${ct || t.length ? `<i class="${ct ? 'ct' : ''}"></i>` : ''}</button>`) }
  return l.join('') }
/* sous le mois : ce qui y tombe */
function dedans() { const E = APP.E, deb = mois + '-01', fin = plus(autreMois(1) + '-01', -1), a = auj(), l = [];
  for (const [d, r] of P.periodes(E.zone)) if (plus(d, 1) <= fin && plus(r, -1) >= deb) l.push([plus(d, 1), 'soleil', 'orange', 'Vacances', `Du ${du(plus(d, 1))} au ${du(plus(r, -1))}`]);
  for (const j in E.epreuves) if (j >= a && j >= deb && j <= fin) for (const x of E.epreuves[j]) l.push([j, 'diplome', 'rose', x.nom, `${maj(P.JOURS[P.sem(j)])} ${du(j)}, ${P.hm(P.min(x.de))}`]);
  for (const n of E.notes) { const j = n.pour || n.j; if (!n.fait && j >= a && j >= deb && j <= fin) l.push([j, P.controle(n.txt) ? 'jauge' : 'livre', P.controle(n.txt) ? 'rose' : 'bleu', n.txt, `${maj(P.JOURS[P.sem(j)])} ${du(j)}`]) }
  return l.sort((x, y) => x[0] < y[0] ? -1 : 1).slice(0, 7).map(([j, i, c, t, s]) => `<button type="button" class="rl" data-aller="${j < deb ? deb : j}">${past(i, c)}<span><b>${H(t)}</b><small>${H(s)}</small></span>${ic('droite')}</button>`).join('') }
PG.mois = { titre: 'Choisir un jour',
  corps() { if (!mois) mois = APP.jourVu().slice(0, 7); const [b0, b1] = BORNES().map(x => x.slice(0, 7)), d = P.jourDe(mois + '-01'), l = dedans(), legende = /<i class/.test(cases());
    return `<div class="semaine"><button type="button" class="rond verre" data-mois="-1" aria-label="Mois d’avant"${mois <= b0 ? ' style="visibility:hidden"' : ''}>${ic('gauche')}</button><p aria-live="polite"><b>${maj(P.MOIS[d.getMonth()])}</b> ${d.getFullYear()}</p><button type="button" class="rond verre" data-mois="1" aria-label="Mois d’après"${mois >= b1 ? ' style="visibility:hidden"' : ''}>${ic('droite')}</button></div>
    <div class="carte moisG"><div class="moisJ" aria-hidden="true">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<span>${x}</span>`).join('')}</div><div class="moisC" id="moC">${cases()}</div>${legende ? '<p class="legende"><span><i class="ct"></i>Contrôle, épreuve</span><span><i></i>À rendre</span></p>' : ''}</div>
    ${l ? `<p class="titre">Ce mois-ci</p><div class="groupe">${l}</div>` : ''}${mois !== auj().slice(0, 7) || APP.jourVu() !== auj() ? `<button type="button" class="btn large creux" data-aller="${auj()}">Revenir à aujourd’hui</button>` : ''}` },
  clic(e, b) { const z = b.dataset; if (z.mois) { mois = autreMois(+z.mois); APP.repage() } if (z.aller) { $('dPage').close(); if ($('dRegl').open) $('dRegl').close(); if (APP.vue !== 'cours') APP.onglet('cours'); APP.jour(z.aller) } },
  ferme() { mois = '' } };
/* au clavier, les flèches vont de jour en jour */
$('dPage').addEventListener('keydown', e => { const b = e.target.closest('#moC button'), s = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!b || !s) return; e.preventDefault(); const l = [...$('moC').querySelectorAll('button')], x = l[l.indexOf(b) + s]; if (x) return x.focus(); const [b0, b1] = BORNES(), j = plus(b.dataset.aller, s); if (j < b0 || j > b1) return; mois = j.slice(0, 7); APP.repage(); $('moC').querySelector(`[data-aller="${j}"]`).focus() });

/* ---------- le mot du panda ---------- */
PLUS.mot = j => APP.E.style.mot === false ? '' : `<button type="button" class="motJ" data-mot aria-label="Le mot du panda : ${H(P.phrase(j))} Le copier"><img src="${persoImg('panda')}" alt="" width="320" height="320"><span>${H(P.phrase(j))}</span></button>`;
$('mot').addEventListener('click', async e => { if (!e.target.closest('[data-mot]')) return; const t = P.phrase(auj()); if (navigator.share) try { return await navigator.share({ text: t }) } catch (x) { if (x.name === 'AbortError') return } try { await navigator.clipboard.writeText(t); toast('Copié. Envoie-le à qui en a besoin.') } catch (x) { } });

/* ---------- le doigt ---------- */
const M = document.querySelector('main'), ORDRE = ['cours', 'notes', 'accueil', 'panda', 'potes'], T = $('tire'), ARME = 74, tirable = !iphone || installee; // dans Safari, tirer recharge déjà la page
/* le jour d'à côté : le samedi et le dimanche vides sont sautés, comme dans la barre des jours */
const voisin = s => { const E = APP.E, [b0, b1] = BORNES(); let j = plus(APP.jourVu(), s); while (P.sem(j) > 4 && j !== auj() && !P.coursDu(E, j).length && !P.activitesDu(E, j).length) j = plus(j, s); return j < b0 || j > b1 ? '' : j };
const defile = el => { for (; el && el !== M; el = el.parentElement) if (el.scrollWidth > el.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true; return false };
let g = null, lit = false; const cible = () => APP.vue === 'cours' ? $('fil') : $('p-' + APP.vue), pose = (el, x) => { el.style.transform = x ? `translateX(${x}px)` : ''; el.style.opacity = x ? Math.max(.3, 1 - Math.abs(x) / 420) : '' };
const badge = y => { const p = Math.min(1, y / ARME); T.style.transform = `translate(-50%,${Math.round(Math.min(y, ARME + (y - ARME) * .2) - 62)}px) rotate(${Math.round((1 - p) * -28)}deg)`; T.toggleAttribute('data-pret', p >= 1) };
const range = () => { T.removeAttribute('data-pret'); T.removeAttribute('data-lit'); T.style.transform = '' };
M.addEventListener('touchstart', e => { if (g && g.el) pose(g.el, 0); g = null; const t = e.touches[0], c = e.target; if (e.touches.length > 1 || lit || t.clientX < 22 || t.clientX > innerWidth - 22 || c.closest('canvas,input,textarea,select,[data-tournable]')) return; g = { x: t.clientX, y: t.clientY, t: e.timeStamp, haut: scrollY <= 0, rail: defile(c) } }, { passive: true });
M.addEventListener('touchmove', e => { if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
  if (!g.sens) { if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return; g.sens = Math.abs(dx) > Math.abs(dy) * 1.5 && !g.rail ? 'x' : g.haut && tirable && dy > Math.abs(dx) * 1.5 && ['accueil', 'cours'].includes(APP.vue) ? 'y' : '-'; if (g.sens === '-') { g = null; return } if (g.sens === 'x') g.el = cible() }
  if (e.cancelable) e.preventDefault(); g.dx = dx; g.dy = dy * .55; if (g.sens === 'y') badge(Math.max(0, g.dy)); else if (!calme) pose(g.el, suivant(dx < 0 ? 1 : -1) ? dx * .8 : dx * .18) }, { passive: false });
const suivant = s => APP.vue === 'cours' ? voisin(s) : ORDRE[ORDRE.indexOf(APP.vue) + s] || '';
async function lache(e, annule) { if (!g) return; const { sens, dx = 0, dy = 0, el, t } = g, vite = Math.abs(dx) / Math.max(1, e.timeStamp - t) > .45; g = null; if (!sens) return;
  if (sens === 'y') { if (annule || dy < ARME) return range(); lit = true; T.setAttribute('data-lit', ''); badge(ARME); const [dit] = await Promise.all([APP.relire(), new Promise(r => setTimeout(r, 650))]); lit = false; range(); return toast(dit) }
  const s = dx < 0 ? 1 : -1, v = suivant(s); if (annule || !v || Math.abs(dx) < (vite ? 28 : 70)) { if (!calme && el.animate) el.animate([{ transform: `translateX(${dx * (v ? .8 : .18)}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.22,1,.36,1)' }); return pose(el, 0) }
  if (!calme) await el.animate([{ transform: `translateX(${dx * .8}px)`, opacity: .8 }, { transform: `translateX(${s * -innerWidth * .7}px)`, opacity: 0 }], { duration: 110, easing: 'ease-in' }).finished.catch(() => 0);
  pose(el, 0); document.documentElement.dataset.glisse = ''; if (APP.vue === 'cours') APP.jour(v); else APP.onglet(v); const n = cible(); if (!calme) await n.animate([{ transform: `translateX(${s * 90}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'cubic-bezier(.22,1,.36,1)' }).finished.catch(() => 0); delete document.documentElement.dataset.glisse }
M.addEventListener('touchend', e => lache(e)); M.addEventListener('touchcancel', e => lache(e, true));
}
