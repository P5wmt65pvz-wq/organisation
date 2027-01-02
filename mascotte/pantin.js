/* Les créatures vivantes : un dessin peint, découpé (corps, bras, paupières) et posé sur un squelette.
   Chaque point du dessin suit un peu le corps, la tête, une jambe ou la queue : rien ne casse, rien ne s'allonge.
   Dessins : persos/vif/<id>-<stade>.webp ; squelettes : pantins.js (fabriqués par outils/creatures).
   Repère d'une pose : boîte de 100 unités, pieds au sol à y = 104, comme dans mascotte.js. */
(function () {
  const REPOS = { cx: 50, cy: 59, r: 0, yaw: 24, pit: 0, sx: 1, sy: 1, hlx: 13, hly: 79, hlz: 6, hrx: 87, hry: 79, hrz: 6, flx: 38, fly: 97, flz: 3, frx: 62, fry: 97, frz: 3, lx: 0, ly: 0, px: 0, pz: 0 };
  const TAILLE = [0, 100, 114, 128], RD = Math.PI / 180, borne = (v, a, b) => Math.max(a, Math.min(b, v)), doux = (a, b, v) => { v = borne((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) }, tour = a => ((a + 180) % 360 + 360) % 360 - 180;
  const OEIL = { joie: 'joie', effort: 'effort', mal: 'effort', dodo: 'clos', compte: 'clos' };
  /* couleurs : tourne les teintes sans toucher à la lumière (t : degrés, v : vivacité, l : clarté) ; même calcul que « hue-rotate() saturate() brightness() » sur les images fixes */
  function matrice(t, v, l) { const c = Math.cos(t * RD) * v, s = Math.sin(t * RD) * v; return [.213 + .787 * c - .213 * s, .213 - .213 * c + .143 * s, .213 - .213 * c - .787 * s, .715 - .715 * c - .715 * s, .715 + .285 * c + .14 * s, .715 - .715 * c + .715 * s, .072 - .072 * c + .928 * s, .072 - .072 * c - .283 * s, .072 + .928 * c + .072 * s].map(x => x * l) }
  const VS = 'attribute vec4 p;varying vec2 t;uniform vec3 c;void main(){t=p.zw;gl_Position=vec4((p.x-c.x)/c.z*2.-1.,1.-(p.y-c.y)/c.z*2.,0.,1.);}';
  const FS = 'precision mediump float;varying vec2 t;uniform sampler2D s;uniform mat3 m;void main(){vec4 k=texture2D(s,t);gl_FragColor=vec4(clamp(m*k.rgb,0.,k.a),k.a);}';

  /* un squelette prêt à servir : tout en unités de pose */
  const faits = {};
  function squelette(nom) {
    if (faits[nom]) return faits[nom]; const d = window.PANTINS && PANTINS[nom]; if (!d) return null;
    const H = TAILLE[+nom.slice(-1)] || 100, k = H / (d.b[3] - d.b[1]), xc = (d.piG[0] + d.piD[0]) / 2, U = p => p && [50 + (p[0] - xc) * k, 104 + (p[1] - d.b[3]) * k], E = 512 / 800;
    const s = { H, g: H / 100, k, n: d.v.length / 7, base: [], bras: {}, f: [], cou: U(d.cou), qu: U(d.qu), haG: U(d.haG), haD: U(d.haD), piG: U(d.piG), piD: U(d.piD), epG: U(d.epG), epD: U(d.epD), maG: U(d.maG), maD: U(d.maD), lG: d.lG, lD: d.lD, der: d.der || [], yeux: d.y };
    s.c = [(s.haG[0] + s.haD[0]) / 2, (s.cou[1] + (s.haG[1] + s.haD[1]) / 2) / 2]; s.haut = 104 - H;
    for (let i = 0; i < d.v.length; i += 7) { const [x, y] = U([d.v[i], d.v[i + 1]]); s.base.push({ x, y, u: d.v[i] * E / 1024, w: d.v[i + 1] * E / 512, p: d.v.slice(i + 2, i + 7).map(v => v / 100), t: Math.pow(borne((s.cou[1] - y) / (s.cou[1] - s.haut) - .42, 0, 1) / .58, 2) }) }
    const carre = r => ({ x0: r[0], y0: r[1], l: r[2], h: r[3], u: r[4] / 1024, w: r[5] / 512, du: r[6] / 1024, dw: r[7] / 512 }), Q = 6;
    for (const c of 'GD') { const r = carre(d['b' + c]), S = s['ep' + c], M = s['ma' + c], vx = M[0] - S[0], vy = M[1] - S[1], L = vx * vx + vy * vy, pts = [];
      for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) { const [x, y] = U([r.x0 + r.l * i / Q, r.y0 + r.h * j / Q]), t = ((x - S[0]) * vx + (y - S[1]) * vy) / L; pts.push({ x: x - S[0], y: y - S[1], u: r.u + r.du * i / Q, w: r.w + r.dw * j / Q, t: doux(-.05, .34, t) }) }
      s.bras[c] = pts; s['a' + c] = Math.atan2(vy, vx) / RD; s['L' + c] = Math.sqrt(L) }
    s.lids = d.y.map(o => { const q = {}; for (const e in o) { const r = carre(o[e]); q[e] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([i, j]) => { const [x, y] = U([r.x0 + r.l * i, r.y0 + r.h * j]); return { x, y, u: r.u + r.du * i, w: r.w + r.dw * j } }) } return q });
    /* ordre de peinture : bras de derrière, corps, paupières, bras de devant */
    const nb = (Q + 1) * (Q + 1), I = [], grille = o => { for (let j = 0; j < Q; j++) for (let i = 0; i < Q; i++) { const a = o + j * (Q + 1) + i, b = a + 1, c = a + Q + 1; I.push(a, b, c, b, c + 1, c) } }, oB = { G: s.n, D: s.n + nb }, oL = s.n + 2 * nb;
    for (const c of s.der) grille(oB[c]); for (const i of d.f) I.push(i); for (let n = 0; n < s.lids.length; n++) { const a = oL + n * 4; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } for (const c of 'GD') if (!s.der.includes(c)) grille(oB[c]);
    s.I = new Uint16Array(I); s.total = oL + s.lids.length * 4; return faits[nom] = s;
  }

  /* pose → position de chaque point (x, y, u, v) */
  function place(s, q, humeur, cil, etat, info, now, V) {
    const m = etat.flip < 0, g = s.g, tenu = info.tient === 'tete', barre = info.tient === 'mains', inv = v => m ? 100 - v : v, r0 = m ? -q.r : q.r, vire = Math.abs(q.pit) > 40, pit = vire ? q.pit : q.pit * .4, pen = r0 + pit;
    const A = m ? { mg: [100 - q.hrx, q.hry], md: [100 - q.hlx, q.hly], pg: [100 - q.frx, q.fry], pd: [100 - q.flx, q.fly] } : { mg: [q.hlx, q.hly], md: [q.hrx, q.hry], pg: [q.flx, q.fly], pd: [q.frx, q.fry] };
    const tx = (inv(q.cx) - 50) * g, ty = (q.cy - 59) * g, tour1 = Math.abs(tour(pen)) > 55;
    const rot = a => { a *= RD; return [Math.cos(a), Math.sin(a)] }, [cb, sb] = rot(pen);
    const B = (x, y) => { x = (x - s.c[0]) * q.sx; y = (y - s.c[1]) * q.sy; return [s.c[0] + tx + x * cb - y * sb, s.c[1] + ty + x * sb + y * cb] };
    /* tête : elle garde l'équilibre et suit avec un léger retard */
    const px = (m ? -q.px : q.px), th = info.sol ? -pen * .82 : tenu ? px * 8 : borne((tour1 ? 0 : -tour(pen) * .42) + (vire ? 0 : q.pit * .55) + px * 15 + (info.tete || 0), -26, 26), [ct, st] = rot(pen + th), n = B(...s.cou), ex = 1 + (q.sx - 1) * .5, ey = 1 + (q.sy - 1) * .5;
    const T = (x, y, t) => { x = (x - s.cou[0]) * ex; y = (y - s.cou[1]) * ey + (q.pz || 0) * 3; if (t) { x += (px * 17 + Math.sin(now * 5.2 + y * .12) * .55 * info.vie) * t * g; y += (q.pz || 0) * 9 * t * g } return [n[0] + x * ct - y * st, n[1] + x * st + y * ct] };
    /* jambes : le pied va où la pose le demande, jamais plus loin que la longueur de la jambe */
    const pied = (ha, pi, cible, x0) => { const h = B(...ha), L0 = Math.hypot(pi[0] - ha[0], pi[1] - ha[1]); let x = pi[0] + (cible[0] - x0) * g, y = pi[1] + (cible[1] - 97) * g; const dx = x - h[0], dy = y - h[1], L = Math.hypot(dx, dy), k = L > L0 * 1.1 ? L0 * 1.1 / L : L < L0 * .42 ? L0 * .42 / Math.max(L, .01) : 1; x = h[0] + dx * k; y = h[1] + dy * k; const leve = borne((pi[1] - y) / 14, 0, 1), a = tour1 ? pen : pen * .3 - (x - pi[0] - tx) * leve * 1.5, [c, z] = rot(borne(a, -999, 999)); return (X, Y) => { X -= pi[0]; Y -= pi[1]; return [x + X * c - Y * z, y + X * z + Y * c] } };
    const G = pied(s.haG, s.piG, A.pg, 38), D = pied(s.haD, s.piD, A.pd, 62);
    const qa = s.qu ? (info.sol ? pen * .1 : pen) + Math.sin(now * 2.7) * 7 * info.vie - px * 42 : 0, [cq, sq] = rot(qa), nq = s.qu && B(...s.qu), K = (x, y) => { x -= s.qu[0]; y -= s.qu[1]; return [nq[0] + x * cq - y * sq, nq[1] + x * sq + y * cq] };
    let o = 0; const met = (p, u, w) => { V[o++] = p[0]; V[o++] = p[1]; V[o++] = u; V[o++] = w };
    for (const v of s.base) { const w = v.p; let x = 0, y = 0, a; if (w[0]) { a = B(v.x, v.y); x += a[0] * w[0]; y += a[1] * w[0] } if (w[1]) { a = T(v.x, v.y, v.t); x += a[0] * w[1]; y += a[1] * w[1] } if (w[2]) { a = G(v.x, v.y); x += a[0] * w[2]; y += a[1] * w[2] } if (w[3]) { a = D(v.x, v.y); x += a[0] * w[3]; y += a[1] * w[3] } if (w[4]) { a = K(v.x, v.y); x += a[0] * w[4]; y += a[1] * w[4] } met([x, y], v.u, v.w) }
    /* bras : tournent autour de l'épaule, longueur fixe */
    const mains = {}, bras = (c, cible, sens) => { const e0 = [sens * 24, 3], [c0, s0] = rot(pen), ox = 50 + (inv(q.cx) - 50) + e0[0] * c0 - e0[1] * s0, oy = q.cy + e0[0] * s0 + e0[1] * c0, vise = Math.atan2(cible[1] - oy, cible[0] - ox) / RD, repos = sens < 0 ? 127.4 : 52.6; let leve = tour(vise - repos - pen) * -sens; if (leve < -100) leve += 360;
      const S = B(...s['ep' + c]), l = s['l' + c], L = s['L' + c], lim = leve > 0 ? l[0] * Math.tanh(leve / l[0] * 1.08) : -l[1] * Math.tanh(-leve / l[1]); let but = lim;
      if (barre) but = tour(-90 + sens * (24 + 52 * (info.tire || 0)) - pen * .5 - s['a' + c]) * -sens; /* deux mains au bord : une traction */
      else if (info.sol) but = tour(Math.asin(borne((103 - S[1]) / L, -1, 1)) / RD - pen - s['a' + c]) * -sens; /* mains au sol : des pompes */
      const cle = 'a' + c; etat[cle] = etat[cle] === undefined || info.fige ? but : etat[cle] + (but - etat[cle]) * (barre || info.sol ? .5 : .55); const an = etat[cle] * -sens;
      const f = v => { const [c1, s1] = rot(pen + an * v.t); return [S[0] + v.x * c1 - v.y * s1, S[1] + v.x * s1 + v.y * c1] }; const M = s['ma' + c], E = s['ep' + c]; mains[c] = f({ x: M[0] - E[0], y: M[1] - E[1], t: 1 }); return f };
    const bg = bras('G', A.mg, -1), bd = bras('D', A.md, 1); for (const v of s.bras.G) met(bg(v), v.u, v.w); for (const v of s.bras.D) met(bd(v), v.u, v.w);
    const oe = OEIL[humeur] || (cil < .5 ? 'clos' : ''); for (const l of s.lids) for (let i = 0; i < 4; i++) { const v = oe && l[oe][i]; v ? met(T(v.x, v.y, 0), v.u, v.w) : met([0, 0], 0, 0) }
    /* accrochée ou tenue : tout le corps se place sous la prise */
    let ddx = 0, ddy = 0; if (barre) { ddx = 50 - (mains.G[0] + mains.D[0]) / 2; ddy = info.prise - (mains.G[1] + mains.D[1]) / 2 } else if (tenu) { const t = T(s.cou[0], s.haut + 8, 0); ddx = 50 - t[0]; ddy = info.prise - t[1] }
    etat.dx = ddx * (m ? -1 : 1); etat.dy = ddy;
    const fl = Math.abs(etat.flip) < .14 ? .14 * (etat.flip < 0 ? -1 : 1) : etat.flip; for (let i = 0; i < o; i += 4) { V[i] = 50 + (V[i] + ddx - 50) * fl; V[i + 1] += ddy }
    /* jamais sous le sol quand elle est posée */
    if (info.pose) { let bas = -1e9; for (let i = 0; i < s.n * 4; i += 4) if (V[i + 1] > bas) bas = V[i + 1]; if (bas > 106) for (let i = 0; i < o; i += 4) V[i + 1] -= bas - 106 }
    return { G: Math.hypot(mains.G[0] - B(...s.epG)[0], mains.G[1] - B(...s.epG)[1]) / s.LG, D: Math.hypot(mains.D[0] - B(...s.epD)[0], mains.D[1] - B(...s.epD)[1]) / s.LD };
  }

  /* un atelier = un canvas ; garde : image fixe (pour fabriquer les vignettes) */
  function atelier(cv, garde) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: !!garde, powerPreference: 'low-power' }); if (!gl) return null;
    const fait = (t, x) => { const h = gl.createShader(t); gl.shaderSource(h, x); gl.compileShader(h); return h }, p = gl.createProgram(); gl.attachShader(p, fait(gl.VERTEX_SHADER, VS)); gl.attachShader(p, fait(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
    const u = { c: gl.getUniformLocation(p, 'c'), m: gl.getUniformLocation(p, 'm') }, vb = gl.createBuffer(), ib = gl.createBuffer(), at = gl.getAttribLocation(p, 'p'); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 4, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    const tex = {}; let A = null, V = null, nomA = '', coul = [0, 1, 1], etat = { flip: 1, cote: 1 }, avant = 0, longueurs = null;
    return {
      gl,
      prepare(nom, ok) { if (tex[nom] && tex[nom].pret) return ok(nom); const s = squelette(nom); if (!s) return; const im = new Image(); im.onload = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); tex[nom] = { t, pret: true }; if (nomA && tex[nomA]) gl.bindTexture(gl.TEXTURE_2D, tex[nomA].t); ok(nom) }; im.src = 'persos/vif/' + nom + '.webp' },
      peau(nom) { const s = squelette(nom); if (!s || !tex[nom]) return false; A = s; nomA = nom; V = new Float32Array(s.total * 4); gl.bindTexture(gl.TEXTURE_2D, tex[nom].t); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.I, gl.STATIC_DRAW); etat = { flip: etat.flip, cote: etat.cote, dx: 0, dy: 0 }; return true },
      /* cadre : [x gauche, y haut, côté] ; info : tient ('mains' au bord ou 'tete', prise = hauteur de la prise), sol (mains par terre), pose (au sol) */
      dessine(q, humeur, cil, cadre, info) {
        if (!A) return; const t = garde ? 0 : performance.now() / 1000, dt = borne(t - avant, 0, .05); avant = t; const y = Math.sin(q.yaw * RD); if (y > .2) etat.cote = 1; else if (y < -.2) etat.cote = -1;
        if (garde) etat.flip = etat.cote; else { const d = etat.cote - etat.flip, v = dt * 15; etat.flip += Math.abs(d) < v ? d : Math.sign(d) * v }
        info = Object.assign({ prise: 4, vie: garde ? 0 : 1, fige: garde }, info); longueurs = place(A, q, humeur, cil, etat, info, t, V);
        gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform3f(u.c, cadre[0], cadre[1], cadre[2]); gl.uniformMatrix3fv(u.m, false, matrice(...coul)); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.drawElements(gl.TRIANGLES, A.I.length, gl.UNSIGNED_SHORT, 0);
      },
      colore(c) { coul = c || [0, 1, 1] }, longueurs: () => longueurs, decal: () => [etat.dx || 0, etat.dy || 0], portee: () => A ? (A.epG[1] + A.epD[1]) / 2 - (A.LG + A.LD) / 2 * .88 : 40
    };
  }
  window.PANTIN = { REPOS, TAILLE, atelier, squelette, matrice };
})();
