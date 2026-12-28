/* Mapa da arena: cidade com avenida apontada pro sol, baía com ponte pênsil, cânion com arcos,
   túnel na montanha e um monte de coisa que se mexe.
   Tudo aqui é calculado com semente fixa, então cada aparelho monta o mesmo mundo.
   Por dentro o mapa usa um sistema "local" em que o sol fica em -z (a avenida é o eixo x=0);
   o grupo inteiro é girado por GIRO, e as funções públicas convertem de/para o mundo. */
window.Mapa = {
  criar(scene) {
    const T = window.THREE;
    const GIRO = Math.atan2(0.35, 1),
      CG = Math.cos(GIRO),
      SG = Math.sin(GIRO);
    // mundo -> local e local -> mundo (rotação em volta de y)
    const lx = (x, z) => x * CG - z * SG,
      lz = (x, z) => x * SG + z * CG,
      wx = (x, z) => x * CG + z * SG,
      wz = (x, z) => -x * SG + z * CG;
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
      lerp = (a, b, t) => a + (b - a) * t,
      suave = (a, b, v) => {
        const t = clamp((v - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
      };

    /* ---------- sorte com semente ---------- */
    let sem = 20260607;
    const sorte = (a = 1, b = 0) => {
      sem = (sem + 0x6d2b79f5) | 0;
      let t = Math.imul(sem ^ (sem >>> 15), 1 | sem);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return b + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (a - b);
    };
    const H = (i, j) => {
      let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const ruido = (x, z) => {
      const i = Math.floor(x),
        j = Math.floor(z);
      let u = x - i,
        v = z - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      return lerp(lerp(H(i, j), H(i + 1, j), u), lerp(H(i, j + 1), H(i + 1, j + 1), u), v);
    };

    /* ---------- medidas ---------- */
    const RAIO = 1700,
      TETO = 700,
      CHAO = 8, // altura do chão da cidade
      TX = 1000, // túnel: eixo paralelo a z
      TY = 78,
      TR = 56,
      TZ0 = -450,
      TZ1 = 150,
      PORT = 24; // o portal avança isso pra fora do paredão
    const LAG = -1280; // corredor maluco na lagoa do oeste

    // tubo submerso, ao longo de x: desce, corre no fundo e sobe
    const SX0 = -560,
      SX1 = 320,
      SZ = -120,
      SR = 45,
      SE = 49, // raio de fora
      SA = 54, // altura do centro nas bocas
      SB = -58, // e no fundo
      SRAMPA = 360,
      SRETO = 28;
    const sy = (x) => {
        const u = Math.min(x - SX0, SX1 - x) - SRETO;
        return u <= 0 ? SA : u >= SRAMPA ? SB : (SA + SB) / 2 + ((SA - SB) / 2) * Math.cos((Math.PI * u) / SRAMPA);
      },
      sdy = (x) => (sy(x + 1) - sy(x - 1)) / 2;

    /* ---------- terreno: grade irregular, colunas que acompanham o cânion ---------- */
    const eixo = (l) => [...new Set(l)].sort((a, b) => a - b),
      faixa = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    const GX = eixo([
        ...[-2700, -2250, -1950, -1780],
        ...faixa(-1660, -900, 15),
        ...faixa(-900, -350, 13),
        ...[-290, -240, -205, -182, -166, -140, -124, -104, -92, -80, -70, -48, -16],
        ...[16, 48, 70, 80, 92, 104, 124, 140, 166, 182, 205, 240, 290],
        ...faixa(350, 640, 7),
        ...faixa(640, 1360, 24),
        ...faixa(1360, 1660, 5),
        ...[1780, 1950, 2250, 2700],
      ]),
      GZ = eixo([
        ...[-2700, -2250, -1950, -1780],
        ...faixa(-1680, -1470, 4),
        ...faixa(-1440, -530, 34),
        ...[-512, -498, -484, -450, -437],
        ...[-400, -350, -300, -250, -205, -180, -120, -62, -48, -20, 20, 60, 100],
        ...[137, 150],
        ...faixa(190, 1200, 21),
        ...faixa(1250, 1680, 8),
        ...[1780, 1950, 2250, 2700],
      ]);
    const NX = GX.length,
      NZ = GZ.length;
    // centro e folga do cânion em cada linha da grade
    const curva = (z) =>
        90 *
        Math.sin((Math.PI * 2 * (z + 500)) / 950) *
        suave(-480, -560, z) *
        (1 - suave(-1390, -1450, z)),
      desl = new Float64Array(NZ),
      folga = new Float64Array(NZ);
    for (let j = 0; j < NZ; j++) {
      const z = GZ[j];
      desl[j] = curva(z);
      folga[j] = z < -484 && z > -1450 ? 4 + 20 * ruido(z / 90, 3) + 9 * H(j, 77) : 0;
    }
    // desvio da coluna g quando o cânion está em c com folga w; linear por partes
    const torto = (g, c, w) => {
      const a = Math.abs(g);
      if (a >= 900) return g;
      if (a <= 70) return g + c + (w * g) / 70;
      const d = c + w * Math.sign(g);
      return a <= 350 ? g + d : g + (d * (900 - a)) / 550;
    };
    const reto = (x, c, w) => {
      if (x <= -900 || x >= 900) return x;
      const e = -70 + c - w,
        d = 70 + c + w;
      if (x < e) {
        const q = -350 + c - w;
        return x > q ? x - c + w : -900 + ((x + 900) * 550) / (q + 900);
      }
      if (x > d) {
        const q = 350 + c + w;
        return x < q ? x - c - w : 900 - ((900 - x) * 550) / (900 - q);
      }
      return -70 + ((x - e) * 140) / (d - e);
    };
    // caixa com cantos macios: 1 dentro, 0 fora
    const bloco = (x, z, x0, x1, z0, z1, m) =>
      suave(x0 - m, x0, x) * (1 - suave(x1, x1 + m, x)) * suave(z0 - m, z0, z) * (1 - suave(z1, z1 + m, z));
    const DEGRAU = [
      [0, -14],
      [48, -12],
      [70, 4],
      [80, 98],
      [104, 112],
      [124, 212],
      [166, 226],
      [182, 318],
      [240, 330],
      [999, 330],
    ];
    const perfil = (a) => {
      for (let i = 1; i < DEGRAU.length; i++)
        if (a <= DEGRAU[i][0]) {
          const [p, q] = DEGRAU[i - 1],
            [r, s] = DEGRAU[i];
          return q + ((s - q) * (a - p)) / (r - p);
        }
      return 330;
    };
    function altoBruto(g, x, z) {
      const n1 = ruido(x / 340 + 9, z / 340 + 4),
        n2 = ruido(x / 120 + 31, z / 120),
        n3 = ruido(x / 48, z / 48 + 17),
        d = Math.hypot(x, z) + (n1 - 0.5) * 320 + (n2 - 0.5) * 90;
      const terra = 1 - suave(1330, 1590, d);
      let h = lerp(-46, 12 + n1 * 34 + n2 * 14 + n3 * 5, terra);
      // morros do sudoeste, onde ficam as casinhas e os cata-ventos
      h += 120 * Math.exp(-(((x + 860) / 260) ** 2) - ((z - 700) / 330) ** 2) * (0.6 + 0.7 * n2);
      // praia e colinas do sudeste
      h += 55 * Math.exp(-(((x - 1130) / 190) ** 2) - ((z - 560) / 200) ** 2) * (0.4 + n2);
      // baía no meio e lagoa a oeste
      const agua = Math.max(
        bloco(x, z, -3000, 610, -395, -50, 60),
        bloco(x, z, -3000, -1010, -700, 250, 90),
        bloco(x, z, 720, 3000, -3000, -640, 120),
      );
      h = lerp(h, -28 - 10 * n2, agua);
      // vala por onde passa o tubo de vidro
      h = lerp(h, Math.min(h, -132), bloco(x, z, SX0 + 40, SX1 - 40, SZ - 60, SZ + 57, 14));
      // cidade plana
      h = lerp(h, CHAO, bloco(x, z, -520, 520, 30, 1120, 60));
      // chapada com o cânion
      const m =
        suave(-484, -512, z) *
        (1 - suave(-1440, -1475, z)) *
        (1 - suave(600 + 50 * n2, 690 + 50 * n2, Math.abs(g)));
      if (m > 0) {
        const a = Math.abs(g);
        let p = perfil(a);
        if (a > 90) p += (n3 - 0.5) * 26 + (n1 - 0.5) * 60 * suave(200, 420, a);
        if (a > 300) p -= 110 * suave(330, 640, a) * (n2 > 0.52 ? 1 : 0.35);
        h = lerp(a < 70 ? Math.min(h, p) : h, p, m);
      }
      // montanha do túnel: paredões retos nas duas pontas
      const bz = Math.min(z - TZ0, TZ1 - z),
        ax = Math.abs(x - TX);
      if (bz > 1 && ax < 380) {
        const f = 1 - (ax / 380) ** 2;
        const alto = 225 + 235 * suave(0, 230, bz) + (n3 - 0.5) * 70 * suave(20, 90, bz) + (n2 - 0.5) * 60;
        h = Math.max(h, f ** 0.8 * alto);
      }
      // pátio do portão com fenda
      h = lerp(h, CHAO, bloco(x, z, 440, 650, 10, 100, 40));
      // pista de aproximação das bocas do túnel
      const boca = bloco(x, z, TX - 120, TX + 120, -640, 330, 60) * (bz > 1 ? 0 : 1);
      if (boca) h = lerp(h, Math.min(h, 9), boca);
      return h;
    }
    const X = new Float32Array(NX * NZ),
      Y = new Float32Array(NX * NZ);
    for (let j = 0; j < NZ; j++)
      for (let i = 0; i < NX; i++) {
        const x = torto(GX[i], desl[j], folga[j]);
        X[j * NX + i] = x;
        Y[j * NX + i] = altoBruto(GX[i], x, GZ[j]);
      }
    // plano (normal) de cada triângulo, pra achar altura e normal sem conta pesada
    const PL = new Float32Array((NX - 1) * (NZ - 1) * 6);
    for (let j = 0, k = 0; j < NZ - 1; j++)
      for (let i = 0; i < NX - 1; i++)
        for (let q = 0; q < 2; q++, k += 3) {
          const b = j * NX + i + 1,
            c = (j + 1) * NX + i,
            a = q ? c + 1 : b - 1;
          // normal = (c-a)x(b-a), virada pra cima
          const ux = X[c] - X[a],
            uy = Y[c] - Y[a],
            uz = GZ[j + 1] - GZ[q ? j + 1 : j],
            vx = X[b] - X[a],
            vy = Y[b] - Y[a],
            vz = GZ[j] - GZ[q ? j + 1 : j];
          let nx = uy * vz - uz * vy,
            ny = uz * vx - ux * vz,
            nz = ux * vy - uy * vx;
          const l = Math.hypot(nx, ny, nz) * (ny < 0 ? -1 : 1);
          PL[k] = nx / l;
          PL[k + 1] = ny / l;
          PL[k + 2] = nz / l;
        }
    const tab = (g) => {
      const t = new Uint16Array(1081);
      for (let k = 0, i = 0; k <= 1080; k++) {
        while (i < g.length - 2 && g[i + 1] <= -2700 + k * 5) i++;
        t[k] = i;
      }
      return t;
    };
    const tX = tab(GX),
      tZ = tab(GZ);
    let tri = 0; // último triângulo achado por alt()
    function alt(x, z) {
      if (x <= -2699 || x >= 2699 || z <= -2699 || z >= 2699) {
        tri = -1;
        return -46;
      }
      let j = tZ[((z + 2700) / 5) | 0];
      if (z >= GZ[j + 1]) j++;
      const t = (z - GZ[j]) / (GZ[j + 1] - GZ[j]),
        g = clamp(reto(x, lerp(desl[j], desl[j + 1], t), lerp(folga[j], folga[j + 1], t)), -2699, 2699);
      let i = tX[((g + 2700) / 5) | 0];
      if (g >= GX[i + 1]) i++;
      const b = j * NX + i + 1,
        c = (j + 1) * NX + i;
      // lado da diagonal b-c
      const q = (x - X[c]) * (GZ[j] - GZ[j + 1]) - (z - GZ[j + 1]) * (X[b] - X[c]) < 0 ? 1 : 0;
      tri = ((j * (NX - 1) + i) * 2 + q) * 3;
      return Y[b] - (PL[tri] * (x - X[b]) + PL[tri + 2] * (z - GZ[j])) / PL[tri + 1];
    }
    const noTunel = (x, y, z) =>
      z > TZ0 - PORT && z < TZ1 + PORT && (x - TX) * (x - TX) + (y - TY) * (y - TY) < TR * TR;

    /* ---------- peças sólidas: cada uma é uma função de distância simples ----------
       t: 0 caixa reta, 1 caixa girada, 2 cápsula, 3 cilindro em pé, 4 elipsoide, 5 anel, 6 túnel */
    const pecas = [],
      LADO = 80,
      NC = 50, // 50 x 80 = 4000
      celas = Array.from({ length: NC * NC }, () => []),
      ALC = 40; // cada célula conhece tudo que está a até 40 dela
    function registra(o, x0, y0, z0, x1, y1, z1) {
      o.y0 = y0;
      o.y1 = y1;
      o.lim = [x0, z0, x1, z1];
      pecas.push(o);
      const c = (v) => clamp(Math.floor(v / LADO) + NC / 2, 0, NC - 1);
      for (let j = c(z0 - ALC); j <= c(z1 + ALC); j++)
        for (let i = c(x0 - ALC); i <= c(x1 + ALC); i++) celas[j * NC + i].push(o);
      return o;
    }
    const sCaixa = (x, y, z, a, b, c, tipo = "predio") =>
      registra(
        { t: 0, x, y, z, a, b, c, tipo },
        x - a,
        y - b,
        z - c,
        x + a,
        y + b,
        z + c,
      );
    const sCap = (x, y, z, X2, Y2, Z2, r, tipo = "rocha") =>
      registra(
        { t: 2, x, y, z, ux: X2 - x, uy: Y2 - y, uz: Z2 - z, r, tipo },
        Math.min(x, X2) - r,
        Math.min(y, Y2) - r,
        Math.min(z, Z2) - r,
        Math.max(x, X2) + r,
        Math.max(y, Y2) + r,
        Math.max(z, Z2) + r,
      );
    const sCil = (x, y, z, r, b, tipo = "predio") =>
      registra({ t: 3, x, y, z, r, b, tipo }, x - r, y - b, z - r, x + r, y + b, z + r);

    // montanha furada: tabelas por ângulo (0 = +z, um quarto de volta = pra cima)
    const FN = 28,
      FX0 = -845,
      FY0 = 84,
      FRI = [],
      FRO = [];
    for (let i = 0; i < FN; i++) {
      const a = (i / FN) * Math.PI * 2,
        c = Math.cos(a),
        q = Math.sin(a);
      FRI.push(54 + 9 * Math.sin(a * 2 + 0.6) + 5 * Math.sin(a * 3 + 2) + 5 * (H(i, 41) - 0.5));
      // caixa arredondada: larga nos lados, alta em cima, fincada no fundo do mar
      const u = q > 0 ? 170 - 38 * Math.abs(c) : 122;
      FRO.push(1 / Math.hypot(c / 176, q / u, 0) + 26 * (H(i, 43) - 0.5) * (q > -0.2 ? 1 : 0));
    }
    const grossura = (k) => 66 + 26 * Math.sin(Math.min(k * 1.6, 1) * Math.PI * 0.5) - 62 * k ** 2.2;
    let ex = 0,
      ey = 0,
      ez = 0; // normal da última chamada de dist()
    function dist(o, x, y, z) {
      x -= o.x;
      y -= o.y;
      z -= o.z;
      switch (o.t) {
        case 0:
          return caixa(x, y, z, o.a, o.b, o.c);
        case 1: {
          const m = o.m,
            d = caixa(
              x * m[0] + y * m[1] + z * m[2],
              x * m[3] + y * m[4] + z * m[5],
              x * m[6] + y * m[7] + z * m[8],
              o.a,
              o.b,
              o.c,
            ),
            i = ex,
            j = ey,
            k = ez;
          ex = i * m[0] + j * m[3] + k * m[6];
          ey = i * m[1] + j * m[4] + k * m[7];
          ez = i * m[2] + j * m[5] + k * m[8];
          return d;
        }
        case 2: {
          const t = clamp(
            (x * o.ux + y * o.uy + z * o.uz) / (o.ux * o.ux + o.uy * o.uy + o.uz * o.uz),
            0,
            1,
          );
          x -= o.ux * t;
          y -= o.uy * t;
          z -= o.uz * t;
          const l = Math.sqrt(x * x + y * y + z * z) || 0.001;
          ex = x / l;
          ey = y / l;
          ez = z / l;
          return l - o.r;
        }
        case 3: {
          const l = Math.sqrt(x * x + z * z) || 0.001,
            d = l - o.r,
            h = Math.abs(y) - o.b;
          if (d > 0 && h > 0) {
            const q = Math.sqrt(d * d + h * h) || 0.001;
            ex = (x / l) * (d / q);
            ez = (z / l) * (d / q);
            ey = (Math.sign(y) * h) / q;
            return q;
          }
          if (d > h) {
            ex = x / l;
            ey = 0;
            ez = z / l;
            return d;
          }
          ex = ez = 0;
          ey = y < 0 ? -1 : 1;
          return h;
        }
        case 4: {
          const i = x / o.a,
            j = y / o.b,
            k = z / o.a,
            p = Math.sqrt(i * i + j * j + k * k) || 0.001;
          let nx = i / o.a,
            ny = j / o.b,
            nz = k / o.a;
          const q = Math.sqrt(nx * nx + ny * ny + nz * nz) || 0.001;
          ex = nx / q;
          ey = ny / q;
          ez = nz / q;
          return p < 0.3 ? -Math.min(o.a, o.b) * 0.7 : (p * (p - 1)) / q;
        }
        case 5: {
          // eixo do anel em (ux,uy,uz)
          const h = x * o.ux + y * o.uy + z * o.uz,
            px = x - o.ux * h,
            py = y - o.uy * h,
            pz = z - o.uz * h,
            l = Math.sqrt(px * px + py * py + pz * pz) || 0.001,
            f = l - o.R,
            q = Math.sqrt(f * f + h * h) || 0.001;
          ex = ((px / l) * f + o.ux * h) / q;
          ey = ((py / l) * f + o.uy * h) / q;
          ez = ((pz / l) * f + o.uz * h) / q;
          return q - o.r;
        }
        case 7: {
          // casca do tubo submerso (x aqui já é relativo a o.x = 0)
          const xc = clamp(x, SX0, SX1),
            dx = x - xc,
            m = sdy(xc),
            c = 1 / Math.sqrt(1 + m * m),
            h = (y - sy(xc)) * c,
            l = Math.sqrt(h * h + z * z) || 0.001,
            d = l < (SR + SE) / 2 ? SR - l : l - SE,
            k = l < (SR + SE) / 2 ? -1 : 1;
          if (dx) {
            const e = Math.max(d, 0),
              q = Math.sqrt(dx * dx + e * e) || 0.001;
            ex = dx / q;
            ey = (h / l) * k * (e / q);
            ez = (z / l) * k * (e / q);
            return q;
          }
          ex = (-m * c * h * k) / l;
          ey = (c * h * k) / l;
          ez = (z / l) * k;
          return d;
        }
        case 8: {
          // montanha furada: raio de dentro e de fora mudam com o ângulo
          const l = Math.sqrt(y * y + z * z) || 0.001,
            a = (Math.atan2(y, z) / (Math.PI * 2) + 1) * FN,
            i = Math.floor(a),
            t = a - i,
            ri = lerp(FRI[i % FN], FRI[(i + 1) % FN], t),
            ro = lerp(FRO[i % FN], FRO[(i + 1) % FN], t),
            esp = grossura(clamp((l - ri) / (ro - ri), 0, 1)),
            d1 = ri - l,
            d2 = (l - ro) * 0.8,
            d3 = (Math.abs(x) - esp) * 0.85;
          ex = ey = ez = 0;
          if (d3 >= d1 && d3 >= d2) {
            ex = x < 0 ? -1 : 1;
            return d3;
          }
          const s = d1 > d2 ? -1 : 1;
          ey = (s * y) / l;
          ez = (s * z) / l;
          return Math.max(d1, d2);
        }
        default: {
          // bloco do túnel com um furo redondo ao longo de z
          const d = caixa(x, y - o.oy, z, o.a, o.b, o.c),
            l = Math.sqrt(x * x + y * y) || 0.001,
            f = TR - l;
          if (f > d) {
            ex = -x / l;
            ey = -y / l;
            ez = 0;
            return f;
          }
          return d;
        }
      }
    }
    function caixa(x, y, z, a, b, c) {
      const sx = x < 0 ? -1 : 1,
        sy = y < 0 ? -1 : 1,
        sz = z < 0 ? -1 : 1,
        i = x * sx - a,
        j = y * sy - b,
        k = z * sz - c;
      if (i <= 0 && j <= 0 && k <= 0) {
        ex = ey = ez = 0;
        if (i >= j && i >= k) {
          ex = sx;
          return i;
        }
        if (j >= k) {
          ey = sy;
          return j;
        }
        ez = sz;
        return k;
      }
      const p = i > 0 ? i : 0,
        q = j > 0 ? j : 0,
        r = k > 0 ? k : 0,
        l = Math.sqrt(p * p + q * q + r * r) || 0.001;
      ex = (p * sx) / l;
      ey = (q * sy) / l;
      ez = (r * sz) / l;
      return l;
    }
    const cela = (x, z) => {
      const i = Math.floor(x / LADO) + NC / 2,
        j = Math.floor(z / LADO) + NC / 2;
      return i < 0 || j < 0 || i >= NC || j >= NC ? null : celas[j * NC + i];
    };

    /* ---------- materiais ---------- */
    const uT = { value: 0 }; // relógio curto (0 a 120) pros efeitos dos shaders
    const comum = { shininess: 18, specular: 0x553a30 };
    // caixas e cilindros: janela, listra, luz e painel saem do shader, pelo tipo da instância
    const matCx = new T.MeshPhongMaterial(comum);
    matCx.onBeforeCompile = (s) => {
      s.uniforms.uT = uT;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 info;varying vec3 vL,vE,vF,vI;")
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvE=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vL=position*vE;vF=normal;vI=info;",
        );
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vL,vE,vF,vI;uniform float uT;
float az(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31);}
float listra(float u){float w=fwidth(u);return mix(smoothstep(-w,w,abs(fract(u)-.5)-.25),.5,clamp(w*2.,0.,1.));}`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
vec3 luz=vec3(0.);float alto=vL.y+vE.y*.5;bool lado=abs(vF.y)<.5;
if(vI.x>.5&&vI.x<1.5){
 if(lado){
  bool fx=abs(vF.x)>abs(vF.z);float lg=fx?vE.z:vE.x;
  float u=(fx?vL.z:vL.x)+lg*.5;
  #ifdef REDONDO
  lg=vE.x*3.14159;u=(atan(vL.z,vL.x)/6.28318+.5)*lg;fx=false;
  #endif
  vec2 c=vec2(6.5+4.*fract(vI.y*7.3),8.5+3.*fract(vI.y*3.7));c.x=lg/max(1.,floor(lg/c.x+.5));
  vec2 g=vec2(u,alto)/c,id=floor(g),f=fract(g),w=fwidth(g);
  #ifdef REDONDO
  w.x=min(w.x,.3);
  #endif
  w=max(w,.001);float longe=smoothstep(.35,1.1,max(w.x,w.y));
  float estilo=fract(vI.y*5.1);vec2 a=estilo<.35?vec2(.05,.3):estilo<.6?vec2(.24,.06):vec2(.17,.2);
  vec2 j=smoothstep(a-w,a+w,f)*(1.-smoothstep(1.-a-w,1.-a+w,f));float v=j.x*j.y;
  float s=az(id+floor(vI.y*91.)+(fx?37.:0.)),s2=az(id.yx+floor(vI.y*57.)+5.);
  float aceso=step(s,.36+.22*fract(vI.y*11.));
  vec3 quente=mix(vec3(1.,.3,.05),vec3(1.,.56,.13),s2);if(s2>.94)quente=vec3(.25,.7,.9);
  float media=.42*(1.-2.*a.x)*(1.-2.*a.y);
  vec3 vidro=mix(vec3(.05,.09,.17),vec3(.5,.36,.36),smoothstep(0.,260.,alto)*.75);
  diffuseColor.rgb=mix(diffuseColor.rgb,vidro,mix(v,(1.-2.*a.x)*(1.-2.*a.y),longe)*.85);
  diffuseColor.rgb*=1.-.8*aceso*v*(1.-longe);luz=mix(quente*aceso*v*(.6+.5*s2),vec3(1.,.45,.12)*media*.85,longe);
  diffuseColor.rgb*=mix(vec3(.62,.55,.75),vec3(1.12),smoothstep(-10.,150.,alto+vI.z));
  if(vI.z<1.&&alto<10.){float l=step(.12,fract(u/13.))*smoothstep(1.,2.,alto)*(1.-smoothstep(8.5,9.5,alto));luz+=mix(vec3(1.,.36,.1),vec3(.12,.75,.75),step(.7,az(vec2(floor(u/13.),vI.y*40.))))*l*.9;}
  float b=min(u,lg-u);
  #ifndef REDONDO
  diffuseColor.rgb*=1.+.35*(1.-smoothstep(0.,1.6,b));luz*=smoothstep(.4,1.4,b);
  #endif
  luz+=vec3(1.,.45,.2)*(1.-smoothstep(0.,1.4,abs(vE.y-alto-1.6)))*step(.55,fract(vI.y*17.))*.9;
 }else diffuseColor.rgb*=.62;
}else if(vI.x>1.5&&vI.x<2.5){
 float k=listra((vL.x+vL.y+vL.z)/17.);
 diffuseColor.rgb=mix(vec3(.07,.05,.1),vec3(1.,.42,.02),k);luz=vec3(1.,.36,.01)*k*.34;
}else if(vI.x>2.5&&vI.x<3.5){
 luz=diffuseColor.rgb*(vI.z>.5?.3+.9*step(.5,fract(uT*1.+vI.y)):.95);diffuseColor.rgb*=.25;
}else if(vI.x>3.5&&vI.x<4.5){
 vec2 q=(abs(vF.x)>.5?vL.zy:vL.xy)/vec2(max(vE.x,vE.z),vE.y)+.5;
 float t=uT*.1*(1.+floor(vI.y*3.))+vI.y*9.,o=length(q-vec2(.5,.45));
 vec3 p=.5+.5*cos(6.2832*(vec3(0.,.33,.6)+vI.y+floor(t)*.37));
 vec3 r=mix(p,1.-p*.7,smoothstep(.0,.02,sin(o*22.-fract(t)*12.566)*.1+.0));
 float m=step(.04,q.x)*step(q.x,.96)*step(.05,q.y)*step(q.y,.95);diffuseColor.rgb=vec3(.05);luz=lado?r*r*m*.9:vec3(0.);
}else if(vI.x>4.5){
 float k=listra(alto/34.);diffuseColor.rgb=mix(vec3(.96,.93,.9),vec3(.93,.2,.16),k);luz=diffuseColor.rgb*.16;
}`,
        )
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=luz;");
    };
    const matCil = new T.MeshPhongMaterial({ ...comum });
    matCil.defines = { ...matCil.defines, REDONDO: "" };
    matCil.onBeforeCompile = matCx.onBeforeCompile;
    matCx.customProgramCacheKey = () => "mapa-caixa";
    matCil.customProgramCacheKey = () => "mapa-cil";

    // terreno: cor por face, camadas de rocha nas partes íngremes
    const matT = new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 3, specular: 0x331a12 });
    matT.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vL;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvL=position;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vL;")
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
{vec3 n=normalize(cross(dFdx(vL),dFdy(vL)));float e=1.-smoothstep(.5,.72,abs(n.y));
if(e>0.){
 float o=sin(vL.x*.021+vL.z*.017)*7.+sin(vL.x*.067-vL.z*.053)*2.5,y=vL.y+o;
 float q=y/31.+.32*sin(y*.045),i=floor(q),f=fract(q),w=clamp(fwidth(q)*1.5,.02,.5);
 vec3 a=vec3(.58,.17,.07),b=vec3(.8,.31,.11),c=vec3(.92,.47,.18),d=vec3(.44,.11,.08);
 float k0=fract(i*.381),k1=fract((i+1.)*.381);
 #define COR(k) (k<.25?a:k<.5?b:k<.78?c:d)
 vec3 r=mix(COR(k0),COR(k1),smoothstep(1.-w,1.,f));
 r*=1.-.12*smoothstep(-.3,.3,sin(y*.9+o*.6))*(1.-smoothstep(.4,1.4,fwidth(y)));
 r*=1.-.13*smoothstep(.3,.98,sin(dot(vL.xz,vec2(.13,.17))+o*.35));
 r*=mix(vec3(.62,.46,.66),vec3(1.12),smoothstep(-20.,190.,vL.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,r,e*smoothstep(3.,14.,vL.y));
}}`,
        );
    };
    // peças paradas de forma livre (arcos, portal, cabos)
    const matE = new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 10, specular: 0x442a20 });
    // tudo que só brilha
    const matB = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });

    /* ---------- montagem das malhas ---------- */
    const raiz = new T.Group();
    raiz.rotation.y = GIRO;
    scene.add(raiz);
    function poe(m, foco = true, corta = false, sombra = true) {
      m.castShadow = foco && sombra;
      m.receiveShadow = foco;
      m.matrixAutoUpdate = false;
      m.frustumCulled = corta;
      if (foco) m.layers.enable(3);
      raiz.add(m);
      return m;
    }
    const cc = new T.Color(),
      c2 = new T.Color();

    /* terreno em pedaços, sem os triângulos dos furos do túnel */
    (function () {
      const PX = 4,
        PZ = 3,
        ped = Array.from({ length: PX * PZ }, () => ({ p: [], c: [] }));
      const areia = new T.Color(0xf3cf95),
        grama = new T.Color(0x7fae48),
        mata = new T.Color(0x2f7a4c),
        seco = new T.Color(0xd9a55a),
        fundo = new T.Color(0x0f6e80),
        rocha = new T.Color(0xa9604a);
      for (let j = 0, k = 1; j < NZ - 1; j++)
        for (let i = 0; i < NX - 1; i++)
          for (let q = 0; q < 2; q++, k += 3) {
            const b = j * NX + i + 1,
              c = (j + 1) * NX + i,
              a = q ? c + 1 : b - 1,
              mx = (X[a] + X[b] + X[c]) / 3,
              mz = (GZ[q ? j + 1 : j] + GZ[j] + GZ[j + 1]) / 3,
              my = (Y[a] + Y[b] + Y[c]) / 3,
              furo =
                Math.abs(mx - TX) < 72 && ((mz < TZ1 && mz > TZ1 - 13) || (mz > TZ0 && mz < TZ0 + 13));
            if (furo) continue;
            const ny = PL[k],
              r = H(i * 7 + q, j * 13),
              cid = Math.abs(mx) < 515 && mz > 35 && mz < 1115 ? 1.6 : 0;
            if (my < 1) cc.copy(areia).lerp(fundo, clamp(-my / 20, 0, 1));
            else if (my < 13 + r * 5) cc.copy(areia).lerp(seco, r * 0.4);
            else {
              const alta = mz < -480 && mz > -1480 && Math.abs(mx) < 760;
              cc.copy(alta ? seco : grama).lerp(alta ? grama : mata, alta ? r * 0.55 : r * 0.85);
              if (my > 330) cc.lerp(rocha, 0.55);
              if (ny < 0.75) cc.lerp(rocha, 0.6);
            }
            cc.offsetHSL(0, 0, (r - 0.5) * 0.035);
            const o =
              ped[
                clamp(Math.floor((mx + 1500) / 750), 0, PX - 1) +
                  PX * clamp(Math.floor((mz + 1500) / 1000), 0, PZ - 1)
              ];
            for (const v of q ? [b, c, a] : [a, c, b]) {
              o.p.push(X[v], Y[v] - cid, GZ[(v / NX) | 0]);
              o.c.push(cc.r, cc.g, cc.b);
            }
          }
      for (const o of ped) {
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(o.p, 3));
        g.setAttribute("color", new T.Float32BufferAttribute(o.c, 3));
        g.computeBoundingSphere();
        poe(new T.Mesh(g, matT), true, true);
      }
    })();

    /* coletores: juntam peças numa malha só */
    const coletor = () => ({ p: [], n: [], c: [] });
    const fixo = coletor(),
      pedra = coletor(),
      brilho = coletor();
    const m4 = new T.Matrix4(),
      q4 = new T.Quaternion(),
      eu = new T.Euler(),
      vA = new T.Vector3(),
      vB = new T.Vector3(),
      vC = new T.Vector3(),
      UM = new T.Vector3(1, 1, 1);
    function junta(col, geo, cor, mat) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      if (mat) g.applyMatrix4(mat);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        col.p.push(p.getX(i), p.getY(i), p.getZ(i));
        const c = typeof cor === "function" ? cor(p.getX(i), p.getY(i), p.getZ(i)) : cc.set(cor);
        col.c.push(c.r, c.g, c.b);
      }
    }
    function entrega(col, mat, foco) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(col.p, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col.c, 3));
      return poe(new T.Mesh(g, mat), foco);
    }
    // tubo por uma lista de pontos, com raio e cor por ponto
    function tubo(col, pts, raio, lados, cor) {
      const aneis = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(pts.length - 1, i + 1)];
        vA.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
        vB.set(0, 1, 0);
        if (Math.abs(vA.y) > 0.95) vB.set(1, 0, 0);
        vC.crossVectors(vA, vB).normalize();
        vB.crossVectors(vC, vA);
        const r = typeof raio === "function" ? raio(i) : raio;
        return Array.from({ length: lados }, (_, k) => {
          const t = (k / lados) * Math.PI * 2,
            f = r * (typeof raio === "function" ? 0.85 + 0.3 * H(i * 31 + k, 5) : 1),
            c = Math.cos(t) * f,
            s = Math.sin(t) * f;
          return [p[0] + vC.x * c + vB.x * s, p[1] + vC.y * c + vB.y * s, p[2] + vC.z * c + vB.z * s];
        });
      });
      for (let i = 0; i < aneis.length - 1; i++)
        for (let k = 0; k < lados; k++) {
          const l = (k + 1) % lados,
            A = aneis[i][k],
            B = aneis[i][l],
            C = aneis[i + 1][k],
            D = aneis[i + 1][l];
          for (const v of [A, B, C, B, D, C]) {
            col.p.push(...v);
            const c = typeof cor === "function" ? cor(...v, i, k) : cc.set(cor);
            col.c.push(c.r, c.g, c.b);
          }
        }
    }

    /* listas de instâncias: caixas, cilindros, pontas (caixa afinada) e anéis */
    const LISO = 0,
      JAN = 1,
      LISTRA = 2,
      LUZ = 3,
      PAINEL = 4,
      BRVM = 5;
    const lista = () => ({ m: [], c: [], i: [] });
    const Lcx = lista(),
      Lcil = lista(),
      Lpt = lista();
    function inst(L, x, y, z, a, b, c, cor, tipo = 0, s = sorte(), base = 0, rx = 0, ry = 0, rz = 0) {
      m4.compose(vA.set(x, y, z), q4.setFromEuler(eu.set(rx, ry, rz, "YXZ")), vB.set(a, b, c));
      L.m.push(...m4.elements);
      cc.set(cor);
      L.c.push(cc.r, cc.g, cc.b);
      L.i.push(tipo, s, base);
      return L.i.length / 3 - 1;
    }
    function malhaInst(geo, mat, L, foco = true) {
      const n = L.i.length / 3,
        m = new T.InstancedMesh(geo, mat, n);
      m.instanceMatrix.array.set(L.m);
      m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(L.c), 3);
      geo.setAttribute("info", new T.InstancedBufferAttribute(new Float32Array(L.i), 3));
      return poe(m, foco);
    }
    // caixa com colisão: y é a base
    function predio(x, y, z, l, h, p, cor, tipo = JAN, s = sorte(), nivel = 0) {
      inst(Lcx, x, y + h / 2, z, l, h, p, cor, tipo, s, nivel);
      return sCaixa(x, y + h / 2, z, l / 2, h / 2, p / 2);
    }
    const viga = (x, y, z, a, b, c, cor, tipo, solta) => {
      inst(Lcx, x, y, z, a, b, c, cor, tipo);
      if (!solta) sCaixa(x, y, z, a / 2, b / 2, c / 2, "estrutura");
    };

    /* ---------- cidade ---------- */
    const COLS = [120, 290, 460],
      FILAS = [1040, 875, 710, 545, 380, 215],
      TINTA = [0x44597f, 0x5f4a80, 0x2f6a80, 0xb76a58, 0xd8946a, 0x8a4c69, 0x3c4a66, 0xc7a08a];
    // aviso vermelho piscando no alto
    const farol = (x, y, z) => inst(Lcx, x, y, z, 3.5, 3.5, 3.5, 0xff2a20, LUZ, sorte(), 1);
    function torre(x, z, h, cor, redondo) {
      let l = sorte(88, 76),
        p = sorte(88, 76),
        y = CHAO,
        s = sorte();
      if (redondo) {
        const r = 38;
        for (const [k, q] of [
          [1, 0.62],
          [0.78, 0.26],
          [0.5, 0.12],
        ]) {
          inst(Lcil, x, y + (h * q) / 2, z, r * 2 * k, h * q, r * 2 * k, cor, JAN, s, y - CHAO);
          sCil(x, y + (h * q) / 2, z, r * k, (h * q) / 2);
          y += h * q;
        }
      } else {
        const n = h > 230 ? 3 : 2;
        for (let i = 0; i <= n; i++) {
          const f = i === n ? 1 : sorte(0.62, 0.42),
            a = (h - (y - CHAO)) * f;
          predio(x, y, z, l, a, p, cor, JAN, s, y - CHAO);
          y += a;
          // beiral mais claro em cada recuo
          inst(Lcx, x, y + 0.8, z, l + 2.5, 1.6, p + 2.5, 0xe9c3a0, LISO);
          l *= sorte(0.8, 0.66);
          p *= sorte(0.8, 0.66);
        }
      }
      const c = sorte();
      if (c < 0.4) {
        const a = h * 0.16 + 14;
        inst(Lpt, x, y + a / 2, z, 26, a, 26, cor, LISO);
        sCap(x, y, z, x, y + a * 0.8, z, 7, "predio");
        farol(x, y + a + 2, z);
      } else if (c < 0.75) {
        viga(x, y + 22, z, 2.6, 44, 2.6, 0xd9dde2, LISO);
        farol(x, y + 45, z);
      } else {
        // caixa d'água e casa de máquinas
        inst(Lcx, x + 6, y + 4, z - 5, 16, 8, 12, 0x5a5568, LISO);
        inst(Lcil, x - 9, y + 6, z + 7, 11, 12, 11, 0xb9775a, LISO);
      }
      return y;
    }
    for (const z of FILAS)
      for (const cx of COLS)
        for (const s of [-1, 1]) {
          const x = s * cx,
            heroi = z === 215 && cx === 120;
          if (heroi) {
            // torres gêmeas no fim da avenida, com passarela: moldura do sol
            predio(x, CHAO, z, 90, 200, 90, 0x3d4f7d, JAN, 0.31);
            predio(x, CHAO + 200, z, 70, 130, 70, 0x3d4f7d, JAN, 0.31, 200);
            predio(x, CHAO + 330, z, 46, 70, 46, 0xe0a06f, JAN, 0.9, 330);
            inst(Lpt, x, CHAO + 435, z, 40, 70, 40, 0xe0a06f, LISO);
            sCap(x, CHAO + 400, z, x, CHAO + 460, z, 9, "predio");
            farol(x, CHAO + 472, z);
          } else if (z === 380 && cx === 120) {
            // seguram o portão que desliza: fachada reta e cheia
            predio(x, CHAO, z, 90, 150, 90, s < 0 ? 0xb76a58 : 0x2f6a80, JAN);
            predio(x + s * 8, CHAO + 150, z, 62, 70, 62, s < 0 ? 0xb76a58 : 0x2f6a80, JAN, sorte(), 150);
          } else if (sorte() < 0.72 || cx === 120) {
            const alto = (cx === 120 ? 190 : cx === 290 ? 150 : 90) + sorte(130) + (z < 600 ? 45 : 0);
            torre(x, z, alto, TINTA[Math.floor(sorte(TINTA.length))], sorte() < 0.17);
          } else {
            // quarteirão baixo com quatro prédios e uma pracinha
            for (const i of [-1, 1])
              for (const k of [-1, 1]) {
                const h = sorte(74, 26);
                predio(x + i * 24, CHAO, z + k * 24, 48, h, 48, TINTA[Math.floor(sorte(TINTA.length))]);
              }
          }
        }
    // passarela entre as gêmeas
    viga(0, 262, 215, 172, 14, 26, 0xe0a06f, LISO);
    viga(0, 262, 228.3, 168, 4, 0.6, 0xffc070, LUZ, 1);
    viga(0, 262, 201.7, 168, 4, 0.6, 0xffc070, LUZ, 1);
    // painéis coloridos na avenida
    for (const [x, y, z] of [
      [74, 95, 1040],
      [-74, 120, 875],
      [74, 88, 710],
      [-74, 70, 545],
      [74, 130, 545],
    ])
      inst(Lcx, x, y, z, 3, 44, 62, 0xffffff, PAINEL);
    // postes: pontinhos quentes marcando as ruas
    for (let z = 60; z < 1110; z += 35) for (const x of [-42, 42]) inst(Lcx, x, 23, z, 2.4, 1.6, 4.5, 0xffd08a, LUZ);
    for (const s of [-1, 1])
      for (let z = 80; z < 1100; z += 62) for (const x of [168, 242, 338, 412]) inst(Lcx, s * x, 20, z, 3, 1.4, 3, 0xffb060, LUZ);

    // chão da cidade num quadrado só, ruas desenhadas no shader
    (function () {
      const m = new T.MeshPhongMaterial({ color: 0xffffff, shininess: 30, specular: 0x664433 });
      m.onBeforeCompile = (s) => {
        s.vertexShader = s.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec2 vC;")
          .replace("#include <begin_vertex>", "#include <begin_vertex>\nvC=position.xz;");
        s.fragmentShader = s.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
varying vec2 vC;
float fx(float v,float c,float h){float w=fwidth(v)+.02;return 1.-smoothstep(h-w,h+w,abs(v-c));}`,
          )
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
vec3 luz=vec3(0.);{
 float x=abs(vC.x),z=vC.y,q=mod(z-50.,165.)-82.5+0.;
 float av=fx(x,0.,40.),r1=max(fx(x,205.,24.),fx(x,375.,24.)),r2=fx(mod(z-132.5,165.)-165.*step(82.5,mod(z-132.5,165.))+0.,0.,20.);
 float rua=max(av,max(r1,r2));
 vec3 calc=mix(vec3(.56,.44,.42),vec3(.62,.5,.46),step(.5,fract((floor(vC.x/9.)+floor(z/9.))*.5)));
 calc=mix(calc,vec3(.56,.45,.43),smoothstep(.2,.8,fwidth(vC.x/9.)));
 vec3 asf=vec3(.13,.12,.19);
 float tr=step(.45,fract(z/18.)),tl=clamp(fwidth(z/18.),0.,1.);tr=mix(tr,.55,tl);
 float mk=av*(1.-r2)*(max(fx(x,20.,.7)*tr,fx(x,2.2,.55))+fx(x,38.,.5));
 float fxa=av*fx(abs(q),56.,0.)+0.;
 mk+=max(fx(x,205.,.6),fx(x,375.,.6))*tr*(1.-r2);
 vec3 c=mix(calc,asf,rua);c=mix(c,vec3(.95,.8,.6),clamp(mk,0.,1.)*.8);
 vec2 l=vec2(x-46.,mod(z-60.+17.5,35.)-17.5);float p=exp(-dot(l,l)/190.);
 vec2 l2=vec2(min(abs(x-205.),abs(x-375.))-30.,mod(z-80.+31.,62.)-31.);p+=.6*exp(-dot(l2,l2)/220.);
 luz=vec3(1.,.55,.22)*p*.42;diffuseColor.rgb=c;}`,
          )
          .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=luz;");
      };
      const g = new T.PlaneGeometry(1040, 1080, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 575);
      g.translate(0, CHAO, 0);
      poe(new T.Mesh(g, m));
    })();

    // casinhas coloridas subindo o morro
    const CASA = [0xff7a5c, 0xffc857, 0x4fc3c7, 0xf28fb0, 0x8fd18a, 0xf2ede0, 0x7f8fe0];
    for (let i = 0, n = 0; i < 700 && n < 120; i++) {
      const x = sorte(-565, -800),
        z = sorte(960, 330),
        h = alt(x, z);
      if (h < 14 || pecas.some((o) => o.casa && Math.abs(o.x - x) < 21 && Math.abs(o.z - z) < 21)) continue;
      if (Math.hypot(x + 790, z - 440) < 40 || Math.hypot(x + 770, z - 770) < 40) continue;
      const a = sorte(24, 14);
      predio(x, h - 14, z, 18, a + 14, 18, CASA[Math.floor(sorte(7))], JAN, sorte(), 90).casa = 1;
      n++;
    }

    /* ---------- ponte pênsil sobre a baía ---------- */
    const PZ0 = -225,
      PY = 98; // tabuleiro; dá uns 90 livres por baixo
    viga(0, PY, PZ0, 1330, 7, 38, 0x8a6480, LISO);
    for (const s of [-1, 1]) {
      viga(0, PY + 4.6, PZ0 + s * 18, 1330, 3, 1.6, 0xff8a4a, LISO, 1);
      for (let x = -640; x <= 640; x += 40) inst(Lcx, x, PY + 13, PZ0 + s * 17, 2.2, 2, 2.2, 0xffd08a, LUZ);
      for (const t of [-1, 1]) {
        viga(t * 235, 125, PZ0 + s * 22, 17, 310, 13, 0xe8573a, LISO);
        viga(t * 235, 2, PZ0 + s * 22, 40, 34, 30, 0x6a5870, LISO);
      }
    }
    for (const t of [-1, 1]) {
      for (const y of [150, 205, 272]) viga(t * 235, y, PZ0, 12, 11, 34, 0xf07048, LISO);
      farol(t * 235, 284, PZ0 - 22);
      farol(t * 235, 284, PZ0 + 22);
    }
    const cabo = (x) => {
      const a = Math.abs(x);
      return a < 235 ? lerp(PY + 20, 278, (a / 235) ** 2) : lerp(278, PY + 4, suave(0, 1, (a - 235) / 330) * 0.35 + ((a - 235) / 330) * 0.65);
    };
    for (const s of [-1, 1]) {
      const pts = [];
      for (let i = -14; i <= 14; i++) {
        const x = Math.abs(i) <= 6 ? (i * 235) / 6 : Math.sign(i) * (235 + ((Math.abs(i) - 6) * 330) / 8);
        pts.push([x, cabo(x), PZ0 + s * 20]);
      }
      tubo(fixo, pts, 2.6, 5, 0xffb27a);
      for (let i = 0; i < pts.length - 1; i++) sCap(...pts[i], ...pts[i + 1], 3, "estrutura");
      for (let x = -540; x <= 540; x += 23.5) {
        const y = cabo(x);
        if (y - PY > 8 && Math.abs(Math.abs(x) - 235) > 9)
          inst(Lcx, x, (y + PY) / 2, PZ0 + s * 20, 1, y - PY, 1, 0xf2b48c, LISO);
      }
    }

    /* ---------- arcos naturais no cânion ---------- */
    const rochaCor = 0xd9a55a; // só aparece no topo, o resto é pintado pelo material
    for (const [z, y0, sobe, r] of [
      [-655, 118, 66, 21],
      [-820, 205, 62, 26],
      [-1185, 112, 74, 23],
      [-1330, 190, 70, 19],
    ]) {
      const c = curva(z),
        pts = [],
        n = 11;
      for (let i = 0; i <= n; i++) {
        const t = (i / n) * 2 - 1;
        pts.push([c + t * 176, y0 + sobe * (1 - t * t * t * t) - 18 * Math.abs(t), z + 16 * Math.sin(t * 2.2)]);
      }
      tubo(pedra, pts, (i) => r * (1 + 0.6 * Math.abs((i / n) * 2 - 1) ** 2), 8, rochaCor);
      for (let i = 0; i < n; i++) sCap(...pts[i], ...pts[i + 1], r * (1 + 0.5 * Math.abs(((i + 0.5) / n) * 2 - 1) ** 2));
    }
    // agulhas de pedra na água, na entrada do cânion e na lagoa
    for (const [x, z, h, r] of [
      [-215, -420, 150, 26],
      [235, -405, 120, 30],
      [-420, -380, 90, 24],
      [-1010, 80, 120, 28],
      [-1000, -330, 170, 34],
      [-1330, -520, 210, 40],
      [430, -1560, 140, 30],
      [-460, -1590, 170, 34],
    ]) {
      const n = 6;
      tubo(
        pedra,
        Array.from({ length: n + 1 }, (_, i) => [x + Math.sin(i * 1.7) * 3, -30 + ((h + 30) * i) / n, z + Math.cos(i * 2.1) * 3]),
        (i) => (i === n ? 0.5 : r * (1.15 - 0.75 * (i / n) ** 1.3 + (i % 2 ? 0.09 : 0))),
        8,
        rochaCor,
      );
      sCap(x, -30, z, x, h * 0.42, z, r * 0.95);
      sCap(x, h * 0.42, z, x, h * 0.9, z, r * 0.55);
    }

    /* ---------- montanha furada, na saída oeste do tubo ---------- */
    registra({ t: 8, x: FX0, y: FY0, z: SZ, tipo: "rocha" }, FX0 - 95, -45, SZ - 195, FX0 + 95, 275, SZ + 195);
    (function () {
      // contorno: por dentro do furo, face, borda, outra face
      const vol = [[0, -1], [0, -0.5], [0, 0], [0, 0.5], [0, 1], [0.12, 1], [0.35, 1], [0.6, 1], [0.82, 1], [1, 1], [1, -1], [0.82, -1], [0.6, -1], [0.35, -1], [0.12, -1]],
        P = (i, j) => {
          const [k, t] = vol[j % vol.length],
            a = (i / FN) * Math.PI * 2,
            n = i % FN,
            dentro = k === 0 && Math.abs(t) < 1,
            r = lerp(FRI[n], FRO[n], k) + (dentro ? 3 + 7 * H(n, j + 60) : 0),
            x = grossura(k) * t + (k > 0 && k < 1 ? 9 * (H(n * 3, j + 80) - 0.5) : 0);
          return [FX0 + x, FY0 + Math.sin(a) * r, SZ + Math.cos(a) * r];
        };
      cc.setHex(0x9fb04c);
      const [cr, cg, cb] = [cc.r, cc.g, cc.b];
      for (let i = 0; i < FN; i++)
        for (let j = 0; j < vol.length; j++)
          for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 0], [0, 1], [1, 1]]) {
            pedra.p.push(...P(i + a, j + b));
            pedra.c.push(cr, cg, cb);
          }
    })();

    /* ---------- tubo submerso ---------- */
    registra({ t: 7, x: 0, y: 0, z: SZ, tipo: "tubo" }, SX0 - 5, SB - SE - 5, SZ - SE, SX1 + 5, SA + SE, SZ + SE);
    const submersoL = (x, y, z) => {
      if (x < SX0 || x > SX1) return false;
      const m = sdy(x),
        h = y - sy(x);
      return (h * h) / (1 + m * m) + (z - SZ) * (z - SZ) < SR * SR;
    };
    (function () {
      const NS = 88,
        NA = 24,
        p = [],
        uv = [],
        eixoY = [],
        idx = [];
      for (let i = 0; i <= NS; i++) {
        const x = lerp(SX0, SX1, i / NS),
          m = sdy(x),
          c = 1 / Math.sqrt(1 + m * m);
        for (let k = 0; k <= NA; k++) {
          const a = (k / NA) * Math.PI * 2,
            h = Math.sin(a) * SR;
          p.push(x - h * m * c, sy(x) + h * c, SZ + Math.cos(a) * SR);
          uv.push(x - SX0, k / NA);
          eixoY.push(sy(x));
          if (i < NS && k < NA) {
            const q = i * (NA + 1) + k;
            idx.push(q, q + 1, q + NA + 1, q + 1, q + NA + 2, q + NA + 1);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setAttribute("aTb", new T.Float32BufferAttribute(uv, 2));
      g.setAttribute("ey", new T.Float32BufferAttribute(eixoY, 1));
      g.setIndex(idx);
      const m = new T.MeshBasicMaterial({ side: T.DoubleSide });
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = uT;
        s.vertexShader = s.vertexShader
          .replace("#include <common>", "#include <common>\nattribute vec2 aTb;attribute float ey;varying vec2 vU;varying vec3 vL,vO;varying float vY;")
          .replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nvU=aTb;vL=position;vY=ey;vO=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;",
          );
        // o vidro mostra um mar inventado: o raio do olho segue até um cilindro maior, o que dá profundidade
        s.fragmentShader = s.fragmentShader
          .replace(
            "#include <common>",
            `#include <common>
