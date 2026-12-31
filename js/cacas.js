/* Caças personalizáveis, mísseis, rastros e hangar.
   Script comum: precisa de window.THREE (r160) carregado antes. Expõe window.Cacas.
   Cada caça usa 3 chamadas de desenho: corpo (tudo que é opaco), vidro e chamas. */
(function () {
  "use strict";
  const T = window.THREE;
  if (!T) return;
  const PI = Math.PI,
    TAU = PI * 2;
  const lim = (v, a, b) => Math.max(a, Math.min(b, v)),
    mix = (a, b, t) => a + (b - a) * t;

  /* ====================================================================
     1. Opções e configuração
     ==================================================================== */
  const OPCOES = {
    modelo: [
      { id: "gaviao", nome: "Gavião" },
      { id: "arara", nome: "Arara" },
      { id: "harpia", nome: "Harpia" },
      { id: "boto", nome: "Boto" },
      { id: "arraia", nome: "Arraia" },
      { id: "libelula", nome: "Libélula" },
    ],
    pintura: [
      { id: "lisa", nome: "Lisa" },
      { id: "degrade", nome: "Degradê" },
      { id: "listras", nome: "Listras" },
      { id: "divisas", nome: "Setas" },
      { id: "raio", nome: "Raio" },
      { id: "camuflado", nome: "Camuflado" },
      { id: "tigrado", nome: "Tigrado" },
      { id: "xadrez", nome: "Xadrez" },
      { id: "chamas", nome: "Chamas" },
      { id: "pingos", nome: "Bolinhas" },
      { id: "furtiva", nome: "Furtiva" },
    ],
    missil: [
      { id: "dardo", nome: "Dardo" },
      { id: "foguete", nome: "Foguetão" },
      { id: "lapis", nome: "Lápis" },
      { id: "peixe", nome: "Peixe" },
      { id: "broca", nome: "Broca" },
    ],
    turbina: [
      { id: "roxa", nome: "Roxa", c: ["#fff4ff", "#9a4dff", "#3f6bff"] },
      { id: "azul", nome: "Azul", c: ["#f0fbff", "#2f9dff", "#1440ff"] },
      { id: "laranja", nome: "Laranja", c: ["#fff6d8", "#ff8a1f", "#ff2e12"] },
      { id: "verde", nome: "Verde", c: ["#f6ffe0", "#4dff6a", "#00b48a"] },
      { id: "rosa", nome: "Rosa", c: ["#fff0f6", "#ff4fa0", "#a020ff"] },
      { id: "gelo", nome: "Gelo", c: ["#ffffff", "#8ff4ff", "#38b6d8"] },
    ],
    /* casco, detalhe, visor, traje, pele, acessório */
    piloto: [
      { id: "bia", nome: "Bia Trovão", c: ["#ffd23c", "#20242e", "#ff7a2e", "#2b3f66", "#b97a52"], x: "raio" },
      { id: "tico", nome: "Tico Brasa", c: ["#e2342d", "#ffb02e", "#2a1520", "#3a3a44", "#e0a37c"], x: "moicano" },
      { id: "neide", nome: "Dona Neide", c: ["#c9a2f2", "#ff7fb2", "#fff0c2", "#7a3f8f", "#e8b795"], x: "bobes" },
      { id: "capi", nome: "Capi", c: ["#9a6a3f", "#6b4527", "#3fd0c0", "#ff5a3c", "#b98656"], x: "bicho" },
      { id: "parafuso", nome: "Parafuso", c: ["#aeb9c4", "#ff5a3c", "#66ff9a", "#56616c", "#8894a0"], x: "antena" },
      { id: "luna", nome: "Luna Neon", c: ["#1c1830", "#ff3fd0", "#37e8ff", "#2a2150", "#8a5a44"], x: "gato" },
      { id: "beto", nome: "Beto Sono", c: ["#3f8fd8", "#ffffff", "#1a2a4a", "#e8e2d0", "#c98f68"], x: "gorro" },
      { id: "nina", nome: "Nina Cometa", c: ["#f7f7f2", "#19b5a5", "#ffb84d", "#f2f2f2", "#8f5a3a"], x: "rabo" },
    ],
    roupa: [
      { id: "liso", nome: "Liso" },
      { id: "camuflado", nome: "Camuflado" },
      { id: "listras", nome: "Listras" },
      { id: "raios", nome: "Raios" },
      { id: "estrelas", nome: "Estrelas" },
      { id: "xadrez", nome: "Xadrez" },
      { id: "degrade", nome: "Degradê" },
    ],
    emblema: [
      { id: "nenhum", nome: "Nenhum" },
      { id: "estrela", nome: "Estrela" },
      { id: "raio", nome: "Raio" },
      { id: "sol", nome: "Sol" },
      { id: "lua", nome: "Lua" },
      { id: "onda", nome: "Onda" },
      { id: "pena", nome: "Pena" },
      { id: "folha", nome: "Folha" },
      { id: "coroa", nome: "Coroa" },
      { id: "garra", nome: "Garra" },
    ],
  };
  const CAMPOS = ["modelo", "pintura", "missil", "turbina", "piloto", "emblema"];
  const PADROES = [
    ["Trovão", "gaviao", "furtiva", "#8f8e8c", "#73767c", "#4b4e54", "dardo", "laranja", "bia", "nenhum"],
    ["Garoa", "harpia", "furtiva", "#5d6b78", "#46525f", "#c9ced2", "dardo", "azul", "nina", "pena"],
    ["Botinho", "boto", "camuflado", "#7d7a63", "#4c523f", "#2f332c", "foguete", "laranja", "capi", "nenhum"],
    ["Sombra", "arraia", "furtiva", "#33373d", "#282b31", "#8a2f26", "dardo", "laranja", "luna", "lua"],
    ["Mostarda", "arara", "camuflado", "#a08e6c", "#6d5f48", "#38332b", "lapis", "laranja", "tico", "garra"],
  ];
  function padrao(i) {
    const p = PADROES[(((i | 0) % 5) + 5) % 5];
    return {
      nome: p[0],
      modelo: p[1],
      pintura: p[2],
      cor1: p[3],
      cor2: p[4],
      cor3: p[5],
      missil: p[6],
      turbina: p[7],
      piloto: p[8],
      emblema: p[9],
    };
  }
  const acha = (campo, id) => OPCOES[campo].find((o) => o.id === id);
  function limpaNome(n) {
    if (typeof n !== "string") return "";
    return Array.from(
      n
        .slice(0, 200)
        .normalize("NFC")
        /* controle, formato, direção, acentos soltos e letras "em branco" */
        .replace(/[\p{Z}\s]+/gu, " ")
        .replace(/[\p{C}\p{M}\u115f\u1160\u2800\u3164\uffa0]/gu, "")
        .replace(/ +/g, " ")
        .trim(),
    )
      .slice(0, 14)
      .join("")
      .trim();
  }
  /* entrada não confiável: só passa id conhecido e cor #rrggbb */
  function normalizar(x) {
    if (typeof x === "string" && x.length < 2000)
      try {
        x = JSON.parse(x);
      } catch {
        x = null;
      }
    const o = x && typeof x === "object" ? x : {},
      r = padrao(0);
    r.nome = limpaNome(o.nome) || "Piloto";
    for (const k of CAMPOS) if (typeof o[k] === "string" && acha(k, o[k])) r[k] = o[k];
    for (const k of ["cor1", "cor2", "cor3"])
      if (typeof o[k] === "string" && /^#[0-9a-f]{6}$/i.test(o[k])) r[k] = o[k].toLowerCase();
    /* roupa: vazio = a cor de fábrica do piloto */
    for (const k of ["rc1", "rc2"]) r[k] = typeof o[k] === "string" && /^#[0-9a-f]{6}$/i.test(o[k]) ? o[k].toLowerCase() : "";
    r.roupa = OPCOES.roupa.some((q) => q.id === o.roupa) ? o.roupa : "liso";
    return r;
  }
  /* cores e estampa do macacão, prontas pro boneco 3D */
  const traje = (c) => {
    const p = acha("piloto", c.piloto).c;
    return { traje: c.rc1 || p[3], det: c.rc2 || p[1], estampa: c.roupa || "liso" };
  };

  /* ====================================================================
     2. Montador de malha: junta tudo numa geometria só, com normais suaves
     ==================================================================== */
  /* tipo de superfície de cada vértice; vira índice da paleta no shader */
  const K = {
    corpo: 0, asa: 1, leme: 2, cor2: 3, cor3: 4, escuro: 5, metal: 6, bocal: 7, brasa: 8, casco: 9,
    detalhe: 10, visor: 11, traje: 12, pele: 13, mA: 14, mB: 15, mC: 16, luzE: 17, luzD: 18, cor1: 19,
    pano1: 20, pano2: 21, pano3: 22,
  };
  class Malha {
    constructor() {
      this.p = [];
      this.n = [];
      this.m = [];
      this.u = [];
      this.e = [];
      this.i = [];
      this.t = []; /* etiqueta de cada triângulo, para quebrar em destroços */
      this.tag = "f";
    }
    /* grade de anéis [[x,y,z]...]; vira para fora sozinha, "dentro" inverte */
    grade(aneis, tipo, op = {}) {
      const L = aneis.length,
        C = aneis[0].length,
        fecha = op.fecha !== false,
        N = fecha ? C + 1 : C,
        b = this.p.length / 3,
        nn = new Float32Array(L * C * 3),
        tri = [];
      let cx = 0,
        cy = 0,
        cz = 0;
      for (const a of aneis)
        for (const q of a) {
          cx += q[0];
          cy += q[1];
          cz += q[2];
        }
      cx /= L * C;
      cy /= L * C;
      cz /= L * C;
      let vol = 0;
      const face = (i, j, k, l, q, r) => {
        const A = aneis[i][j % C],
          B = aneis[k][l % C],
          D = aneis[q][r % C],
          ux = B[0] - A[0],
          uy = B[1] - A[1],
          uz = B[2] - A[2],
          vx = D[0] - A[0],
          vy = D[1] - A[1],
          vz = D[2] - A[2],
          x = uy * vz - uz * vy,
          y = uz * vx - ux * vz,
          z = ux * vy - uy * vx;
        if (x * x + y * y + z * z < 1e-12) return;
        vol += x * (A[0] - cx) + y * (A[1] - cy) + z * (A[2] - cz);
        for (const [s, t] of [[i, j], [k, l], [q, r]]) {
          const o = (s * C + (t % C)) * 3;
          nn[o] += x;
          nn[o + 1] += y;
          nn[o + 2] += z;
        }
        tri.push(b + i * N + j, b + k * N + l, b + q * N + r);
      };
      for (let i = 0; i < L - 1; i++)
        for (let j = 0; j < N - 1; j++) {
          face(i, j, i + 1, j, i, j + 1);
          face(i, j + 1, i + 1, j, i + 1, j + 1);
        }
      const s = (vol < 0 ? -1 : 1) * (op.dentro ? -1 : 1);
      for (let i = 0; i < L; i++)
        for (let j = 0; j < N; j++) {
          const q = aneis[i][j % C],
            o = (i * C + (j % C)) * 3,
            l = Math.hypot(nn[o], nn[o + 1], nn[o + 2]) || 1;
          this.p.push(q[0], q[1], q[2]);
          this.n.push((s * nn[o]) / l, (s * nn[o + 1]) / l, (s * nn[o + 2]) / l);
          this.m.push(tipo, op.ao ? op.ao(i / (L - 1), j / (N - 1), q) : 1);
          const uv = op.uv ? op.uv(i, j, q) : [j / (N - 1), i / (L - 1)];
          this.u.push(uv[0], uv[1]);
          const e = op.emb ? op.emb(q) : null;
          this.e.push(e ? e[0] : 9, e ? e[1] : 9);
        }
      for (let t = 0; t < tri.length; t += 3)
        if (s > 0) this.i.push(tri[t], tri[t + 1], tri[t + 2]);
        else this.i.push(tri[t], tri[t + 2], tri[t + 1]);
      const tg = op.tag || this.tag;
      for (let t = 0; t < tri.length; t += 3) this.t.push(tg);
      return this;
    }
    /* repete a peça dos dois lados */
    par(f) {
      f(1);
      f(-1);
      return this;
    }
    junta(o, M, tag) {
      const b = this.p.length / 3,
        v = new T.Vector3(),
        nm = new T.Matrix3().getNormalMatrix(M);
      for (let i = 0; i < o.p.length; i += 3) {
        v.set(o.p[i], o.p[i + 1], o.p[i + 2]).applyMatrix4(M);
        this.p.push(v.x, v.y, v.z);
        v.set(o.n[i], o.n[i + 1], o.n[i + 2]).applyMatrix3(nm).normalize();
        this.n.push(v.x, v.y, v.z);
      }
      for (const k of ["m", "u", "e"]) for (const x of o[k]) this[k].push(x);
      for (const x of o.i) this.i.push(x + b);
      for (const x of o.t) this.t.push(tag || x);
      return this;
    }
    geometria() {
      const g = new T.BufferGeometry(),
        F = (a, n) => new T.BufferAttribute(new Float32Array(a), n);
      g.setAttribute("position", F(this.p, 3));
      g.setAttribute("normal", F(this.n, 3));
      g.setAttribute("aM", F(this.m, 2));
      g.setAttribute("uv", F(this.u, 2));
      g.setAttribute("aE", F(this.e, 2));
      g.setIndex(new T.BufferAttribute(new Uint16Array(this.i), 1));
      g.computeBoundingSphere();
      return g;
    }
  }
  /* superelipse: n=2 redonda, maior = quadradona, menor = com quina lateral */
  function secao(s, C) {
    const [z, y, w, ht, hb, n = 2, cx = 0] = s,
      r = [];
    for (let j = 0; j < C; j++) {
      const a = (j / C) * TAU + PI / 2,
        c = Math.cos(a),
        q = Math.sin(a),
        k = 2 / n;
      r.push([
        cx + w * Math.sign(c) * Math.abs(c) ** k,
        y + (q > 0 ? ht : hb) * Math.sign(q) * Math.abs(q) ** k,
        z,
      ]);
    }
    return r;
  }
  /* curva suave passando por todos os pontos (cada ponto é uma lista de números) */
  function suave(P, sub) {
    if (sub < 2) return P;
    const r = [],
      n = P[0].length;
    for (let i = 0; i < P.length - 1; i++) {
      const a = P[Math.max(i - 1, 0)],
        b = P[i],
        c = P[i + 1],
        d = P[Math.min(i + 2, P.length - 1)];
      for (let s = 0; s < sub; s++) {
        const t = s / sub,
          q = [];
        for (let k = 0; k < n; k++) {
          /* tangentes limitadas, para não passar do ponto */
          let m0 = (c[k] - a[k]) / 2,
            m1 = (d[k] - b[k]) / 2;
          const dl = c[k] - b[k];
          if (m0 * dl <= 0) m0 = 0;
          if (m1 * dl <= 0) m1 = 0;
          m0 = Math.sign(m0) * Math.min(Math.abs(m0), 3 * Math.abs(dl));
          m1 = Math.sign(m1) * Math.min(Math.abs(m1), 3 * Math.abs(dl));
          const t2 = t * t,
            t3 = t2 * t;
          q.push((2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m1);
        }
        r.push(q);
      }
    }
    r.push(P[P.length - 1]);
    return r;
  }
  const completa = (S) => S.map((s) => [s[0], s[1], s[2], s[3], s[4], s[5] ?? 2, s[6] ?? 0]);
  function fuso(M, S, C, sub, tipo, op) {
    return M.grade(suave(completa(S), sub).map((s) => secao(s, C)), tipo, { tag: S[S.length - 1][6] ? "m" : "f", ...op });
  }
  const espelha = (S, l) => completa(S).map((s) => [...s.slice(0, 6), s[6] * l]);

  /* asa, leme ou estabilizador. Estações: [x, y, z do bordo de ataque, corda, espessura] */
  const PERFIL = [
    [1, 0.03], [0.76, 0.42], [0.45, 0.92], [0.2, 0.9], [0.05, 0.46], [0, 0],
    [0.05, -0.36], [0.2, -0.62], [0.45, -0.62], [0.76, -0.3], [1, -0.03],
  ];
  function asa(M, E, lado, tipo, sub = 1, emb, tag) {
    const e = suave(E, sub),
      u = e[e.length - 1],
      a = e[0];
    /* ponta arredondada */
    const f = [...e, [u[0] + (u[0] - a[0]) * 0.012, u[1] + (u[1] - a[1]) * 0.012, u[2] + u[3] * 0.12, u[3] * 0.72, 0.004]];
    const dx = u[0] - a[0],
      dy = u[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      nx = -dy / l,
      ny = dx / l,
      pos = f.map((s) => ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / l / l);
    M.grade(
      f.map((s) =>
        PERFIL.map(([c, h]) => [lado * (s[0] + nx * h * s[4] * 0.6), s[1] + ny * h * s[4] * 0.6, s[2] + c * s[3]]),
      ),
      tipo,
      {
        fecha: false,
        uv: (i, j) => [pos[i], PERFIL[j][0]],
        ao: (i) => mix(0.72, 1, lim(i * 3, 0, 1)),
        tag: tag ? tag : tipo === K.asa ? (a[1] > 3 ? "l" : "a") : tipo === K.leme ? (a[2] < -3 ? "n" : "l") : "m",
        emb: emb && ((q) => (emb.topo ? [(q[0] - lado * emb.x) / emb.s, -(q[2] - emb.z) / emb.s] : [(q[2] - emb.z) / emb.s, (q[1] - emb.y) / emb.s])),
      },
    );
  }
  function esfera(M, x, y, z, rx, ry, rz, tipo, A = 8, B = 6, t0 = 0, t1 = PI, f0 = 0, f1 = TAU) {
    const an = [];
    for (let i = 0; i <= B; i++) {
      const t = mix(t0, t1, i / B),
        l = [];
      const inteira = f1 - f0 > TAU - 0.01;
      for (let j = 0; j < A + (inteira ? 0 : 1); j++) {
        const f = mix(f0, f1, j / A);
        l.push([x + rx * Math.sin(t) * Math.cos(f), y + ry * Math.cos(t), z + rz * Math.sin(t) * Math.sin(f)]);
      }
      an.push(l);
    }
    M.grade(an, tipo, { fecha: f1 - f0 > TAU - 0.01 });
  }
  /* peça torneada ao longo de z: perfil [[z, raio], ...] */
  function torno(M, P, C, tipo, op = {}) {
    const x = op.x || 0,
      y = op.y || 0;
    M.grade(
      P.map(([z, r]) => {
        const l = [];
        for (let j = 0; j < C; j++) l.push([x + r * Math.cos((j / C) * TAU), y + r * Math.sin((j / C) * TAU), z]);
        return l;
      }),
      tipo,
      op,
    );
  }

  /* ---------- peças de caça ---------- */
  function entrada(M, s, C, lado, fundo = 2.6) {
    /* boca de ar: lábio colorido e túnel escuro */
    const [z, y, w, ht, hb, n = 2, cx = 0] = s,
      esc = (k, dz) => secao([z + dz, y, w * k, ht * k, hb * k, n, cx * lado], C);
    M.tag = cx ? "m" : "f";
    M.grade([esc(1, 0), esc(0.95, -0.09), esc(0.88, 0.02)], K.cor3);
    M.grade([esc(0.88, 0.02), esc(0.6, fundo), esc(0.01, fundo)], K.escuro, {
      dentro: 1,
      ao: (i) => mix(1, 0.15, i),
    });
    M.tag = "f";
  }
  function bocal(M, x, y, z, r, L) {
    const C = 14;
    M.tag = "m";
    /* anel de encaixe, pétalas por fora, garganta em brasa por dentro */
    torno(M, [[z - 0.25, r * 0.97], [z - 0.1, r * 1.05], [z + 0.12, r * 1.05], [z + 0.2, r * 0.98]], C, K.metal, { x, y });
    torno(M, [[z + 0.15, r * 1.0], [z + L * 0.55, r * 0.99], [z + L, r * 0.85], [z + L, r * 0.79]], C, K.bocal, {
      x,
      y,
      uv: (i, j) => [j / C, i / 3],
    });
    torno(M, [[z + L, r * 0.79], [z + L * 0.55, r * 0.72], [z + L * 0.15, r * 0.6], [z + L * 0.05, 0.01]], C, K.brasa, {
      x,
      y,
      dentro: 1,
      uv: (i, j) => [j / C, i / 3],
    });
    M.tag = "f";
    M.bicos.push({ x, y, z: z + L * 0.92, r: r * 0.8 });
  }
  let semTampa = null; /* montando a versão do filme: vidro e arcos ficam numa peça solta */
  function cabine(M, V, z, y, w, h, c) {
    M.tag = "n";
    M.cab = { z, y, w, h, c };
    /* c = meio comprimento. Piloto entra depois, em M.posto */
    const casca = (k, a, b, n, A) => {
      const an = [];
      for (let i = 0; i <= n; i++) {
        const u = mix(a, b, i / n),
          p = Math.sin(PI * u ** 0.8) ** 0.62,
          l = [];
        for (let j = 0; j <= A; j++) {
          const f = (j / A) * PI;
          l.push([Math.cos(f) * w * p * k, y + Math.sin(f) * h * p * k, z - c + 2 * c * u]);
        }
        an.push(l);
      }
      return an;
    };
    V.grade(casca(1, 0.001, 0.999, 12, 8), K.escuro, { fecha: false });
    /* assoalho escuro, aro da base e arcos da moldura */
    M.grade(casca(1, 0.02, 0.98, 8, 6).map((l) => l.map((q) => [q[0] * 0.97, y + (q[1] - y) * (semTampa ? 0.27 : 0.24), q[2]])), K.escuro, { fecha: false });
    const arco = (u, t) => (semTampa || M).grade(casca(1.03, u - t, u + t, 1, 8), K.cor3, { fecha: false });
    arco(0.3, 0.016);
    arco(0.72, 0.02);
    const aro = casca(1.02, 0.015, 0.985, 10, 8);
    M.par((l) => {
      const j = l > 0 ? 0 : 8;
      semTampa?.grade(aro.map((a) => [[a[j][0] * 1.02, y + 0.04, a[j][2]], [a[j][0] * 1.0, y + 0.17, a[j][2]], [a[j][0] * 0.93, y + 0.16, a[j][2]]]), K.cor3, { fecha: false });
      M.grade(aro.map((a) => [[a[j][0] * 1.03, y - 0.16, a[j][2]], [a[j][0] * 1.02, y + 0.07, a[j][2]], [a[j][0] * 0.94, y + 0.09, a[j][2]]]), K.cor3, { fecha: false });
    });
    M.posto = [0, y + h * 0.56, z - c * 0.05];
    M.tag = "f";
  }

  /* ---------- os cinco modelos ---------- */
  const MODELOS = {
    /* furtivo: corpo achatado com quinas, bocais retangulares, lemes bem inclinados */
    gaviao(M, V) {
      fuso(M, [
        [-12.8, -0.16, 0.02, 0.02, 0.02], [-11.6, -0.12, 0.44, 0.22, 0.2, 1.35], [-9.4, -0.02, 1.0, 0.52, 0.46, 1.3],
        [-6.8, 0.06, 1.42, 0.82, 0.66, 1.35], [-3.6, 0.1, 2.0, 1.12, 0.86, 1.55], [-0.4, 0.1, 2.85, 1.2, 0.92, 2.1],
        [3.6, 0.06, 3.1, 1.02, 0.88, 2.7], [6.8, 0.02, 2.9, 0.78, 0.74, 3.2], [8.3, 0, 2.6, 0.5, 0.5, 3.4], [9.1, 0, 0.5, 0.2, 0.2, 2],
      ], 24, 3, K.corpo);
      M.par((l) => {
        const S = espelha([
          [-4.2, -0.32, 0.86, 0.62, 0.66, 4.5, 1.86], [-1, -0.3, 1.05, 0.76, 0.76, 4.2, 1.95], [3.5, -0.2, 1.25, 0.82, 0.82, 3.6, 1.7], [7.6, -0.02, 1.22, 0.74, 0.74, 4, 1.4],
        ], l);
        fuso(M, S, 18, 2, K.corpo);
        entrada(M, S[0].map((v, i) => (i === 6 ? v * l : v)), 18, l, 3.4);
        /* bocal retangular com lábios em bico */
        const B = (z, w, h) => secao([z, 0, w, h, h, 5, 1.4 * l], 20);
        M.tag = "m";
        M.grade([B(7.5, 1.24, 0.76), B(8.4, 1.22, 0.7), B(9.7, 1.1, 0.5), B(9.7, 1.03, 0.44)], K.bocal, { uv: (i, j) => [j / 20, i / 3] });
        M.grade([B(9.7, 1.03, 0.44), B(8.9, 0.98, 0.42), B(8, 0.7, 0.34), B(7.9, 0.02, 0.01)], K.brasa, { dentro: 1, uv: (i, j) => [j / 20, i / 3] });
        M.tag = "f";
        M.bicos.push({ x: 1.4 * l, y: 0, z: 9.5, r: 0.74 });
        asa(M, [[2.3, 0.12, -2.6, 10.2, 0.5], [3.4, 0.1, -0.9, 8.6, 0.44], [6.2, 0.02, 2.5, 5.4, 0.3], [9.4, -0.1, 6.2, 2.3, 0.1]], l, K.asa, 3);
        asa(M, [[2.5, 0, 6.7, 4.6, 0.24], [4.2, -0.03, 8.2, 3.3, 0.17], [6.1, -0.08, 10, 1.6, 0.06]], l, K.asa, 2);
        asa(M, [[2.35, 0.6, 2.6, 5.3, 0.3], [3.4, 2.7, 5, 3.8, 0.2], [4.35, 4.7, 7.2, 2.1, 0.08]], l, K.leme, 3, { y: 2.4, z: 6.6, s: 0.8 });
      });
      cabine(M, V, -6.5, 0.6, 0.8, 1.12, 2.6);
      M.pontas = [9.4, -0.1, 8.2];
      M.cargas = []; // mísseis guardados na barriga, como todo furtivo
    },
    /* delta quebrado, canards, dois lemes abertos, dois motores grandes */
    arara(M, V) {
      fuso(M, [
        [-12.2, -0.3, 0.02, 0.02, 0.02], [-11.2, -0.27, 0.3, 0.26, 0.26], [-9.2, -0.1, 0.78, 0.6, 0.62],
        [-6.8, 0, 1.12, 0.7, 0.86, 2.2], [-4, 0.05, 1.35, 1.0, 1.0, 2.3], [-1.6, 0.1, 1.6, 1.35, 1.0, 2.4],
        [2.5, 0.05, 1.9, 1.2, 1.0, 2.5], [6.5, 0, 1.6, 0.85, 0.9, 2.4], [9.6, 0, 0.5, 0.3, 0.35], [10.8, 0, 0.02, 0.02, 0.02],
      ], 18, 2, K.corpo);
      M.par((l) => {
        const S = espelha([
          [-3.4, -0.35, 1.0, 0.85, 0.95, 3.4, 2.05], [0, -0.3, 1.15, 1.0, 1.0, 3, 2.0], [4, -0.15, 1.32, 1.2, 1.2, 2.4, 1.85], [8, -0.05, 1.38, 1.36, 1.36, 2, 1.75],
        ], l);
        fuso(M, S, 16, 2, K.corpo);
        entrada(M, S[0].map((v, i) => (i === 6 ? v * l : v)), 16, l);
        bocal(M, 1.75 * l, -0.05, 8, 1.42, 2.1);
        asa(M, [[1.1, 0.1, -5.6, 13, 0.35], [2.7, 0.08, -1.7, 9.6, 0.62], [5.4, 0.02, 2.6, 5.6, 0.4], [9, -0.08, 5.9, 2.4, 0.16]], l, K.asa, 3);
        asa(M, [[0.8, 0.35, -7.3, 2.9, 0.22], [2.4, 0.5, -5.9, 2.2, 0.15], [4.2, 0.72, -4.4, 1.05, 0.07]], l, K.leme, 2);
        asa(M, [[2.2, 0.8, 3.6, 5, 0.34], [3.0, 3.1, 6, 3.3, 0.22], [3.7, 5, 8.1, 1.9, 0.1]], l, K.leme, 2, { y: 2.7, z: 7.7, s: 0.95 });
        asa(M, [[2.1, -1.1, 5.2, 2.6, 0.16], [2.7, -2.1, 6.6, 1.3, 0.06]], l, K.cor2);
      });
      cabine(M, V, -5.9, 0.5, 0.86, 1.36, 2.7);
      M.pontas = [9, -0.05, 7.6];
      M.cargas = [[4.4, -0.75, 3.6], [6.3, -0.65, 5.4]];
    },
    /* asa enflechada pra frente, canards largos, lemes em V bem abertos */
    harpia(M, V) {
      fuso(M, [
        [-12, -0.1, 0.02, 0.02, 0.02], [-10.9, -0.1, 0.36, 0.28, 0.24], [-8.6, 0, 0.95, 0.6, 0.5, 1.8],
        [-6, 0.05, 1.35, 0.66, 0.72, 1.8], [-3.2, 0.1, 1.55, 1.05, 0.9, 2], [0, 0.12, 1.95, 1.35, 1.0, 2.2],
        [4, 0.05, 2.1, 1.1, 1.0, 2.6], [7.2, 0, 1.2, 0.95, 0.95, 2.4], [8.6, 0.2, 0.3, 0.4, 0.5], [10, 0.4, 0.02, 0.02, 0.02],
      ], 18, 2, K.corpo);
      /* queixo com uma boca larga só */
      const Q = completa([[-5, -1.15, 1.2, 0.62, 0.62, 3], [-2, -1.0, 1.35, 0.8, 0.75, 3], [2.5, -0.6, 1.6, 0.8, 0.75, 2.8], [6.5, -0.2, 1.4, 0.5, 0.6, 2.6]]);
      fuso(M, Q, 18, 2, K.cor2);
      entrada(M, Q[0], 18, 1);
      M.par((l) => {
        const S = espelha([[3, 0, 0.9, 0.8, 0.8, 2, 1.35], [6, 0, 1.25, 1.2, 1.2, 2, 1.35], [8.2, 0, 1.3, 1.3, 1.3, 2, 1.38]], l);
        fuso(M, S, 14, 2, K.corpo);
        bocal(M, 1.38 * l, 0, 8.2, 1.34, 2);
        asa(M, [[1.2, 0.05, 0.2, 8, 0.5], [2.6, 0.06, 0.9, 5.6, 0.6], [5.6, 0.1, -0.9, 4, 0.36], [9, 0.2, -3.4, 2.1, 0.14]], l, K.asa, 3);
        asa(M, [[1.0, 0.2, -8.2, 4, 0.25], [2.6, 0.32, -6.9, 2.7, 0.18], [4.9, 0.5, -5.4, 1.1, 0.07]], l, K.leme, 2);
        asa(M, [[1.8, 0.5, 3.6, 5, 0.32], [3.4, 2.5, 6, 3.3, 0.22], [4.9, 4.2, 8.3, 1.8, 0.09]], l, K.leme, 2, { y: 2.2, z: 7.6, s: 0.9 });
        asa(M, [[2, -0.1, 6.2, 3.4, 0.24], [5.2, -0.5, 9.1, 1.5, 0.08]], l, K.cor2, 1);
      });
      cabine(M, V, -5.6, 0.48, 0.88, 1.32, 2.8);
      M.pontas = [9, 0.2, -1.6];
      M.cargas = [[4, -0.7, 2.2], [6, -0.55, 0.9]];
    },
    /* casulo no meio e duas vigas com os motores, ligadas por um estabilizador alto */
    boto(M, V) {
      fuso(M, [
        [-10.4, -0.1, 0.05, 0.05, 0.05], [-9.8, -0.1, 0.72, 0.6, 0.6], [-8.2, 0, 1.3, 0.85, 1.0],
        [-5.6, 0, 1.62, 0.8, 1.25, 2.2], [-2.6, 0.1, 1.72, 1.3, 1.3, 2.2], [0.5, 0.15, 1.6, 1.4, 1.15], [3.5, 0.2, 1.05, 0.9, 0.7],
        [5.6, 0.25, 0.4, 0.4, 0.3], [6.4, 0.25, 0.03, 0.03, 0.03],
      ], 18, 2, K.corpo);
      M.par((l) => {
        const S = espelha([
          [-4.6, -0.1, 1.08, 1.02, 1.02, 2.2, 4.3], [-2, -0.1, 1.28, 1.24, 1.24, 2, 4.3], [2, -0.05, 1.22, 1.2, 1.2, 2, 4.3], [5.4, 0, 1.08, 1.06, 1.06, 2, 4.3], [8.4, 0, 1.2, 1.2, 1.2, 2, 4.3],
        ], l);
        fuso(M, S, 16, 2, K.corpo);
        entrada(M, [...S[0].slice(0, 6), 4.3], 16, l);
        /* cone no meio da boca de ar */
        torno(M, [[-5.5, 0.02], [-5.0, 0.24], [-4.2, 0.48], [-3, 0.5]], 10, K.metal, { x: 4.3 * l, y: -0.1 });
        bocal(M, 4.3 * l, 0, 8.4, 1.26, 1.9);
        asa(M, [[0.6, 0.3, -3.6, 6.4, 0.7], [4.2, 0.15, -2.4, 5.6, 0.7], [6.6, 0.3, -1.0, 4.0, 0.42], [9.3, 0.75, 1.0, 2.1, 0.15]], l, K.asa, 2);
        asa(M, [[4.3, 0.7, 4.4, 4.6, 0.36], [4.45, 2.6, 6.2, 3.6, 0.26], [4.7, 4.7, 8.4, 2.2, 0.12]], l, K.leme, 2, { y: 2.5, z: 7.8, s: 1 });
        asa(M, [[4.3, -0.9, 6, 2.2, 0.2], [4.5, -2, 7.4, 1.2, 0.08]], l, K.cor3);
        /* metade do estabilizador que liga os lemes */
        asa(M, [[-0.02, 3.95, 7.4, 2.4, 0.3], [4.6, 3.95, 8.1, 2.1, 0.2]], l, K.asa);
      });
      cabine(M, V, -5.5, 0.55, 1.12, 1.46, 2.8);
      M.pontas = [9.3, 0.75, 2.6];
      M.cargas = [[2.5, -0.7, -0.2], [6.9, -0.6, 1]];
    },
    /* asa voadora: corpo e asa numa peça só, sem leme */
    arraia(M, V) {
      const E = [
        [-0.01, 0, -9.8, 16.8, 2.7], [1.5, 0, -8.6, 15.2, 2.5], [3.0, 0.02, -5.6, 11.8, 1.6],
        [5.2, 0.1, -1.6, 7.2, 0.8], [7.4, 0.28, 2.0, 5.2, 0.42], [9.4, 0.75, 6.0, 3.2, 0.14],
      ];
      M.par((l) => {
        asa(M, E, l, K.asa, 3, { topo: 1, x: 5.3, z: 2.4, s: 1.25 });
        const S = espelha([[-2.4, 1.15, 0.95, 0.6, 0.7, 3, 2.1], [0.5, 1.0, 1.15, 0.85, 1.0, 2.6, 2.05], [4, 0.55, 1.2, 1.05, 1.1, 2.2, 1.95], [6.6, 0.3, 1.18, 1.16, 1.16, 2, 1.9]], l);
        fuso(M, S, 16, 2, K.corpo);
        entrada(M, [...S[0].slice(0, 6), 2.1], 16, l);
        bocal(M, 1.9 * l, 0.3, 6.6, 1.24, 1.9);
        /* aletas curtas viradas pra fora, e dentes no bordo de fuga */
        asa(M, [[9.1, 0.6, 5.8, 3.2, 0.2], [9.7, 1.6, 7.4, 2.4, 0.14], [9.9, 2.7, 9.2, 1.1, 0.05]], l, K.leme, 2);
        asa(M, [[3.4, 0.05, 4.4, 3.4, 0.4], [4.6, 0.1, 6.2, 2.4, 0.2], [5.4, 0.12, 7.6, 0.9, 0.06]], l, K.cor2, 2);
      });
      /* espinha e ferrão */
      fuso(M, [[-4, 0.9, 0.55, 0.45, 0.4], [-1, 1.0, 0.75, 0.6, 0.5], [3, 0.7, 0.55, 0.5, 0.6], [7.2, 0.2, 0.32, 0.3, 0.3], [11.6, 0.1, 0.02, 0.02, 0.02]], 10, 2, K.cor2);
      cabine(M, V, -5.6, 0.85, 0.9, 1.22, 2.8);
      M.pontas = [9.6, 1.0, 8.4];
      M.cargas = [[3.6, -0.95, 1], [5.4, -0.6, 2.8]];
    },
    /* dois pares de asas, um motorzão central e um leme alto */
    libelula(M, V) {
      fuso(M, [
        [-12.4, 0, 0.02, 0.02, 0.02], [-11.4, 0, 0.26, 0.24, 0.24], [-9.4, 0.02, 0.72, 0.6, 0.62],
        [-7, 0.05, 1.0, 0.68, 0.86], [-4, 0.05, 1.2, 1.0, 1.05], [-1, 0.05, 1.4, 1.4, 1.25, 2.1],
        [3, 0, 1.65, 1.55, 1.55], [7.4, 0, 1.78, 1.78, 1.78],
      ], 20, 2, K.corpo);
      bocal(M, 0, 0, 7.4, 1.82, 2.5);
      M.par((l) => {
        const S = espelha([[-3.4, -0.1, 0.62, 0.9, 0.9, 3, 1.65], [-0.5, -0.1, 0.7, 1.0, 1.0, 2.6, 1.6], [3.5, 0, 0.6, 0.9, 0.9, 2.2, 1.35], [6, 0, 0.3, 0.4, 0.4, 2, 1.45]], l);
        fuso(M, S, 14, 2, K.cor2);
        entrada(M, [...S[0].slice(0, 6), 1.65], 14, l);
        asa(M, [[0.8, 0.55, -4.9, 4.6, 0.4], [3.4, 0.85, -3.2, 3.2, 0.3], [7.4, 1.4, -0.9, 1.4, 0.1]], l, K.asa, 2, null, "b");
        asa(M, [[1.2, -0.45, 1.4, 6, 0.5], [4.6, -0.75, 3.8, 3.9, 0.36], [9, -1.15, 6.6, 1.9, 0.12]], l, K.asa, 2);
        asa(M, [[0.9, -1.2, 5.2, 3, 0.24], [2.2, -2.9, 7.6, 1.4, 0.08]], l, K.cor3);
      });
      asa(M, [[0, 1.3, 1.6, 6.4, 0.44], [0, 3.2, 4.8, 4.3, 0.3], [0, 5.4, 7.9, 2.2, 0.12]], 1, K.leme, 2, { y: 3, z: 7, s: 1.05 });
      cabine(M, V, -6.2, 0.5, 0.84, 1.36, 2.8);
      M.pontas = [9, -1.15, 8];
      M.cargas = [[4.4, -1.5, 5], [6.4, -1.6, 6.2]];
    },
  };

  /* ---------- piloto ---------- */
  function piloto(M, o, solto) {
    const [X, Y, Z] = M.posto,
      r = 0.46,
      x = acha("piloto", o).x;
    /* banco, ombros, casco e visor */
    if (!solto) M.grade([secao([Z + 0.5, Y - 0.2, 0.4, 0.62, 0.7, 4], 8), secao([Z + 0.78, Y - 0.1, 0.36, 0.6, 0.7, 4], 8), secao([Z + 0.8, Y - 0.1, 0.01, 0.01, 0.01], 8)], K.escuro);
    if (!solto) esfera(M, X, Y - 0.68, Z + 0.1, 0.62, 0.42, 0.4, K.traje, 8, 4);
    esfera(M, X, Y, Z, r, r * 1.02, r * 1.1, K.casco, 10, 7);
    if (x === "bicho") esfera(M, X, Y - 0.16, Z - 0.42, 0.25, 0.2, 0.26, K.pele, 8, 5);
    esfera(M, X, Y + 0.02, Z - 0.03, r * 1.05, r * 0.94, r * 1.12, K.visor, 10, 4, PI * 0.33, PI * 0.64, PI * 1.13, PI * 1.87);
    esfera(M, X, Y - 0.27, Z - 0.3, 0.17, 0.14, 0.2, x === "bicho" ? K.detalhe : K.traje, 8, 4);
    M.par((l) => esfera(M, l * 0.44, Y - 0.04, Z + 0.05, 0.1, 0.17, 0.17, K.detalhe, 6, 4));
    const cone = (px, py, pz, w, h, tx, t) =>
      M.grade([0, 1].map((k) => [0, 1, 2, 3, 4].map((j) => {
        const f = (j / 5) * TAU, q = k ? 0.02 : w;
        return [px + Math.cos(f) * q + (k ? tx : 0), py + (k ? h : 0), pz + Math.sin(f) * q * 0.7];
      })), t);
    if (x === "gato") M.par((l) => cone(l * 0.25, Y + 0.33, Z, 0.15, 0.32, l * 0.07, K.detalhe));
    if (x === "bicho") M.par((l) => esfera(M, l * 0.3, Y + 0.4, Z + 0.1, 0.11, 0.13, 0.07, K.detalhe, 6, 4));
    if (x === "moicano")
      M.grade([0, 1, 2, 3, 4, 5].map((i) => {
        const a = mix(-0.9, 1.5, i / 5), k = 0.44, h = 0.24 * Math.sin((PI * (i + 0.6)) / 6);
        return [[-0.06, Y + Math.cos(a) * k, Z + Math.sin(a) * k], [0, Y + Math.cos(a) * (k + h), Z + Math.sin(a) * (k + h)], [0.06, Y + Math.cos(a) * k, Z + Math.sin(a) * k]];
      }), K.detalhe, { fecha: false });
    if (x === "bobes") for (const [a, b] of [[0, -0.12], [-0.24, 0.1], [0.24, 0.1], [0, 0.3]]) esfera(M, a, Y + 0.44 - Math.abs(a) * 0.4 - b * 0.12, Z + b, 0.15, 0.1, 0.1, K.detalhe, 6, 4);
    if (x === "antena") {
      torno(M, [[-0.03, 0.02], [0.03, 0.02]], 4, K.metal, { y: Y + 0.5 });
      cone(0, Y + 0.42, Z, 0.05, 0.28, 0, K.metal);
      esfera(M, 0, Y + 0.72, Z, 0.08, 0.08, 0.08, K.detalhe, 6, 4);
    }
    if (x === "gorro") {
      torno(M, [[Z - 0.1, 0.02], [Z - 0.1, 0.02]], 3, K.casco, { y: Y });
      esfera(M, 0, Y + 0.52, Z + 0.06, 0.13, 0.13, 0.13, K.detalhe, 7, 5);
      esfera(M, 0, Y + 0.14, Z, r * 1.07, 0.1, r * 1.16, K.detalhe, 12, 3);
    }
    if (x === "rabo") esfera(M, 0, Y + 0.02, Z + 0.56, 0.12, 0.16, 0.3, K.pele, 6, 4);
    if (x === "raio" || x === "rabo")
      M.grade([0, 1, 2, 3, 4, 5].map((i) => {
        const a = mix(-0.55, 1.7, i / 5), k = r * 1.05;
        return [-0.09, 0.09].map((d) => [d + (x === "raio" ? (i % 2 ? 0.06 : -0.06) : 0), Y + Math.cos(a) * k, Z + Math.sin(a) * k * 1.08]);
      }), K.detalhe, { fecha: false });
  }

  /* ---------- mísseis: bico em -Z, uns 4 de comprimento ---------- */
  const COR_MISSIL = {
    dardo: ["#f4f6f7", "#ff5a3c", "#2a3540"],
    foguete: ["#e8402a", "#fff2d8", "#2f4e8a"],
    lapis: ["#ffc62e", "#f0c79a", "#ff8fa8"],
    peixe: ["#27b7c9", "#ff9a3c", "#ffffff"],
    broca: ["#8a93a0", "#ffd23c", "#3a3048"],
  };
  const moldes = {};
  function moldeMissil(id) {
    if (moldes[id]) return moldes[id];
    const M = new Malha(),
      aletas = (n, z, c, h, t, a0 = PI / 4, tipo = K.mB) => {
        for (let i = 0; i < n; i++) {
          const a = a0 + (i / n) * TAU,
            s = [[0, z, c], [h, z + c * 0.55, c * 0.5]];
          M.grade(s.map(([d, z0, cc]) => [[0, 0], [0.5, t], [1, 0], [0.5, -t]].map(([k, e]) => [Math.cos(a) * (0.2 + d) - Math.sin(a) * e, Math.sin(a) * (0.2 + d) + Math.cos(a) * e, z0 + k * cc])), tipo);
        }
      };
    if (id === "dardo") {
      torno(M, [[-2.2, 0.01], [-1.95, 0.14], [-1.5, 0.27]], 10, K.mB);
      torno(M, [[-1.5, 0.27], [1.7, 0.27], [2, 0.2], [2, 0.01]], 10, K.mA);
      torno(M, [[-1.05, 0.285], [-0.8, 0.285]], 10, K.mC);
      aletas(4, 1, 1, 0.55, 0.05);
      aletas(4, -0.7, 0.6, 0.3, 0.04);
    } else if (id === "foguete") {
      torno(M, [[-2.2, 0.01], [-1.8, 0.24], [-1.1, 0.42]], 12, K.mB);
      torno(M, [[-1.1, 0.42], [-0.2, 0.5], [0.8, 0.44], [1.6, 0.28]], 12, K.mA);
      torno(M, [[-0.35, 0.515], [0, 0.515]], 12, K.mB);
      torno(M, [[1.5, 0.3], [2, 0.38], [1.9, 0.02]], 10, K.mC);
      aletas(3, 0.6, 1.7, 0.75, 0.08, PI / 2);
    } else if (id === "lapis") {
      torno(M, [[-2.3, 0.01], [-2.05, 0.09]], 6, K.mC);
      torno(M, [[-2.05, 0.09], [-1.35, 0.32]], 6, K.mB);
      torno(M, [[-1.35, 0.32], [1.3, 0.32]], 6, K.mA);
      torno(M, [[1.3, 0.34], [1.65, 0.34]], 6, K.metal);
      torno(M, [[1.65, 0.31], [2.05, 0.29], [2.1, 0.01]], 6, K.mC);
      aletas(4, 0.6, 1, 0.4, 0.04, PI / 4, K.mA);
    } else if (id === "peixe") {
      fuso(M, [[-2.2, 0, 0.02, 0.02, 0.02], [-1.7, 0, 0.26, 0.34, 0.3], [-0.6, 0, 0.36, 0.52, 0.46], [0.7, 0, 0.24, 0.36, 0.32], [1.5, 0, 0.1, 0.14, 0.14]], 8, 1, K.mA);
      M.par((l) => {
        esfera(M, l * 0.27, 0.16, -1.45, 0.1, 0.13, 0.13, K.mC, 5, 3);
        esfera(M, l * 0.34, 0.17, -1.5, 0.05, 0.07, 0.07, K.escuro, 4, 2);
        asa(M, [[0.3, -0.05, -0.6, 0.7, 0.08], [0.95, -0.3, 0.1, 0.4, 0.03]], l, K.mB);
        asa(M, [[0, 0, 1.2, 0.5, 0.1], [0.02, l * 0.8, 1.9, 0.5, 0.04]], 1, K.mB);
      });
      asa(M, [[0, 0.4, -0.7, 1.1, 0.1], [0, 0.95, 0.1, 0.5, 0.04]], 1, K.mB);
    } else {
      /* broca: cone com rosca */
      M.grade([...Array(10)].map((_, i) => {
        const l = [];
        for (let j = 0; j < 10; j++) {
          const a = (j / 10) * TAU, k = i / 9, r = k * 0.44 * (1 + 0.2 * Math.sin(a * 2 - i * 1.4));
          l.push([Math.cos(a) * r, Math.sin(a) * r, -2.3 + k * 1.8]);
        }
        return l;
      }), K.mA);
      torno(M, [[-0.55, 0.46], [-0.3, 0.5], [-0.05, 0.46]], 12, K.mB);
      torno(M, [[-0.05, 0.38], [1.6, 0.34], [2, 0.24], [2, 0.01]], 12, K.mC);
      aletas(4, 0.9, 1.1, 0.5, 0.07);
    }
    return (moldes[id] = M);
  }

  /* ---------- montagem com cache da parte cara (o modelo) ---------- */
  const bases = {};
  function base(id) {
    if (bases[id]) return bases[id];
    const M = new Malha(),
      V = new Malha();
    M.bicos = [];
    MODELOS[id](M, V);
    /* luzes de ponta de asa */
    const p = M.pontas;
    M.tag = "a";
    esfera(M, -p[0], p[1], p[2] - 0.8, 0.13, 0.13, 0.34, K.luzE, 6, 4);
    esfera(M, p[0], p[1], p[2] - 0.8, 0.13, 0.13, 0.34, K.luzD, 6, 4);
    return (bases[id] = { M, vidro: V.geometria(), chama: geoChama(M.bicos) });
  }
  /* caça de capota aberta, só pro filme */
  const abertas = {};
  function baseAberta(id) {
    if (abertas[id]) return abertas[id];
    const M = new Malha(),
      V = new Malha();
    M.bicos = [];
    semTampa = new Malha();
    semTampa.tag = "n";
    MODELOS[id](M, V);
    M.cab.posto = M.posto;
    /* gira na dobradiça da frente */
    const f = new T.Matrix4().makeTranslation(0, -M.cab.y, -(M.cab.z - M.cab.c)),
      r = (abertas[id] = { M, tampa: semTampa.geometria().applyMatrix4(f), vidro: V.geometria().applyMatrix4(f), chama: geoChama(M.bicos) });
    semTampa = null;
    return r;
  }
  function montaMalha(c, comPiloto = true) {
    const b = base(c.modelo).M,
      M = new Malha(),
      I = new T.Matrix4();
    M.junta(b, I);
    M.posto = b.posto;
    M.tag = "n";
    if (comPiloto) piloto(M, c.piloto);
    else M.grade([[0.5, 0.42], [0.78, 0.38], [0.8, 0.01]].map(([d, w]) => secao([b.posto[2] + d, b.posto[1] - 0.15, w, 0.62, 0.7, 4], 8)), K.escuro);
    const mm = moldeMissil(c.missil);
    for (const [x, y, z] of b.cargas)
      for (const l of [-1, 1]) {
        M.junta(mm, I.makeScale(0.82, 0.82, 0.82).setPosition(x * l, y, z), "a");
        /* trilho */
        M.grade([secao([z - 0.9, y + 0.45, 0.07, 0.35, 0.2, 4, x * l], 4), secao([z + 0.9, y + 0.45, 0.07, 0.35, 0.2, 4, x * l], 4)], K.metal, { tag: "a" });
      }
    return M;
  }
  const montaCorpo = (c) => montaMalha(c).geometria();

  /* ====================================================================
     3. Texturas e materiais
     ==================================================================== */
  function tela(w, h, f) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    f(c.getContext("2d"), w, h);
    return c;
  }
  /* chapas, rebites e escotilhas; vale 8x8 unidades e repete */
  const texChapa = new T.CanvasTexture(
    tela(512, 512, (g) => {
      let s = 7;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.fillStyle = "#d8d8d8";
      g.fillRect(0, 0, 512, 512);
      const corta = (x, y, w, h, n) => {
        if (n && (w > 110 || h > 110)) {
          const k = 0.32 + r() * 0.36;
          if (w > h) {
            corta(x, y, w * k, h, n - 1);
            corta(x + w * k, y, w * (1 - k), h, n - 1);
          } else {
            corta(x, y, w, h * k, n - 1);
            corta(x, y + h * k, w, h * (1 - k), n - 1);
          }
          return;
        }
        const t = 205 + r() * 50;
        g.fillStyle = `rgb(${t},${t},${t})`;
        g.fillRect(x, y, w, h);
        g.strokeStyle = "#3c3c3c";
        g.lineWidth = 2.4;
        g.strokeRect(x, y, w, h);
        g.fillStyle = "rgba(40,40,40,.4)";
        for (let a = 9; a < w - 5; a += 13) g.fillRect(x + a, y + 6, 2, 2);
        for (let a = 9; a < h - 5; a += 13) g.fillRect(x + 6, y + a, 2, 2);
        if (r() < 0.3 && w > 50 && h > 50) {
          g.lineWidth = 1.6;
          g.beginPath();
          g.roundRect ? g.roundRect(x + w * 0.3, y + h * 0.35, w * 0.4, h * 0.3, 7) : g.rect(x + w * 0.3, y + h * 0.35, w * 0.4, h * 0.3);
          g.stroke();
        }
      };
      corta(0, 0, 512, 512, 5);
    }),
  );
  /* chapa fina do acabamento realista: junta (r), painel com tom próprio (g), parafuso (b) */
  const texFina = new T.CanvasTexture(
    tela(1024, 1024, (g) => {
      let s = 11;
      const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.fillStyle = "rgb(255,128,0)";
      g.fillRect(0, 0, 1024, 1024);
      const corta = (x, y, w, h, n) => {
        if (n > 0 && (w > 210 || h > 260 || (rnd() < 0.72 && w > 90 && h > 90))) {
          if (w / h > 0.75 + rnd() * 0.5) {
            const k = Math.round(w * (0.3 + rnd() * 0.4));
            corta(x, y, k, h, n - 1);
            corta(x + k, y, w - k, h, n - 1);
          } else {
            const k = Math.round(h * (0.3 + rnd() * 0.4));
            corta(x, y, w, k, n - 1);
            corta(x, y + k, w, h - k, n - 1);
          }
          return;
        }
        const t = Math.round(128 + (rnd() - 0.5) * 62);
        g.fillStyle = `rgb(255,${t},0)`;
        g.fillRect(x, y, w, h);
        g.strokeStyle = `rgb(60,${t},0)`;
        g.lineWidth = 2.2;
        /* borda serrilhada em alguns painéis */
        if (rnd() < 0.3 && w > 80) {
          g.beginPath();
          g.moveTo(x, y);
          const d = w / 8;
          for (let i = 0; i < 8; i++) {
            g.lineTo(x + d * (i + 0.5), y + 12);
            g.lineTo(x + d * (i + 1), y);
          }
          g.lineTo(x + w, y + h);
          g.lineTo(x, y + h);
          g.closePath();
          g.stroke();
        } else g.strokeRect(x, y, w, h);
        if (rnd() < 0.45) {
          g.fillStyle = `rgb(120,${t},255)`;
          for (let i = 10; i < w - 6; i += 13) for (const q of [y + 7, y + h - 7]) g.fillRect(x + i, q, 2.4, 2.4);
        }
        if (rnd() < 0.2 && w > 60 && h > 60) {
          g.strokeStyle = `rgb(110,${t + 18},0)`;
          g.lineWidth = 1.6;
          g.strokeRect(x + w * 0.3, y + h * 0.3, w * 0.4, h * 0.36);
        }
      };
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) corta(i * 512, j * 512, 512, 512, 5);
    }),
  );
  texFina.wrapS = texFina.wrapT = T.RepeatWrapping;
  texFina.anisotropy = 8;
  /* riscos de metal: foto de domínio público (ambientCG) */
  const texRisco = new T.TextureLoader().load("img/risco.jpg");
  texRisco.wrapS = texRisco.wrapT = T.RepeatWrapping;
  texRisco.anisotropy = 4;
  texChapa.wrapS = texChapa.wrapT = T.RepeatWrapping;
  texChapa.anisotropy = 4;

  /* emblemas: desenho em quadro de -1 a 1 */
  function emblema(g, id) {
    const pol = (p) => {
      g.beginPath();
      p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
    };
    if (id === "estrela") pol([...Array(10)].map((_, i) => [Math.sin((i * PI) / 5) * (i % 2 ? 0.4 : 0.9), -Math.cos((i * PI) / 5) * (i % 2 ? 0.4 : 0.9)]));
    if (id === "raio") pol([[0.2, -0.95], [-0.55, 0.12], [-0.08, 0.12], [-0.25, 0.95], [0.55, -0.22], [0.08, -0.22]]);
    if (id === "sol") {
      g.beginPath();
      g.arc(0, 0, 0.42, 0, TAU);
      g.fill();
      for (let i = 0; i < 8; i++) {
        g.save();
        g.rotate((i * PI) / 4);
        pol([[-0.16, -0.52], [0.16, -0.52], [0, -0.95]]);
        g.restore();
      }
    }
    if (id === "lua") {
      g.beginPath();
      g.arc(0, 0, 0.85, 0.75, TAU - 0.75);
      g.arc(0.42, 0, 0.62, TAU - 1.25, 1.25, true);
      g.fill();
    }
    if (id === "onda")
      for (const y of [-0.42, 0.08, 0.58]) {
        g.beginPath();
        g.moveTo(-0.9, y);
        g.quadraticCurveTo(-0.45, y - 0.55, 0, y);
        g.quadraticCurveTo(0.45, y + 0.5, 0.9, y - 0.1);
        g.lineTo(0.9, y + 0.14);
        g.quadraticCurveTo(0.45, y + 0.72, 0, y + 0.24);
        g.quadraticCurveTo(-0.45, y - 0.3, -0.9, y + 0.24);
        g.fill();
      }
    if (id === "pena")
      for (let i = 0; i < 4; i++) pol([[-0.8 + i * 0.12, 0.8 - i * 0.42], [0.75 - i * 0.08, 0.25 - i * 0.38], [0.45 - i * 0.05, 0.5 - i * 0.38], [-0.55 + i * 0.1, 0.92 - i * 0.42]]);
    if (id === "folha") {
      g.beginPath();
      g.moveTo(-0.75, 0.8);
      g.quadraticCurveTo(-0.85, -0.7, 0.85, -0.85);
      g.quadraticCurveTo(0.8, 0.75, -0.75, 0.8);
      g.fill();
      g.globalCompositeOperation = "destination-out";
      g.lineWidth = 0.1;
      g.beginPath();
      g.moveTo(-0.8, 0.85);
      g.lineTo(0.5, -0.5);
      g.stroke();
      g.globalCompositeOperation = "source-over";
    }
    if (id === "coroa") {
      pol([[-0.85, 0.3], [-0.9, -0.55], [-0.42, -0.1], [0, -0.8], [0.42, -0.1], [0.9, -0.55], [0.85, 0.3]]);
      g.fillRect(-0.85, 0.42, 1.7, 0.26);
    }
    if (id === "garra") for (const x of [-0.5, 0, 0.5]) pol([[x + 0.32, -0.9], [x + 0.2, 0], [x - 0.3, 0.9], [x - 0.12, -0.1]]);
  }
  const CEL = 128;
  const texEmb = new T.CanvasTexture(
    tela(CEL * 4, CEL * 4, (g) => {
      g.fillStyle = g.strokeStyle = "#fff";
      OPCOES.emblema.forEach((o, i) => {
        g.save();
        g.translate(((i % 4) + 0.5) * CEL, ((i >> 2) + 0.5) * CEL);
        g.scale(CEL * 0.45, CEL * 0.45);
        emblema(g, o.id);
        g.restore();
      });
    }),
  );
  texEmb.flipY = false;
  texEmb.anisotropy = 4;

  /* céu falso refletido na lataria; o jogo pode trocar com Cacas.ambiente() */
  const AMB = {
    aCeu: { value: new T.Color(0x4f93c4) },
    aHor: { value: new T.Color(0xffc48e) },
    aMar: { value: new T.Color(0x1d5a70) },
    tChapa: { value: texChapa },
    tEmb: { value: texEmb },
    tCeu: { value: null },
    tFina: { value: texFina },
    tRisco: { value: texRisco },
    aReal: { value: 0 },
  };
  function ambiente(o) {
    if (o.ceu != null) AMB.aCeu.value.set(o.ceu);
    if (o.horizonte != null) AMB.aHor.value.set(o.horizonte);
    if (o.mar != null) AMB.aMar.value.set(o.mar);
    /* textura de céu equiretangular: liga o acabamento realista; null volta ao desenhado */
    if (o.textura !== undefined) {
      AMB.tCeu.value = o.textura;
      AMB.aReal.value = o.textura ? 1 : 0;
    }
  }
  const FRAG_CORPO = `
varying vec3 vO,vNO,vCor;varying vec2 vM,vU,vE;
uniform vec3 pal[23],aCeu,aHor,aMar,uFogo,uEmbCor;uniform float uPint,uEmb,uPot,uDano,uAsa;
#ifdef DESTROCO
varying float vR;
#endif
uniform sampler2D tChapa,tEmb,tCeu,tFina,tRisco;float altB=0.;float brF=1.;uniform float aReal;vec2 eqC(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}
float bd(float d){float w=fwidth(d)*.75+1e-4;return smoothstep(-w,w,d);}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
vec3 pinta(vec3 p,vec3 a,vec3 b,vec3 c){
 float x=abs(p.x),z=p.z,s=p.y;
 if(uPint>9.5){vec2 q=vec2(p.x*.21+s*.12,z*.17);float n=ns(q)*.62+ns(q*2.2+5.)*.38;vec3 r=mix(a,b,smoothstep(.47,.53,n));return mix(r,c,bd(-z-10.7)*.75);}
 if(uPint<.5){return mix(a,b,bd(-s-.55)*bd(3.-x)*.85);}
 if(uPint<1.5){return mix(a,b,smoothstep(-8.,7.5,z+x*.35-s*.6));}
 if(uPint<2.5){float d=max(bd(.62-x)*bd(x-.16),bd(.55-abs(x-4.6)));d=max(d,bd(.14-abs(x-5.5)));vec3 r=mix(a,b,d);return mix(r,c,bd(.1-abs(x-.8)));}
 if(uPint<3.5){float q=z-x*.95+2.;float k=fract(q/4.6);vec3 r=mix(a,b,bd(k-.5)*bd(1.-k-.02));return mix(r,c,bd(k-.4)*bd(.46-k));}
 if(uPint<4.5){float t=abs(fract(x/3.2+.25)-.5)*2.;float q=z-1.4-x*.35-(t-.5)*3.6;float w=1.25-x*.07;vec3 r=mix(a,c,bd(w+.32-abs(q)));return mix(r,b,bd(w-abs(q)));}
 if(uPint<5.5){vec2 q=vec2(p.x*.42+s*.3,z*.3);float n=ns(q)*.65+ns(q*2.3+7.)*.35,m=ns(q+19.)*.65+ns(q*2.1+31.)*.35;vec3 r=mix(a,b,bd(n-.52));r=mix(r,mix(a,vec3(.03,.05,.05),.72),bd(m-.6));return r;}
 if(uPint<6.5){float n=ns(vec2(x*.7,z*.5+s*.4))*2.6;float k=abs(fract(z*.34+n*.55+x*.16)-.5)*2.;float w=.34+.22*ns(vec2(p.x*.9,z*.35)+4.);return mix(a,b,bd(w-k)*smoothstep(-10.5,-8.,z));}
 if(uPint<7.5){vec2 q=floor(vec2(p.x+50.,z+50.)/1.15);float k=mod(q.x+q.y,2.);float m=max(bd(x-5.2),bd(abs(z+1.)-1.9)*0.);m=max(m,bd(z+4.2)*bd(-1.9-z)*bd(3.4-x));return mix(a,mix(b,c*.0+a,k),m);}
 if(uPint<8.5){float n=ns(vec2(p.x*1.3+s*1.1,3.))*2.+ns(vec2(p.x*2.7-s*2.,9.))*1.2;float l=z+3.6-n*2.6+x*-.8;float y=sin(p.x*3.1+s*2.6+z*.35)*1.3;vec3 r=mix(b,c,bd(l+y+1.5));return mix(r,a,bd(l+y));}
 {vec2 q=vec2(p.x,z)/2.1;q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-.5;return mix(a,b,bd(.3-length(f)));}
}`;
  const TROCA = `
{float k=vM.x;vec3 c=vCor;vec3 nO=normalize(vNO);float x=abs(vO.x);
 vec2 e=vE;if(abs(nO.x)>.4)e.x*=-sign(nO.x);
 if(k<.5||k>.5&&k<1.5)c=pinta(vO,pal[19],pal[3],pal[4]);
 if(k>.5&&k<2.5){ /* asa e leme: ponta colorida, bordo de ataque, flap */
  float tip=k<1.5?.86:.8;if(aReal<.5){c=mix(c,pal[4],bd(vU.x-tip));c=mix(c,vec3(.9),bd(.016-abs(vU.x-tip))*.9);}
  float fl=max(bd(.006-abs(vU.y-.78))*bd(vU.x-.12)*bd(.84-vU.x),bd(.004-abs(vU.x-.48))*bd(vU.y-.78));c*=1.-.62*fl;
  c=mix(c,vec3(.09,.11,.14),bd(.014-vU.y)*.75*(1.-aReal));}
 if(uEmb>.5&&abs(e.x)<1.&&abs(e.y)<1.&&(k>1.5||nO.y>.3)){vec2 q=vec2(e.x,-e.y)*.5+.5;q=(q+vec2(mod(uEmb,4.),floor(uEmb/4.)))/4.;c=mix(c,uEmbCor,texture2D(tEmb,q).a);}
 float ch=1.;
 if(k<4.5||k>18.5&&k<19.5){vec3 w=abs(nO);vec2 t1=vO.xz/8.,t2=vO.zy/8.+.37;ch=mix(texture2D(tChapa,t1).r,texture2D(tChapa,t2).r,smoothstep(.6,.8,w.x));if(aReal<.5)c*=mix(.42,1.04,ch);else{
   float la=smoothstep(.6,.8,w.x);vec2 u1=vO.xz*vec2(1.,.72)/9.5,u2=vO.zy/9.5+.37;vec4 fi=mix(texture2D(tFina,u1),texture2D(tFina,u2),la);
   float ri=mix(texture2D(tRisco,vO.xz/11.).r,texture2D(tRisco,vO.zy/11.).r,la);float su=ns(vO.xz*vec2(2.4,.32)+vO.y)*.6+ns(vO.xz*vec2(.7,.5)+4.)*.4;
   float ju=smoothstep(.25,.95,fi.r);c*=.88+(fi.g-.5)*.42;c*=mix(.66,1.,ju);c*=.70+.44*su;c*=.86+.28*ri;c=mix(c,c*1.2,fi.b*.13);
   /* tinta das bordas: faixa mais clara onde a asa e o leme encontram o ar */
   if(k>.5&&k<2.5){float bo=max(max(bd(.075-vU.y),bd(vU.y-.945)),bd(vU.x-.94));c=mix(c,c*1.32+vec3(.012,.016,.02),bo*.8);}
   altB=ju*.011+ri*.004+fi.g*.006;brF=.55+.9*ri-.35*su;}}
 if(k>6.5&&k<7.5){ /* pétalas do bocal */
  float f=abs(fract(vU.x*18.)-.5)*2.;c=mix(c,vec3(.55,.36,.62),smoothstep(.2,1.,vU.y)*.5);c=mix(c,vec3(.75,.5,.3),smoothstep(.3,0.,vU.y)*.35);c*=.35+.65*smoothstep(.0,.22,1.-f);c*=.8+.35*f;}
 if(k>7.5&&k<8.5){ /* garganta acesa */
  float f=abs(fract(vU.x*18.)-.5)*2.;float g=smoothstep(.0,1.,vU.y);c=vec3(.04);totalEmissiveRadiance+=mix(uFogo*.55,mix(uFogo,vec3(1.),.55)*2.6,g*g)*(.25+.9*uPot)*mix(1.,.05+.8*uPot*uPot*uPot,aReal)*(.65+.35*smoothstep(.05,.3,1.-f));}
 if(k>16.5&&k<18.5)totalEmissiveRadiance+=c*1.6;
 if(k>10.5&&k<11.5)totalEmissiveRadiance+=c*.22;
 if(uAsa>.5&&vO.y<1.15){ /* asa arrancada: corta com borda rasgada e em brasa */
  float q=(uAsa<1.5?-vO.x:vO.x)-3.5-ns(vO.zy*1.7)*.8-ns(vO.zy*5.)*.35;if(q>0.)discard;c*=mix(.10,1.,smoothstep(0.,-1.1,q));totalEmissiveRadiance+=vec3(2.6,.65,.10)*smoothstep(-.28,0.,q);}
 if(uDano>.01&&(k<7.5||k>18.5)){ /* fuligem: manchas que crescem de trás pra frente */
  float n=ns(vO.xz*.55+vO.y*.4)*.6+ns(vO.xz*1.7+9.)*.4;c*=mix(1.,.16,smoothstep(1.15-uDano*.95,1.5-uDano*.75,n+smoothstep(-9.,9.,vO.z)*.4)*uDano);}
#ifdef DESTROCO
 {float n=ns(vO.xy*2.1+vO.z*1.3),q=vR+n*.3-.15;c*=mix(1.,.06,smoothstep(.15,.7,q));
  totalEmissiveRadiance+=vec3(2.6,.42,.03)*uPot*smoothstep(.9,1.08,q)*(.3+n);
  if(!gl_FrontFacing){float m=ns(vO.zy*1.4+vO.x);c=vec3(.03,.028,.03);totalEmissiveRadiance=vec3(1.3,.2,.015)*uPot*smoothstep(.5,.95,m*.6+vR*.45);}}
#endif
#ifdef PANO
 if(!gl_FrontFacing)c*=.55;c*=.86+.14*smoothstep(0.,.12,.5-abs(fract(vU.x)-.5));
#endif
 diffuseColor.rgb=c*vM.y;}
`;
  /* brilho de verniz: reflexo do céu falso com mais força de raspão */
  const VERNIZ = `
{float k=vM.x;float gl=k>19.5?.15:(k>4.5&&k<5.5)?.12:(k>7.5&&k<8.5)?0.:(k>11.5&&k<13.5)?.2:(k>10.5&&k<11.5)?2.2:(k>5.5&&k<7.5)?1.2:1.;
 vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,vd),0.,1.),3.);
 vec3 rw=inverseTransformDirection(reflect(-vd,normal),viewMatrix);
 vec3 en=mix(aMar,aCeu,smoothstep(-.12,.3,rw.y));en=mix(en,aHor*1.35,exp(-abs(rw.y-.03)*7.)*.85);
 if(aReal>.5){ /* reflexo do céu de verdade, borrado conforme o acabamento */
  vec3 a=textureLod(tCeu,eqC(rw),gl>1.1?3.2:4.6).rgb;a=pow(a,vec3(2.2));vec3 fo=textureLod(tCeu,eqC(normalize(rw+vec3(0.,.6,0.))),7.).rgb;
  float sb=1.;
#if NUM_DIR_LIGHT_SHADOWS>0
  sb=.62+.38*getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,directionalLightShadows[0].shadowBias,directionalLightShadows[0].shadowRadius,vDirectionalShadowCoord[0]);
#endif
  outgoingLight+=(pow(fo,vec3(2.2))*diffuseColor.rgb*.30*vM.y+a*gl*brF*vM.y*(.13+.85*fr))*sb;}
 else outgoingLight+=en*gl*vM.y*(.055+.75*fr);}
`;
  function materialCorpo(u, tipo) {
    const m = new T.MeshPhongMaterial({ color: 0xffffff, shininess: 70, specular: 0x6a625a });
    if (tipo) {
      m.side = T.DoubleSide;
      m.defines = { [tipo]: 1 };
    }
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, AMB, u);
      s.vertexShader =
        "attribute vec2 aM,aE;varying vec3 vO,vNO,vCor;varying vec2 vM,vU,vE;uniform vec3 pal[23];\n#ifdef DESTROCO\nattribute float aR;varying float vR;\n#endif\n\n" +
        s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;vNO=normal;vM=aM;vU=uv;vE=aE;vCor=pal[int(aM.x+.5)];\n#ifdef DESTROCO\nvR=aR;\n#endif");
      s.fragmentShader =
        FRAG_CORPO +
        "\n" +
        s.fragmentShader
          .replace("#include <color_fragment>", TROCA)
          .replace(
            "#include <normal_fragment_maps>",
            `#include <normal_fragment_maps>
if(aReal>.5){vec3 pX=dFdx(-vViewPosition),pY=dFdy(-vViewPosition),r1=cross(pY,normal),r2=cross(normal,pX);float dt=dot(pX,r1);dt*=float(gl_FrontFacing)*2.-1.;vec3 gr=sign(dt)*(dFdx(altB)*r1+dFdy(altB)*r2);normal=normalize(abs(dt)*normal-gr);}`,
          )
          .replace("#include <opaque_fragment>", VERNIZ + "#include <opaque_fragment>");
    };
    m.customProgramCacheKey = () => "caca-corpo" + (tipo || "");
    return m;
  }
  /* vidro igual para todos */
  const matVidro = new T.MeshPhongMaterial({ color: 0x16313d, transparent: true, opacity: 1, shininess: 160, specular: 0xffffff, depthWrite: false });
  matVidro.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, AMB);
    s.fragmentShader =
      "uniform vec3 aCeu,aHor,aMar;uniform float aReal;uniform sampler2D tCeu;\n" +
      s.fragmentShader.replace(
        "#include <opaque_fragment>",
        `vec3 vd=normalize(vViewPosition);float fr=pow(1.-clamp(dot(normal,vd),0.,1.),2.4);
vec3 rw=inverseTransformDirection(reflect(-vd,normal),viewMatrix);
vec3 en=mix(aMar,aCeu,smoothstep(-.1,.35,rw.y));en=mix(en,aHor*1.4,exp(-abs(rw.y-.08)*6.)*.8);
if(aReal>.5){vec3 dd=rw;en=pow(textureLod(tCeu,vec2(atan(dd.z,dd.x)*.15915494+.5,asin(clamp(dd.y,-1.,1.))*.31830989+.5),2.).rgb,vec3(2.2))*vec3(1.35,.92,.50)*1.5+vec3(.10,.050,.012);fr=.42+.58*fr;}
diffuseColor.a=clamp(.06+.74*fr+dot(reflectedLight.directSpecular,vec3(.33)),0.,.95);
outgoingLight=outgoingLight*.35+en*(.1+.9*fr)+reflectedLight.directSpecular;
#include <opaque_fragment>`,
      );
  };
  matVidro.customProgramCacheKey = () => "caca-vidro";

  /* ---------- chamas: cone de fora, miolo com diamantes, anéis e clarão, tudo numa malha ---------- */
  function geoChama(bicos) {
    const p = [],
      c = [],
      k = [],
      ix = [];
    const tubo = (b, tipo, A, L) => {
      const o = p.length / 3;
      for (let i = 0; i <= L; i++)
        for (let j = 0; j <= A; j++) {
          const a = (j / A) * TAU;
          p.push(Math.cos(a), Math.sin(a), tipo ? i : i / L); /* miolo: i conta meios diamantes */
          c.push(b.x, b.y, b.z, b.r);
          k.push(tipo);
          if (i < L && j < A) {
            const q = o + i * (A + 1) + j;
            ix.push(q, q + 1, q + A + 1, q + 1, q + A + 2, q + A + 1);
          }
        }
    };
    const disco = (b, tipo, n, A) => {
      const o = p.length / 3;
      p.push(0, 0, n);
      for (let j = 0; j <= A; j++) p.push(Math.cos((j / A) * TAU), Math.sin((j / A) * TAU), n);
      for (let j = 0; j < A + 2; j++) {
        c.push(b.x, b.y, b.z, b.r);
        k.push(tipo);
        if (j > 0 && j <= A) ix.push(o, o + j, o + j + 1);
      }
    };
    for (const b of bicos) {
      tubo(b, 0, 10, 8);
      tubo(b, 1, 10, 12);
      for (let n = 0; n < 6; n++) disco(b, 2, n, 14);
      disco(b, 3, 0, 8);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(p), 3));
    g.setAttribute("aC", new T.BufferAttribute(new Float32Array(c), 4));
    g.setAttribute("aK", new T.BufferAttribute(new Float32Array(k), 1));
    g.setIndex(ix);
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 0, 14), 26);
    return g;
  }
  const VERT_CHAMA = `
attribute vec4 aC;attribute float aK;uniform float uTurbo,uT,uEsc;varying float vK,vT,vF,vD,vP;
void main(){float r=aC.w*uEsc,len=r*(3.4+13.*uTurbo),cel=r*2.35;vK=aK;vP=0.;vec3 p=position;vT=p.z;float tr=1.+.04*sin(uT*61.+aC.x*3.)+.03*sin(uT*97.);len*=tr;
 vec3 q;vec3 ce=aC.xyz;vF=1.;vD=0.;
 if(aK<1.5){float z=p.z*len,w=1.-mod(p.z,2.);if(aK>.5){z=min(p.z*.5*cel,len);p.z=z/len;}else w=.5;vD=w;vT=p.z;
  float R=aK<.5?r*(1.02+.22*sin(min(p.z*3.,1.57)))*pow(1.-p.z,.55):r*mix(.1,.84,w)*(1.-p.z*.65)*mix(.8,1.,uTurbo);
  q=ce+vec3(p.xy*R,z);
  /* borda macia: compara com a direção da câmera vista de frente pro jato de fogo */
  vec3 mv=(modelViewMatrix*vec4(q,1.)).xyz,ax=normalize((modelViewMatrix*vec4(0.,0.,1.,0.)).xyz),n=normalize((modelViewMatrix*vec4(p.xy,0.,0.)).xyz),v=normalize(-mv);
  float e=abs(dot(v,ax));vP=aK>.5?e*e*e:0.;v-=ax*dot(v,ax);vF=dot(n,v)/max(length(v),.06);
  gl_Position=projectionMatrix*vec4(mv,1.);}
 else if(aK<2.5){float z=(p.z+1.)*cel,t=z/len;vT=t;vF=length(p.xy);float R=r*.92*(1.-t*.6)*step(t,.97);q=ce+vec3(p.xy*R,z);gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}
 else{vF=length(p.xy);vec4 mv=modelViewMatrix*vec4(ce+vec3(0.,0.,r*.5),1.);mv.xy+=p.xy*r*(2.1+2.6*uTurbo)*length(modelViewMatrix[0].xyz)*tr;gl_Position=projectionMatrix*mv;}
}`;
  const FRAG_CHAMA = `
varying float vK,vT,vF,vD,vP;uniform vec3 c0,c1,c2;uniform float uTurbo;
void main(){vec3 c;float a;
 if(vK<.5){a=pow(clamp(vF,0.,1.),1.7)*pow(1.-vT,1.3)*(.36+.62*uTurbo);c=mix(c1,c2,smoothstep(.05,.75,vT));a*=.75+.45*vD*uTurbo;}
 else if(vK<1.5){float q=pow(clamp(vF,0.,1.),1.4);a=q*pow(1.-vT,.9)*(.35+.65*uTurbo)*(.35+.95*vD*vD)*(1.-vP*smoothstep(.25,1.,vD));c=mix(c1,c0,clamp(vD*1.2-vT*.85,0.,1.)*q);}
 else if(vK<2.5){float d=clamp(vF,0.,1.);float an=smoothstep(.5,.82,d)*smoothstep(.94,.82,d);a=.42*(an*.1+1.1*exp(-d*d*5.)*smoothstep(1.,.7,d))*uTurbo*pow(max(1.-vT,0.),1.1);c=mix(c1,c0,.85*exp(-d*d*9.));}
 else{float d=clamp(1.-vF,0.,1.);a=(d*d*.42+pow(d,6.)*.9)*(.4+.6*uTurbo);c=mix(c1,c0,pow(d,4.));}
 gl_FragColor=vec4(c*a,a*.38);}`;
  const cor3v = (h) => {
    /* cor de tela direta: este shader não passa por conversão */
    const n = parseInt(h.slice(1), 16);
    return new T.Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  };
  function materialChama() {
    return new T.ShaderMaterial({
      uniforms: {
        uTurbo: { value: 0 }, uT: { value: 0 }, uEsc: { value: 1 },
        c0: { value: new T.Vector3() }, c1: { value: new T.Vector3() }, c2: { value: new T.Vector3() },
      },
      vertexShader: VERT_CHAMA,
      fragmentShader: FRAG_CHAMA,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      toneMapped: false,
      fog: false,
    });
  }
  const pintaChama = (m, id) => ["c0", "c1", "c2"].forEach((k, i) => m.uniforms[k].value.copy(cor3v(acha("turbina", id).c[i])));

  function paleta() {
    return Array.from({ length: 23 }, () => new T.Color());
  }
  const luz = (c) => c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
  function pintaPaleta(u, c) {
    const p = u.pal.value,
      P = Object.assign([...acha("piloto", c.piloto).c], c.rc1 ? { 3: c.rc1 } : {}),
      Q = COR_MISSIL[c.missil],
      set = (k, h) => p[k].set(h);
    set(K.corpo, c.cor1);
    set(K.asa, c.cor1);
    set(K.cor1, c.cor1);
    set(K.leme, c.cor2);
    set(K.cor2, c.cor2);
    set(K.cor3, c.cor3);
    set(K.escuro, "#141a20");
    set(K.metal, "#7d8790");
    set(K.bocal, "#5d626c");
    set(K.brasa, "#000000");
    set(K.casco, P[0]);
    set(K.detalhe, P[1]);
    set(K.visor, P[2]);
    set(K.traje, P[3]);
    set(K.pele, P[4]);
    set(K.mA, Q[0]);
    set(K.mB, Q[1]);
    set(K.mC, Q[2]);
    set(K.pano1, c.cor1);
    set(K.pano2, c.cor2);
    set(K.pano3, c.cor3);
    set(K.luzE, "#ff2a2a");
    set(K.luzD, "#2aff6a");
    u.uPint.value = OPCOES.pintura.findIndex((o) => o.id === c.pintura);
    u.uEmb.value = OPCOES.emblema.findIndex((o) => o.id === c.emblema);
    u.uFogo.value.set(acha("turbina", c.turbina).c[1]);
    /* emblema na cor que mais aparece sobre o fundo dele */
    const f = luz(p[c.modelo === "arraia" ? K.cor1 : K.cor2]);
    let m = -1;
    for (const h of [c.cor3, c.modelo === "arraia" ? c.cor2 : c.cor1, "#ffffff", "#10202a"]) {
      const d = Math.abs(Math.sqrt(luz(corT.set(h))) - Math.sqrt(f));
      if (d > m + 0.12) {
        m = d;
        u.uEmbCor.value.copy(corT);
      }
    }
  }
  const corT = new T.Color();
  function uniformes(c, pot) {
    const u = {
      pal: { value: paleta() },
      uPint: { value: 0 },
      uEmb: { value: 0 },
      uEmbCor: { value: new T.Color() },
      uFogo: { value: new T.Color() },
      uPot: { value: pot },
      uDano: { value: 0 },
      uAsa: { value: 0 },
    };
    pintaPaleta(u, c);
    return u;
  }

  /* ====================================================================
     4. Caça, míssil e rastros
     ==================================================================== */
  /* ---------- trem de pouso: bequilha com duas rodas na frente e duas pernas fortes atrás ---------- */
  const CHAO = -2.5, /* distância do centro do caça até o asfalto */
    trens = {};
  let mTrem;
  function trem(id) {
    if (!trens[id]) {
      mTrem ||= [new T.MeshPhongMaterial({ color: 0xd9dcdc, shininess: 60, specular: 0x666a6e }), new T.MeshPhongMaterial({ color: 0x141517, shininess: 12 }), new T.MeshPhongMaterial({ color: 0x9aa0a4, shininess: 90, specular: 0x999999 }), new T.MeshPhongMaterial({ color: 0xf2f4f4, shininess: 30, side: T.DoubleSide })];
      const p = base(id).M.p,
        barriga = (x, z) => {
          let m = 9;
          for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i] - x) < 0.9 && Math.abs(p[i + 2] - z) < 1.3) m = Math.min(m, p[i + 1]);
          return m > 8 ? -0.6 : Math.max(m, -1.7);
        };
      const V = (x, y, z) => new T.Vector3(x, y, z),
        tubo = (a, b, r, mt) => {
          const L = a.distanceTo(b),
            m = new T.Mesh(new T.CylinderGeometry(r, r, L, 12), mt);
          m.position.copy(a).add(b).multiplyScalar(0.5);
          m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
          return m;
        },
        roda = (x, y, z, r, l) => {
          const g = new T.Group(),
            pneu = new T.Mesh(new T.LatheGeometry([[r * 0.56, -l / 2], [r * 0.86, -l / 2], [r * 0.97, -l * 0.36], [r, -l * 0.18], [r, l * 0.18], [r * 0.97, l * 0.36], [r * 0.86, l / 2], [r * 0.56, l / 2]].map((q) => new T.Vector2(...q)), 28), mTrem[1]),
            cubo = new T.Mesh(new T.CylinderGeometry(r * 0.57, r * 0.57, l * 0.7, 20), mTrem[2]),
            eixo = new T.Mesh(new T.CylinderGeometry(r * 0.17, r * 0.2, l * 1.15, 12), mTrem[0]);
          g.add(pneu, cubo, eixo);
          for (let i = 0; i < 7; i++) {
            const f = new T.Mesh(new T.CylinderGeometry(r * 0.075, r * 0.075, l * 0.74, 8), mTrem[1]);
            f.position.set(Math.cos(i * 0.8976) * r * 0.38, 0, Math.sin(i * 0.8976) * r * 0.38);
            g.add(f);
          }
          g.rotation.z = PI / 2;
          g.position.set(x, y, z);
          return g;
        },
        G = new T.Group();
      /* frente */
      const zf = id === "arraia" ? -3.6 : -5.2,
        yf = barriga(0, zf) + 0.15,
        f = new T.Group();
      f.position.set(0, yf, zf);
      const h = CHAO - yf;
      f.add(tubo(V(0, 0, 0), V(0, h * 0.62, 0.04), 0.13, mTrem[0]), tubo(V(0, h * 0.55, 0.04), V(0, h + 0.42, 0.04), 0.085, mTrem[2]), tubo(V(0, 0.05, 0.85), V(0, h * 0.5, 0.06), 0.06, mTrem[0]), tubo(V(-0.24, h + 0.42, 0.04), V(0.24, h + 0.42, 0.04), 0.07, mTrem[0]), roda(-0.22, h + 0.42, 0.04, 0.42, 0.24), roda(0.22, h + 0.42, 0.04, 0.42, 0.24));
      const farol = new T.Mesh(new T.SphereGeometry(0.11, 12, 8), new T.MeshBasicMaterial({ color: 0xfff4d8, toneMapped: false }));
      farol.position.set(0, h * 0.42, -0.14);
      f.add(farol);
      for (const l of [-1, 1]) {
        const t = new T.Mesh(new T.BoxGeometry(0.04, 0.55, 1.5), mTrem[3]);
        t.position.set(l * 0.36, -0.22, 0.15);
        t.rotation.z = l * 0.18;
        f.add(t);
      }
      G.add(f);
      /* trás */
      for (const l of [-1, 1]) {
        const x = l * 1.75,
          z = 2.7,
          y = barriga(x, z) + 0.2,
          k = CHAO - y,
          g = new T.Group();
        g.position.set(x, y, z);
        g.add(tubo(V(0, 0, 0), V(l * 0.28, k * 0.6, 0), 0.17, mTrem[0]), tubo(V(l * 0.26, k * 0.52, 0), V(l * 0.42, k + 0.62, 0.02), 0.11, mTrem[2]), tubo(V(-l * 0.5, 0.05, 0.5), V(l * 0.24, k * 0.48, 0.02), 0.07, mTrem[0]), tubo(V(0, 0.05, -0.95), V(l * 0.24, k * 0.46, 0), 0.07, mTrem[0]), tubo(V(l * 0.3, k + 0.62, 0.02), V(l * 0.62, k + 0.62, 0.02), 0.1, mTrem[0]), roda(l * 0.66, k + 0.62, 0.02, 0.62, 0.42));
        const t = new T.Mesh(new T.BoxGeometry(0.05, 0.85, 1.7), mTrem[3]);
        t.position.set(l * 0.75, -0.2, 0);
        t.rotation.z = l * 0.5;
        g.add(t);
        G.add(g);
      }
      G.traverse((o) => {
        if (o.isMesh) o.castShadow = true;
      });
      trens[id] = G;
    }
    return trens[id].clone();
  }

  function criar(cfg, op) {
    let c = normalizar(cfg),
      perna = null,
      baixo = 0;
    const g = new T.Group(),
      u = uniformes(c, 0.3),
      mc = materialCorpo(u),
      mf = materialChama(),
      ab = op?.aberta ? baseAberta(c.modelo) : null,
      corpo = new T.Mesh(ab ? new Malha().junta(ab.M, new T.Matrix4()).geometria() : montaCorpo(c), mc),
      vidro = new T.Mesh((ab || base(c.modelo)).vidro, matVidro),
      chama = new T.Mesh(base(c.modelo).chama, mf);
    g.rotation.order = "YXZ";
    corpo.castShadow = corpo.receiveShadow = true;
    vidro.renderOrder = 1;
    chama.renderOrder = 2;
    g.add(corpo, vidro, chama);
    let tampa = null;
    if (ab) {
      tampa = new T.Group();
      tampa.position.set(0, ab.M.cab.y, ab.M.cab.z - ab.M.cab.c);
      tampa.add(new T.Mesh(ab.tampa, mc), vidro);
      g.add(tampa);
    }
    pintaChama(mf, c.turbina);
    let turbo = 0,
      t = Math.random() * 50;
    const J = {
      g,
      corpo,
      vidro,
      chama,
      jogador: !!op?.jogador,
      cab: ab?.M.cab,
      capota(a) {
        tampa.rotation.x = -a;
      },
      /* pontas das asas e bicos, em coordenadas do caça */
      pontas: [new T.Vector3(), new T.Vector3()],
      bicos: null,
      corTurbina: "",
      get cfg() {
        return { ...c };
      },
      atualizar(dt, e) {
        const alvo = lim(+e?.turbo || 0, 0, 1);
        turbo += (alvo - turbo) * Math.min(1, dt * (alvo > turbo ? 7 : 4));
        t = (t + dt) % 1000;
        mf.uniforms.uT.value = t;
        const dano = lim(+e?.fumaca || 0, 0, 1),
          /* motor falhando: apaga em soluços quando o caça está avariado */
          falha = dano > 0.05 ? 1 - dano * 0.85 * lim(Math.sin(t * 23) + Math.sin(t * 37.3) + Math.sin(t * 7.1) * 0.8, 0, 1) : 1;
        /* rodas: descem quando pedem e recolhem dobrando */
        const quer = e?.trem ? 1 : 0;
        baixo += (quer - baixo) * Math.min(1, dt * 2.6);
        if (quer && baixo < 0.02) baixo = 1;
        if (baixo > 0.03) {
          if (!perna || perna.name !== c.modelo) {
            perna?.removeFromParent();
            perna = trem(c.modelo);
            perna.name = c.modelo;
            g.add(perna);
            perna.traverse((o) => (o.layers.mask = corpo.layers.mask));
          }
          perna.visible = true;
          const k = 1 - baixo;
          perna.children.forEach((q, i) => {
            q.rotation.set(i ? 0 : k * 1.5, 0, i ? (i === 1 ? 1 : -1) * -k * 1.35 : 0);
            q.scale.setScalar(1 - k * 0.6);
          });
        } else if (perna) perna.visible = false;
        u.uAsa.value = e?.asa || 0;
        u.uDano.value += (dano - u.uDano.value) * Math.min(1, dt * 4);
        mf.uniforms.uTurbo.value = turbo * falha;
        mf.uniforms.uEsc.value = 0.55 + 0.45 * falha;
        u.uPot.value = (0.35 + 0.65 * turbo + 0.05 * Math.sin(t * 43)) * falha;
      },
      mudar(n) {
        const a = c;
        c = normalizar(n);
        if (a.modelo !== c.modelo || a.piloto !== c.piloto || a.missil !== c.missil) {
          corpo.geometry.dispose();
          corpo.geometry = montaCorpo(c);
          vidro.geometry = base(c.modelo).vidro;
          chama.geometry = base(c.modelo).chama;
        }
        pintaPaleta(u, c);
        pintaChama(mf, c.turbina);
        fixa();
      },
      liberar() {
        g.removeFromParent();
        corpo.geometry.dispose(); /* vidro e chama são compartilhados */
        mc.dispose();
        mf.dispose();
      },
    };
    function fixa() {
      const M = base(c.modelo).M,
        p = M.pontas;
      J.pontas[0].set(-p[0], p[1], p[2]);
      J.pontas[1].set(p[0], p[1], p[2]);
      J.bicos = M.bicos;
      J.corTurbina = acha("turbina", c.turbina).c[1];
    }
    fixa();
    return J;
  }

  /* míssil: geometria e materiais compartilhados entre todos os iguais */
  const estoque = {},
    fogoM = {};
  function criarMissil(cfg) {
    const c = normalizar(cfg),
      id = c.missil;
    if (!estoque[id]) {
      const u = uniformes(c, 1);
      estoque[id] = { g: moldeMissil(id).geometria(), m: materialCorpo(u) };
    }
    if (!fogoM[c.turbina]) {
      const m = (fogoM[c.turbina] = materialChama());
      pintaChama(m, c.turbina);
      m.uniforms.uTurbo.value = 0.55;
      fogoM.g ||= geoChama([{ x: 0, y: 0, z: 1.9, r: 0.42 }]);
    }
    const o = new T.Group();
    o.add(new T.Mesh(estoque[id].g, estoque[id].m), new T.Mesh(fogoM.g, fogoM[c.turbina]));
    o.children[0].castShadow = o.children[0].receiveShadow = true;
    return o;
  }

  function criarRastros(scene) {
    const J = 5,
      N = 44,
      F = J * 2,
      VIDA = 1.15,
      PASSO = 5;
    /* histórico por fita: posição, idade e força, do mais novo ao mais velho (circular) */
    const hp = new Float32Array(F * N * 3),
      hi = new Float32Array(F * N),
      hf = new Float32Array(F * N),
      ini = new Int16Array(F),
      qt = new Int16Array(F),
      donos = Array.from({ length: J }, () => ({ id: null, visto: false, cor: "", c: new T.Vector3(1, 1, 1), resta: 0 }));
    const pos = new Float32Array(F * N * 6),
      dir = new Float32Array(F * N * 6),
      lad = new Float32Array(F * N * 2),
      cor = new Float32Array(F * N * 8),
      ix = [];
    for (let f = 0; f < F; f++)
      for (let i = 0; i < N; i++) {
        const v = (f * N + i) * 2;
        lad[v] = 1;
        lad[v + 1] = -1;
        if (i < N - 1) ix.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
      }
    const g = new T.BufferGeometry(),
      at = (n, a, k) => {
        const b = new T.BufferAttribute(a, k);
        b.setUsage(T.DynamicDrawUsage);
        g.setAttribute(n, b);
        return b;
      },
      aPos = at("position", pos, 3),
      aDir = at("aD", dir, 3),
      aCor = at("aCor", cor, 4);
    g.setAttribute("aL", new T.BufferAttribute(lad, 1));
    g.setIndex(ix);
    const m = new T.ShaderMaterial({
      vertexShader: `attribute vec3 aD;attribute float aL;attribute vec4 aCor;varying vec4 vC;varying float vL;
void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 d=(modelViewMatrix*vec4(aD,0.)).xyz;vec3 s=cross(d,p.xyz);float l=length(s);s=l>1e-5?s/l:vec3(0.);
 float w=max(mix(.75,.2,aCor.a),-p.z*.0016);p.xyz+=s*aL*w*step(.001,aCor.a);vC=aCor;vL=aL;gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying vec4 vC;varying float vL;void main(){float b=1.-abs(vL),a=vC.a*b*(.6+.4*b);vec3 c=mix(vC.rgb,vec3(1.),pow(b,4.)*vC.a*.75);gl_FragColor=vec4(c*a,a*.45);}`,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      toneMapped: false,
      fog: false,
    });
    const malha = new T.Mesh(g, m);
    malha.frustumCulled = false;
    malha.renderOrder = 3;
    malha.visible = false;
    scene.add(malha);

    function anota(f, p, forca) {
      const b = f * N,
        ult = b + ((ini[f] + 1) % N);
      let i = b + ini[f];
      if (qt[f] > 1) {
        const dx = p.x - hp[ult * 3],
          dy = p.y - hp[ult * 3 + 1],
          dz = p.z - hp[ult * 3 + 2],
          d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 6400) qt[f] = 0; /* renasceu longe: não risca o mapa */
        else if (d2 > PASSO * PASSO) {
          ini[f] = (ini[f] + N - 1) % N;
          qt[f] = Math.min(qt[f] + 1, N);
          i = b + ini[f];
        }
      }
      if (qt[f] === 0) {
        /* segundo ponto parado no mesmo lugar, a cabeça anda a partir dele */
        const k = b + ((ini[f] + 1) % N);
        hp[k * 3] = p.x;
        hp[k * 3 + 1] = p.y;
        hp[k * 3 + 2] = p.z;
        hi[k] = 0;
        hf[k] = forca;
        qt[f] = 2;
      }
      hp[i * 3] = p.x;
      hp[i * 3 + 1] = p.y;
      hp[i * 3 + 2] = p.z;
      hi[i] = 0;
      hf[i] = forca;
    }
    function atualizar(dt, lista) {
      for (let j = 0; j < J; j++) donos[j].visto = false;
      for (let k = 0; k < lista.length; k++) {
        const e = lista[k];
        let s = -1;
        for (let j = 0; j < J; j++) if (donos[j].id === e.id) s = j;
        if (s < 0) for (let j = 0; j < J && s < 0; j++) if (donos[j].id === null) s = j;
        if (s < 0) continue;
        const d = donos[s];
        if (d.id === null) {
          d.id = e.id;
          qt[s * 2] = qt[s * 2 + 1] = 0;
        }
        d.visto = true;
        d.resta = VIDA;
        if (d.cor !== e.cor) {
          d.cor = e.cor;
          if (/^#[0-9a-f]{6}$/i.test(e.cor)) d.c.copy(cor3v(e.cor));
        }
        const f = e.ativo ? 1 : 0;
        anota(s * 2, e.pE, f);
        anota(s * 2 + 1, e.pD, f);
      }
      let algo = false;
      for (let j = 0; j < J; j++) {
        const d = donos[j];
        if (d.id !== null && !d.visto && (d.resta -= dt) <= 0) {
          d.id = null;
          qt[j * 2] = qt[j * 2 + 1] = 0;
        }
        for (let f = j * 2; f < j * 2 + 2; f++) {
          const b = f * N;
          let ant = 0;
          for (let i = 0; i < N; i++) {
            const n = Math.max(0, Math.min(i, qt[f] - 1)),
              h = b + ((ini[f] + n) % N),
              v = (b + i) * 2;
            let a = 0;
            if (i < qt[f]) {
              if (i || !d.visto) hi[h] += dt;
              a = Math.max(0, 1 - hi[h] / VIDA) * hf[h] * (1 - i / N);
              if (i === qt[f] - 1) a = 0;
            }
            if (a > 0) algo = true;
            const h0 = b + ((ini[f] + Math.max(n - 1, 0)) % N),
              h1 = b + ((ini[f] + Math.min(n + 1, Math.max(qt[f] - 1, 0))) % N);
            for (let e = 0; e < 3; e++) {
              pos[v * 3 + e] = pos[v * 3 + 3 + e] = hp[h * 3 + e];
              dir[v * 3 + e] = dir[v * 3 + 3 + e] = hp[h0 * 3 + e] - hp[h1 * 3 + e];
            }
            const r = d.c;
            cor[v * 4] = cor[v * 4 + 4] = r.x;
            cor[v * 4 + 1] = cor[v * 4 + 5] = r.y;
            cor[v * 4 + 2] = cor[v * 4 + 6] = r.z;
            cor[v * 4 + 3] = cor[v * 4 + 7] = a;
            ant = a;
          }
        }
      }
      malha.visible = algo;
      if (algo) aPos.needsUpdate = aDir.needsUpdate = aCor.needsUpdate = true;
    }
    return {
      malha,
      atualizar,
      liberar() {
        malha.removeFromParent();
        g.dispose();
        m.dispose();
      },
    };
  }

  /* ---------- destroços: o mesmo caça, partido em pedaços reconhecíveis ---------- */
  function criarDestrocos(cfg, op) {
    const c = normalizar(cfg),
      M = montaMalha(c, !!op?.piloto),
      um = base(c.modelo).M.bicos.length === 1,
      grupos = {},
      ch = (i) => Math.round(M.p[i * 3] * 500) + "," + Math.round(M.p[i * 3 + 1] * 500) + "," + Math.round(M.p[i * 3 + 2] * 500),
      chave = [];
    for (let i = 0; i < M.p.length / 3; i++) chave.push(ch(i));
    for (let t = 0; t < M.t.length; t++) {
      const a = M.i[t * 3],
        b = M.i[t * 3 + 1],
        d = M.i[t * 3 + 2],
        x = (M.p[a * 3] + M.p[b * 3] + M.p[d * 3]) / 3,
        z = Math.min(M.p[a * 3 + 2], M.p[b * 3 + 2], M.p[d * 3 + 2]); /* o menor: mantém os dois triângulos de cada quadrado juntos */
      let k = M.t[t],
        l = x < 0 ? "E" : "D";
      if (um && (k === "m" || k === "l")) {
        if (k === "m" && Math.abs(x) > 1 && z < 6) k = "f";
        l = "";
      }
      /* na arraia o miolo da asa é a própria fuselagem */
      if (c.modelo === "arraia" && k === "a" && Math.abs(x) < 3.4 && M.m[a * 2] === K.asa) k = "f";
      if (k === "f") {
        k = z < -2.7 ? "n" : z < 2.8 ? "f1" : um ? "m" : "f2";
        l = "";
      }
      if (k === "n") l = "";
      (grupos[k + l] ||= []).push(t);
    }
    const g = new T.Group(),
      u = uniformes(c, 1),
      mat = materialCorpo(u, "DESTROCO"),
      pecas = [],
      casca = (k) => k === K.corpo || k === K.asa || k === K.leme || k === K.cor2,
      /* mesma sacudida para a mesma beirada nos dois pedaços: montado, encaixa */
      sac = (s, k) => {
        let h = k * 977;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
        return (((h >>> 3) % 1000) / 1000 - 0.5) * 1.1;
      };
    g.rotation.order = "YXZ";
    for (const nome in grupos) {
      const L = grupos[nome],
        lado = new Map();
      for (const t of L)
        for (let e = 0; e < 3; e++) {
          const p = M.i[t * 3 + e],
            q = M.i[t * 3 + ((e + 1) % 3)],
            a = chave[p],
            b = chave[q],
            id = a < b ? a + "|" + b : b + "|" + a,
            r = lado.get(id);
          if (r) r.n++;
          else lado.set(id, { n: 1, p, q });
        }
      /* beirada rasgada = aresta que ficou com um triângulo só, menos o bordo de fuga das asas */
      const rasgo = new Set();
      for (const { n, p, q } of lado.values()) {
        const k = M.m[p * 2];
        if (n !== 1 || !casca(k)) continue;
        if ((k === K.asa || k === K.leme) && M.u[p * 2 + 1] > 0.98 && M.u[q * 2 + 1] > 0.98) continue;
        if ((k === K.asa || k === K.leme) && M.u[p * 2] > 0.95) continue;
        if (Math.hypot(M.p[p * 3] - M.p[q * 3], M.p[p * 3 + 1] - M.p[q * 3 + 1], M.p[p * 3 + 2] - M.p[q * 3 + 2]) < 0.06) continue;
        rasgo.add(chave[p]).add(chave[q]);
      }
      const n = new Malha(),
        R = [],
        de = new Map(),
        bx = new T.Box3(),
        v = new T.Vector3();
      for (const t of L)
        for (let e = 0; e < 3; e++) {
          const i = M.i[t * 3 + e];
          let j = de.get(i);
          if (j === undefined) {
            de.set(i, (j = n.p.length / 3));
            const s = chave[i],
              r = rasgo.has(s) && casca(M.m[i * 2]);
            v.set(M.p[i * 3], M.p[i * 3 + 1], M.p[i * 3 + 2]);
            bx.expandByPoint(v);
            if (r) v.set(v.x + sac(s, 1) * 0.35, v.y + sac(s, 2) * 0.35, v.z + sac(s, 3));
            n.p.push(v.x, v.y, v.z);
            n.n.push(M.n[i * 3], M.n[i * 3 + 1], M.n[i * 3 + 2]);
            for (const a of ["m", "u", "e"]) n[a].push(M[a][i * 2], M[a][i * 2 + 1]);
            R.push(r ? 1 : 0);
          }
          n.i.push(j);
        }
      const geo = n.geometria();
      geo.setAttribute("aR", new T.BufferAttribute(new Float32Array(R), 1));
      const centro = bx.getCenter(new T.Vector3()),
        m = new T.Group(),
        malha = new T.Mesh(geo, mat);
      /* a pintura usa a posição no caça inteiro; por isso quem desloca é o grupo */
      malha.position.copy(centro).negate();
      malha.castShadow = malha.receiveShadow = true;
      m.add(malha);
      if (nome === "n" && op?.vidro !== false) {
        const vd = new T.Mesh(base(c.modelo).vidro, matVidro);
        vd.position.copy(malha.position);
        vd.renderOrder = 1;
        m.add(vd);
      }
      m.position.copy(centro);
      m.name = nome;
      g.add(m);
      pecas.push({ m, centro, fogo: !/^l/.test(nome), nome, raio: bx.getSize(v).length() / 2 });
    }
    return {
      g,
      pecas,
      /* 1 = beiradas em brasa, 0 = já esfriou */
      brasa(v) {
        u.uPot.value = lim(v, 0, 1.5);
      },
      liberar() {
        g.removeFromParent();
        for (const p of pecas) p.m.children[0].geometry.dispose();
        mat.dispose();
      },
    };
  }

  /* ---------- piloto ejetado: boneco articulado, assento com foguete e paraquedas ---------- */
  /* tubo de raio variável por uma lista de pontos [x, y, z, raio] */
  function cano(M, P, C, tipo) {
    const a = new T.Vector3(),
      b = new T.Vector3(),
      d = new T.Vector3();
    M.grade(
      P.map((p, i) => {
        const q = P[Math.min(i + 1, P.length - 1)],
          o = P[Math.max(i - 1, 0)];
        d.set(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize();
        a.set(Math.abs(d.x) > 0.9 ? 0 : 1, Math.abs(d.x) > 0.9 ? 1 : 0, 0).cross(d).normalize();
        b.crossVectors(d, a);
        const l = [];
        for (let j = 0; j < C; j++) {
          const f = (j / C) * TAU,
            c = Math.cos(f) * p[3],
            s = Math.sin(f) * p[3];
          l.push([p[0] + a.x * c + b.x * s, p[1] + a.y * c + b.y * s, p[2] + a.z * c + b.z * s]);
        }
        return l;
      }),
      tipo,
    );
  }
  const caixa = (M, x, y, z, w, h, d, tipo) =>
    M.grade([[-1, 0.01], [-1, 0.92], [-0.9, 1], [0.9, 1], [1, 0.92], [1, 0.01]].map(([k, s]) => secao([z + (k * d) / 2, y, (w / 2) * s, (h / 2) * s, (h / 2) * s, 6], 12)), tipo);
  function criarPiloto(cfg) {
    const c = normalizar(cfg),
      u = uniformes(c, 1),
      mat = materialCorpo(u),
      matP = materialCorpo(u, "PANO"),
      g = new T.Group(),
      geos = [];
    g.rotation.order = "YXZ";
    const peca = (f, x, y, z, pai, m = mat) => {
      const M = new Malha();
      f(M);
      const o = new T.Mesh(M.geometria(), m);
      geos.push(o.geometry);
      o.castShadow = o.receiveShadow = true;
      o.position.set(x, y, z);
      (pai || g).add(o);
      return o;
    };
    /* tronco, colete, cintos e cabeça (com o capricho de cada piloto) */
    const tronco = peca((M) => {
      M.grade([[-0.5, 0.05, 0.05], [-0.48, 0.3, 0.24], [-0.2, 0.36, 0.27], [0.15, 0.45, 0.32], [0.42, 0.42, 0.3], [0.58, 0.18, 0.18], [0.62, 0.02, 0.02]].map(([y, a, b]) => [...Array(12)].map((_, j) => [Math.cos((j / 12) * TAU) * a, y, Math.sin((j / 12) * TAU) * b])), K.traje);
      M.par((l) => {
        cano(M, [[l * 0.3, 0.5, 0.12, 0.055], [l * 0.27, 0.45, -0.24, 0.055], [l * 0.2, 0.1, -0.33, 0.055], [l * 0.16, -0.3, -0.27, 0.055]], 6, K.cor3);
        caixa(M, l * 0.2, -0.08, -0.3, 0.2, 0.2, 0.12, K.detalhe);
      });
      cano(M, [[-0.36, -0.36, 0, 0.06], [0, -0.38, -0.29, 0.06], [0.36, -0.36, 0, 0.06]], 6, K.escuro);
      caixa(M, 0, 0.12, 0.36, 0.6, 0.66, 0.24, K.cor2);
      M.posto = [0, 0.98, 0];
      piloto(M, c.piloto, true);
    }, 0, 0, 0);
    const braco = (l) =>
      peca((M) => {
        cano(M, [[0, 0.06, 0, 0.06], [0, 0, 0, 0.15], [l * 0.05, -0.36, -0.03, 0.12], [l * 0.05, -0.66, -0.16, 0.1]], 8, K.traje);
        cano(M, [[l * 0.05, -0.6, -0.13, 0.12], [l * 0.05, -0.68, -0.17, 0.12]], 8, K.detalhe);
        esfera(M, l * 0.05, -0.79, -0.22, 0.12, 0.14, 0.13, K.escuro, 7, 5);
        esfera(M, -l * 0.06, -0.76, -0.27, 0.05, 0.08, 0.05, K.escuro, 5, 3);
      }, l * 0.48, 0.38, 0);
    const bE = braco(-1),
      bD = braco(1);
    const coxa = (l) =>
      peca((M) => {
        cano(M, [[0, 0.08, 0, 0.08], [0, 0, 0, 0.19], [0, -0.52, 0, 0.15], [0, -0.62, 0, 0.06]], 8, K.traje);
        caixa(M, l * 0.15, -0.28, 0, 0.1, 0.24, 0.2, K.detalhe);
      }, l * 0.21, -0.42, 0);
    const cE = coxa(-1),
      cD = coxa(1);
    const canela = (p) =>
      peca((M) => {
        cano(M, [[0, 0.07, 0, 0.07], [0, 0, 0, 0.15], [0, -0.38, 0.02, 0.125]], 8, K.traje);
        cano(M, [[0, -0.3, 0.02, 0.15], [0, -0.56, 0.02, 0.14], [0, -0.62, 0.02, 0.05]], 8, K.escuro);
        esfera(M, 0, -0.56, -0.13, 0.13, 0.1, 0.24, K.escuro, 8, 4);
      }, 0, -0.55, 0, p);
    const nE = canela(cE),
      nD = canela(cD);
    /* assento */
    const assento = peca((M) => {
      caixa(M, 0, 0.35, 0.62, 0.92, 2.1, 0.24, K.metal);
      caixa(M, 0, 1.18, 0.5, 0.66, 0.5, 0.2, K.cor2);
      caixa(M, 0, -0.68, 0.05, 1.0, 0.2, 1.05, K.metal);
      caixa(M, 0, -0.55, 0.05, 0.78, 0.12, 0.9, K.escuro);
      caixa(M, 0, 0.3, 0.48, 0.7, 1.2, 0.12, K.escuro);
      M.par((l) => {
        caixa(M, l * 0.52, -0.42, 0.1, 0.1, 0.4, 0.8, K.cor3);
        cano(M, [[l * 0.4, -0.85, 0.72, 0.12], [l * 0.4, 1.3, 0.78, 0.1]], 8, K.escuro);
        cano(M, [[l * 0.12, -0.5, -0.46, 0.035], [l * 0.12, -0.3, -0.52, 0.035]], 5, K.cor3);
      });
      cano(M, [[0, -1.05, 0.3, 0.26], [0, -0.75, 0.3, 0.17]], 10, K.bocal);
    }, 0, 0, 0);
    const mf = materialChama();
    pintaChama(mf, "laranja");
    const fogo = new T.Mesh(geoChama([{ x: 0, y: 0, z: 0, r: 0.28 }]), mf);
    geos.push(fogo.geometry);
    fogo.rotation.x = PI / 2;
    fogo.position.set(0, -1, 0.3);
    fogo.renderOrder = 2;
    assento.add(fogo);
    /* velame: 12 gomos estufados, saia ondulada e furo no topo */
    const GO = 12,
      SB = 4,
      RAIO = 3.7;
    const velame = peca((M) => {
      for (let q = 0; q < GO; q++) {
        const an = [];
        for (let i = 0; i <= 8; i++) {
          const t = mix(0.1, 1, i / 8) * PI * 0.53,
            l = [];
          for (let j = 0; j <= SB; j++) {
            const f = ((q + j / SB) / GO) * TAU,
              b = Math.sin((j / SB) * PI),
              r = RAIO * Math.sin(t) * (1 + 0.05 * b * (i / 8));
            l.push([Math.cos(f) * r, RAIO * 0.62 * Math.cos(t) + b * 0.16 * (i / 8) ** 3 * 1.6, Math.sin(f) * r]);
          }
          an.push(l);
        }
        const T0 = q % 2 ? K.pano2 : K.pano1;
        M.grade(an.slice(0, 8), T0, { fecha: false, uv: (i, j) => [j / SB, i / 8] });
        M.grade(an.slice(7), K.pano3, { fecha: false, uv: (i, j) => [j / SB, i] });
      }
    }, 0, 0, 0, g, matP);
    const cp = new Float32Array(GO * 6),
      gc = new T.BufferGeometry(),
      ac = new T.BufferAttribute(cp, 3);
    ac.setUsage(T.DynamicDrawUsage);
    gc.setAttribute("position", ac);
    geos.push(gc);
    const mL = new T.LineBasicMaterial({ color: 0xf4efe4, transparent: true, opacity: 0.85 }),
      cordas = new T.LineSegments(gc, mL);
    cordas.frustumCulled = false;
    g.add(cordas);
    velame.visible = cordas.visible = false;
    let tt = Math.random() * 9;
    function atualizar(dt, e) {
      const p = lim(+e?.paraquedas || 0, 0, 1),
        t = e?.t ?? 9,
        s = 1 - lim(p * 4, 0, 1), /* sentado */
        ab = p * p * (3 - 2 * p);
      tt += dt;
      const vento = Math.sin(tt * 1.7),
        ag = (1 - ab) * lim(1.4 - t * 0.35, 0.35, 1); /* agitação */
      const w = tt * 13;
      /* sentado: coxas pra frente, joelho dobrado, braços sacudindo. Pendurado: braços nas cordas */
      cE.rotation.x = mix(0.35 + vento * 0.12, 1.45 + Math.sin(w) * 0.1 * ag, s);
      cD.rotation.x = mix(0.2 - vento * 0.14, 1.45 + Math.sin(w + 2) * 0.1 * ag, s);
      cE.rotation.z = -0.08;
      cD.rotation.z = 0.08;
      nE.rotation.x = mix(-0.55 - vento * 0.1, -1.25 + Math.sin(w * 0.9) * 0.4 * ag, s);
      nD.rotation.x = mix(-0.4 + vento * 0.1, -1.25 + Math.sin(w * 0.9 + 2) * 0.4 * ag, s);
      const cima = 1 - s;
      bE.rotation.set(mix(1.2 + Math.sin(w * 1.1) * 0.6 * ag, 0.25, cima), 0, mix(-0.35 - Math.abs(Math.sin(w * 0.7)) * 1.2 * ag, -2.75 + vento * 0.05, cima));
      bD.rotation.set(mix(1.2 + Math.sin(w * 1.1 + 2) * 0.6 * ag, 0.25, cima), 0, mix(0.35 + Math.abs(Math.sin(w * 0.7 + 1)) * 1.2 * ag, 2.75 + vento * 0.05, cima));
      assento.visible = p <= 0;
      fogo.visible = t < 0.75;
      mf.uniforms.uTurbo.value = lim(1.2 - t * 1.4, 0, 1);
      mf.uniforms.uT.value = tt;
      velame.visible = cordas.visible = p > 0.01;
      if (velame.visible) {
        /* sai como fita, estufa passando um pouco do ponto e assenta */
        const sobe = lim(p * 2.2, 0, 1),
          enche = lim((p - 0.25) / 0.75, 0, 1),
          r = mix(0.07, 1, enche * enche * (3 - 2 * enche)) + 0.12 * Math.sin(enche * PI) + 0.012 * Math.sin(tt * 3),
          alt = mix(0.8, 4.4 + (e?.alto || 0), sobe),
          h = mix(1.7, 1, enche);
        velame.position.set(0, alt, 0);
        velame.scale.set(r, h, r);
        velame.rotation.set(0.04 * vento, 0, 0.05 * Math.sin(tt * 1.1));
        velame.updateMatrix();
        for (let i = 0; i < GO; i++) {
          const f = (i / GO) * TAU,
            t1 = PI * 0.53;
          alvoV.set(Math.cos(f) * RAIO * Math.sin(t1), RAIO * 0.62 * Math.cos(t1), Math.sin(f) * RAIO * Math.sin(t1)).applyMatrix4(velame.matrix);
          cp[i * 6] = Math.cos(f) >= 0 ? 0.3 : -0.3;
          cp[i * 6 + 1] = 0.5;
          cp[i * 6 + 2] = 0.1;
          cp[i * 6 + 3] = alvoV.x;
          cp[i * 6 + 4] = alvoV.y;
          cp[i * 6 + 5] = alvoV.z;
        }
        ac.needsUpdate = true;
      }
    }
    atualizar(0, { paraquedas: 0, t: 0 });
    return {
      g,
      bE,
      bD,
      velame,
      cordas,
      assento,
      corpo: [tronco, bE, bD, cE, cD],
      atualizar,
      liberar() {
        g.removeFromParent();
        for (const x of geos) x.dispose();
        for (const x of [mat, matP, mf, mL]) x.dispose();
      },
    };
  }

  /* ---------- cone de vapor transônico e anel de choque ---------- */
  function criarConeSonico(scene) {
    const prem = {
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      toneMapped: false,
      fog: false,
    };
    const P = [];
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      P.push(new T.Vector2(mix(1.6, 11.5, k ** 0.62), -3.5 + 8.5 * k ** 1.5));
    }
    const gc = new T.LatheGeometry(P, 40).rotateX(PI / 2),
      mc = new T.ShaderMaterial({
        ...prem,
        uniforms: { k: { value: 0 }, s: { value: 0 }, r: { value: 1 } },
        vertexShader: `varying vec2 u;varying float f;uniform float r;void main(){u=uv;vec3 p=position;p.xy*=r;vec4 m=modelViewMatrix*vec4(p,1.);f=abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`,
        fragmentShader: `varying vec2 u;varying float f;uniform float k,s;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p,float w){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),q.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),q.x),q.y);}
void main(){float v=u.y;float w=n(vec2(u.x*26.,v*3.-s*7.),26.)*.6+n(vec2(u.x*60.,v*7.-s*13.),60.)*.4;
 float a=smoothstep(0.,.25,v)*smoothstep(1.,.72,v+w*.16)*(.35+.9*w)*mix(1.,.35,f);a=clamp(a*k,0.,.92);
 vec3 c=mix(vec3(.80,.88,.97),vec3(1.,.97,.93),w);gl_FragColor=vec4(c*a,a);}`,
      }),
      cone = new T.Mesh(gc, mc);
    const ga = new T.RingGeometry(0.86, 1, 72, 1),
      ma = new T.ShaderMaterial({
        ...prem,
        uniforms: { k: { value: 0 } },
        vertexShader: "varying float d;void main(){d=(length(position.xy)-.86)/.14;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying float d;uniform float k;void main(){float a=(pow(d,3.)*smoothstep(1.,.93,d)+.18*d*(1.-d))*k;gl_FragColor=vec4(vec3(1.,.97,.92)*a,a*.5);}",
      }),
      anel = new T.Mesh(ga, ma);
    for (const m of [cone, anel]) {
      m.frustumCulled = false;
      m.visible = false;
      m.renderOrder = 3;
      m.matrixAutoUpdate = false;
      scene.add(m);
    }
    const base = new T.Matrix4(),
      esc = new T.Vector3();
    let t = 9,
      novo = false;
    return {
      cone,
      anel,
      disparar() {
        t = 0;
        novo = true;
      },
      atualizar(dt, M) {
        if (t > 1.6) {
          cone.visible = anel.visible = false;
          return;
        }
        t += dt;
        if (novo) {
          base.copy(M); /* o anel fica no ar, onde o estouro aconteceu */
          novo = false;
        }
        /* cone: aparece num estalo, treme e some ficando para trás */
        const k = lim(t / 0.09, 0, 1) * lim(1 - (t - 0.35) / 0.55, 0, 1);
        cone.visible = k > 0;
        mc.uniforms.k.value = k;
        mc.uniforms.s.value = t;
        mc.uniforms.r.value = mix(0.55, 1, lim(t / 0.18, 0, 1)) + lim(t - 0.35, 0, 1) * 0.5;
        cone.matrix.copy(M);
        cone.matrixWorldNeedsUpdate = true;
        const q = lim(t / 1.15, 0, 1),
          r = mix(5, 95, 1 - (1 - q) ** 2.4);
        anel.visible = q < 1;
        ma.uniforms.k.value = (1 - q) ** 1.4;
        anel.matrix.copy(base).scale(esc.set(r, r, r));
        anel.matrixWorldNeedsUpdate = true;
      },
      liberar() {
        for (const o of [cone, anel, gc, ga, mc, ma]) o.isMesh ? o.removeFromParent() : o.dispose();
      },
    };
  }

  /* ====================================================================
     5. Retrato do piloto, em canvas 2D
     ==================================================================== */
  const rostos = {};
  function retrato(cv, id) {
    const g = cv.getContext("2d"),
      im = (rostos[id] ||= Object.assign(new Image(), { src: "img/p/rosto_" + id + ".webp" }));
    cv._quem = id;
    const pinta = () => {
      if (cv._quem !== id) return;
      g.setTransform(1, 0, 0, 1, 0, 0);
      const l = Math.max(cv.width, cv.height);
      g.drawImage(im, (cv.width - l) / 2, (cv.height - l) / 2, l, l);
    };
    if (im.complete && im.naturalWidth) pinta();
    else {
      g.fillStyle = "#1b222b";
      g.fillRect(0, 0, cv.width, cv.height);
      im.addEventListener("load", pinta, { once: true });
    }
  }

  /* ====================================================================
     6. Hangar
     ==================================================================== */
  const CSS = `
.hg{position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;color:#fff;font:500 16px/1.2 "Saira Condensed","Arial Narrow",sans-serif;text-shadow:none;touch-action:none;user-select:none;-webkit-user-select:none}
.hg[hidden]{display:none!important}
.hg *{box-sizing:border-box}
.hg button{font:inherit;color:inherit;border:0;margin:0;padding:0;cursor:pointer;background:none;touch-action:pan-y}
.hg button:focus-visible,.hg input:focus-visible{outline:3px solid #fff;outline-offset:2px}
.hg.vit{bottom:62%;z-index:1}.hg.vit .hg-painel,.hg.vit .hg-id{display:none}@media (min-aspect-ratio:1/1){.hg.vit{bottom:0;right:50%}}
.hg-palco{flex:1 1 0;min-height:0;position:relative;cursor:grab;touch-action:none}
.hg-id{position:absolute;left:12px;top:calc(10px + env(safe-area-inset-top));display:flex;gap:10px;align-items:center}
.hg-foto{width:60px;height:60px;border-radius:50%;border:3px solid #fff;display:block;box-shadow:0 3px 10px #0006}
.hg-nome{height:44px;width:172px;border:0;border-radius:6px;background:#0a0e13b0;color:#fff;font:700 21px/1 "Saira Condensed","Arial Narrow",sans-serif;padding:0 12px;user-select:text;-webkit-user-select:text;touch-action:auto}
.hg-painel{flex:none;background:#0a0e13f2;padding:6px 8px calc(8px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px}
.hg-abas{display:flex;gap:1px;font-size:16px;overflow:hidden}
.hg-abas button{flex:1 1 auto;min-width:44px;min-height:44px;padding:0 2px;font-weight:700;color:#ffffffa8;border-bottom:3px solid #0000}
.hg-abas button[aria-selected=true]{color:#fff;border-color:#ff5a3c}
.hg-corpo{height:178px;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;padding:2px}
.hg-corpo::-webkit-scrollbar{display:none}
.hg-grade{display:grid;gap:6px;height:100%;min-height:max-content}
.hg-op{position:relative;min-height:80px;border-radius:7px;background:#1b222b!important;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
.hg-op canvas{position:absolute;left:0;top:0;width:100%;height:calc(100% - 19px);object-fit:contain}
.hg-op.cheio canvas{object-fit:cover}
.hg-op span{position:relative;font-size:14px;line-height:19px;font-weight:700;white-space:nowrap}
.hg-op[aria-pressed=true]{box-shadow:inset 0 0 0 3px #ff5a3c}
.hg-op[aria-pressed=true]::after{content:"";position:absolute;inset:0;border:3px solid #ff5a3c;border-radius:7px}
.hg-alvo{display:flex;gap:6px;margin-bottom:8px}
.hg-alvo button{flex:1;min-height:44px;border-radius:7px;background:#1b222b;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px}
.hg-alvo button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #ff5a3c;background:#2c3641}
.hg-alvo i{width:20px;height:20px;border-radius:50%;border:2px solid #fff}
.hg-cores{display:grid;grid-template-columns:repeat(8,1fr);gap:4px}
.hg-cores>*{min-width:0;height:56px;border-radius:7px!important;position:relative}
.hg-cores button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #0a0e13,0 0 0 2px #fff}
.hg-livre{background:conic-gradient(#ff4d4d,#ffd23c,#4dff6a,#37e8ff,#4d6bff,#ff4fd0,#ff4d4d);overflow:hidden;display:grid;place-items:center;font-weight:800;font-size:22px;text-shadow:0 1px 3px #000a}
.hg-livre input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.hg-pe{display:flex;gap:8px}
.hg-pe button{flex:1;min-height:50px;border-radius:6px;background:#232c36;font-weight:700;font-size:18px}
.hg-pe .hg-ok{flex:1.5;background:#ff5a3c;font-weight:800;font-size:22px}
@media (min-width:600px) and (max-height:560px){
.hg{flex-direction:row}.hg-painel{width:min(54%,430px);height:100%;gap:6px;padding-right:calc(8px + env(safe-area-inset-right))}.hg-corpo{flex:1;height:auto;min-height:0}.hg-pe button{min-height:46px}
}
@media (min-width:600px) and (min-height:561px){.hg-painel{width:min(100%,680px);margin:0 auto;border-radius:12px 12px 0 0}.hg-corpo{height:200px}}
`;
  const CORES = ["#f1f4f6", "#9aa7b2", "#2b3440", "#e8402a", "#ff8a1f", "#ffd23c", "#7bd13f", "#1f8a5a", "#22c7c0", "#2f7fe8", "#1d2f6f", "#7a35e0", "#ff6fa8", "#a83253", "#8a5a34"];
  const ABAS = [
    ["modelo", "Jato", 5],
    ["cores", "Cores", 0],
    ["pintura", "Pintura", 5],
    ["missil", "Míssil", 5],
    ["turbina", "Turbina", 3],
    ["piloto", "Piloto", 4],
    ["emblema", "Emblema", 5],
  ];
  /* giro, altura e aproximação da câmera em cada aba */
  const VISTA = {
    modelo: [2.45, 0.3, 1], cores: [2.45, 0.42, 1], pintura: [2.5, 0.75, 1], missil: [2.3, -0.06, 0.46],
    turbina: [-0.42, 0.24, 0.85], piloto: [-0.35, 0.1, 0.19], emblema: [1.25, 0.2, 0.5],
  };

  const FUNDOS = [
    { id: "noite", nome: "Noite", c: [[0.36, 0.16, 0.85], [0.055, 0.075, 0.36], [1, 0.42, 0.3]], anel: "#ff7a4c" },
    { id: "sol", nome: "Pôr do sol", c: [[0.95, 0.42, 0.2], [0.4, 0.1, 0.3], [1, 0.85, 0.4]], anel: "#ffd23c" },
    { id: "praia", nome: "Praia", c: [[0.12, 0.68, 0.88], [0.03, 0.22, 0.52], [0.85, 1, 0.92]], anel: "#ffe6a0" },
    { id: "mata", nome: "Mata", c: [[0.16, 0.6, 0.3], [0.02, 0.16, 0.17], [0.85, 0.95, 0.4]], anel: "#8dff7a" },
    { id: "neon", nome: "Neon", c: [[0.75, 0.08, 0.62], [0.04, 0.02, 0.13], [0.2, 0.95, 1]], anel: "#37e8ff" },
    { id: "gelo", nome: "Gelo", c: [[0.55, 0.72, 0.92], [0.14, 0.24, 0.42], [1, 1, 1]], anel: "#ffffff" },
  ];
  function hangar(op) {
    const R = op.renderer,
      raiz = op.raiz,
      calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let cfg = normalizar(op.cfg),
      ativo = false,
      aba = "modelo",
      alvo = "cor1",
      W0 = 0,
      H0 = 0,
      jato = null,
      fila = null,
      t = 0;
    /* ---------- cena ---------- */
    const S = new T.Scene(),
      cam = new T.PerspectiveCamera(32, 1, 0.4, 900),
      sol = new T.Vector3(0.55, 0.13, -1).normalize();
    const dl = new T.DirectionalLight(0xffc890, 3.4);
    dl.position.set(-30, 34, 46);
    S.add(dl, new T.HemisphereLight(0xbfdcff, 0x8a5a62, 2.5));
    const ceu = new T.Mesh(
      new T.SphereGeometry(600, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { s: { value: sol } },
        vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `varying vec3 d;uniform vec3 s;void main(){vec3 n=normalize(d);float h=n.y;
vec3 c=mix(vec3(1.,.66,.42),vec3(.86,.36,.42),smoothstep(0.,.16,h));c=mix(c,vec3(.36,.24,.5),smoothstep(.1,.36,h));c=mix(c,vec3(.08,.16,.32),smoothstep(.3,.8,h));
float m=smoothstep(.0,-.02,h);vec3 e=mix(vec3(.93,.52,.42),vec3(.05,.2,.3),smoothstep(0.,-.42,h));float o=sin(h*260.+sin(n.x*30.)*2.)*sin(n.x*41.+h*90.);e+=vec3(1.,.6,.35)*max(o,0.)*.22*smoothstep(.5,0.,abs(n.x-s.x))*smoothstep(-.35,0.,h);c=mix(c,e,m);
float a=max(dot(n,s),0.);c+=vec3(1.,.5,.2)*pow(a,9.)*.4*(1.-.5*m)+vec3(1.,.8,.5)*pow(a,120.)*.5*(1.-m);c=mix(c,vec3(1.,.95,.8),smoothstep(.9966,.9972,a)*(1.-m));gl_FragColor=vec4(c,1.);}`,
      }),
    );
    S.add(ceu);
    /* fundo do saguão: noite azul e roxa com raios de sol girando devagar */
    const fundoS = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: { t: { value: 0 }, a: { value: 1 }, A: { value: new T.Color() }, B: { value: new T.Color() }, C: { value: new T.Color() } },
        vertexShader: "varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,.9999,1.);}",
        fragmentShader: `varying vec2 u;uniform float t,a;uniform vec3 A,B,C;void main(){vec2 p=vec2(u.x*a,u.y+.12);float r=length(p),g=atan(p.y,p.x);
vec3 c=mix(A,B,smoothstep(.05,1.25,r));c=mix(c,C,smoothstep(.62,.0,r)*.62);
float z=smoothstep(-.25,.25,sin(g*9.+t*.10));c+=mix(A,C,.35)*z*.24*smoothstep(1.5,.15,r);
vec2 q=vec2(p.x+p.y*.0,p.y)*17.;q.x+=.5*mod(floor(q.y),2.);float d=length(fract(q)-.5);c+=mix(A,vec3(1.),.35)*.13*smoothstep(.34*smoothstep(-.1,-1.,u.y)+.02,.0,d);
gl_FragColor=vec4(pow(c,vec3(1.5)),1.);
#include <colorspace_fragment>
}`,
      }),
    );
    fundoS.frustumCulled = false;
    fundoS.renderOrder = -10;
    fundoS.visible = false;
    S.add(fundoS);
    const palco = new T.Group();
    S.add(palco);
    const chao = new T.CanvasTexture(
      tela(1024, 1024, (g) => {
        g.fillStyle = "#3b4d58";
        g.fillRect(0, 0, 1024, 1024);
        g.translate(512, 512);
        g.strokeStyle = "#2a3a44";
        g.lineWidth = 4;
        for (let i = -512; i <= 512; i += 85) {
          g.strokeRect(i, -520, 85, 1040);
          g.strokeRect(-520, i, 1040, 85);
        }
        g.fillStyle = "#22313a";
        for (let i = -512; i <= 512; i += 85) for (let j = -512; j <= 512; j += 85) g.fillRect(i - 5, j - 5, 10, 10);
        g.strokeStyle = "#f3e2c8";
        g.lineWidth = 10;
        g.beginPath();
        g.arc(0, 0, 430, 0, TAU);
        g.stroke();
        g.lineWidth = 26;
        g.strokeStyle = "#ffb03c";
        for (let i = 0; i < 48; i++) {
          g.beginPath();
          g.arc(0, 0, 470, (i / 48) * TAU, ((i + 0.5) / 48) * TAU);
          g.stroke();
        }
        g.fillStyle = "#f3e2c8";
        for (let i = 0; i < 3; i++) {
          g.beginPath();
          const y = -300 - i * 34;
          g.moveTo(-50, y + 26);
          g.lineTo(0, y - 10);
          g.lineTo(50, y + 26);
          g.lineTo(50, y + 42);
          g.lineTo(0, y + 6);
          g.lineTo(-50, y + 42);
          g.fill();
        }
        /* sombra do caça */
        g.scale(0.92, 1);
        const q = g.createRadialGradient(0, 0, 30, 0, 0, 330);
        q.addColorStop(0, "rgba(4,10,18,.82)");
        q.addColorStop(0.5, "rgba(4,10,18,.5)");
        q.addColorStop(1, "rgba(4,10,18,0)");
        g.fillStyle = q;
        g.fillRect(-600, -520, 1200, 1040);
      }),
    );
    chao.colorSpace = T.SRGBColorSpace;
    chao.anisotropy = 4;
    const disco = new T.Mesh(new T.CircleGeometry(15.5, 64).rotateX(-PI / 2), new T.MeshPhongMaterial({ map: chao, shininess: 40, specular: 0x554433 }));
    disco.position.y = -4.1;
    disco.receiveShadow = true;
    const saia = new T.Mesh(new T.CylinderGeometry(15.5, 14, 1.6, 64, 1, true), new T.MeshPhongMaterial({ color: 0x24343e, shininess: 30 }));
    saia.position.y = -4.9;
    const anel = new T.Mesh(new T.TorusGeometry(15.5, 0.14, 6, 72).rotateX(PI / 2), new T.MeshBasicMaterial({ color: 0xff7a4c, toneMapped: false }));
    anel.position.y = -4.1;
    palco.add(disco, saia, anel);

    /* ---------- painel ---------- */
    if (!document.getElementById("hg-css")) {
      const s = document.createElement("style");
      s.id = "hg-css";
      s.textContent = CSS;
      document.head.append(s);
    }
    const cria = (tag, cls, txt, pai) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (txt) e.textContent = txt;
      if (tag === "button") e.type = "button";
      pai?.append(e);
      return e;
    };
    const cx = cria("div", "hg");
    cx.hidden = true;
    cx.setAttribute("role", "dialog");
    cx.setAttribute("aria-label", "Hangar");
    const area = cria("div", "hg-palco", "", cx),
      ident = cria("div", "hg-id", "", area),
      foto = cria("canvas", "hg-foto", "", ident),
      nome = cria("input", "hg-nome", "", ident);
    foto.width = foto.height = 160;
    nome.maxLength = 14;
    nome.placeholder = "Seu nome";
    nome.autocomplete = "off";
    nome.spellcheck = false;
    nome.setAttribute("aria-label", "Seu nome");
    nome.enterKeyHint = "done";
    const painel = cria("div", "hg-painel", "", cx),
      abas = cria("div", "hg-abas", "", painel),
      corpo = cria("div", "hg-corpo", "", painel),
      pe = cria("div", "hg-pe", "", painel);
    abas.setAttribute("role", "tablist");
    const bAba = {};
    for (const [k, n] of ABAS) {
      const b = (bAba[k] = cria("button", "", n, abas));
      b.setAttribute("role", "tab");
      b.onclick = () => abre(k);
    }
    cria("button", "", "Aleatório", pe).onclick = sorteia;
    const ok = cria("button", "hg-ok", "Pronto", pe);
    ok.onclick = () => {
      H.fechar();
      op.aoFechar?.({ ...cfg });
    };
    raiz.append(cx);
    /* o jogo trava touchmove e lê teclas no documento: aqui dentro não */
    for (const e of ["touchmove", "touchstart", "keyup"]) cx.addEventListener(e, (x) => x.stopPropagation(), { passive: true });
    cx.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") ok.click();
      if (e.key === "Enter" && e.target === nome) nome.blur();
    });
    nome.oninput = () => muda({ nome: nome.value });
    nome.onblur = () => (nome.value = cfg.nome);

    function muda(o) {
      cfg = normalizar({ ...cfg, ...o });
      jato?.mudar(cfg);
      if (o.piloto || o.cor2) retrato(foto, cfg.piloto);
      op.aoMudar?.({ ...cfg });
    }
    function sorteia() {
      const s = (l) => l[(Math.random() * l.length) | 0],
        o = {};
      for (const k of CAMPOS) o[k] = s(OPCOES[k]).id;
      /* três cores diferentes, com contraste entre a principal e a secundária */
      do {
        o.cor1 = s(CORES);
        o.cor2 = s(CORES);
        o.cor3 = s(CORES);
      } while (o.cor3 === o.cor1 || o.cor3 === o.cor2 || Math.abs(luz(new T.Color(o.cor1)) - luz(new T.Color(o.cor2))) < 0.12);
      muda(o);
      abre(aba, true);
    }
    const giro = { a: VISTA.modelo[0], h: VISTA.modelo[1], z: 1, ta: VISTA.modelo[0], th: VISTA.modelo[1], tz: 1, solto: 0 };
    function abre(k, fica) {
      aba = k;
      for (const x in bAba) bAba[x].setAttribute("aria-selected", x === k);
      if (!fica) {
        const v = VISTA[k];
        /* gira pelo caminho mais curto */
        giro.ta = giro.a + Math.atan2(Math.sin(v[0] - giro.a), Math.cos(v[0] - giro.a));
        giro.th = v[1];
        giro.tz = v[2];
        giro.solto = 0;
      }
      corpo.textContent = "";
      fila = null;
      if (k === "cores") return cores();
      const g = cria("div", "hg-grade", "", corpo),
        L = OPCOES[k],
        fazer = [];
      g.style.gridTemplateColumns = `repeat(${ABAS.find((a) => a[0] === k)[2]},minmax(0,1fr))`;
      for (const o of L) {
        const b = cria("button", "hg-op", "", g),
          c = cria("canvas", "", "", b);
        cria("span", "", o.nome, b);
        b.setAttribute("aria-pressed", cfg[k] === o.id);
        b.onclick = () => {
          muda({ [k]: o.id });
          for (const q of g.children) q.setAttribute("aria-pressed", q === b);
        };
        c.width = k === "modelo" || k === "missil" ? 112 : 180;
        c.height = 180;
        if (k !== "modelo" && k !== "missil") b.classList.add("cheio");
        if (k === "piloto") retrato(c, o.id);
        else if (k === "emblema") {
          const q = c.getContext("2d");
          q.translate(90, 90);
          q.scale(62, 62);
          q.fillStyle = q.strokeStyle = "#fff";
          emblema(q, o.id);
          if (o.id === "nenhum") {
            q.lineWidth = 0.12;
            q.beginPath();
            q.arc(0, 0, 0.6, 0, TAU);
            q.moveTo(-0.42, 0.42);
            q.lineTo(0.42, -0.42);
            q.stroke();
          }
        } else fazer.push([c, k, o.id]);
      }
      if (fazer.length) fila = fazer;
    }
    function cores() {
      const a = cria("div", "hg-alvo", "", corpo),
        g = cria("div", "hg-cores", "", corpo),
        marcas = [];
      const atualiza = () => {
        for (const m of marcas) m();
      };
      for (const [k, n] of [["cor1", "Principal"], ["cor2", "Segunda"], ["cor3", "Detalhe"]]) {
        const b = cria("button", "", "", a),
          i = cria("i", "", "", b);
        cria("span", "", n, b);
        b.onclick = () => {
          alvo = k;
          atualiza();
        };
        marcas.push(() => {
          i.style.background = cfg[k];
          b.setAttribute("aria-pressed", alvo === k);
        });
      }
      for (const h of CORES) {
        const b = cria("button", "", "", g);
        b.style.background = h;
        b.setAttribute("aria-label", "Cor " + h);
        b.onclick = () => {
          muda({ [alvo]: h });
          atualiza();
        };
        marcas.push(() => b.setAttribute("aria-pressed", cfg[alvo] === h));
      }
      const l = cria("label", "hg-livre", "+", g),
        i = cria("input", "", "", l);
      i.type = "color";
      i.setAttribute("aria-label", "Escolher outra cor");
      i.oninput = () => {
        muda({ [alvo]: i.value });
        atualiza();
      };
      marcas.push(() => (i.value = cfg[alvo]));
      atualiza();
    }

    /* ---------- arrastar para girar ---------- */
    let dedo = null,
      dx = 0,
      dy = 0;
    area.addEventListener("pointerdown", (e) => {
      if (e.target !== area || dedo !== null) return;
      nome.blur();
      dedo = e.pointerId;
      area.setPointerCapture(dedo);
      dx = e.clientX;
      dy = e.clientY;
    });
    area.addEventListener("pointermove", (e) => {
      if (e.pointerId !== dedo) return;
      giro.ta += (e.clientX - dx) * 0.011;
      giro.th = lim(giro.th + (e.clientY - dy) * 0.006, -0.08, 1.2);
      giro.solto = 3;
      dx = e.clientX;
      dy = e.clientY;
    });
    const solta = (e) => {
      if (e.pointerId === dedo) dedo = null;
    };
    area.addEventListener("pointerup", solta);
    area.addEventListener("pointercancel", solta);

    /* ---------- miniaturas: desenha no canvas principal e copia, no mesmo quadro ---------- */
    let mini, mcam;
    function miniaturas() {
      const L = fila;
      fila = null;
      if (!mini) {
        mini = new T.Scene();
        const d = new T.DirectionalLight(0xffe2c0, 3.2);
        d.position.set(-3, 8, -5);
        mini.add(d, new T.HemisphereLight(0xd6e8ff, 0x9a8088, 2.8));
        mcam = new T.PerspectiveCamera(24, 1, 1, 300);
      }
      const px = R.getPixelRatio(),
        cv = R.domElement,
        lado = Math.min(180, cv.width, cv.height),
        c = { ...cfg };
      R.setScissorTest(true);
      R.setClearColor(0x1b222b, 1);
      for (const [dest, k, id] of L) {
        c[k] = id;
        let o, J;
        mcam.up.set(0, 1, 0);
        if (k === "missil") {
          o = criarMissil(c);
          o.children[1].visible = false;
          o.rotation.set(0.55, -0.62, 0.25, "ZXY");
          mcam.position.set(0, 0, 11.4);
          o.rotation.z = -1.05;
        } else {
          J = criar(c);
          o = J.g;
          if (k === "turbina") {
            for (let i = 0; i < 20; i++) J.atualizar(0.1, { turbo: 1 });
            mcam.position.set(20, 11, 40);
          } else {
            mcam.position.set(0, 74, 0);
            mcam.up.set(0, 0, -1);
            if (k === "pintura") mcam.position.y = 50;
          }
        }
        mini.add(o);
        const larg = Math.round((lado * dest.width) / dest.height);
        mcam.aspect = larg / lado;
        mcam.updateProjectionMatrix();
        mcam.lookAt(0, 0, k === "turbina" ? 12.5 : 0);
        R.setViewport(0, 0, larg / px, lado / px);
        R.setScissor(0, 0, larg / px, lado / px);
        R.clear();
        R.render(mini, mcam);
        const g = dest.getContext("2d");
        g.drawImage(cv, 0, cv.height - lado, larg, lado, 0, 0, dest.width, dest.height);
        o.removeFromParent();
        J?.liberar();
      }
      R.setScissorTest(false);
    }

    const H = {
      get ativo() {
        return ativo;
      },
      cena: S,
      camera: cam,
      /* só o caça estacionado, no pedaço de tela que sobra da escolha de nave */
      /* saguão: até 5 pilotos em pé, o caça de quem joga atrás. lista[0] é o jogador */
      esquadra(c, lista) {
        cfg = normalizar(c);
        if (!jato) {
          jato = criar(cfg);
          palco.add(jato.g);
        } else jato.mudar(cfg);
        if (!ativo || aba !== "esquadra") W0 = 0;
        ativo = true;
        cx.hidden = true;
        aba = "esquadra";
        poeTime(lista);
      },
      /* sobe os pilotos quando um painel cobre a parte de baixo (y = onde o painel começa, em px) */
      /* cenário do saguão */
      fundo(id) {
        const F = FUNDOS.find((q) => q.id === id) || FUNDOS[0],
          u = fundoS.material.uniforms;
        [u.A, u.B, u.C].forEach((q, i) => q.value.setRGB(...F.c[i]));
        anel.material.color.set(F.anel);
      },
      foca(v) {
        focoJ = v ? 1 : 0;
      },
      sobe(y) {
        teto = y;
        W0 = 0;
      },
      giraEu(x) {
        eu0 += x;
      },
      /* libera a memória dos outros pilotos antes da partida */
      dispensa() {
        poeTime([]);
      },
      vitrine(c) {
        const ja = ativo && cx.classList.contains("vit") && aba !== "esquadra";
        cfg = normalizar(c);
        cx.classList.add("vit");
        ativo = true;
        cx.hidden = false;
        if (!jato) {
          jato = criar(cfg);
          palco.add(jato.g);
        } else jato.mudar(cfg);
        W0 = 0;
        fila = null;
        if (!ja) {
          aba = "modelo";
          giro.ta = VISTA.modelo[0];
          giro.a = giro.ta - 0.9;
          giro.th = 0.13;
          giro.tz = 1;
        }
      },
      abrir(c) {
        cx.classList.remove("vit");
        if (c) cfg = normalizar(c);
        ativo = true;
        cx.hidden = false;
        if (!jato) {
          jato = criar(cfg);
          palco.add(jato.g);
        } else jato.mudar(cfg);
        nome.value = cfg.nome === "Piloto" ? "" : cfg.nome;
        retrato(foto, cfg.piloto);
        W0 = 0;
        abre("modelo");
        giro.a = giro.ta - 0.9;
      },
      fechar() {
        ativo = false;
        cx.hidden = true;
        nome.blur();
        fila = null;
      },
      aba: abre,
      render(dt, W, Hh) {
        if (!ativo) return;
        t += dt;
        const sag = aba === "esquadra";
        fundoS.visible = sag;
        for (const q of [disco, saia, anel]) q.scale.set(sag ? 1.75 : 1, 1, sag ? 1.75 : 1);
        ceu.visible = !sag;
        if (sag) return comEsquadra(dt, W, Hh);
        if (W !== W0 || Hh !== H0) {
          W0 = W;
          H0 = Hh;
          /* abas: a maior letra que couber */
          for (let f = 17; f > 11; f -= 0.5) {
            abas.style.fontSize = f + "px";
            if (abas.scrollWidth <= abas.clientWidth) break;
          }
          const r = area.getBoundingClientRect(),
            topo = r.height > r.width * 0.6 && r.height > 230 ? 56 : 0,
            alto = r.height - topo,
            f = 2 * Math.tan((cam.fov * PI) / 360);
          /* o centro do palco vira o centro da câmera */
          cam.aspect = W / Hh;
          cam.setViewOffset(W, Hh, W / 2 - (r.left + r.width / 2), Hh / 2 - (r.top + topo + alto / 2), W, Hh);
          cam.updateProjectionMatrix();
          giro.p = Math.max((1.75 * Hh) / (f * r.width), (2.2 * Hh) / (f * alto)) * 1.04;
          giro.d = Math.max((21.5 * Hh) / (f * r.width), (12.5 * Hh) / (f * alto));
        }
        const k = calmo ? 1 : 1 - Math.exp(-dt * 5);
        giro.solto -= dt;
        if (!calmo && dedo === null && giro.solto < 0 && aba !== "piloto" && aba !== "turbina") giro.ta += dt * 0.16;

        giro.a += (giro.ta - giro.a) * k;
        giro.h += (giro.th - giro.h) * k;
        giro.z += (giro.tz - giro.z) * k;
        for (const q of time) if (q?.b) q.b.g.visible = false;
        if (aba === "piloto") return comPiloto(dt, W, Hh, k);
        if (boneco) boneco.g.visible = false;
        palco.position.set(0, 0, 0);
        const d = giro.d * giro.z,
          perto = aba === "piloto" || aba === "missil" || aba === "turbina" || aba === "emblema" ? 1 : 0;
        palco.rotation.y = giro.a;
        jato.g.position.y = -4.1 - CHAO;
        jato.g.rotation.z = 0;
        jato.atualizar(dt, { turbo: aba === "turbina" ? 1 : 0.06, trem: 1 });
        cam.position.set(0, Math.sin(giro.h) * d, Math.cos(giro.h) * d);
        /* na aba do piloto a câmera mira a cabine */
        const M = base(cfg.modelo).M,
          p = aba === "missil" ? M.cargas[0] || [2.5, -1, 1] : aba === "turbina" ? FOCO_T : cfg.modelo === "arraia" ? FOCO_A : FOCO_E;
        mira.x += (-p[0] * perto - mira.x) * k;
        mira.y += (mix(-1.4, p[1] - 4.1 - CHAO, perto) - mira.y) * k;
        mira.z += (p[2] * perto - mira.z) * k;
        alvoV.copy(mira).applyAxisAngle(eixoY, giro.a);
        cam.position.add(alvoV);
        cam.lookAt(alvoV);
        desenha(W, Hh);
      },
    };
    function desenha(W, Hh) {
      const ac = R.autoClear;
      R.autoClear = true;
      R.setRenderTarget(null);
      if (fila) miniaturas();
      R.setViewport(0, 0, W, Hh);
      R.setClearColor(0, 1);
      R.render(S, cam);
      R.autoClear = ac;
    }
    const time = [null, null, null, null, null];
    let eu0 = 0,
      teto = 0,
      focoJ = 0,
      fj = 0;
    function poeTime(l) {
      const B = window.Boneco;
      for (let i = 0; i < 5; i++) {
        const id = l[i]?.piloto || "",
          rp = id && traje(l[i]);
        if ((time[i]?.id || "") === id) {
          if (id) {
            time[i].rp = rp;
            time[i].b?.veste(rp);
          }
          continue;
        }
        time[i]?.b?.libera();
        time[i] = null;
        if (!id) continue;
        const q = (time[i] = { id, b: null, n: 0, rp });
        B.carrega(id).then(
          () => {
            if (time[i] !== q) return;
            q.b = B.criar(id, q.rp);
            S.add(q.b.g);
          },
          () => time[i] === q && (time[i] = null),
        );
      }
    }
    const LUGAR = [[0, 0], [-0.82, -0.75], [0.82, -0.75], [-1.52, -1.7], [1.52, -1.7]],
      pv = new T.Vector3();
    function comEsquadra(dt, W, Hh) {
      if (boneco) boneco.g.visible = false;
      fundoS.material.uniforms.t.value = t;
      fundoS.material.uniforms.a.value = W / Hh;
      const emPe = W < Hh,
        f = 2 * Math.tan((cam.fov * PI) / 360),
        q0 = (fj += (focoJ - fj) * (calmo ? 1 : 1 - Math.exp(-dt * 6))),
        larg = mix(emPe ? 2.95 : 5.4, emPe ? 11 : 13, q0),
        alto = mix(emPe ? 3.2 : 3.0, emPe ? 6 : 6.4, q0),
        d = Math.max(larg / ((f * W) / Hh), alto / f),
        y = -4.1 + mix(emPe ? 0.72 : 1.0, 2.2, q0);
      if (W !== W0 || Hh !== H0) {
        W0 = W;
        H0 = Hh;
        cam.aspect = W / Hh;
        /* deitado, os pilotos vão pra esquerda e os botões ficam à direita */
        if (emPe && teto) cam.setViewOffset(W, Hh, 0, Math.min(0.3, Math.max(0, 0.56 - teto / Hh)) * Hh, W, Hh);
        else if (emPe) cam.clearViewOffset();
        else cam.setViewOffset(W, Hh, W * 0.13, 0, W, Hh);
        cam.updateProjectionMatrix();
      }
      palco.position.set(emPe ? 0.4 : 3.2, 0, -15);
      palco.rotation.y = 2.62 + (q0 > 0.02 ? Math.sin(t * 0.35) * 0.5 * q0 : 0);
      jato.g.position.y = -4.1 - CHAO;
      jato.g.rotation.z = 0;
      jato.atualizar(dt, { turbo: 0, trem: 1 });
      cam.position.set(0, y + mix(0.28, 2.4, q0), d);
      alvoV.set(0, y, 0);
      cam.lookAt(alvoV);
      cam.updateMatrixWorld();
      for (let i = 0; i < 5; i++) {
        const q = time[i],
          [x, z] = LUGAR[i];
        if (q?.b) {
          q.n = Math.min(1, q.n + dt * 4);
          const s = 1 + 0.18 * Math.sin(q.n * PI) * (1 - q.n); // chega com um pulinho
          q.b.g.visible = true;
          q.b.g.scale.setScalar(s);
          q.b.g.position.set(x, -4.1 + 0.3 * Math.sin(q.n * PI), z);
          q.b.g.rotation.y = -x * 0.22 + (i ? 0 : eu0);
          q.b.atualizar(dt, calmo);
        }
        pv.set(x, -4.1 + (q?.b ? q.b.H + 0.2 : 1.05), z).project(cam);
        op.placa?.(i, ((pv.x + 1) / 2) * W, ((1 - pv.y) / 2) * Hh);
      }
      desenha(W, Hh);
    }
    /* aba do piloto: ele em pé na frente, dançando; o caça estacionado atrás. O dedo gira o boneco */
    let boneco = null,
      pedido = "";
    function comPiloto(dt, W, Hh, k) {
      const B = window.Boneco;
      if (pedido !== cfg.piloto) {
        const id = (pedido = cfg.piloto);
        B.carrega(id).then(() => {
          if (pedido !== id) return;
          boneco?.libera();
          boneco = B.criar(id, traje(cfg));
          S.add(boneco.g);
        }, () => (pedido = ""));
      }
      palco.position.set(2.2, 0, -12.5);
      palco.rotation.y = 2.5;
      jato.g.position.y = -4.1 - CHAO;
      jato.g.rotation.z = 0;
      jato.atualizar(dt, { turbo: 0, trem: 1 });
      if (boneco) {
        boneco.g.visible = true;
        boneco.g.position.set(0, -4.1, 0);
        boneco.g.rotation.y = giro.a;
        boneco.atualizar(dt, calmo);
      }
      const d = giro.p,
        y = -4.1 + 0.95;
      cam.position.set(0, y + Math.sin(giro.h) * d, Math.cos(giro.h) * d);
      alvoV.set(0, y, 0);
      mira.set(0, y, 0);
      cam.lookAt(alvoV);
      desenha(W, Hh);
    }
    return H;
  }
  /* pontos que a câmera do hangar olha: bocais e emblema (na arraia ele fica na asa) */
  const FOCO_T = [0, 0.3, 9],
    FOCO_E = [2.5, 2.7, 6.5],
    FOCO_A = [5, 0.4, 2.4],
    mira = new T.Vector3(),
    alvoV = new T.Vector3(),
    eixoY = new T.Vector3(0, 1, 0);

  window.Cacas = { OPCOES, CORES, FUNDOS, traje, padrao, normalizar, criar, criarMissil, criarRastros, criarDestrocos, criarPiloto, criarConeSonico, hangar, retrato, ambiente };
})();
