/* Les créatures peintes : un vrai dessin, coupé en calques (corps, tête, bras, expressions), déformé en douceur et jamais redessiné.
   Même porte d'entrée que pantin.js : PANTIN.atelier choisit tout seul le bon moteur d'après le nom. Données : peints.js.
   « assis » : la créature est dessinée assise ; elle avance en petits bonds et se pose sur les cartes sans s'y accrocher (voir mascotte.js). */
(function () {
  const D = window.PEINTS || {}, vieux = PANTIN.atelier, RD = Math.PI / 180, N = 14, CAL = 9 /* calques d'une créature assise, ses habits compris */, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
  const tourne = (x, y, c, a) => { const k = Math.cos(a), s = Math.sin(a); x -= c[0]; y -= c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k] };
  const VISAGE = { joie: 'joie', effort: 'effort', mal: 'oh', oh: 'oh', dodo: 'clos', compte: 'clos', mange: 'clos' };
  const I = (() => { const l = []; for (let c = 0; c < CAL; c++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = c * (N + 1) * (N + 1) + j * (N + 1) + i; l.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1) } return new Uint16Array(l) })();
  const NB = (N + 1) * (N + 1) * 4;

  function place(s, q, humeur, etat, info, t, V) {
    const m = etat.flip < 0, k = PANTIN.TAILLE[1] / (s.sol - s.haut), tient = info.tient === 'tete', vie = info.vie, mange = info.mange || 0, dodo = humeur === 'dodo' ? 1 : 0;
    const r = (m ? -q.r : q.r) * RD, px = m ? -q.px : q.px, pz = q.pz || 0, main = m ? [100 - q.hlx, q.hly] : [q.hrx, q.hry], creux = q.cy - 59;
    const kx = borne(q.sx + creux * .004, .7, 1.4), ky = borne(q.sy - creux * .0055, .6, 1.3), pli = borne(q.pit, -20, 20) * .006 + px * .12, s0 = Math.sin(t * (dodo ? 1.9 : 2.5)) * (dodo ? 1.1 : .55) * vie * (tient ? 0 : 1);
    const mache = mange > .9 ? .5 - .5 * Math.cos(t * 16) : 0, bat = tient ? Math.sin(t * 12) * .2 : 0, pivot = tient ? s.prise : [s.mil, s.sol - 60];
    const aT = borne(-r * .4 + px * .32 + (info.tete || 0) * .012 + mange * .1 + Math.sin(t * 1.25) * .018 * vie, -.3, .3), aB = -1.32 * mange + (1 - mange) * borne((main[0] - 86) * .03 + (main[1] - 79) * .0022 + px * .5 + bat + Math.sin(t * 2.1 + .6) * .03 * vie, -.34, .3), aP = Math.sin(t * 2.6) * .05 * vie + px * .5 + bat * 1.6 + (mache ? Math.sin(t * 8) * .1 : 0), oreille = borne(pz * .5 + Math.abs(px) * .15, -.35, .35) + (Math.sin(t * 2.9) > .985 ? .2 * vie : 0);
    const tout = (x, y) => { const h = s.sol - y; x = s.mil + (x - s.mil) * (1 + (kx - 1) * (.45 + .75 * doux(300, 1000, y))) + pli * h * h / 1000; y = s.sol - h * ky; return r ? tourne(x, y, pivot, r) : [x, y] };
    const corps = (x, y) => { const g = Math.exp(-(((x - s.ventre[0]) / 360) ** 2 + ((y - s.ventre[1]) / 230) ** 2)); x += (x - s.ventre[0] + 60) * s0 * .05 * g; y -= s0 * (16 * doux(s.sol - 50, s.cou[1] - 80, y) + 10 * g); const d = doux(s.pied[0], s.pied[0] + 70, x) * doux(s.pied[1] - 220, s.pied[1] - 150, y); if (d) { const p = tourne(x, y, s.pied, aP); x += (p[0] - x) * d; y += (p[1] - y) * d } return tout(x, y) };
    const tete = (x, y) => { const a = doux(230, 130, Math.hypot(x - 270, y - 260)) * doux(420, 300, x), b = doux(190, 110, Math.hypot(x - 760, y - 130)) * doux(215, 150, y); if (a) { const p = tourne(x, y, [330, 330], -oreille); x += (p[0] - x) * a; y += (p[1] - y) * a } if (b) { const p = tourne(x, y, [730, 220], oreille); x += (p[0] - x) * b; y += (p[1] - y) * b }
      const j = Math.exp(-(((x - s.bouche[0]) / 210) ** 2 + ((y - s.bouche[1]) / 120) ** 2)); y += (mache * 30 + (info.voix || 0) * 14) * j; const p = tourne(x, y, s.cou, aT); return tout(p[0], p[1] + pz * 14 + mange * 4 + dodo * 12 - s0 * 16) };
    const mx = s.main[0] - s.ep[0], my = s.main[1] - s.ep[1], cB = Math.cos(aB), sB = Math.sin(aB), poing = [s.ep[0] + mx * cB - my * sB, s.ep[1] + mx * sB + my * cB], tige = -.12 * mange + mache * .06 + px * .6 + Math.sin(t * 2.1) * .03 * vie;
    const bras = (x, y) => { const f = doux(500, 250, y); let p = tourne(x, y, s.ep, aB); p = tourne(p[0], p[1], poing, tige * f); return tout(p[0] - 20 * mange, p[1] + 30 * mange - mache * 10 - s0 * 13) };
    const v = info.voix > .45 && !['mal', 'oh', 'dodo', 'effort'].includes(humeur) ? (humeur === 'joie' ? 'joie' : 'parle') : VISAGE[humeur] || (info.eveil ? 'rond' : ''), F = { corps, tete, bras, cache: corps };
    const ordre = mange > .12 ? ['dos', 'corps', 'cou', 'tete', v, 'chef', 'main', 'bras', 'cache'] : ['dos', 'corps', 'main', 'bras', 'cache', 'cou', 'tete', v, 'chef'], hT = s.hT || 512; let o = 0;
    for (const n of ordre) { const c = (!info.seule || n === 'tete' || n === v || n === 'chef') && s.c[n]; /* seule : juste la tête, pour l'autocollant des photos */ if (!c) { V.fill(0, o, o += NB); continue } const f = F[n] || (n === 'dos' || n === 'cou' ? corps : n === 'main' ? bras : tete); for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const p = f(c[0] + (c[2] - c[0]) * i / N, c[1] + (c[3] - c[1]) * j / N); V[o++] = 50 + (p[0] - s.mil) * k; V[o++] = 104 + (p[1] - s.sol) * k; V[o++] = (c[4] + c[6] * i / N) / 1024; V[o++] = (c[5] + c[7] * j / N) / hT } }
    /* penchée, elle repose toujours sur son point le plus bas ; tenue, elle pend sous le doigt */
    let dx = 0, dy = 0; if (tient) { const p = tout(...s.prise); dx = -(p[0] - s.mil) * k; dy = info.prise - 104 - (p[1] - s.sol) * k } else if (r) { let bas = -1e9; for (const p of s.bord) bas = Math.max(bas, tout(...p)[1]); dy = -(bas - s.sol - 10) * k }
    etat.dx = dx * (m ? -1 : 1); etat.dy = dy; /* demi-tour : elle se tasse un peu, sans jamais devenir plate comme une feuille */ const fl = (m ? -1 : 1) * (.62 + .38 * Math.abs(etat.flip)); for (let i = 0; i < o; i += 4) { V[i] = 50 + (V[i] + dx - 50) * fl; V[i + 1] += dy }
  }

  /* une famille de couleurs du dessin change de teinte (voir PELAGES) ; le trait et le reste ne bougent pas */
  function repeint(d, [h0, h1, s0, s1, dh, ks, kl]) {
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const R = d[i], V = d[i + 1], B = d[i + 2], M = Math.max(R, V, B), n = M - Math.min(R, V, B); if (n < 3 || M < 26) continue; let h = 60 * (M === R ? (V - B) / n : M === V ? 2 + (B - R) / n : 4 + (R - V) / n); while (h < h0 - 20) h += 360; const s = n / M;
      const w = borne((h - h0) / 7 + 1, 0, 1) * borne((h1 - h) / 7 + 1, 0, 1) * borne((s - s0) / .04 + 1, 0, 1) * borne((s1 - s) / .08 + 1, 0, 1); if (!w) continue;
      const H = (((h + dh) % 360 + 360) % 360) / 60, S = Math.min(1, s * ks), L = Math.min(255, M * kl), c = k => { const f = (k + H) % 6; return L - L * S * borne(Math.min(f, 4 - f), 0, 1) }; d[i] = R + (c(5) - R) * w; d[i + 1] = V + (c(3) - V) * w; d[i + 2] = B + (c(1) - B) * w }
  }
  function teint(im, [r, v, b, ...suite]) {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const I = g.getImageData(0, 0, c.width, c.height), d = I.data; if (suite.length) { repeint(d, [r, v, b, ...suite]); g.putImageData(I, 0, 0); return c }
    for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const R = d[i], V = d[i + 1], B = d[i + 2], ma = Math.max(R, V, B), l = (R + V + B) / 3; if (l > 105 || l < 20) continue; const w = borne((105 - l) / 35, 0, 1) * borne((.42 - (ma - Math.min(R, V, B)) / Math.max(ma, 1)) / .12, 0, 1) * borne((l - 20) / 16, 0, 1), k = l / 52; d[i] = R + (r * k - R) * w; d[i + 1] = V + (v * k - V) * w; d[i + 2] = B + (b * k - B) * w }
    g.putImageData(I, 0, 0); return c;
  }
  /* assis : elle avance en petits bonds ; pattes : elle marche et court sur ses quatre pattes */
  const fiche = id => { const s = D[id + '-1'] || {}; return s.debout ? D[s.debout] : s };
  PANTIN.teint = teint; PANTIN.assis = id => !!fiche(id).assis; PANTIN.pattes = id => !!fiche(id).q4 && !fiche(id).assis;
  PANTIN.atelier = function (cv, garde) {
    const a = vieux(cv, garde); if (!a) return a; const gl = a.gl, P = gl.getParameter(gl.CURRENT_PROGRAM), uc = gl.getUniformLocation(P, 'c'), um = gl.getUniformLocation(P, 'm'), tex = {}, assez = Math.max(NB * CAL, ...Object.values(D).filter(s => s.q4).map(s => BETES.compte(s) * 4)) + 3 * 169 * 4, V = new Float32Array(assez);
    let S = null, nomS = '', imgs = {}, coul = [0, 1, 1], etat = { flip: 1, cote: 1, face: 1, tour: 0, dx: 0, dy: 0 }, avant = 0, tasse = 0, elan = 0, vt = 0;
    /* une peau par couleur : le dessin d'origine, dont seul le pelage foncé est teint (le contour, les yeux, le bambou ne bougent pas) */
    const cle = (nom, p) => nom + (p ? p.join('-') : '') + (D[nom].habit ? '~' + D[nom].habit : ''), peau0 = (nom, p) => { if (tex[cle(nom, p)]) return tex[cle(nom, p)]; const nue = p ? teint(imgs[nom], p) : imgs[nom], im = window.HABITS ? HABITS.habille(nue, nom) : nue; for (const k in tex) if (k.includes('~') && !k.endsWith('~' + D[nom].habit)) { gl.deleteTexture(tex[k]); delete tex[k] } const lie = gl.getParameter(gl.TEXTURE_BINDING_2D), t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.bindTexture(gl.TEXTURE_2D, lie); return tex[cle(nom, p)] = t };
    /* la même créature dans une autre pose (Pandodo debout, Pandodo assis) : l'autre dessin arrive pendant qu'elle se tasse */
    let base = '', nI = 0; function pose(nom) { S = D[nom]; nomS = nom; if (S.q4 && !S.I) S.I = BETES.index(S); const i = S.q4 ? S.I : I; nI = i.length; gl.bindTexture(gl.TEXTURE_2D, peau0(nom, coul[3])); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, i, gl.STATIC_DRAW) }
    const ASSISE = { mange: 1, assis: 1, dodo: 1, sonne: 1, compte: 1 };
    return Object.assign({}, a, {
      prepare(nom, ok) { if (!D[nom]) return a.prepare(nom, ok); const l = [nom, D[nom].debout].filter(n => n && !imgs[n]); if (!l.length) return ok(nom); let n = l.length; for (const x of l) { const im = new Image(); im.onload = async () => { await im.decode().catch(() => { }); /* décodée à part : la page ne se fige pas */ imgs[x] = im; peau0(x, null); if (!--n) ok(nom) }; im.src = 'persos/vif/' + x + '.webp' } },
      peau(nom) { if (!D[nom]) { S = null; return a.peau(nom) } if (!imgs[nom]) return false; base = nom; pose(nom); etat.dx = etat.dy = 0; return true },
      dessine(q, humeur, cil, cadre, info) {
        if (!S) return a.dessine(q, humeur, cil, cadre, info); if (S !== D[nomS]) pose(nomS); /* il vient de changer d'habit */ if (S.sansBambou || D[base].sansBambou) info = Object.assign({}, info, { mange: 0 }); const t = garde ? 0 : performance.now() / 1000, dt = borne(t - avant, 0, .05); avant = t; const y = Math.sin(q.yaw * RD); if (y > .2) etat.cote = 1; else if (y < -.2) etat.cote = -1;
        /* assise, elle se relève pour se tourner : le tour en volume (betes.js) se fait debout */
        const tourne1 = D[base].debout && !garde && (etat.cote !== etat.face || etat.tour); if (!D[base].debout || garde || nomS !== base) etat.face = etat.cote; if (!S.q4) { etat.flip = etat.face; etat.tour = 0; etat.Y = null }
        if (D[base].debout && !garde) { const n = (ASSISE[info.etat] || !info.etat) && !tourne1 ? base : D[base].debout; /* elle se tasse d'abord, l'autre dessin prend la place au plus bas, puis elle se déplie comme un ressort */ if (n !== nomS) { elan += dt / .085; vt = 0; tasse = Math.min(1, elan * elan); if (elan >= 1) { pose(n); elan = 0; tasse = 1 } } else { elan = 0; vt += (-tasse * 380 - vt * 17) * dt; tasse += vt * dt } } if (Math.abs(tasse) > .004) q = Object.assign({}, q, { sy: q.sy * (1 - .3 * tasse), sx: q.sx * (1 + .17 * tasse) });
        info = Object.assign({ prise: 4, vie: garde ? 0 : 1, garde, cil, dt }, info); (S.q4 ? BETES.place : place)(S, S.q4 ? Object.assign({}, q) : q, humeur, etat, info, t, V);
        gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(uc, cadre[0], cadre[1], cadre[2]); gl.uniformMatrix3fv(um, false, PANTIN.matrice(coul[0], coul[1], coul[2])); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, nI, gl.UNSIGNED_SHORT, 0);
      },
      colore(c) { coul = c || [0, 1, 1]; a.colore(coul.slice(0, 3)); if (S) gl.bindTexture(gl.TEXTURE_2D, peau0(nomS, coul[3])) }, longueurs: () => S ? { G: 1, D: 1 } : a.longueurs(), decal: () => S ? [etat.dx, etat.dy] : a.decal(), portee: () => S ? S.q4 && S.assis ? 76 : 14 : a.portee()
    });
  };
})();