varying vec2 vU;varying vec3 vL,vO;varying float vY;uniform float uT;
float az(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.31);}
float peixe(vec2 q,vec2 c,float v,float ch){q.x+=uT*v;vec2 i=floor(q/c),f=(fract(q/c)-.5)*c;float r=az(i);if(r>ch)return 0.;
 f.y+=sin(uT*2.+r*40.)*1.2;f*=(.8+r)*(v<0.?vec2(-1.,1.):vec2(1.));float b=1.-smoothstep(.75,1.,length(f/vec2(5.2,2.1)));
 float t=step(4.,f.x)*step(f.x,8.2)*(1.-smoothstep(0.,.5,abs(f.y)-(f.x-4.)*.62));return max(b,t);}`,
          )
          .replace(
            "#include <color_fragment>",
            `#include <color_fragment>
{float ar=vU.y*24.,rb=vU.x/22.;vec2 w=vec2(fwidth(rb),fwidth(ar))+.001;
 float ner=1.-smoothstep(.09,.09+w.x,abs(fract(rb+.5)-.5)),lon=1.-smoothstep(.06,.06+w.y,abs(fract(ar/3.+.5)-.5)*3.-.03);
 float lz=1.-smoothstep(.028,.028+w.x,abs(fract(rb+.5)-.5));
 if(gl_FrontFacing){
  vec3 d=normalize(vL-vO),o=vL-vec3(0.,vY,${SZ.toFixed(1)});
  float A=dot(d.yz,d.yz)+1e-4,B=dot(o.yz,d.yz),C=dot(o.yz,o.yz)-${(SR * 2.7) ** 2 | 0}.,t=(-B+sqrt(max(B*B-A*C,0.)))/A;t=min(t,420.);
  vec3 q=o+d*t;float an=atan(q.y,q.z),yy=q.y+vY;
  float fundo=smoothstep(-150.,10.,yy);
  vec3 c=mix(vec3(.0,.035,.12),vec3(.01,.25,.36),fundo);
  float ca=sin(q.x*.09+uT*1.3+sin(q.z*.07))*sin(q.z*.11-uT*1.1+q.x*.03);c+=vec3(.05,.3,.3)*smoothstep(.45,1.,ca)*fundo*fundo;
  c+=vec3(.05,.2,.2)*smoothstep(.55,1.,sin(q.x*.045+q.y*.03+uT*.25))*fundo;
  float lado=abs(cos(an));vec2 s=vec2(q.x,q.y);
  float f1=peixe(s+vec2(0.,7.),vec2(34.,19.),9.,.42)*step(.35,lado),f2=peixe(s*1.7+31.,vec2(27.,17.),-14.,.4)*step(.3,lado);
  c=mix(c,vec3(.0,.09,.17),f2*.8);c=mix(c,mix(vec3(1.,.3,.03),vec3(1.,.62,.08),step(.5,az(floor(s/40.)))),f1*.9);
  float piso=smoothstep(.62,.8,-sin(an));vec3 areia=mix(vec3(.02,.13,.2),vec3(.09,.26,.27),.5+.5*sin(q.x*.05+sin(q.z*.09)*2.));
  areia=mix(areia,vec3(.5,.12,.2),step(.8,az(floor(q.xz/9.)))*(1.-smoothstep(2.4,3.2,length(mod(q.xz,9.)-4.5)))*.8);c=mix(c,areia,piso);
  float cx=q.x+(q.z>0.?47.:0.);for(int i=0;i<3;i++){float e=15.+float(i)*8.,k=floor(cx/e),r=az(vec2(k,float(i)*3.+1.));float u=(fract(cx/e)-.5)*e;
   float hh=(16.+34.*r)*(1.-smoothstep(.12,.5,abs(u)/e))*(.8+.2*cos(u*1.9+r*9.));float m=(1.-smoothstep(-1.,1.,q.y+92.-hh))*(1.-piso);
   vec3 cor=r<.35?vec3(.6,.05,.16):r<.7?vec3(.7,.2,.03):vec3(.2,.06,.36);c=mix(c,cor*(.28+.25*float(i))*(1.+.4*sin(q.y*.7+u)),m);}
  float ceu=smoothstep(-4.,6.,vL.y);c=mix(c,mix(vec3(1.,.42,.2),vec3(.16,.42,.55),smoothstep(0.,60.,vL.y)),ceu);
  c=mix(c,vec3(.02,.05,.1),max(ner,lon*.85));
  vec3 cl=mod(floor(rb+.5),4.)<.5?vec3(1.1,.36,.05):vec3(.08,.75,.95);
  c+=cl*exp(-abs(fract(rb+.5)-.5)*13.)*.3;c=mix(c,cl,lz);
  diffuseColor.rgb=c;
 }else{
  vec3 c=mix(vec3(.06,.3,.38),vec3(.75,.5,.4),clamp((vL.y-vY)/45.,0.,1.));c=mix(c,vec3(.85,.3,.1),max(ner,lon));diffuseColor.rgb=c;
 }}`,
          );
      };
      poe(new T.Mesh(g, m)).castShadow = false;
      /* tampa invisível em y=0: só escreve profundidade, pra água do mar não aparecer dentro do tubo */
      const tp = [];
      for (let i = 0; i < 440; i++) {
        const xa = lerp(SX0, SX1, i / 440),
          xb = lerp(SX0, SX1, (i + 1) / 440),
          l = (x) => {
            const h = sy(x) / Math.sqrt(1 + sdy(x) ** 2) ;
            return Math.sqrt(Math.max(0, SR * SR - h * h));
          },
          a = l(xa),
          b = l(xb);
        if (a + b === 0) continue;
        for (const v of [[xa, -a], [xa, a], [xb, -b], [xb, -b], [xa, a], [xb, b]]) tp.push(v[0], 0.35, SZ + v[1]);
      }
      const gt2 = new T.BufferGeometry();
      gt2.setAttribute("position", new T.Float32BufferAttribute(tp, 3));
      const lid = poe(
        new T.Mesh(gt2, new T.MeshBasicMaterial({ colorWrite: false, transparent: true, side: T.DoubleSide, fog: false })),
        false,
      );
      lid.renderOrder = -1; // entre as peças opacas e o mar
      // bocas: aro aceso, colar e pilares
      for (const [x, s] of [
        [SX0, -1],
        [SX1, 1],
      ]) {
        const aro = (r0, dx, t, cor, col) =>
          tubo(
            col,
            Array.from({ length: 29 }, (_, i) => [x + s * dx, SA + Math.sin((i * Math.PI) / 14) * r0, SZ + Math.cos((i * Math.PI) / 14) * r0]),
            t,
            5,
            cor,
          );
        aro(SR + 4, 0, 5, 0xe8573a, fixo);
        aro(SR + 4, 5, 1.8, 0x20d8f0, brilho);
        aro(SR + 10, -8, 3.5, 0xffb27a, fixo);
        for (const k of [-1, 1]) {
          viga(x - s * 10, 14, SZ + k * 46, 16, 90, 12, 0xe8573a, LISO);
          inst(Lcx, x + s * 70, 4, SZ + k * 58, 7, 12, 7, 0x20d8f0, LUZ, 0.2, 1);
          inst(Lcx, x + s * 130, 4, SZ + k * 66, 7, 12, 7, 0xff8a20, LUZ, 0.7, 1);
        }
      }
    })();

    /* ---------- túnel ---------- */
    registra(
      { t: 6, x: TX, y: TY, z: (TZ0 + TZ1) / 2, oy: 122 - TY, a: 88, b: 122, c: (TZ1 - TZ0) / 2 + PORT, tipo: "tunel" },
      TX - 88,
      0,
      TZ0 - PORT,
      TX + 88,
      244,
      TZ1 + PORT,
    );
    (function () {
      const N = 24,
        seg = 72,
        z0 = TZ0 - PORT,
        L = TZ1 - TZ0 + PORT * 2,
        q = L / seg;
      // parede com a luz já pintada: poças quentes perto de cada anel aceso
      const quente = new T.Color(1, 0.3, 0.05),
        frio = new T.Color(0.05, 0.36, 0.8),
        base = new T.Color(0.035, 0.02, 0.07);
      const P = (k, i, r = TR) => {
        const a = (k / N) * Math.PI * 2;
        return [TX + Math.cos(a) * r, TY + Math.sin(a) * r, z0 + i * q];
      };
      const tom = (i, k) => {
        const d = Math.abs((i % 6) - 3) / 3, // 0 entre anéis, 1 no anel
          a = (k / N) * Math.PI * 2;
        c2.copy(base).lerp(Math.floor(i / 6 + 0.5) % 2 ? frio : quente, 0.07 + 0.5 * d ** 2.4);
        return c2.multiplyScalar(0.8 + 0.35 * Math.sin(a) + (k % 2 ? 0.1 : 0));
      };
      const poeV = (v, c) => {
        brilho.p.push(...v);
        brilho.c.push(c.r, c.g, c.b);
      };
      for (let i = 0; i < seg; i++)
        for (let k = 0; k < N; k++) {
          const A = [P(k, i), i, k],
            B = [P(k + 1, i), i, k + 1],
            C = [P(k, i + 1), i + 1, k],
            D = [P(k + 1, i + 1), i + 1, k + 1];
          for (const v of [A, B, C, B, D, C]) poeV(v[0], tom(v[1], v[2]));
        }
      // anéis de luz e duas faixas no chão
      const anelLuz = (i, r0, r1, e, cor) => {
        for (let k = 0; k < N; k++) {
          const a = [P(k, i, r1), P(k + 1, i, r1), P(k, i, r0), P(k + 1, i, r0)];
          for (const w of [0, 1, 2, 1, 3, 2]) poeV([a[w][0], a[w][1], a[w][2] + (w > 1 ? e : 0)], cor);
        }
      };
      for (let i = 6; i < seg; i += 6) {
        c2.copy((i / 6) % 2 ? frio : quente).multiplyScalar(1.25).addScalar(0.06);
        anelLuz(i, TR - 2.6, TR, 3, c2.clone());
        anelLuz(i, TR - 2.6, TR, -3, c2.clone());
      }
      const f = new T.Color(1.1, 0.7, 0.2);
      for (let i = 0; i < seg; i += 2)
        for (const s of [-1, 1]) {
          const x = TX + s * 13,
            y = TY - 53,
            z = z0 + i * q;
          for (const [a, b] of [[-1, 0], [1, 0], [-1, 1], [1, 0], [1, 1], [-1, 1]]) poeV([x + a * 1.3, y, z + b * q], f);
        }
      // portais: laje com furo redondo, moldura em degraus e um aro aceso
      const laje = (l, y0, y1, r, e) => {
        const s = new T.Shape([
          new T.Vector2(-l, y0),
          new T.Vector2(l, y0),
          new T.Vector2(l, y1 - 40),
          new T.Vector2(l - 34, y1),
          new T.Vector2(-l + 34, y1),
          new T.Vector2(-l, y1 - 40),
        ]);
        const h = new T.Path();
        h.absarc(0, TY, r, 0, Math.PI * 2, true);
        s.holes.push(h);
        return new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 14 });
      };
      for (const [z, s] of [
        [TZ1, 1],
        [TZ0, -1],
      ]) {
        const poeL = (g, d, cor) => junta(fixo, g, cor, m4.makeTranslation(TX, 0, z + (s > 0 ? d : -d)));
        const a = laje(100, -20, 254, TR, PORT - 6);
        poeL(s > 0 ? a : a.translate(0, 0, -(PORT - 6)), 0, 0x7d4a4a);
        const b = laje(80, -20, 214, TR, 6);
        poeL(s > 0 ? b : b.translate(0, 0, -6), PORT - 6, 0xd9895c);
        const t = z + s * (PORT + 0.4);
        for (const [r0, r1, cor] of [
          [TR + 1, TR + 6, new T.Color(1.3, 0.45, 0.07)],
          [TR + 10, TR + 12, new T.Color(0.08, 0.7, 0.95)],
        ])
          for (let k = 0; k < 32; k++) {
            const v = (j, r) => {
              const g = (j / 32) * Math.PI * 2;
              return [TX + Math.cos(g) * r, TY + Math.sin(g) * r, t];
            };
            for (const w of [v(k, r0), v(k + 1, r0), v(k, r1), v(k + 1, r0), v(k + 1, r1), v(k, r1)]) poeV(w, cor);
          }
        // setas acesas chamando pra entrada
        for (const l of [-1, 1])
          for (let i = 0; i < 4; i++) {
            const x = TX + l * (26 + i * 6),
              zz = z + s * (70 + i * 48);
            inst(Lcx, x, Math.max(0, alt(x, zz)) + 9, zz, 4, 18, 4, 0xffa040, LUZ);
          }
      }
    })();

    /* ---------- o que se mexe ---------- */
    const Dcx = lista(),
      Dpt = lista(),
      Danel = lista(),
      Dcil = lista();
    const moveis = []; // {f(t)}
    const varre = []; // caixas por onde os móveis passam, pros robôs não planejarem rota ali
    const area = (x, y, z, a, b, c) => varre.push([x - a, y - b, z - c, x + a, y + b, z + c]);
    const mats = {};
    const mov = new T.Matrix4(),
      mesc = new T.Matrix4();
    // caixa móvel: peça sólida + instância; vol = meia área por onde ela anda
    function movel(L, chave, a, b, c, cor, tipo, zona, solida = true, enc = 1) {
      const i = inst(L, 0, -500, 0, a, b, c, cor, tipo);
      let o = null;
      if (solida) {
        o = { t: 1, x: 0, y: -500, z: 0, a: (a / 2) * enc, b: b / 2, c: c / 2, m: new Float32Array(9), tipo: "movel" };
        registra(o, ...zona);
      }
      return { i, o, a, b, c, chave };
    }
    // aplica a matriz de posição+giro (sem escala) na instância e na peça sólida
    function aplica(k, m) {
      const e = m.elements,
        t = mats[k.chave].instanceMatrix.array,
        n = k.i * 16;
      for (let j = 0; j < 3; j++) {
        t[n + j] = e[j] * k.a;
        t[n + 4 + j] = e[4 + j] * k.b;
        t[n + 8 + j] = e[8 + j] * k.c;
        t[n + 12 + j] = e[12 + j];
      }
      if (k.o) {
        k.o.x = e[12];
        k.o.y = e[13];
        k.o.z = e[14];
        const q = k.o.m;
        q[0] = e[0];
        q[1] = e[1];
        q[2] = e[2];
        q[3] = e[4];
        q[4] = e[5];
        q[5] = e[6];
        q[6] = e[8];
        q[7] = e[9];
        q[8] = e[10];
      }
    }
    const zona = (x, y, z, a, b, c) => [x - a, y - b, z - c, x + a, y + b, z + c];
    // vai e volta com uma paradinha em cada ponta; 0 a 1
    const vaivem = (t, per, fase) => {
      const u = (t / per + fase) % 1,
        v = u < 0.5 ? u * 2 : 2 - u * 2;
      return suave(0.12, 0.88, v);
    };

    /* portão que desliza no meio da avenida */
    (function () {
      const z = 380,
        zn = zona(0, 65, z, 165, 60, 14),
        k = [-1, 1].map((s) => movel(Dcx, "cx", 86, 112, 20, 0xffffff, LISTRA, zn)),
        l = [-1, 1].map(() => movel(Dcx, "cx", 3, 112, 22, 0x7ff5ff, LUZ, null, false));
      area(0, 65, z, 80, 60, 16);
      viga(0, 128, z, 150, 9, 26, 0x8a6480, LISO);
      farol(-30, 135, z);
      farol(30, 135, z);
      moveis.push((t) => {
        const c = Math.sin(t * 0.75) * 31;
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1;
          aplica(k[i], mov.makeTranslation(c + s * (41 + 43), CHAO + 56, z));
          aplica(l[i], mov.makeTranslation(c + s * 41, CHAO + 56, z));
        }
      });
    })();

    /* anéis gigantes girando */
    function anel(x, y, z, R, cor, tipo, wv, wh, fase) {
      const r = R * 0.12, // proporção da malha
        e = R + r,
        o = registra(
          { t: 5, x, y, z, ux: 0, uy: 0, uz: 1, R, r, tipo: "movel" },
          ...zona(x, y, z, e, e, e),
        ),
        i = inst(Danel, x, y, z, R, R, R, cor, tipo);
      area(x, y, z, e, e, e);
      const esc = new T.Vector3(R, R, R),
        pos = new T.Vector3(x, y, z);
      moveis.push((t) => {
        eu.set(wh * t, wv * t + fase, 0, "YXZ");
        q4.setFromEuler(eu);
        mov.compose(pos, q4, esc);
        mov.toArray(mats.anel.instanceMatrix.array, i * 16);
        o.ux = mov.elements[8] / esc.z;
        o.uy = mov.elements[9] / esc.z;
        o.uz = mov.elements[10] / esc.z;
      });
    }
    anel(0, 92, 792, 62, 0xffffff, LISTRA, 0.55, 0, 0);
    anel(LAG, 105, -345, 78, 0xffffff, LISTRA, 0.7, 0, 1);
    anel(-930, 190, -560, 105, 0xff3aa8, LUZ, 0.3, 0.42, 0);
    // giroscópio no meio da arena, em cima da baía
    anel(0, 325, -60, 104, 0xffffff, LISTRA, 0.38, 0.27, 0.5);
    anel(0, 325, -60, 74, 0x18d8e8, LUZ, -0.55, 0.36, 0);

    /* corredor da lagoa: pilares que se esmagam e o martelo no meio */
    for (const [z, per, f] of [
      [165, 5.2, 0],
      [55, 5.2, 0.33],
      [-215, 4.6, 0.6],
    ]) {
      const zn = zona(LAG, 80, z, 180, 85, 26),
        k = [0, 1].map(() => movel(Dcx, "cx", 78, 156, 46, 0xffffff, LISTRA, zn)),
        l = [0, 1].map(() => movel(Dcx, "cx", 3, 150, 40, 0xff5a3c, LUZ, null, false));
      area(LAG, 80, z, 170, 90, 30);
      for (const s of [-1, 1]) viga(LAG + s * 158, 6, z, 130, 22, 58, 0x9a6c86, LISO);
      moveis.push((t) => {
        const g = lerp(16, 88, vaivem(t, per, f));
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1;
          aplica(k[i], mov.makeTranslation(LAG + s * (g + 39), 84, z));
          aplica(l[i], mov.makeTranslation(LAG + s * (g - 0.5), 84, z));
        }
      });
    }
    (function () {
      const z = -80,
        py = 236,
        zn = zona(LAG, 150, z, 150, 130, 26),
        cabo = movel(Dcx, "cx", 8, 130, 8, 0xd9dde2, LISO, zn),
        cab = movel(Dcx, "cx", 62, 44, 46, 0xffffff, LISTRA, zn),
        t1 = [-1, 1].map(() => movel(Dcx, "cx", 5, 46, 48, 0xff5a3c, LUZ, null, false));
      area(LAG, 150, z, 160, 140, 30);
      for (const s of [-1, 1]) viga(LAG + s * 150, 112, z, 18, 270, 26, 0x9a6c86, LISO);
      viga(LAG, py + 8, z, 318, 18, 30, 0x9a6c86, LISO);
      for (const s of [-1, 1]) farol(LAG + s * 150, 254, z);
      const m = new T.Matrix4();
      moveis.push((t) => {
        const a = Math.sin(t * 1.35) * 0.86;
        mov.makeRotationZ(a).setPosition(LAG, py, z);
        const em = (k, x, y) => aplica(k, m.multiplyMatrices(mov, mesc.makeTranslation(x, y, 0)));
        em(cabo, 0, -65);
        em(cab, 0, -140);
        em(t1[0], -32, -140);
        em(t1[1], 32, -140);
      });
    })();

    /* pás: serve pros cata-ventos e pro ventilador do cânion */
    function helice(x, y, z, ry, n, comp, larg, esp, w, cor, tipo, r0 = 6) {
      const R = comp + r0,
        ca = Math.abs(Math.cos(ry)) * R + 14,
        cb = Math.abs(Math.sin(ry)) * R + 14,
        zn = zona(x, y, z, ca, R, cb),
        ks = Array.from({ length: n }, () => movel(Dpt, "pt", larg, comp, esp, cor, tipo, zn, true, 0.75)),
        b = new T.Matrix4(),
        p = new T.Matrix4().makeRotationY(ry).setPosition(x, y, z),
        m = new T.Matrix4();
      area(x, y, z, ca, R, cb);
      moveis.push((t) => {
        for (let i = 0; i < n; i++) {
          b.makeRotationZ(((t * w) % (Math.PI * 2)) + (i * Math.PI * 2) / n);
          m.multiplyMatrices(p, b).multiply(mesc.makeTranslation(0, r0 + comp / 2, 0));
          aplica(ks[i], m);
        }
      });
    }
    for (const [x, z, w] of [
      [-790, 440, 0.95],
      [-770, 770, -0.8],
      [-905, 1080, 0.7],
    ]) {
      const h = Math.max(0, alt(x, z)),
        y = h + 175;
      inst(Lcil, x, h + 80, z, 13, 190, 13, 0xf6efe6, LISO);
      sCil(x, h + 80, z, 7, 95, "estrutura");
      viga(x, y, z - 3, 14, 13, 30, 0xf6efe6, LISO);
      inst(Lcx, x, y, z - 20, 12, 12, 8, 0xff5a3c, LUZ);
      helice(x, y, z - 20, 0, 3, 122, 17, 5, w, 0xffffff, BRVM, 5);
    }
    // ventilador gigante atravessado no cânion
    const FZ = -985,
      FX = curva(FZ),
      FRY = Math.atan2(-(curva(FZ - 5) - curva(FZ + 5)), 10);
    (function () {
      const R = 84;
      vC.set(Math.sin(FRY), 0, Math.cos(FRY));
      registra(
        { t: 5, x: FX, y: 98, z: FZ, ux: vC.x, uy: 0, uz: vC.z, R, r: 10, tipo: "estrutura" },
        ...zona(FX, 98, FZ, R + 8, R + 8, R + 8),
      );
      inst(Danel, FX, 98, FZ, R, R, 72, 0xffffff, LISTRA, 0, 0, 0, FRY);
      inst(Lcx, FX, 98, FZ, 20, 20, 18, 0x7ff5ff, LUZ, 0, 0, 0, FRY);
      sCap(FX - vC.x * 7, 98, FZ - vC.z * 7, FX + vC.x * 7, 98, FZ + vC.z * 7, 11, "estrutura");
      for (const s of [-1, 1])
        inst(Lcx, FX + s * vC.z * 105, 98, FZ - s * vC.x * 105, 40, 12, 12, 0x9a6c86, LISO, 0, 0, 0, FRY);
      helice(FX, 98, FZ, FRY, 3, 72, 24, 7, 0.75, 0xffffff, LISTRA, 6);
    })();

    /* ---------- brechas: fendas estreitas, só passa de lado ---------- */
    const brechas = [],
      LIMA = 0x9dff1c;
    // enfeite: faixas acesas nas beiradas e setas em cima, nas duas faces
    function marca(x, y, z, girada, larg, h, esp) {
      const c = (a, b, d, w, t, e, rz) => {
        if (girada) inst(Lcx, x + d, b, z + a, w, t, e, LIMA, LUZ, 0, 0, 0, Math.PI / 2, rz);
        else inst(Lcx, x + a, b, z + d, w, t, e, LIMA, LUZ, 0, 0, 0, 0, rz);
      };
      for (const f of [-1, 1]) {
        const d = f * (esp / 2 + 0.6);
        for (const l of [-1, 1]) {
          c(l * (larg / 2 + 1.6), y, d, 2.4, h, 1.2, 0);
          // setas ">" e "<" apontando pra fenda
          for (let i = -1; i < 2; i++)
            for (const u of [-1, 1]) c(l * (larg / 2 + 12), y + i * 23 + u * 4.3, d, 2.8, 13, 1.2, (girada ? 1 : -1) * u * l * 0.75);
        }
      }
    }
    function brecha(x, y0, z, girada, larg, h, esp) {
      const o = { x, y: y0 + h / 2, z, nx: girada ? 1 : 0, nz: girada ? 0 : 1, larg, alt: h };
      brechas.push(o);
      if (esp) marca(x, y0 + h / 2, z, girada, larg, h, esp);
      return o;
    }
    // 1: muro na rua lateral leste
    for (const s of [-1, 1]) predio(205 + s * 23.75, CHAO, 545, 32.5, 84, 16, 0xd8946a, LISO);
    brecha(205, CHAO, 545, false, 15, 84, 16);
    // 2: entre duas torres finas na rua lateral oeste
    for (const s of [-1, 1]) {
      predio(-205 + s * 23.5, CHAO, 380, 32, 172, 40, 0x2f6a80, JAN, 0.44);
      inst(Lcx, -205 + s * 23.5, CHAO + 173, 380, 34, 2, 42, 0xe9c3a0, LISO);
    }
    brecha(-205, CHAO, 380, false, 15, 172, 40);
    // paredão de pedra: caixa sólida com a face visível amassada
    function paredao(x, y0, z, a, h, c, semente) {
      const g = new T.BoxGeometry(a * 2, h, c * 2, Math.max(2, Math.round(a / 9)), Math.round(h / 16), 2).toNonIndexed(),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const X0 = p.getX(i),
          Y0 = p.getY(i),
          Z0 = p.getZ(i),
          k = (n) => H(Math.round(X0 * 3 + Z0 * 7) + n * 97 + semente, Math.round(Y0 * 5)) ;
        // cresce só pra dentro da pedra, menos no topo, pra não mentir na fenda
        p.setXYZ(i, X0 * (1 - 0.035 * k(1)), Y0 + (Y0 > h / 2 - 1 ? 10 * k(2) - 4 : 0), Z0 * (1 - 0.12 * k(3)));
      }
      junta(pedra, g.translate(x, y0 + h / 2, z), 0xd9a55a);
      sCaixa(x, y0 + h / 2, z, a, h / 2, c, "rocha");
    }
    // 3: muralha de pedra atravessada no cânion
    (function () {
      const z = -1330,
        x = curva(z);
      for (const s of [-1, 1]) paredao(x + s * (7.75 + 54), -20, z, 54, 146, 11, 5 + s);
      brecha(x, 4, z, false, 15.5, 118, 22);
    })();
    // 4 e 5: monólitos partidos na baía, dos dois lados da ponte
    for (const [x, z, k] of [
      [-300, -335, 1],
      [390, -335, 2],
    ]) {
      for (const s of [-1, 1]) paredao(x, -25, z + s * (7.75 + 21), 13, 139 + s * 9, 21, 40 * k + s);
      brecha(x, 4, z, true, 15.5, 100, 26);
    }
    // 6 e 7: portões com fenda que anda de um lado pro outro (o objeto da brecha anda junto)
    for (const [x, z, h, vel, f] of [
      [LAG, -470, 130, 0.8, 0],
      [555, 50, 120, 0.65, 2],
    ]) {
      const b = brecha(x, CHAO, z, false, 15, h, 0),
        zn = zona(x, CHAO + h / 2, z, 150, h / 2 + 3, 12),
        k = [-1, 1].map(() => movel(Dcx, "cx", 86, h, 16, 0xffffff, LISTRA, zn)),
        l = [-1, 1].map(() => movel(Dcx, "cx", 3, h, 19, LIMA, LUZ, null, false));
      area(x, CHAO + h / 2, z, 124, h / 2 + 4, 14);
      // trilho no pé e pilares nas pontas
      viga(x, CHAO - 10, z, 280, 20, 30, 0x9a6c86, LISO);
      for (const s of [-1, 1]) {
        if (x > 0 && s > 0) continue; // ali o portão encosta na montanha
        viga(x + s * 135, CHAO + h / 2, z, 14, h + 12, 30, 0x9a6c86, LISO);
        farol(x + s * 135, CHAO + h + 10, z);
      }
      moveis.push((t) => {
        const c = x + Math.sin(t * vel + f) * 34;
        b.x = wx(c, z);
        b.z = wz(c, z);
        for (let i = 0; i < 2; i++) {
          const s = i ? 1 : -1;
          aplica(k[i], mov.makeTranslation(c + s * (7.5 + 43), CHAO + h / 2, z));
          aplica(l[i], mov.makeTranslation(c + s * 9, CHAO + h / 2, z));
        }
      });
    }

    /* roda-gigante na praia do leste */
    (function () {
      const x = 850,
        z = 740,
        R = 112,
        y = Math.max(8, alt(x, z)) + R + 22;
      for (const d of [-9, 9])
        tubo(
          brilho,
          Array.from({ length: 41 }, (_, i) => [x + d, y + Math.cos((i * Math.PI) / 20) * R, z + Math.sin((i * Math.PI) / 20) * R]),
          2.4,
          4,
          0xff9a3c,
        );
      registra(
        { t: 5, x, y, z, ux: 1, uy: 0, uz: 0, R, r: 11, tipo: "movel" },
        ...zona(x, y, z, 12, R + 12, R + 12),
      );
      area(x, y, z, 34, R + 20, R + 20);
      viga(x, y, z, 50, 12, 12, 0xff5a3c, LISO);
      for (const s of [-1, 1])
        for (const k of [-1, 1]) {
          const a = [x + s * 22, y, z],
            b = [x + s * 30, 0, z + k * 62];
          tubo(fixo, [a, b], 4, 5, 0xf2ede0);
          sCap(...a, ...b, 4, "estrutura");
        }
      const zn = zona(x, y, z, 14, R + 4, R + 4),
        raios = Array.from({ length: 6 }, () => movel(Dcx, "cx", 7, R * 2 - 4, 4, 0xe9f3f3, LISO, null, false)),
        solid = raios.slice(0, 3).map(() => {
          const o = { t: 1, x, y, z, a: 7, b: R - 2, c: 3, m: new Float32Array(9), tipo: "movel" };
          registra(o, ...zn);
          return o;
        }),
        COR = [0xff4a2c, 0xffb040, 0x20d0c0, 0xff4ab8],
        cab = Array.from({ length: 12 }, (_, i) => movel(Dcx, "cx", 17, 13, 13, COR[i % 4], LUZ, null, false)),
        luzes = Array.from({ length: 24 }, (_, i) => movel(Dcx, "cx", 26, 3, 3, COR[(i >> 1) % 4], LUZ, null, false));
      moveis.push((t) => {
        const a = (t * 0.22) % (Math.PI * 2);
        for (let i = 0; i < 3; i++)
          for (let l = 0; l < 2; l++) {
            const k = raios[i * 2 + l];
            k.o = l ? null : solid[i];
            mov.makeRotationX(a + (i * Math.PI) / 3).setPosition(x, y, z);
            if (!l) aplica(k, mov);
            else {
              // segundo aro de raios, só visual
              k.a = 2;
              mov.setPosition(x + 9, y, z);
              aplica(k, mov);
            }
          }
        for (let i = 0; i < 12; i++) {
          const b = a + (i * Math.PI) / 6;
          aplica(cab[i], mov.makeTranslation(x, y + Math.cos(b) * R - 9, z + Math.sin(b) * R));
        }
        for (let i = 0; i < 24; i++) {
          const b = a * 2 + (i * Math.PI) / 12;
          aplica(luzes[i], mov.makeRotationX(b).setPosition(x, y + Math.cos(b) * (R + 4), z + Math.sin(b) * (R + 4)));
        }
      });
    })();

    /* pedras flutuantes no nordeste */
    const pedras = [];
    for (let i = 0; i < 900 && pedras.length < 15; i++) {
      const x = sorte(1360, 640),
        z = sorte(-620, -1290),
        y = sorte(440, 130),
        r = sorte(62, 27);
      if (Math.hypot(x, z) > 1610 || (Math.abs(x - TX) < 130 + r && y < 250)) continue;
      if (alt(x, z) > y - r * 1.6) continue;
      if (pedras.some((p) => Math.hypot(p.x - x, (p.y - y) * 0.8, p.z - z) < p.r + r + 78)) continue;
      const o = { x, y, z, r, f: sorte(6.28), w: sorte(0.6, 0.3), g: sorte(6.28), vg: sorte(0.12, -0.12) };
      o.o = registra(
        { t: 4, x, y, z, a: r * 0.95, b: r * 0.78, tipo: "rocha" },
        ...zona(x, y, z, r, r * 1.2 + 14, r),
      );
      area(x, y - r * 0.2, z, r, r * 1.05 + 12, r);
      pedras.push(o);
    }
    const geoPedra = (function () {
      const c = coletor(),
        g = new T.IcosahedronGeometry(1, 2),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const k = 0.86 + 0.26 * H(Math.round(x * 9), Math.round(z * 9) + Math.round(y * 9) * 31);
        if (y > 0.25) y = 0.25 + (y - 0.25) * 0.28;
        else {
          const f = 1 + 0.55 * Math.max(0, -y) ** 1.6;
          y = (y * f - 0) * (0.9 + 0.2 * k);
          x *= k * (1 - 0.25 * Math.max(0, -y));
          z *= k * (1 - 0.25 * Math.max(0, -y));
        }
        p.setXYZ(i, x, y, z);
      }
      for (let i = 0; i < p.count; i += 3) {
        const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
        if (y > 0.2) cc.setHex(0x86b84e).offsetHSL(0, 0, (H(i, 1) - 0.5) * 0.08);
        else cc.setHex(y > -0.25 ? 0xf0a063 : y > -0.75 ? 0xd06a44 : 0x96446a).offsetHSL(0, 0, (H(i, 2) - 0.5) * 0.07);
        for (let j = 0; j < 3; j++) {
          c.p.push(p.getX(i + j), p.getY(i + j), p.getZ(i + j));
          c.c.push(cc.r, cc.g, cc.b);
        }
      }
      // cristais acesos embaixo
      const r = new T.BufferGeometry();
      r.setAttribute("position", new T.Float32BufferAttribute(c.p, 3));
      r.setAttribute("color", new T.Float32BufferAttribute(c.c, 3));
      return r;
    })();
    const mPedra = poe(new T.InstancedMesh(geoPedra, matE, pedras.length));
    moveis.push((t) => {
      for (let i = 0; i < pedras.length; i++) {
        const p = pedras[i],
          y = p.y + Math.sin(t * p.w + p.f) * 11;
        q4.setFromEuler(eu.set(0, p.g + t * p.vg, 0));
        mov.compose(vA.set(p.x, y, p.z), q4, vB.setScalar(p.r));
        mov.toArray(mPedra.instanceMatrix.array, i * 16);
        p.o.y = y - p.r * 0.32;
      }
      mPedra.instanceMatrix.needsUpdate = true;
    });

    /* ---------- árvores ---------- */
    const geoPalma = (function () {
      const c = coletor();
      tubo(
        c,
        [
          [0, 0, 0],
          [0.6, 9, 0],
          [2, 18, 0],
          [3.4, 25, 0],
        ],
        (i) => 1.15 - i * 0.18,
        5,
        0x9a6a4a,
      );
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.2,
          q = [Math.cos(a), Math.sin(a)],
          s = [-q[1], q[0]],
          l = i % 2 ? 11 : 13,
          P = [
            [0, 25, 0],
            [0.45, 27.5 + (i % 2) * 2, 2.1],
            [1, 21 + (i % 2) * 4, 0],
          ];
        const v = P.map(([k, y, w]) => [
          [3.4 + q[0] * l * k + s[0] * w, y - w * 0.4, q[1] * l * k + s[1] * w],
          [3.4 + q[0] * l * k - s[0] * w, y - w * 0.4, q[1] * l * k - s[1] * w],
          [3.4 + q[0] * l * k, y + 0.4, q[1] * l * k],
        ]);
        cc.setHex(i % 2 ? 0x4f9a4c : 0x2f7a4a);
        for (const t of [v[0][2], v[1][0], v[1][2], v[1][2], v[1][1], v[0][2], v[1][0], v[2][2], v[1][2], v[1][2], v[2][2], v[1][1]]) {
          c.p.push(...t);
          c.c.push(cc.r, cc.g, cc.b);
        }
      }
      return c;
    })();
    const geoArv = coletor();
    (function () {
      const t = (g, cor, x, y, z) => junta(geoArv, g.translate(x, y, z), cor);
      t(new T.CylinderGeometry(0.8, 1.2, 8, 5, 1, true), 0x7a4a3a, 0, 4, 0);
      t(new T.IcosahedronGeometry(6, 0), 0x3f8a4a, 0, 11, 0);
      t(new T.IcosahedronGeometry(4.4, 0), 0x74ad4c, 2.6, 15.5, 1);
    })();
    const matA = new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, shininess: 6, side: T.DoubleSide });
    function planta(col, l) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(col.p, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(col.c, 3));
      const m = new T.InstancedMesh(g, matA, l.length);
      l.forEach(([x, y, z, s, r], i) => {
        m4.compose(vA.set(x, y, z), q4.setFromEuler(eu.set(0, r, 0)), vB.setScalar(s));
        m.setMatrixAt(i, m4);
      });
      poe(m, true, false, false);
    }
    const palmas = [],
      arv = [];
    for (let z = 45; z < 1115; z += 33) {
      if (Math.abs(((z - 50) % 165) - 82.5) > 200) continue;
      for (const x of [-58, 58]) palmas.push([x, CHAO, z, sorte(1.15, 0.85), sorte(6.28)]);
    }
    for (let i = 0; i < 900 && palmas.length < 170; i++) {
      const x = sorte(1500, -1500),
        z = sorte(1500, -500),
        h = alt(x, z);
      if (h > 3 && h < 13 && !(Math.abs(x) < 530 && z > 20 && z < 1130) && Math.abs(x - TX) > 90)
        palmas.push([x, h - 0.6, z, sorte(1.25, 0.8), sorte(6.28)]);
    }
    for (let i = 0; i < 2600 && arv.length < 300; i++) {
      const x = sorte(1400, -1300),
        z = sorte(1300, -1420),
        h = alt(x, z);
      if (h < 17 || PL[tri + 1] < 0.86 || Math.abs(x) < 540 && z > 0) continue;
      if (cela(x, z)?.some((o) => x > o.lim[0] - 8 && x < o.lim[2] + 8 && z > o.lim[1] - 8 && z < o.lim[3] + 8 && o.y0 < h + 20)) continue;
      arv.push([x, h - 1, z, sorte(1.7, 0.8), sorte(6.28)]);
    }
    planta(geoPalma, palmas);
    planta(geoArv, arv);

    /* ---------- carros: andam no shader, sem custo no processador ---------- */
    (function () {
      const c = coletor(),
        cx = (a, b, d, x, y, z, cor) => junta(c, new T.BoxGeometry(a, b, d).translate(x, y, z), cor);
      cx(4.2, 2, 9, 0, 1.6, 0, 0x2a2438);
      cx(3.6, 1.6, 4.4, 0, 3.2, 0.6, 0x171522);
      const nl = c.p.length / 3;
      cx(4.4, 1.1, 0.8, 0, 1.8, -4.7, 0xfff0c0);
      cx(4.4, 1, 0.8, 0, 1.9, 4.7, 0xff2a1c);
      const g = new T.InstancedBufferGeometry(),
        n = c.p.length / 3;
      g.setAttribute("position", new T.Float32BufferAttribute(c.p, 3));
      g.setAttribute("color", new T.Float32BufferAttribute(c.c, 3));
      g.setAttribute("acesa", new T.Float32BufferAttribute(Array.from({ length: n }, (_, i) => (i >= nl ? 1 : 0)), 1));
      const de = [],
        ate = [],
        k = [];
      const via = (x0, y, z0, x1, z1, n, v) => {
        const L = Math.hypot(x1 - x0, z1 - z0);
        for (let i = 0; i < n; i++) {
          de.push(x0, y, z0);
          ate.push(x1, y, z1);
          // voltas inteiras a cada 120 s, pra não perder precisão
          k.push((i + sorte(0.7)) / n, Math.max(1, Math.round((v * sorte(1.15, 0.9) * 120) / L)));
        }
      };
      for (const [x, v] of [[11, 46], [29, 36]]) {
        via(x, CHAO, 1110, x, 40, 16, v);
        via(-x, CHAO, 40, -x, 1110, 16, v);
      }
      for (const x of [205, 375])
        for (const s of [-1, 1]) {
          via(s * x + 9, CHAO, 1110, s * x + 9, 40, 9, 30);
          via(s * x - 9, CHAO, 40, s * x - 9, 1110, 9, 30);
        }
      for (const z of [957.5, 627.5, 297.5]) {
        via(-515, CHAO, z + 8, 515, z + 8, 8, 28);
        via(515, CHAO, z - 8, -515, z - 8, 8, 28);
      }
      via(-650, PY + 3.4, PZ0 + 8, 650, PZ0 + 8, 13, 42);
      via(650, PY + 3.4, PZ0 - 8, -650, PZ0 - 8, 13, 42);
      g.setAttribute("de", new T.InstancedBufferAttribute(new Float32Array(de), 3));
      g.setAttribute("ate", new T.InstancedBufferAttribute(new Float32Array(ate), 3));
      g.setAttribute("k", new T.InstancedBufferAttribute(new Float32Array(k), 2));
      g.instanceCount = k.length / 2;
      const m = new T.MeshBasicMaterial({ vertexColors: true });
      m.onBeforeCompile = (s) => {
        s.uniforms.uT = uT;
        s.vertexShader = s.vertexShader
          .replace("#include <common>", "#include <common>\nattribute vec3 de,ate;attribute vec2 k;attribute float acesa;uniform float uT;")
          .replace(
            "#include <begin_vertex>",
            "vec3 rumo=normalize(ate-de);vec3 lad=vec3(-rumo.z,0.,rumo.x);float an=fract(k.x+k.y*uT/120.);vec3 transformed=mix(de,ate,an)+(lad*position.x-rumo*position.z)+vec3(0.,position.y,0.);",
          )
          .replace("#include <color_vertex>", "#include <color_vertex>\nvColor*=1.+acesa*.9;");
      };
      poe(new T.Mesh(g, m), false);
    })();

    /* ---------- entrega das malhas ---------- */
    entrega(fixo, matE, true);
    entrega(pedra, matT, true);
    entrega(brilho, matB, true).castShadow = false;
    const gCx = () => new T.BoxGeometry(1, 1, 1),
      gCil = () => new T.CylinderGeometry(0.5, 0.5, 1, 14, 1),
      gPt = () => {
        // caixa afinada em cima
        const g = new T.CylinderGeometry(0.21, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed();
        g.computeVertexNormals();
        return g;
      };
    malhaInst(gCx(), matCx, Lcx);
    malhaInst(gCil(), matCil, Lcil);
    malhaInst(gPt(), matCx, Lpt);
    mats.cx = malhaInst(gCx(), matCx, Dcx);
    mats.pt = malhaInst(gPt(), matCx, Dpt);
    mats.anel = malhaInst(new T.TorusGeometry(1, 0.12, 8, 44), matCx, Danel);
    raiz.updateMatrixWorld(true);

    /* ---------- consultas (coordenadas do mundo) ---------- */
    const res = { nx: 0, ny: 0, nz: 0, prof: 0, tipo: "" };
    let gx = 0,
      gy = 0,
      gz = 0,
      gp = 0,
      gt = "";
    function chaoToca(px, py, pz, x, z, r) {
      const h = alt(x, z);
      if (tri < 0 || py - h > r * 1.5) return;
      const nx = PL[tri],
        ny = PL[tri + 1],
        nz = PL[tri + 2],
        d = (px - x) * nx + (py - h) * ny + (pz - z) * nz;
      if ((x !== px || z !== pz) && h < py - r * 0.6) return;
      if (r - d > gp) {
        gp = r - d;
        gx = nx;
        gy = ny;
        gz = nz;
        gt = "chao";
      }
    }
    function toca(x, y, z, r) {
      gp = 0;
      if (!noTunel(x, y, z)) {
        chaoToca(x, y, z, x, z, r);
        chaoToca(x, y, z, x + r, z, r);
        chaoToca(x, y, z, x - r, z, r);
        chaoToca(x, y, z, x, z + r, r);
        chaoToca(x, y, z, x, z - r, r);
      }
      const l = cela(x, z);
      if (l)
        for (let i = 0; i < l.length; i++) {
          const o = l[i];
          if (y + r < o.y0 || y - r > o.y1) continue;
          const d = dist(o, x, y, z);
          if (r - d > gp) {
            gp = r - d;
            gx = ex;
            gy = ey;
            gz = ez;
            gt = o.tipo;
          }
        }
      return gp > 0;
    }
    function colide(p, r) {
      const x = lx(p.x, p.z),
        z = lz(p.x, p.z);
      if (!toca(x, p.y, z, r)) return null;
      // direção sempre válida, mesmo com o centro bem no eixo de uma peça
      const q = gx * gx + gy * gy + gz * gz;
      if (!(q > 0.25 && q < 4)) {
        gx = gz = 0;
        gy = 1;
      }
      res.nx = wx(gx, gz);
      res.ny = gy;
      res.nz = wz(gx, gz);
      res.prof = gp;
      res.tipo = gt;
      return res;
    }
    // menor distância até uma peça, limitada a ALC
    function perto(x, y, z) {
      const l = cela(x, z);
      let m = ALC;
      if (l)
        for (let i = 0; i < l.length; i++) {
          const o = l[i];
          if (y + m < o.y0 || y - m > o.y1) continue;
          const d = dist(o, x, y, z);
          if (d < m) m = d;
        }
      return m;
    }
    const enterrado = (x, y, z) => y < alt(x, z) && !noTunel(x, y, z);
    function bloqueia(a, b) {
      const x = lx(a.x, a.z),
        z = lz(a.x, a.z),
        dx = lx(b.x, b.z) - x,
        dz = lz(b.x, b.z) - z,
        dy = b.y - a.y,
        L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
      const n = Math.ceil(L / 24);
      for (let i = 1; i <= n; i++) if (enterrado(x + (dx * i) / n, a.y + (dy * i) / n, z + (dz * i) / n)) return true;
      // anda pela linha em passos do tamanho da folga
      for (let t = 0, k = 0; k < 60; k++) {
        const f = t / L,
          d = perto(x + dx * f, a.y + dy * f, z + dz * f);
        if (d <= 0.4) return true;
        if (t >= L) return false;
        t = Math.min(L, t + Math.max(d, 1));
      }
      return false;
    }
    function topo(wX, wZ) {
      const x = lx(wX, wZ),
        z = lz(wX, wZ),
        l = cela(x, z);
      let h = Math.max(0, alt(x, z));
      if (l) for (const o of l) if (o.t === 7) {
        if (Math.abs(z - SZ) < SE && x > SX0 && x < SX1) h = Math.max(h, sy(x) + SE + 4);
      } else if (o.y1 > h && x > o.lim[0] && x < o.lim[2] && z > o.lim[1] && z < o.lim[3]) h = o.y1;
      return h;
    }

    /* ---------- pontos de voo, partidas, itens e anéis ---------- */
    const mundo = (o) => {
      const { x, z } = o;
      o.x = wx(x, z);
      o.z = wz(x, z);
      return o;
    };
    // robôs planejam rota longe das coisas que se mexem
    const naVarredura = (x, y, z, r) => {
      for (const v of varre)
        if (x > v[0] - r && x < v[3] + r && y > v[1] - r && y < v[4] + r && z > v[2] - r && z < v[5] + r) return true;
      return false;
    };
    const cz = (z) => curva(z);
    const nos = [
      // avenida, por cima do portão e do anel
      [0, 130, 1420], [0, 185, 1180], [0, 192, 957], [0, 190, 792], [0, 180, 627], [0, 185, 462], [0, 185, 297], [0, 150, 60],
      // baía: por baixo e por cima da ponte
      [0, 45, -110], [0, 45, -340], [0, 170, -225], [-150, 45, -330], [-450, 60, -400], [500, 60, -390], [-430, 160, -20], [160, 140, -40],
      [0, 210, -400], [-260, 330, -80], [260, 330, -80],
      // tubo submerso e furo da montanha
      [500, 90, SZ], [410, 58, SZ],
      ...[310, 210, 110, 10, -110, -230, -340, -440, -550].map((x) => [x, sy(x), SZ]),
      [-650, 62, SZ], [-790, FY0, SZ], [-880, FY0, SZ], [-990, 95, SZ], [-1070, 130, -170], [-1080, 130, -20],
      // cânion
      [0, 80, -470], [cz(-580), 72, -580], [cz(-690), 80, -700], [cz(-790), 135, -790], [cz(-880), 245, -890],
      [cz(-985), 262, -985], [cz(-1080), 220, -1090], [cz(-1160), 90, -1160], [cz(-1235), 135, -1235], [cz(-1330), 178, -1330], [0, 130, -1430], [0, 110, -1580],
      // por cima da chapada
      [-330, 440, -1000], [330, 440, -900], [0, 460, -700], [0, 330, -420],
      // ruas laterais da cidade
      [205, 110, 1160], [205, 128, 957], [205, 128, 627], [205, 128, 297], [205, 100, 60],
      [-205, 110, 1160], [-205, 128, 957], [-205, 128, 627], [-205, 128, 297], [-205, 100, 60],
      [-540, 190, 1160], [560, 130, 1150], [600, 130, 560], [620, 175, 60],
      // leste: túnel e montanha
      [TX, 150, 540], [TX, 78, 330], [TX, 78, 190], [TX, 78, 20], [TX, 78, -150], [TX, 78, -320], [TX, 78, -500], [TX, 80, -640],
      [620, 170, -330], [800, 150, -570], [1000, 540, 60], [760, 480, 240], [1480, 160, -150], [1420, 130, 420], [1100, 130, 980], [1280, 140, -560],
      // nordeste, por baixo das pedras
      [TX, 90, -860], [TX, 100, -1120], [830, 110, -1330], [350, 120, -1580],
      // oeste
      [LAG, 150, 420], [-1010, 210, 620], [-1230, 150, 850], [-1000, 260, 1210], [-1080, 150, 250], [-1090, 130, -420], 
      [-690, 190, 60], [-870, 330, -120], [-800, 110, -400], [-1230, 130, -760], [-900, 120, -860], [-820, 160, -1230], [-560, 160, 180],
      [-600, 300, 620], [-400, 330, -430],
    ].map(([x, y, z]) => ({ x, y, z, ligs: [] }));
    const limpo = (a, b, r) => {
      const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z),
        n = Math.ceil(L / 9);
      for (let i = 0; i <= n; i++) {
        const t = i / n,
          x = lerp(a.x, b.x, t),
          y = lerp(a.y, b.y, t),
          z = lerp(a.z, b.z, t);
        if (toca(x, y, z, r) || naVarredura(x, y, z, 18)) return false;
      }
      return true;
    };
    for (const f of moveis) f(0);
    for (let i = 0; i < nos.length; i++)
      for (let j = i + 1; j < nos.length; j++) {
        const a = nos[i],
          b = nos[j],
          d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
        // inclinação que um caça consegue subir
        if (d > 640 || Math.abs(a.y - b.y) > 0.66 * d || !limpo(a, b, 17)) continue;
        a.ligs.push(j);
        b.ligs.push(i);
      }
    const livre = nos.map(mundo);
    const partidas = [
      [0, 118, 1570, 0],
      [TX, 84, -1090, Math.PI],
      [-1240, 135, 960, 0],
      [-40, 455, -1500, Math.PI],
      [1080, 135, 1190, Math.PI / 2],
    ].map(([x, y, z, yaw]) => mundo({ x, y, z, yaw: yaw + GIRO }));
    const itens = [
      [TX, 60, -150, "vida"],
      [0, 92, 792, "turbo"],
      [0, 40, PZ0, "missil"],
      [curva(-1185), 60, -1185, "vida"],
      [curva(-820), 140, -820, "missil"],
      [LAG, 90, -12, "missil"],
      [850, 190, 700, "turbo"],
      [-120, SB, SZ, "vida"],
      [0, 325, -60, "missil"],
      [FX0, FY0, SZ, "turbo"],
      [0, 225, 215, "missil"],
      [-205, 45, 710, "vida"],
      [375, 40, 462, "turbo"],
      [1130, 330, -960, "vida"],
    ].map(([x, y, z, tipo]) => mundo({ x, y, z, tipo }));
    const inclina = (z) => {
      const d = (curva(z + 4) - curva(z - 4)) / 8,
        l = Math.hypot(d, 1);
      return [d / l, 0, 1 / l];
    };
    const aneis = [
      [0, 62, 560, 0, 0, 1, 34],
      [0, 60, 130, 0, 0, 1, 36],
      [TX, 78, 60, 0, 0, 1, 40],
      [curva(-740), 95, -740, ...inclina(-740), 36],
      [curva(-1100), 90, -1100, ...inclina(-1100), 36],
      [LAG, 105, -345, 0, 0, 1, 34],
      [600, 120, 300, 0, 0, 1, 36],
      [SX1 - 30, sy(SX1 - 30), SZ, 1, 0, 0, 36],
      [SX0 - 90, 60, SZ, 1, 0, 0, 38],
      [0, 205, -330, 0, 0, 1, 36],
      [TX, 120, -900, 0, 0, 1, 36],
    ].map(([x, y, z, nx, ny, nz, r]) => mundo({ x, y, z, nx: wx(nx, nz), ny, nz: wz(nx, nz), r }));
    for (const b of brechas) {
      const { nx, nz } = b;
      b.nx = wx(nx, nz);
      b.nz = wz(nx, nz);
    }
    for (const b of brechas.slice(0, 5)) mundo(b); // as duas últimas andam e já saem convertidas

    /* ---------- minimapa ---------- */
    const mini = document.createElement("canvas");
    mini.width = mini.height = 256;
    (function () {
      const g = mini.getContext("2d"),
        im = g.createImageData(256, 256),
        e = (RAIO * 2) / 256;
      for (let j = 0, k = 0; j < 256; j++)
        for (let i = 0; i < 256; i++, k += 4) {
          const X0 = (i + 0.5) * e - RAIO,
            Z0 = (j + 0.5) * e - RAIO,
            x = lx(X0, Z0),
            z = lz(X0, Z0),
            h = alt(x, z),
            s = tri >= 0 ? PL[tri + 1] : 1;
          let c;
          if (h < 0) c = [24, 104, 124];
          else if (h < 13) c = [236, 200, 146];
          else if (z < -480 && Math.abs(x) < 780) c = h < 100 ? [150, 74, 60] : [214, 138, 86];
          else if (h > 150) c = [176, 104, 80];
          else c = [116, 160, 84];
          const f = h < 0 ? 1 : 0.62 + 0.38 * s;
          im.data[k] = c[0] * f;
          im.data[k + 1] = c[1] * f;
          im.data[k + 2] = c[2] * f;
          im.data[k + 3] = 255;
        }
      g.putImageData(im, 0, 0);
      // daqui em diante desenha em coordenadas locais
      g.translate(128, 128);
      g.scale(1 / e, 1 / e);
      g.rotate(-GIRO);
      const r = (c, x, z, a, b) => {
        g.fillStyle = c;
        g.fillRect(x - a, z - b, a * 2, b * 2);
      };
      r("#5a4a5e", 0, 575, 520, 540);
      r("#ffd08a", 0, 575, 30, 540);
      for (const o of pecas)
        if (o.tipo === "predio" && o.t === 0 && !o.casa) r(o.y1 > 220 ? "#fff0dc" : "#b9a3b5", o.x, o.z, o.a, o.c);
      r("#ff7a4a", 0, PZ0, 650, 14);
      g.setLineDash([40, 26]);
      g.lineWidth = 34;
      g.strokeStyle = "#ffb347";
      g.beginPath();
      g.moveTo(TX, TZ0);
      g.lineTo(TX, TZ1);
      g.stroke();
      g.setLineDash([]);
      g.lineWidth = 16;
      g.strokeStyle = "#ff5a3c";
      for (const [x, z] of [[LAG, 165], [LAG, 55], [LAG, -80], [LAG, -215], [LAG, -345], [-790, 440], [-770, 770], [-905, 1080], [850, 740], [-930, -560], [0, -60], [FX, FZ]]) {
        g.beginPath();
        g.arc(x, z, 34, 0, 7);
        g.stroke();
      }
      g.lineWidth = 40;
      g.strokeStyle = "#35d6e8";
      g.beginPath();
      g.moveTo(SX0, SZ);
      g.lineTo(SX1, SZ);
      g.stroke();
      r("#d68a56", FX0, SZ, 80, 160);
      r("#4a2a2a", FX0, SZ, 80, 34);
      for (const [x, z, v] of [[205, 545, 0], [-205, 380, 0], [curva(-1330), -1330, 0], [-300, -335, 1], [390, -335, 1], [LAG, -470, 0], [555, 50, 0]])
        r("#a8ff30", x, z, v ? 14 : 34, v ? 34 : 14);
      for (const p of pedras) {
        g.fillStyle = "#c9875a";
        g.beginPath();
        g.arc(p.x, p.z, p.r, 0, 7);
        g.fill();
      }
    })();

    function atualizar(dt, tempo) {
      uT.value = tempo % 120;
      for (let i = 0; i < moveis.length; i++) moveis[i](tempo);
      mats.cx.instanceMatrix.needsUpdate = true;
      mats.pt.instanceMatrix.needsUpdate = true;
      mats.anel.instanceMatrix.needsUpdate = true;
    }
    atualizar(0, 0);

    return {
      ativar(v) {
        raiz.visible = !!v;
      },
      altura: (x, z) => alt(lx(x, z), lz(x, z)),
      colide,
      bloqueia,
      topo,
      livre,
      partidas,
      itens,
      aneis,
      limites: { r: RAIO, teto: TETO },
      atualizar,
      mini,
      brechas,
      // dentro do ar do tubo de vidro (onde pode voar abaixo do mar)
      submerso: (p) => submersoL(lx(p.x, p.z), p.y, lz(p.x, p.z)),
      raiz,
      // só pra teste
      _t: { wx, wz, lx, lz, curva, pecas, varre, GIRO, pedras, sy, SX0, SX1, SZ, FX0, FY0, LAG },
    };
  },
};
