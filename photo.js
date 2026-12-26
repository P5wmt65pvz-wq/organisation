/* Lire une photo d'emploi du temps, sur l'appareil : rien n'est envoyé. On cherche les jours en haut et les heures à gauche,
   on découpe chaque colonne là où la couleur change, puis on lit chaque case toute seule. L'élève vérifie toujours après. */
window.PHOTO = (() => {
  const base = new URL('lecture/', document.baseURI).href, P = PLAN; let ouvrier = null;
  const charge = () => ouvrier = ouvrier || (async () => {
    if (!window.Tesseract) await new Promise((ok, non) => { const s = document.createElement('script'); s.src = base + 'tesseract.min.js'; s.onload = ok; s.onerror = non; document.head.append(s) });
    return Tesseract.createWorker('fra', 1, { workerPath: base + 'worker.min.js', corePath: base + 'tesseract-core-simd-lstm.wasm.js', langPath: base.replace(/\/$/, ''), workerBlobURL: false, cacheMethod: 'none' });
  })().catch(e => { ouvrier = null; throw e });
  const net = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), med = l => l.slice().sort((a, b) => a - b)[l.length >> 1];
  /* la droite y = a + b·x la plus proche des points */
  const droite = l => { const n = l.length, mx = l.reduce((s, p) => s + p[0], 0) / n, my = l.reduce((s, p) => s + p[1], 0) / n, v = l.reduce((s, p) => s + (p[0] - mx) ** 2, 0), b = v ? l.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / v : 0; return [my - b * mx, b] };
  const HEURE = /^\D{0,2}([01]?\d|2[0-3]) ?[hH:.] ?([0-5][0-9oO])?\D{0,2}$/, PLAGE = /([01]?\d) ?[hH:] ?([0-5]\d)?\s*(?:-|–|a|à)\s*([01]?\d) ?[hH:] ?([0-5]\d)?/;
  /* « sESs » → SES : une lettre de travers, ou deux dans un long mot */
  const dist = (a, b) => { let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = q } return p[b.length] };
  const proche = n => P.MATIERES.includes(n) ? n : P.MATIERES.find(m => dist(net(m), net(n)) <= (m.length > 6 ? 2 : m.length > 2 ? 1 : 0)) || n;
  async function lis(fichier, dis) {
    dis('Je prépare mes lunettes…'); const [w, im] = await Promise.all([charge(), createImageBitmap(fichier, { imageOrientation: 'from-image' })]);
    let k = Math.min(3, Math.max(1700 / im.width, .2)); k *= Math.min(1, Math.sqrt(14e6 / (im.width * k * im.height * k)));
    const LW = Math.round(im.width * k), LH = Math.round(im.height * k), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    /* l'image tournée d'un petit angle, puis en gris bien contrasté pour la première lecture */
    const pose = ang => { const m = Math.abs(Math.sin(ang)); c.width = Math.round(LW + LH * m); c.height = Math.round(LH + LW * m); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.translate(c.width / 2, c.height / 2); x.rotate(ang); x.drawImage(im, -LW / 2, -LH / 2, LW, LH); x.setTransform(1, 0, 0, 1, 0, 0) };
    const noir = () => { // noir et blanc selon le voisinage : les ombres et les cases colorées disparaissent
      const z = document.createElement('canvas'), t = z.getContext('2d', { willReadFrequently: true }), W = z.width = c.width, H = z.height = c.height; t.drawImage(c, 0, 0); const d = t.getImageData(0, 0, W, H), v = d.data, g = new Uint8Array(W * H), S = new Float64Array((W + 1) * (H + 1)), R = Math.round(W / 70);
      for (let y = 0, i = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++, i++) { s += g[i] = v[i * 4] * .3 + v[i * 4 + 1] * .59 + v[i * 4 + 2] * .11; S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + s } }
      for (let y = 0, i = 0; y < H; y++) { const y0 = Math.max(0, y - R), y1 = Math.min(H, y + R + 1); for (let x = 0; x < W; x++, i++) { const x0 = Math.max(0, x - R), x1 = Math.min(W, x + R + 1), m = (S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0]) / ((y1 - y0) * (x1 - x0)), q = g[i] / m; v[i * 4] = v[i * 4 + 1] = v[i * 4 + 2] = q > .85 ? 255 : q < .6 ? 0 : (q - .6) * 1020 } }
      t.putImageData(d, 0, 0); return z };
    const mots = async (z, mode) => { await w.setParameters({ tessedit_pageseg_mode: mode }); const { data } = await w.recognize(z, {}, { blocks: true, text: true }), l = []; for (const b of data.blocks || []) for (const p of b.paragraphs) for (const g of p.lines) for (const m of g.words) l.push({ t: m.text, L: g.words.map(q => [q.bbox.x0, q.bbox.x1, q.text]), x0: m.bbox.x0, x1: m.bbox.x1, x: (m.bbox.x0 + m.bbox.x1) / 2, y: (m.bbox.y0 + m.bbox.y1) / 2, h: m.bbox.y1 - m.bbox.y0 }); return { l, texte: data.text } };
    const lesJours = l => { const r = []; for (const m of l) { const n = net(m.t).replace(/[^a-z]/g, ''), j = P.JOURS.findIndex(d => n === d || n.length > 2 && n.length < 5 && d.startsWith(n)); if (j >= 0 && !r.some(d => d.j === j)) { let fin = m.x1; for (const [a, b, s] of m.L) if (a > m.x0 && a - fin < m.h * 1.2 && /^\d|^[a-zéû]+\.?$/i.test(s) && !P.JOURS.some(d => net(s).startsWith(d.slice(0, 3)) && !net(s).startsWith('mars'))) fin = b; r.push({ j, x: (m.x0 + fin) / 2, y: m.y }) } } return r };
    dis('Je cherche les jours et les heures…'); let l = [], jours = [], angle = 0, heures = [];
    for (const a of [0, .044, -.044, .087, -.087]) { pose(a); const m = await mots(noir(), '11'), q = lesJours(m.l); if (q.length > jours.length) { l = m.l; jours = q; angle = a } if (jours.length > 2) break }
    if (jours.length > 1) { const [, b] = droite(jours.map(d => [d.x, d.y])), a = angle - Math.atan(b); if (Math.abs(b) > .012 && Math.abs(a) < .3) { pose(a); const m = await mots(noir(), '11'), q = lesJours(m.l); if (q.length >= Math.min(3, jours.length)) { l = m.l; jours = q } else { pose(angle) } } else pose(angle) }
    if (jours.length < 2) return { cours: [], raison: 'Je ne vois pas les jours en haut.' };
    const [ox, lx] = droite(jours.map(d => [d.j, d.x])), [, pente] = droite(jours.map(d => [d.x, d.y])), gauche = ox + Math.min(...jours.map(d => d.j)) * lx - lx / 2, yj = med(jours.map(d => d.y)); if (!(lx > 40)) return { cours: [], raison: 'Les jours ne sont pas dans l’ordre.' };
    for (const m of l) { const h = HEURE.exec(m.t); if (h && m.x < gauche + lx * .12 && m.y > yj) heures.push([(+h[1]) * 60 + (+(h[2] || '0').replace(/o/gi, '0')), m.y - pente * (m.x - ox), m.x]) }
    if (heures.length > 3) { const [a, b] = droite(heures), e = heures.map(p => Math.abs(p[1] - a - b * p[0])), s = Math.max(8, med(e) * 4); heures = heures.filter((_, i) => e[i] < s) }
    heures.sort((p, q) => p[1] - q[1]); heures = heures.filter((p, i) => !i || p[0] > heures[i - 1][0]);
    /* d'une étiquette d'heure à la suivante, et la même pente au-delà ; le biais = la colonne des heures, si la feuille penche */
    const heure = y => { let i = heures.findIndex(p => p[1] > y); i = i < 0 ? heures.length - 1 : Math.max(1, i); const p = heures[i - 1], q = heures[i]; return p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]) };
    const biais = heures.length > 3 ? droite(heures.map(p => [p[1], p[2]]))[1] : 0, [a, b] = heures.length > 1 ? droite(heures) : [0, 0], sansHeures = heures.length < 2 || b <= 0, D = x.getImageData(0, 0, c.width, c.height).data, r = [], js = [...new Set([...jours.map(d => d.j), ...[0, 1, 2, 3, 4].filter(j => ox + j * lx < c.width - lx * .3 && ox + j * lx > lx * .3)])].sort();
    for (const j of js) {
      dis(`Je lis ${P.JOURS[j]}…`); const vu = jours.find(d => d.j === j), cx = vu ? vu.x : ox + j * lx, g = cx - lx / 2, dy = pente * (cx - ox), haut = Math.round(yj + 12), bas = c.height, B = [], bandes = [.07, .1, .13, .87, .9, .93].map(q => Math.round(g + q * lx)).filter(v => v > 0 && v < c.width), L = [];
      for (let y = haut; y < bas; y++) { const px = bandes.map(v => { const y2 = Math.min(c.height - 1, Math.max(0, Math.round(y + pente * (v - cx)))), i = (y2 * c.width + Math.min(c.width - 1, Math.max(0, Math.round(v + biais * (y - yj))))) * 4; return [D[i], D[i + 1], D[i + 2]] }); L.push([0, 1, 2].map(q => med(px.map(p => p[q])))); B.push(px) }
      const diff = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]), seg = []; let d = 0; // un bord = la couleur saute entre deux lignes proches
      for (let y = 4; y < L.length; y++) if (B[y].filter((p, i) => diff(p, B[y - 4][i]) > 17).length >= Math.min(4, bandes.length)) { if (y - 4 - d > 12) seg.push([d, y - 4]); d = y } if (L.length - d > 14) seg.push([d, L.length]);
      for (const [p, q] of seg) { const y0 = haut + p, y1 = haut + q, marge = 2, z = document.createElement('canvas'), W = Math.round(lx * .94), Z = y1 - y0 < 90 ? 1.6 : 1.2; z.width = W * Z + 24; z.height = (y1 - y0 - marge * 2) * Z + 24; const t = z.getContext('2d', { willReadFrequently: true }), f = L[Math.round((p + q) / 2)]; t.fillStyle = `rgb(${f})`; t.fillRect(0, 0, z.width, z.height); t.imageSmoothingQuality = 'high';
        if (y1 - y0 < lx * 6) t.drawImage(c, g + lx * .04 + biais * ((y0 + y1) / 2 - yj), y0 + marge, W, y1 - y0 - marge * 2, 12, 12, W * Z, (y1 - y0 - marge * 2) * Z);
        const N = t.getImageData(0, 0, z.width, z.height), v = N.data; let mn = 255, mx = 0, encre = 0; for (let i = 0; i < v.length; i += 4) { const o = v[i] * .3 + v[i + 1] * .59 + v[i + 2] * .11; v[i] = o; if (o < mn) mn = o; if (o > mx) mx = o } if (mx - mn < 60) continue;
        for (let i = 0; i < v.length; i += 4) { const o = Math.min(255, Math.max(0, (v[i] - mn) / (mx - mn) * 340 - 40)); if (o < 110) encre++; v[i] = v[i + 1] = v[i + 2] = o } if (encre < 60) continue; t.putImageData(N, 0, 0);
        const lignes = (await mots(z, '6')).texte.split('\n').map(s => s.replace(/^[^A-Za-zÀ-ÿ0-9]+|[^A-Za-zÀ-ÿ0-9.)]+$/g, '').trim()).filter(s => s.length > 1), pl = lignes.map(s => PLAGE.exec(s)).find(Boolean), nom = lignes.find(s => /[A-Za-zÀ-ÿ]{3}/.test(s) && !PLAGE.test(s)); if (!nom || /^(lun|mar|mer|jeu|ven|sam)/i.test(nom) && nom.length < 10) continue;
        const hb = v => heure(v - dy), h = v => Math.round(hb(v) / 5) * 5; let de, fin, brut; if (pl) { de = +pl[1] * 60 + (+pl[2] || 0); fin = +pl[3] * 60 + (+pl[4] || 0) } else if (sansHeures) continue; else { de = h(y0 - 4); fin = h(y1 + 7); brut = [hb(y0 - 4), hb(y1 + 7)] } if (!(fin - de >= 25 && fin - de <= 300 && de >= 390 && fin <= 1260)) continue;
        const salle = lignes.slice(1).map(s => /\b([A-Z]{0,2}\d{1,4}[A-Z]?)\b/.exec(s)).find(Boolean); r.push({ j, de: P.hhmm(de), a: P.hhmm(fin), nom: proche(P.propre(nom)), ou: salle ? salle[1] : '', brut }) }
    }
    /* photo de travers : plus on va vers la droite, plus les heures se décalent. On cherche la seule déformation (2 nombres pour toute la page)
       qui ramène toutes les cases sur des multiples de 5 minutes */
    const T = r.filter(c => c.brut).flatMap(c => c.brut.map(t => [c.j / 4, t - 720])), ecart = (e, d) => Math.sqrt(T.reduce((s, [u, t]) => { const v = t * (1 + e * u) + d * u; return s + (v - Math.round(v / 5) * 5) ** 2 }, 0) / T.length), droit = T.length ? ecart(0, 0) : 0;
    if (T.length > 7 && droit > .8) { let m = [9, 0, 0]; for (let e = -.08; e < .0801; e += .002) for (let d = -15; d <= 15; d += .5) { const v = ecart(e, d) + Math.abs(d) * .012 + Math.abs(e) * 2; if (v < m[0]) m = [v, e, d] }
      if (m[0] < droit * .8) for (const c of r) if (c.brut) { const v = c.brut.map(t => Math.round((720 + (t - 720) * (1 + m[1] * c.j / 4) + m[2] * c.j / 4) / 5) * 5); if (v[1] > v[0]) [c.de, c.a] = v.map(P.hhmm) } }
    r.forEach(c => delete c.brut);
    return { cours: r, raison: r.length ? '' : sansHeures ? 'Je ne vois pas les heures à gauche.' : 'Je n’arrive pas à lire les cases.' };
  }
  return { lis, ferme: async () => { const w = ouvrier; ouvrier = null; if (w) (await w).terminate() } };
})();
