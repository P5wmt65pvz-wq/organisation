/* Ce que chaque créature sème quand elle joue : étoiles, pétales, éclairs, cristaux, flammes, feuilles, découpés dans son propre dessin (outils/creatures/peints/eclats.py), et la poussière sous ses pattes.
   Une petite toile posée derrière et devant elle, dessinée seulement quand quelque chose vole. */
window.ECLATS = function (boite, cote) {
  const CASE = { fennec: 0, tortue: 1, mouton: 2, chat: 3, cerbere: 4, panda: 5 }, cv = document.createElement('canvas'), g = cv.getContext('2d'), borne = (v, a, b) => Math.max(a, Math.min(b, v)), al = (a, b) => a + Math.random() * (b - a);
  cv.className = 'co-eclats'; cv.setAttribute('aria-hidden', 'true'); boite.prepend(cv); let l = [], im = null, peau = '', src = null, sale = false, d = 0;
  function charge() { if (im) return; im = new Image(); im.onload = () => { src = im; const p = peau; peau = ''; habille(p) }; im.src = 'persos/vif/eclats.webp' }
  let vert = null; function habille(p, teinte) { charge(); if (teinte !== undefined) vert = teinte; const k = p; if (!src || !k) { peau = k; return } peau = k; image = vert && vert.length > 3 && PANTIN.teint ? PANTIN.teint(src, vert) : src }
  let image = null;
  /* chaque matière vole à sa façon : [élan, montée, poids, frein, durée, taille, rotation] */
  const LOI = { fennec: [150, 170, 260, 1.6, 1.1, 13, 5], tortue: [80, 190, 120, 2.4, 1.9, 13, 2.4], mouton: [230, 120, 90, 2.6, .62, 15, 1.2], chat: [170, 150, 520, 1.2, .9, 10, 6], cerbere: [34, 95, -60, 1.1, .95, 12, .8], panda: [55, 90, 210, 2, 1.1, 10, 4] };
  return {
    habille,
    /* n éclats partis de (x, y) à l'écran ; sens : 0 tout autour, sinon vers ce côté */
    jette(qui, x, y, n, force = 1) { charge(); const L = LOI[qui]; if (!L || l.length > 40) return; cv.classList.toggle('devant', qui === 'panda'); for (let i = 0; i < n; i++) { const a = n > 2 ? borne((i + al(.15, .85)) / n * 2 - 1, -1, 1) : al(-1, 1), w = n > 2 ? qui === 'mouton' ? 50 : 26 : 13; l.push({ c: CASE[qui], x: x + a * w, y: y + al(-9, 9), vx: a * L[0] * force, vy: -(n > 2 ? .4 + .6 * Math.sqrt(1 - a * a) : al(.4, 1)) * L[1] * al(.8, 1.1) * force, p: L[2], f: L[3], t: 0, d: L[4] * al(.75, 1.2), s: L[5] * al(.7, 1.2), r: qui === 'cerbere' ? 0 : al(0, 6), vr: al(-1, 1) * L[6], b: al(0, 6) }) } },
    poussiere(x, y, n, sens = 0, force = 1) { if (l.length > 40) return; for (let i = 0; i < n; i++) { const a = sens ? -sens * al(.3, 1) : (i % 2 ? 1 : -1) * al(.45, 1); l.push({ c: -1, x: x + a * 12, y: y - 1, vx: a * 74 * force, vy: -al(6, 34) * force, p: 0, f: 3.6, t: 0, d: al(.28, .5), s: al(4, 7.5) * (.6 + .4 * force), r: 0, vr: 0, b: 0 }) } },
    /* (x, y) : le coin de la boîte à l'écran ; k : combien de pixels la boîte ajoute autour */
    image(dt, x, y) {
      if (!l.length) { if (sale) { g.clearRect(0, 0, cv.width, cv.height); sale = false } return false }
      const z = Math.min(devicePixelRatio || 1, 2); if (d !== z) { d = z; cv.width = cv.height = cote * z } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); sale = true;
      l = l.filter(e => (e.t += dt) < e.d);
      for (const e of l) { const u = e.t / e.d, fr = Math.exp(-e.f * dt); e.vx *= fr; e.vy = e.vy * fr + e.p * dt; e.x += (e.vx + (e.c === 1 || e.c === 5 ? Math.sin(e.t * 5 + e.b) * 26 : e.c === 4 ? Math.sin(e.t * 9 + e.b) * 16 : 0)) * dt; e.y += e.vy * dt; e.r += e.vr * dt;
        const px = e.x - x, py = e.y - y, a = Math.min(1, (1 - u) * 3), s = e.s * Math.min(1, e.t * 14 + .3) * (e.c === 4 ? 1.1 - .7 * u : e.c === -1 ? .7 + .8 * u : 1 - .35 * u * u);
        g.setTransform(z, 0, 0, z, px * z, py * z); g.globalAlpha = a;
        if (e.c < 0) { g.globalAlpha = a * .8; g.fillStyle = '#FFF6DF'; g.beginPath(); g.arc(0, -s * .45, s * .62, 0, 7); g.fill(); continue }
        if (!image) continue; if (e.c === 2 && Math.sin(e.t * 60 + e.b) < -.55) continue; g.rotate(e.c === 4 ? Math.sin(e.t * 12 + e.b) * .2 : e.r); g.drawImage(image, e.c * 64 * (image.width / 384), 0, image.width / 6, image.height, -s * .75, -s * .75, s * 1.5, s * 1.5) }
      g.globalAlpha = 1; return true
    }, vide() { l = [] }
  };
};
