/* O jumbo do Barão Dourado (personagem inventado) atravessa toda partida com 5 caças de escolta.
   Atirou nele ou na escolta? Os cinco largam a formação e vêm atrás de quem atirou.
   O caminho do jumbo só depende do relógio da partida, então é igual em todos os aparelhos. */
window.Barao = {
  jumbo(T) {
    const g = new T.Group(),
      lixo = [],
      mat = (o) => {
        const m = new T.MeshStandardMaterial({ metalness: 0.35, roughness: 0.42, ...o });
        lixo.push(m);
        return m;
      };
    /* pintura: creme em cima, faixa dourada, barriga roxa, janelas e o nome */
    const cv = document.createElement("canvas");
    cv.width = 2048;
    cv.height = 512;
    const h = cv.getContext("2d");
    h.fillStyle = "#f5efdf";
    h.fillRect(0, 0, 2048, 512);
    for (const lado of [0, 1]) {
      const y0 = lado * 256,
        Y = (v) => (lado ? y0 + 256 - v : y0 + v); // v=0 no topo do avião, 256 na barriga
      const faixa = (a, b, c) => {
        h.fillStyle = c;
        h.fillRect(0, Math.min(Y(a), Y(b)), 2048, Math.abs(b - a));
      };
      faixa(176, 256, "#4b1f8f");
      faixa(152, 176, "#e9b32a");
      faixa(148, 152, "#8a5b10");
      h.fillStyle = "#1c2430";
      for (let x = 250; x < 1840; x += 21) h.fillRect(x, Math.min(Y(122), Y(136)), 10, 14);
      for (let x = 210; x < 860; x += 21) h.fillRect(x, Math.min(Y(74), Y(86)), 10, 12);
      h.save();
      h.translate(1270, Y(90));
      h.scale(lado ? 1 : -1, lado ? -1 : 1);
      h.fillStyle = "#c98f12";
      h.font = 'italic 900 62px "Titulo","Saira Condensed",sans-serif';
      h.textAlign = "center";
      h.textBaseline = "middle";
      h.fillText("BARÃO DOURADO", 0, 0);
      h.restore();
    }
    const tx = new T.CanvasTexture(cv);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 4;
    lixo.push(tx);
    const casco = mat({ map: tx }),
      ouro = mat({ color: 0xe9b32a, metalness: 0.7, roughness: 0.3 }),
      roxo = mat({ color: 0x4b1f8f }),
      cinza = mat({ color: 0xc9ccd2 }),
      preto = mat({ color: 0x14181f, roughness: 0.2 });
    const poe = (geo, m, x = 0, y = 0, z = 0) => {
      const o = new T.Mesh(geo, m);
      lixo.push(geo);
      o.position.set(x, y, z);
      g.add(o);
      return o;
    };
    /* fuselagem: anéis do nariz (-z) à cauda (+z) */
    const AN = [[-50, 0.2, -1.2], [-49, 1.7, -1], [-46.5, 3.2, -0.6], [-42, 4.7, -0.1], [-35, 5.7, 0.15], [-24, 6, 0], [22, 6, 0], [32, 5.2, 0.6], [41, 3.6, 1.7], [48, 1.8, 2.8], [51, 0.5, 3.3]],
      N = 28,
      pos = [],
      uv = [],
      idx = [];
    AN.forEach(([z, r, y], i) => {
      const corcova = Math.max(0, Math.min(1, (z + 46) / 8)) * Math.max(0, Math.min(1, (-6 - z) / 14));
      for (let j = 0; j <= N; j++) {
        const a = (j / N) * Math.PI * 2, // 0 = topo, vai pela direita
          c = Math.cos(a);
        pos.push(Math.sin(a) * r, y + c * r * (c > 0 ? 1 + 0.36 * corcova : 1), z);
        const d = j / N;
        uv.push((z + 50) / 101, d <= 0.5 ? 1 - d : 1 - d);
        if (i && j) {
          const k = i * (N + 1) + j;
          idx.push(k - N - 2, k - N - 1, k - 1, k - 1, k - N - 1, k);
        }
      }
    });
    const gf = new T.BufferGeometry();
    gf.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    gf.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    gf.setIndex(idx);
    gf.computeVertexNormals();
    casco.side = T.DoubleSide;
    poe(gf, casco);
    /* para-brisa */
    const vi = poe(new T.SphereGeometry(3.1, 16, 8, 0, 6.3, 0, 1.1), preto, 0, 2.3, -43.4);
    vi.scale.set(1.05, 0.9, 1.1);
    /* asas, cauda: placas com espessura */
    const asa = (pts, esp, m) => {
      const s = new T.Shape(pts.map((p) => new T.Vector2(p[0], p[1]))),
        e = new T.ExtrudeGeometry(s, { depth: esp, bevelEnabled: true, bevelSize: esp * 0.4, bevelThickness: esp * 0.35, bevelSegments: 1 });
      return e;
    };
    for (const l of [-1, 1]) {
      const a = poe(asa([[0, -16], [l * 46, 14], [l * 47, 19], [l * 18, 10], [0, 11]], 0.9), cinza, l * 3, -2.4, 0);
      a.rotation.set(Math.PI / 2, 0, 0);
      a.rotation.y = l * 0.1;
      const w = poe(asa([[0, 0], [4, 7], [5, 7], [4.4, 0]], 0.3), ouro, l * 49.4, 2.1, 14);
      w.rotation.y = -Math.PI / 2;
      const e = poe(asa([[0, 36], [l * 17, 47], [l * 17, 50], [0, 46]], 0.5), roxo, 0, 3.4, 0);
      e.rotation.x = Math.PI / 2;
      for (const [x, z] of [[17, -4], [31, 5]]) {
        const yy = -2.4 + (x - 3) * 0.1;
        const t = poe(new T.CylinderGeometry(2.3, 1.7, 8.5, 18), ouro, l * x, yy - 3.3, z);
        t.rotation.x = -Math.PI / 2;
        const f = poe(new T.CylinderGeometry(1.95, 1.95, 0.5, 18), preto, l * x, yy - 3.3, z - 4.2);
        f.rotation.x = Math.PI / 2;
        poe(new T.BoxGeometry(0.5, 2.2, 5), cinza, l * x, yy - 1.2, z + 1.6);
      }
    }
    const lem = poe(asa([[0, 0], [11, 17], [16.5, 17], [15, 0]], 0.7), roxo, 0.35, 5, 34);
    lem.rotation.y = -Math.PI / 2;
    /* coroa no leme */
    const co = new T.Shape([[0, 0], [0, 4], [1.5, 2.2], [3, 5], [4.5, 2.2], [6, 4], [6, 0]].map((p) => new T.Vector2(...p))),
      gc = new T.ExtrudeGeometry(co, { depth: 1.5, bevelEnabled: false });
    const cr = poe(gc, ouro, 0.75, 11, 42.6);
    cr.rotation.y = -Math.PI / 2;
    g.rotation.order = "YXZ";
    g.traverse((m) => m.isMesh && ((m.castShadow = false), m.layers.enable(3)));
    return { g, liberar: () => lixo.forEach((x) => x.dispose()) };
  },

  /* o: { altura, colide?, limite, teto, centro, semente, dif, alvo(), tiro(e,dir), missil(e), caiu(e,mis), jumboCaiu(meu), jato(i) } */
  criar(X, o) {
    const { T, S, clamp, lerp, rnd, wrapA, dirOf } = X,
      V = () => new T.Vector3(),
      a = V(),
      b = V(),
      c = V(),
      u = V(),
      VEL = 88,
      FORMA = [[-62, 10, 26], [62, 10, 26], [-98, 18, 74], [98, 18, 74], [0, 30, 98]];
    let k = Math.abs(Math.floor(o.semente * 10)) % 2147483647 || 7;
    const sorte = () => (k = (k * 48271) % 2147483647) / 2147483647;
    sorte();
    const ang = sorte() * 6.283,
      lado = (sorte() - 0.5) * o.limite * 0.35,
      meio = Math.min(o.limite, 2500) + 250,
      dur = (meio * 2) / VEL,
      dx = -Math.sin(ang),
      dz = -Math.cos(ang),
      cx = o.centro.x - dz * lado,
      cz = o.centro.z + dx * lado;
    let alt = 0;
    for (let s = -meio; s <= meio; s += 60) for (const l of [-50, 0, 50]) alt = Math.max(alt, o.altura(cx + dx * s - dz * l, cz + dz * s + dx * l) || 0);
    alt = clamp(alt + 130, 330, Math.max(340, (o.teto || 2000) - 90));
    let m = null,
      modo = "forma", // forma, caca (atrás de mim), volta
      tc = 0,
      avisou = false,
      visto = false,
      fogoT = 0,
      caindo = 0,
      acabou = false,
      remoto = null,
      viuCena = false,
      sumico = 0, // 0 a 1: quanto falta pra eles te perderem
      escondido = false,
      olhaT = 0,
      cego = 0,
      prazo = 0, // contagem até a escolta abrir fogo
      filaT = -1;
    const PRAZO = 10;
    const ultimo = V();
    const jumbo = { id: "xb", com: true, g: null, nome: "Barão Dourado", p: V(), d: new T.Vector3(dx, 0, dz), sp: VEL, hp: 420, max: 420, r: 30, vivo: false, dist: 1e4, ang: 9, yaw: ang, pitch: 0, roll: 0, k: 0, dm: 0 },
      esc = [];
    const vaga = (i, v) => {
      const [x, y, z] = FORMA[i];
      return v.set(jumbo.p.x - dz * x - dx * z, jumbo.p.y + y, jumbo.p.z + dx * x - dz * z);
    };
    function liberar() {
      if (m) {
        S.remove(m.g);
        m.liberar();
        m = null;
      }
      for (const e of esc) {
        S.remove(e.g);
        e.c.liberar?.();
      }
      esc.length = 0;
      jumbo.vivo = false;
    }
    function provoca() {
      if (modo === "caca" || remoto || !esc.some((e) => e.vivo)) return;
      if (modo === "cena") return;
      /* na primeira vez da partida tem a cena de cinema; ela mesma solta a escolta */
      if (!viuCena && o.cena) {
        viuCena = true;
        modo = "cena";
        return o.cena();
      }
      ataca();
    }
    function ataca() {
      if (modo === "caca") return;
      modo = "caca";
      tc = sumico = 0;
      prazo = PRAZO;
      X.bazuca?.premium?.(true);
      fogoT = PRAZO + 1;
      o.comecou?.();
      if (!api.pausa) X.feed("Liga o turbo e sobe! A escolta vem atrás!");
      for (let i = 0; i < 4; i++) setTimeout(() => X.beep(i % 2 ? 620 : 880, 0.16, 0.2), i * 190);
    }
    /* a caçada só acaba de três jeitos: tu some da vista deles, derruba os cinco ou cai */
    function acabaCaca(txt) {
      modo = "volta";
      escondido = false;
      sumico = prazo = 0;
      X.bazuca?.premium?.(false);
      o.terminou?.();
      if (txt) X.feed(txt);
    }
    function derruba(meu) {
      if (!jumbo.vivo) return;
      jumbo.vivo = false;
      jumbo.hp = 0;
      caindo = 0.001;
      o.jumboCaiu(meu);
    }
    function leva(e, v, mis = 0) {
      if (!e.vivo) return;
      provoca();
      if (e !== jumbo && remoto) return;
      e.hp -= v;
      if (e.hp > 0) return;
      if (e === jumbo) return derruba(true);
      e.hp = 0;
      e.vivo = false;
      e.g.visible = false;
      o.caiu(e, mis);
      if (!esc.some((q) => q.vivo)) {
        if (modo === "caca") acabaCaca();
        o.escoltaCaiu?.();
      }
    }
    /* distância do ponto ao eixo do jumbo, contando asas: usada por tiro, míssil e trombada */
    function noJumbo(p, folga = 0) {
      if (!jumbo.vivo) return false;
      u.subVectors(p, jumbo.p);
      const s = u.dot(jumbo.d);
      if (s < -54 || s > 54) return false;
      u.addScaledVector(jumbo.d, -s);
      if (u.length() < 7.5 + folga) return true;
      return Math.abs(u.y + 2) < 3 + folga && Math.abs(s) < 17 && Math.hypot(u.x, u.z) < 48;
    }
    /* bala minha: true se acertou alguém do comboio */
    function bala(p0, p1, forca) {
      for (let i = 0; i <= 3; i++)
        if (noJumbo(c.lerpVectors(p0, p1, i / 3), 1)) {
          X.puff(c.x, c.y, c.z, 0, 0, 0, 0.16, 15, 5, 1, 0.7, 0.35, 0.9, 1);
          leva(jumbo, forca);
          return true;
        }
      for (const e of esc) {
        if (!e.vivo) continue;
        a.subVectors(p1, p0);
        b.subVectors(e.p, p0);
        const t = clamp(b.dot(a) / (a.lengthSq() || 1), 0, 1);
        if (b.addScaledVector(a, -t).lengthSq() > 15 * 15) continue;
        X.puff(e.p.x, e.p.y, e.p.z, 0, 0, 0, 0.16, 15, 5, 1, 0.7, 0.35, 0.9, 1);
        leva(e, forca);
        return true;
      }
      return false;
    }
    /* Bazuca Premium: os cinco chegam em formação, em cima do piloto pendurado no ar */
    const FILA = [[0, 0], [-30, 9], [30, 7], [-58, 20], [58, 18]];
    function fila(e, i, dt) {
      const z = X.P.baz,
        d = Math.max(80, 215 - filaT * 30) + (i > 2 ? 45 : i ? 22 : 0);
      a.copy(z.p).addScaledVector(z.f, -d).addScaledVector(z.l, FILA[i][0] * (1 + d / 900));
      a.y += FILA[i][1] - 6 + Math.sin(filaT * 2 + i * 2) * 2.5;
      a.y = Math.max(a.y, Math.max(0, o.altura(a.x, a.z)) + 20);
      e.p.lerp(a, filaT < 0.05 ? 1 : 1 - Math.exp(-dt * 9));
      e.yaw = Math.atan2(-z.f.x, -z.f.z);
      e.pitch = 0;
      e.roll = Math.sin(filaT * 1.7 + i * 1.9) * 0.3;
      dirOf(e.yaw, 0, e.d);
      e.sp = 60;
      /* balas passando raspando no piloto, sem acertar */
      if ((e.gun -= dt) <= 0) {
        e.gun = rnd(0.5, 0.18);
        c.copy(e.p).addScaledVector(e.d, 11);
        for (let k = 0; k < 4; k++) X.puff(c.x, c.y, c.z, e.d.x * (260 + k * 9) + rnd(16, -16), rnd(22, 6), e.d.z * (260 + k * 9) + rnd(16, -16), 1, 1.2, 0.8, 1, 0.55, 0.15, 1, 1);
      }
    }
    function persegue(e, i, dt) {
      const al = o.alvo(),
        D = o.dif;
      if (filaT >= 0) return fila(e, i, dt);
      e.foge -= dt;
      /* escondido: eles procuram por cima de onde te viram por último */
      a.copy(escondido ? ultimo : al.p).sub(e.p);
      if (escondido) a.y += 130;
      const l = a.length();
      if (prazo > 0) {
        /* na contagem eles só colam atrás, em formação */
        a.addScaledVector(al.d, -190 - Math.abs(FILA[i][0])).add(b.set(-al.d.z * FILA[i][0] * 1.3, FILA[i][1], al.d.x * FILA[i][0] * 1.3));
        e.foge = 0;
      } else if (l < 125 && e.foge <= 0) e.foge = rnd(2.8, 1.5);
      if (e.foge > 0) a.copy(e.d).add(b.set(0, 0.12, 0));
      else if (prazo <= 0) a.addScaledVector(al.d, (al.sp * l) / 900).add(b.set(Math.sin(i * 1.26) * l * 0.05, 0, Math.cos(i * 1.26) * l * 0.05));
      a.normalize();
      for (const q of esc)
        if (q !== e && q.vivo) {
          b.subVectors(e.p, q.p);
          const s = b.length();
          if (s < 60) a.addScaledVector(b, (1.2 * (1 - s / 60)) / (s || 1));
        }
      if (jumbo.vivo && noJumbo(c.copy(e.p).addScaledVector(e.d, 90), 25)) a.y += 1.2;
      const h = o.colide?.(c.copy(e.p).addScaledVector(e.d, 85), 20);
      if (h) a.set(a.x + h.nx * 1.6, a.y + h.ny * 1.6, a.z + h.nz * 1.6);
      const piso = Math.max(0, o.altura(e.p.x + e.d.x * 150, e.p.z + e.d.z * 150));
      if (e.p.y < piso + 45) a.y = Math.max(a.y, 0.55);
      a.normalize();
      const giro = 1.3 * D.giro,
        dy = wrapA(Math.atan2(-a.x, -a.z) - e.yaw);
      e.yaw += clamp(dy, -giro * dt, giro * dt);
      e.pitch += clamp(clamp(Math.asin(clamp(a.y, -1, 1)), -0.95, 0.95) - e.pitch, -giro * dt, giro * dt);
      e.roll = lerp(e.roll, clamp(dy * 2.2, -1.25, 1.25), Math.min(1, dt * 4));
      dirOf(e.yaw, e.pitch, e.d);
      e.sp = lerp(e.sp, prazo > 0 ? clamp(al.sp + (l - 200) * 0.45, 120, 420) : l > 800 ? 320 : l > 400 ? 240 * D.vel : 185 * D.vel, Math.min(1, dt * 1.8));
      e.p.addScaledVector(e.d, e.sp * dt);
      const g = o.colide?.(e.p, 7);
      if (g) e.p.set(e.p.x + g.nx * g.prof, e.p.y + g.ny * g.prof, e.p.z + g.nz * g.prof);
      e.p.y = Math.max(e.p.y, Math.max(0, o.altura(e.p.x, e.p.z)) + 10);
      /* atiram em revezamento, senão ninguém aguenta cinco de uma vez */
      e.gun -= dt;
      a.subVectors(al.p, e.p).normalize();
      const pode = al.vivo && !api.pausa && !escondido && cego <= 0 && prazo <= 0;
      if (pode && l < 640 && a.dot(e.d) > 0.96 && (Math.floor(tc / 1.4) + i * 2) % 5 < D.juntos && e.gun <= 0) {
        e.gun = 0.12;
        a.copy(al.d).multiplyScalar((al.sp * l) / 900).add(al.p).sub(e.p).normalize();
        const s = D.mira;
        a.set(a.x + rnd(s, -s), a.y + rnd(s, -s), a.z + rnd(s, -s)).normalize();
        o.tiro(e, a);
      }
      if (pode && fogoT <= 0 && l > 220 && l < 900 && a.dot(e.d) > 0.9) {
        fogoT = 3.4 * D.missil;
        o.missil?.(e);
      }
    }
    /* t: segundos desde a hora de entrar em cena */
    function passo(dt, t) {
      if (acabou || t < -6) return;
      if (t > dur + 60 && modo !== "caca" && modo !== "cena") {
        acabou = true;
        return liberar();
      }
      /* monta aos poucos pra não travar o celular */
      if (!m) {
        m = window.Barao.jumbo(T);
        S.add(m.g);
        jumbo.g = m.g;
        m.g.visible = false;
        return;
      }
      if (esc.length < 5) {
        const q = o.jato(esc.length);
        q.c.g.visible = false;
        S.add(q.c.g);
        esc.push({ id: "x" + esc.length, com: true, nome: "Escolta", c: q.c, cfg: q.cfg, g: q.c.g, p: V(), d: V(), yaw: ang, pitch: 0, roll: 0, sp: VEL, hp: 55, max: 55, r: 15, vivo: true, foge: 0, gun: rnd(1), dist: 1e4, ang: 9, k: 0, dm: 0, quadro: { turbo: 0.4, vel: VEL, pitch: 0, roll: 0, cam: X.cam } });
        return;
      }
      if (t < 0) return;
      const s = -meio + t * VEL,
        passou = t > dur;
      if (!visto) {
        visto = true;
        jumbo.vivo = true;
      }
      if (!avisou && !passou) {
        avisou = true;
        X.feed("O jumbo do Barão Dourado entrou no mapa!");
        X.sfx(110, 2.2, 0.5);
      }
      if (caindo) {
        /* queda do gigante: inclina, solta fogo e explode no chão */
        caindo += dt;
        jumbo.pitch = lerp(jumbo.pitch, -0.6, dt * 0.5);
        jumbo.roll += dt * 0.22;
        jumbo.p.addScaledVector(jumbo.d, VEL * 0.9 * dt);
        jumbo.p.y -= caindo * 13 * dt;
        if (Math.random() < dt * 5) {
          c.set(rnd(30, -30), rnd(4, -4), rnd(40, -40)).applyMatrix4(m.g.matrixWorld);
          X.boom(c, rnd(1.6, 0.8));
          X.sfx(400, 0.9, clamp(1 - c.distanceTo(X.P.p) / 1800, 0.05, 0.9));
        }
        for (let i = 0; i < 2; i++) {
          c.set(rnd(30, -30), 0, rnd(20, -20)).applyMatrix4(m.g.matrixWorld);
          X.puff(c.x, c.y, c.z, rnd(5, -5), 9, rnd(5, -5), 2.6, 9, 34, 0.14, 0.12, 0.13, 0.6, 0);
        }
        if (jumbo.p.y < Math.max(0, o.altura(jumbo.p.x, jumbo.p.z)) + 8 || caindo > 14) {
          if (m.g.visible) for (let i = 0; i < 7; i++) X.boom(c.set(jumbo.p.x + rnd(40, -40), jumbo.p.y + rnd(20), jumbo.p.z + rnd(40, -40)), 2.4);
          m.g.visible = false;
          caindo = 1e3;
        }
      } else if (jumbo.vivo) {
        jumbo.p.set(cx + dx * s, alt + Math.sin(t * 0.25) * 6, cz + dz * s);
        jumbo.roll = Math.sin(t * 0.2) * 0.03;
        if (passou && modo !== "cena") jumbo.vivo = false;
      }
      m.g.position.copy(jumbo.p);
      m.g.rotation.set(jumbo.pitch, jumbo.yaw, jumbo.roll);
      if (caindo < 1e3) m.g.visible = !passou || caindo > 0;
      m.g.updateMatrixWorld();
      if (jumbo.vivo && Math.random() < 0.7)
        for (const x of [-31, -17, 17, 31]) {
          c.set(x, -5, x * x > 400 ? 10 : 1).applyMatrix4(m.g.matrixWorld);
          X.puff(c.x, c.y, c.z, 0, 0, 0, 2.4, 1.4, 5, 1, 1, 1, 0.16, 0);
        }
      if (modo === "caca") {
        tc += dt;
        fogoT -= dt;
        cego -= dt;
        const z = X.P.baz;
        filaT = z?.premium && z.fase < 2 ? Math.max(0, filaT) + dt : -1;
        if (prazo > 0 && !api.pausa && !z) {
          const antes = Math.ceil(prazo);
          prazo = Math.max(0, prazo - dt);
          if (Math.ceil(prazo) !== antes) X.beep(prazo ? (prazo < 3 ? 1250 : 820) : 420, prazo ? 0.09 : 0.5, 0.25);
          if (!prazo) {
            X.feed("Lá vêm eles! Bazuca Premium neles!");
            X.sfx(300, 1.4, 0.9);
          }
        }
        const al = o.alvo();
        if (!api.pausa && prazo <= 0) {
          if ((olhaT -= dt) <= 0) {
            olhaT = 0.2;
            escondido = !!o.escondido?.(esc.filter((e) => e.vivo));
            if (!escondido) ultimo.copy(al.p);
          }
          sumico = clamp(sumico + (escondido ? dt / (5.5 * Math.sqrt(o.dif.giro)) : -dt / 9), 0, 1);
        }
        if (!al.vivo && tc > 1) acabaCaca("A escolta desistiu");
        else if (sumico >= 1) {
          acabaCaca("Escapou! A escolta te perdeu");
          o.escapou?.();
        }
      }
      esc.forEach((e, i) => {
        if (!e.vivo) return;
        const R = remoto?.[i];
        if (modo === "caca") persegue(e, i, dt);
        else if (R) {
          e.p.lerp(a.set(R[0], R[1], R[2]), 1 - Math.exp(-dt * 8));
          e.yaw += wrapA(R[3] - e.yaw) * Math.min(1, dt * 8);
          e.pitch = lerp(e.pitch, R[4], Math.min(1, dt * 8));
          e.roll = lerp(e.roll, R[5], Math.min(1, dt * 8));
          dirOf(e.yaw, e.pitch, e.d);
        } else if (modo === "volta" && jumbo.vivo && e.p.distanceTo(vaga(i, a)) > 40) {
          b.subVectors(a, e.p).normalize();
          e.d.lerp(b, Math.min(1, dt * 2)).normalize();
          e.yaw = Math.atan2(-e.d.x, -e.d.z);
          e.pitch = Math.asin(clamp(e.d.y, -1, 1));
          e.roll = lerp(e.roll, 0, dt * 2);
          e.p.addScaledVector(e.d, 270 * dt);
        } else if (modo === "cena" && !jumbo.vivo) e.p.addScaledVector(e.d, VEL * dt);
        else if (jumbo.vivo) {
          e.p.copy(vaga(i, a));
          e.p.y += Math.sin(t * 0.9 + i * 2) * 1.6;
          e.yaw = ang;
          e.pitch = 0;
          e.roll = Math.sin(t * 0.7 + i) * 0.06;
          e.d.copy(jumbo.d);
          e.sp = VEL;
        } else {
          /* sem jumbo e sem briga: sobem e vão embora */
          e.pitch = lerp(e.pitch, 0.35, dt);
          e.roll = lerp(e.roll, 0, dt * 2);
          dirOf(e.yaw, e.pitch, e.d);
          e.p.addScaledVector(e.d, 230 * dt);
          if (e.p.y > (o.teto || 1500) + 300) {
            e.vivo = false;
            e.g.visible = false;
          }
        }
        if (modo === "volta" && jumbo.vivo && esc.every((q, j) => !q.vivo || q.p.distanceTo(vaga(j, a)) <= 42)) modo = "forma";
        e.g.visible = e.vivo;
        e.g.position.copy(e.p);
        e.g.rotation.set(e.pitch, e.yaw, e.roll);
        e.g.updateMatrixWorld();
        const Q = e.quadro;
        Q.turbo = modo === "caca" ? 0.9 : 0.4;
        Q.vel = e.sp;
        Q.pitch = e.pitch;
        Q.roll = e.roll;
        e.c.atualizar?.(dt, Q);
        e.ameaca = modo === "caca";
        if (e.hp < 25 && Math.random() < 0.4) X.puff(e.p.x, e.p.y, e.p.z, 0, 5, 0, 1.2, 4, 13, 0.18, 0.14, 0.16, 0.5, 0);
      });
    }
    const api = {
      pausa: false,
      ataca,
      /* soltou isca: por um instante ninguém consegue mirar */
      cega: () => (cego = 1.3),
      get sumico() {
        return sumico;
      },
      get prazo() {
        return prazo;
      },
      get escondido() {
        return escondido;
      },
      passo,
      bala,
      leva,
      noJumbo,
      liberar,
      provoca,
      jumbo,
      esc,
      acha: (id) => (id === "xb" ? jumbo : esc.find((e) => e.id === id)),
      alvos: () => [...(jumbo.vivo ? [jumbo] : []), ...esc.filter((e) => e.vivo && visto)],
      /* o que os outros precisam ver quando a escolta tá atrás de mim */
      publica: () => (modo === "caca" || modo === "volta" ? esc.map((e) => [e.p.x, e.p.y, e.p.z, e.yaw, e.pitch, e.roll].map((v) => Math.round(v * 100) / 100).concat(e.vivo ? 1 : 0)) : null),
      recebe(l) {
        if (modo === "caca") return;
        remoto = l;
        if (l && esc.length === 5)
          l.forEach((r, i) => {
            if (!r[6] && esc[i].vivo) {
              esc[i].vivo = false;
              esc[i].g.visible = false;
              X.boom(esc[i].p, 1.2);
            }
          });
      },
      jumboCai: () => derruba(false),
      get modo() {
        return modo;
      },
      dur,
    };
    return api;
  },
};
