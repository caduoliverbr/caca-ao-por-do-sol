/* Poder especial, a cada 2 abates: o caça empina, o piloto cai de costas pra fora em câmera lenta,
   já virado pra quem vem atrás, atira de bazuca (2 tiros) e mergulha de volta pro cockpit. */
window.Bazuca = {
  /* piloto pendurado no paraquedas com a bazuca no ombro (também usado pra desenhar os amigos) */
  modelo(T, cfg, semArma = false) {
    const pil = window.Cacas.criarPiloto(cfg),
      tubo = new T.Group(),
      lixo = [],
      mat = (c, m = 0.2, r = 0.55) => {
        const q = new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
        lixo.push(q);
        return q;
      },
      verde = mat(0x56663a),
      preto = mat(0x191c1f, 0.5, 0.45),
      fogo = mat(0xd8452e),
      claro = mat(0xe8d9a0),
      poe = (geo, m, x, y, z, rx = 0, pai = tubo) => {
        const o = new T.Mesh(geo, m);
        lixo.push(geo);
        o.position.set(x, y, z);
        o.rotation.x = rx;
        o.castShadow = true;
        pai.add(o);
        return o;
      },
      D = Math.PI / 2;
    poe(new T.CylinderGeometry(0.15, 0.15, 2.3, 16, 1, true), verde, 0, 0, -0.15, D).material.side = T.DoubleSide;
    poe(new T.CylinderGeometry(0.165, 0.165, 0.09, 16), preto, 0, 0, -1.24, D);
    poe(new T.CylinderGeometry(0.17, 0.17, 0.12, 16), claro, 0, 0, -0.62, D);
    poe(new T.CylinderGeometry(0.16, 0.29, 0.42, 16, 1, true), preto, 0, 0, 1.15, -D).material.side = T.DoubleSide;
    poe(new T.BoxGeometry(0.07, 0.36, 0.11), preto, 0, -0.29, -0.42);
    poe(new T.BoxGeometry(0.07, 0.3, 0.1), preto, 0, -0.26, 0.02);
    poe(new T.BoxGeometry(0.06, 0.05, 0.4), preto, 0, -0.15, -0.2);
    poe(new T.BoxGeometry(0.05, 0.17, 0.05), preto, -0.15, 0.17, -0.72);
    poe(new T.BoxGeometry(0.13, 0.12, 0.3), preto, -0.18, 0.17, -0.25);
    const ogiva = new T.Group();
    poe(new T.ConeGeometry(0.2, 0.46, 16), fogo, 0, 0, -1.62, -D, ogiva);
    poe(new T.CylinderGeometry(0.2, 0.1, 0.24, 16), claro, 0, 0, -1.29, -D, ogiva);
    tubo.add(ogiva);
    tubo.position.set(0.44, 0.66, -0.1);
    pil.g.add(tubo);
    /* pano claro: visto de baixo, contra o sol, não pode ficar preto */
    const c = window.Cacas.normalizar(cfg),
      pano = mat(c.cor2, 0, 0.9);
    pano.side = T.DoubleSide;
    pano.flatShading = true;
    pano.emissive = new T.Color(c.cor2);
    pano.emissiveIntensity = 0.45;
    pil.velame.material = pano;
    if (semArma) tubo.visible = false;
    const nitido = (g) => g.traverse((m) => m.isMesh && m.layers.enable(4));
    nitido(pil.g);
    /* o corpo é o mesmo boneco do saguão, com a roupa escolhida */
    let bon = null,
      fim = false,
      tt = Math.random() * 9;
    const v = new T.Vector3(),
      veste = () => {
        if (fim || bon) return;
        bon = window.Boneco.criar(c.piloto, window.Cacas.traje(c), 0.42);
        tubo.scale.setScalar(0.66);
        bon.g.rotation.y = Math.PI; // o boneco olha pra +z, o jogo voa pra -z
        bon.g.scale.setScalar(1.18);
        bon.g.position.set(0, -1.32, 0.04);
        pil.g.add(bon.g);
        nitido(bon.g);
        for (const x of pil.corpo) x.visible = false;
      };
    if (window.BonecoDados?.[c.piloto]) veste();
    else window.Boneco?.carrega(c.piloto).then(veste, () => {});
    /* gira a direção do braço junto com a mira */
    const inclina = (l, a) => l.map(([x, y, z]) => [x, y * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - y * Math.sin(a)]);
    function pose(dt, pq, pitch) {
      tt += dt;
      const s = Math.sin(tt * 1.6),
        k = Math.sin(tt * 1.1 + 1);
      if (pq < 0.05) return bon.atualizar(dt, { q: [0, -1.2, -0.6, 0, 0, -0.1], t: [-0.1, 0, 0], c: [0.1, 0, 0], e: [[0.6, 0.75, 0.3], [0.2, 0.9, 0.2]], d: [[-0.6, 0.75, 0.3], [-0.2, 0.9, 0.2]], pe: [1, 3.4, 4.2, 0.1], pd: [-1, 3.6, 4, -0.1] });
      const pes = { pe: [1 + 0.1 * k, 0.35 + 0.2 * s, -0.9 + 0.7 * s, 0.15], pd: [-1.05, 0.8 - 0.2 * s, 0.9 - 0.6 * s, -0.2] };
      if (semArma) return bon.atualizar(dt, { q: [0.1 * s, 0, 0, 0, 0.04 * s, 0], t: [0.05 * s, 0.08 * k, 0], c: [0.15, 0.25 * k, 0], e: [[0.5, 0.85, 0.1], [0.05, 1, 0.12]], d: [[-0.5, 0.85, 0.1], [-0.05, 1, 0.12]], ...pes });
      const T0 = pitch * 0.45,
        r = pitch - T0;
      bon.atualizar(dt, {
        q: [0.1 * s, 0, 0, 0, 0.03 * s, 0],
        t: [-T0, -0.22, 0],
        c: [-r * 0.9, 0.2, -0.12],
        e: inclina([[-0.3, -0.42, 0.86], [-0.62, 0.42, 0.66]], r),
        d: inclina([[-0.42, -0.86, 0.3], [0.05, 0.72, 0.7]], r),
        ...pes,
      });
      /* a bazuca descansa no ombro direito, onde quer que ele esteja */
      pil.g.updateMatrixWorld(true);
      pil.g.worldToLocal(bon.ossos.bracoD.getWorldPosition(v));
      tubo.position.set(v.x + 0.03, v.y + 0.15, v.z - 0.1);
    }
    return {
      g: pil.g,
      tubo,
      ogiva,
      get boneco() {
        return !!bon;
      },
      atualizar(dt, t, pq, yaw, pitch) {
        pil.atualizar(dt, { paraquedas: pq, t, alto: semArma ? 0 : 2.4 });
        if (yaw !== null) pil.g.rotation.y = yaw;
        const v = pq > 0.05 && !semArma;
        tubo.visible = v;
        if (v) tubo.rotation.x = pitch;
        if (bon) return pose(dt, pq, pitch);
        if (!v) return;
        pil.bD.rotation.set(1.75 + pitch * 0.8, 0, -0.25);
        pil.bE.rotation.set(1.85 + pitch * 0.8, 0, 0.62);
      },
      /* queda livre. fase: 0 saindo, 1 mirando, 2 mergulho, 3 entrando no caça, 4 dentro */
      voa(dt, fase, yaw, pitch, giro = 0) {
        tt += dt;
        const g = pil.g,
          s = Math.sin(tt * 3.1),
          k = Math.sin(tt * 2.3 + 1);
        g.visible = fase < 4;
        g.rotation.order = "YXZ";
        pil.velame.visible = pil.cordas.visible = pil.assento.visible = false;
        tubo.visible = fase === 1;
        g.rotation.set(fase === 0 ? giro : fase === 1 ? 0.06 * k : fase === 2 ? -1.28 : -0.42, yaw, fase === 1 ? 0.09 * s : fase === 2 ? 0.12 * k : 0);
        if (fase === 1) tubo.rotation.x = pitch;
        if (!bon) {
          if (fase === 1) {
            pil.bD.rotation.set(1.75 + pitch * 0.8, 0, -0.25);
            pil.bE.rotation.set(1.85 + pitch * 0.8, 0, 0.62);
          }
          return;
        }
        /* pernas soltas no vento */
        const solta = { pe: [1.35 + 0.15 * k, 1.1 + 0.5 * s, -2.2 + 0.8 * s, 0.25], pd: [-1.5, 1.9 - 0.4 * s, 1.4 - 0.7 * k, -0.3] };
        if (fase === 0) return bon.atualizar(dt, { q: [0, 0, 0, 0, 0, 0], t: [0.35, 0.1 * s, 0], c: [0.3, 0, 0], e: [[0.85, 0.35 + 0.3 * s, 0.3], [0.7, 0.6, 0.3]], d: [[-0.85, 0.3 - 0.3 * s, 0.35], [-0.6, 0.7, 0.35]], pe: [1.1, 2.4, 2.4, 0.2], pd: [-1.2, 1.6, 0.6, -0.2] });
        /* no mergulho o corpo tá deitado: "pra cima" do boneco é a frente */
        if (fase === 2) return bon.atualizar(dt, { q: [0, 0, 0, 0, 0.05 * k, 0], t: [-0.22, 0.1 * k, 0], c: [-0.75, 0, 0], e: [[0.42, 0.9, 0.12 + 0.12 * s], [0.12, 0.98, 0.1]], d: [[-0.46, 0.86, 0.1 - 0.12 * s], [-0.1, 0.98, 0.14]], pe: [0.9, 0.5 + 0.3 * k, -1.5 + 0.5 * s, 0.1], pd: [-0.9, 0.7 - 0.3 * k, -0.7 - 0.6 * s, -0.1] });
        if (fase === 3) return bon.atualizar(dt, { q: [0, 0.2, 0, 0, 0, 0], t: [0.2, 0.15, 0], c: [0.2, 0, 0], e: [[0.4, 0.5, 0.75], [0.1, 0.35, 0.92]], d: [[-0.4, 0.75, 0.5], [-0.05, 0.2, 0.97]], pe: [1, 1.4, 0.6, 0.1], pd: [-1, 3.4, 2.4, -0.1] });
        if (fase > 3) return;
        const T0 = pitch * 0.45,
          r = pitch - T0;
        bon.atualizar(dt, { q: [0.1 * s, 0, 0, 0, 0.05 * s, 0], t: [-T0, -0.22, 0], c: [-r * 0.9, 0.2, -0.12], e: inclina([[-0.3, -0.42, 0.86], [-0.62, 0.42, 0.66]], r), d: inclina([[-0.42, -0.86, 0.3], [0.05, 0.72, 0.7]], r), ...solta });
        g.updateMatrixWorld(true);
        g.worldToLocal(bon.ossos.bracoD.getWorldPosition(v));
        tubo.position.set(v.x + 0.03, v.y + 0.15, v.z - 0.1);
      },
      liberar() {
        fim = true;
        bon?.libera();
        pil.liberar();
        for (const x of lixo) x.dispose();
      },
    };
  },

  /* o: { chao(x,z), dispara(origem, direção), estado() } */
  criar(X, o) {
    const { T, S, P, clamp, lerp, rnd, wrapA, dirOf } = X,
      V = () => new T.Vector3(),
      a = V(),
      b = V(),
      q = new T.Quaternion(),
      e = new T.Euler(0, 0, 0, "YXZ"),
      PRECISA = 2;
    let conta = 0,
      pronto = false,
      apertou = false,
      mod = null;
    const camadas = (dentro) =>
      P.g.traverse((m) => {
        /* de fora o caça é desenhado junto com o mundo; de volta, na camada só dele */
        if (dentro) m.layers.set(1);
        else {
          m.layers.set(0);
          m.layers.enable(4);
        }
      });
    function abate(n = 1, vitima = null) {
      window.Boneco?.carrega(o.cfg().piloto).catch(() => {});
      if (P.baz && P.baz.tiros < 2 && !P.baz.matou) {
        P.baz.matou = true;
        /* o caça derrubado volta como ator no filme da jogada */
        const c = vitima?.cfg,
          m = c ? window.Cacas.criar(c, { jogador: false }) : null,
          g = m ? m.g : vitima?.g?.clone?.();
        if (g) {
          g.visible = false;
          g.traverse((q) => q.isMesh && (q.layers.set(0), q.layers.enable(4)));
          S.add(g);
          P.baz.ini = { g, m, q: { turbo: 1, vel: 200, pitch: 0, roll: 0, cam: X.cam } };
        }
      }
      if (pronto || P.baz) return;
      conta += n;
      if (conta < PRECISA) return;
      conta = 0;
      pronto = true;
      X.feed("Bazuca liberada!");
      X.beep(980, 0.12);
      setTimeout(() => X.beep(1480, 0.25), 130);
    }
    const BANCO = [0, 1.05, -5.2], // onde o piloto senta no caça do jogador
      noCaca = (x, y, z, v) => v.set(x, y, z).applyMatrix4(P.g.matrixWorld);
    /* quem tá na cola: o mais perto atrás; se não tiver ninguém atrás, o mais perto */
    function perseguidor(de) {
      let bom = null,
        nota = 1e9;
      for (const o2 of o.alvos()) {
        a.subVectors(o2.p, de);
        const l = a.length();
        if (l > 1600 || l < 1) continue;
        const n = l * (a.dot(P.d) < 0 ? 0.35 : 1) * (o2.id === "xb" ? 2.5 : 1);
        if (n < nota) (nota = n), (bom = o2);
      }
      return bom;
    }
    function salta() {
      if (!pronto || P.baz || !o.pode()) return X.beep(220, 0.1);
      if (P.p.y - Math.max(0, o.chao(P.p.x, P.p.z)) < 80) return X.feed("Sobe mais pra usar a bazuca");
      pronto = false;
      mod = window.Bazuca.modelo(T, o.cfg());
      S.add(mod.g);
      mod.g.visible = false;
      const f = V().set(-Math.sin(P.yaw), 0, -Math.cos(P.yaw));
      P.baz = {
        fase: 0,
        t: 0,
        f, // frente e lado do caça na hora do salto
        l: V().set(-f.z, 0, f.x),
        p: P.p.clone(),
        v: V(),
        d: P.d.clone(),
        yaw: P.yaw,
        pitch: 0,
        giro: P.pitch,
        p0: P.pitch,
        tiros: 2,
        rec: 0,
        coice: 0,
        alvo: perseguidor(P.p),
        fim: 0,
        matou: false,
        solo: o.solo(),
        cam: V(),
      };
      P.cobra = 0;
      P.nariz = 0;
      P.quarto = P.giro = 0;
      apertou = true;
      camadas(false);
      X.sfx(500, 1.1, 0.9, "bandpass");
      X.feed("");
    }
    function atira() {
      const z = P.baz;
      if (!z || z.fase !== 1 || z.tiros < 1 || z.rec > 0 || z.t < 0.3) return;
      z.tiros--;
      z.rec = 0.75;
      z.coice = 1;
      mod.g.updateMatrixWorld();
      a.set(0, 0, -1.5).applyMatrix4(mod.tubo.matrixWorld);
      o.dispara(a.clone(), z.d.clone());
      b.set(0, 0, 1.4).applyMatrix4(mod.tubo.matrixWorld);
      for (let i = 0; i < 9; i++) {
        const f = rnd(38, 12);
        X.puff(b.x, b.y, b.z, -z.d.x * f + rnd(5, -5), -z.d.y * f + rnd(5, -5), -z.d.z * f + rnd(5, -5), rnd(0.4, 0.2), 0.35, 1.7, 0.8, 0.77, 0.73, 0.3, 0);
      }
      for (const v of [a, b]) for (let i = 0; i < 2; i++) X.puff(v.x, v.y, v.z, z.d.x * 9, z.d.y * 9, z.d.z * 9, 0.04, 0.9, 0.3, 1, 0.66, 0.28, 0.9, 1);
      X.sfx(420, 0.9, 1);
      X.sfx(2400, 0.7, 0.7, "bandpass");
      X.treme(0.8);
      if (!z.tiros) z.fim = 1.5;
    }
    function limpa() {
      if (!P.baz) return;
      const i = P.baz.ini;
      if (i) {
        S.remove(i.g);
        i.m?.liberar?.();
      }
      if (P.baz.filme) {
        window.Falas?.trilhaFim();
        X.congela = false;
        const l = document.getElementById("legE");
        if (l) l.textContent = "";
      }
      P.baz = null;
      mod?.liberar();
      mod = null;
      camadas(true);
      X.semEu = false;
    }
    function embarca() {
      P.roll = P.base = P.giro = P.quarto = 0;
      P.pitch = clamp(P.pitch, -0.2, 0.4);
      dirOf(P.yaw, P.pitch, P.d);
      X.sp = 250;
      X.turbo = 1;
      limpa();
      X.encaixaCamera();
      X.feed("De volta no caça!");
      X.treme(0.5);
      o.voltou?.();
    }
    const mergulha = (z) => {
      muda(z, 2);
      z.de = z.p.clone();
      X.sfx(1500, 1, 0.6, "bandpass");
    };
    /* ---------- o filme da jogada: o jogo para e mostra tudo de novo, do cerco à explosão ---------- */
    const CORTE = [1.7, 3, 4.6, 5.65, 7.2];
    function comecaFilme(z, piso) {
      muda(z, 5);
      z.filme = true;
      z.b = z.p.clone(); // onde o piloto fica pendurado no ar
      z.b.y = Math.max(z.b.y, piso + 75);
      z.pc = 0;
      /* vira o palco de lado: os destroços de verdade ficam fora do quadro */
      const f0 = z.f.clone();
      z.f.copy(z.l);
      z.l.copy(f0).negate();
      z.bum = 0;
      z.tiro = 0;
      X.congela = true;
      window.Falas?.trilha();
      const l = document.getElementById("legE");
      if (l) l.replaceChildren(Object.assign(document.createElement("b"), { textContent: window.Idioma?.t("Jogada lendária!") || "Jogada lendária!" }));
      X.sfx(300, 1, 0.8);
    }
    const frente = (v, z, f, y, l) => v.copy(z.b).addScaledVector(z.f, f).addScaledVector(z.l, l).setY(z.b.y + y);
    function filme(z, dt, u) {
      const I = z.ini,
        yf = Math.atan2(-z.f.x, -z.f.z),
        yt = yf + Math.PI,
        sv = (x, m, n) => {
          const k = clamp((x - m) / (n - m), 0, 1);
          return k * k * (3 - 2 * k);
        };
      P.yaw = yf;
      if (u < CORTE[0]) {
        /* perseguido: o inimigo colado, atirando */
        frente(P.p, z, (u - CORTE[0]) * 75 - 8, 4 + Math.sin(u * 2.2) * 1.5, Math.sin(u * 2.6) * 4);
        P.pitch = Math.cos(u * 2.2) * 0.05;
        P.roll = -Math.cos(u * 2.6) * 0.55;
        I.g.visible = true;
        I.g.position.copy(P.p).addScaledVector(z.f, -50 + u * 5).addScaledVector(z.l, -9 + Math.sin(u * 2.6 - 0.6) * 5);
        I.g.position.y += 7;
        I.g.rotation.set(-0.06, yf - 0.1, -Math.cos(u * 2.6 - 0.6) * 0.5);
        if ((z.tiro -= dt) <= 0) {
          z.tiro = 0.075;
          a.copy(I.g.position).addScaledVector(z.f, 9);
          for (let k = 0; k < 5; k++) X.puff(a.x + rnd(0.4, -0.4), a.y, a.z, z.f.x * (210 + k * 9), -14, z.f.z * (210 + k * 9), 0.2, 1.3, 0.9, 1, 0.55, 0.15, 1, 1);
          X.sfx(2000, 0.07, 0.35, "bandpass");
        }
        mod.voa(dt, 4, yf, 0);
        z.motor = true;
      } else if (u < CORTE[1]) {
        /* empina e pula fora */
        const k = u - CORTE[0];
        if (z.pc < 1) (z.pc = 1), X.sfx(900, 1.2, 0.9, "bandpass");
        I.g.visible = false;
        z.motor = k < 0.5;
        P.pitch = 1.3 * sv(k, 0, 0.55);
        P.roll = 0;
        frente(P.p, z, -8 + 15 * sv(k, 0, 0.8), 4 + 17 * sv(k, 0.05, 1.2), 0);
        pousa();
        if (k < 0.45) {
          noCaca(BANCO[0], BANCO[1] + 0.6, BANCO[2], z.p);
          z.v.set(0, 0, 0).addScaledVector(z.f, -7).setY(5);
          z.giro = P.pitch;
          mod.voa(dt, 4, yf, 0);
        } else {
          z.v.y -= 17 * dt;
          z.p.addScaledVector(z.v, dt);
          z.giro += 5.4 * dt;
          mod.voa(dt, 0, yf, 0, z.giro);
        }
      } else {
        /* dali pra frente ele flutua, com o caça vazio por cima */
        z.motor = false;
        const k = u - CORTE[1];
        z.p.copy(z.b).setY(z.b.y + 1.5 - k * 0.9);
        frente(P.p, z, 6 + k * 0.8, 8 - k * 0.6, -6.5);
        P.pitch = 0.5 - k * 0.07;
        P.roll = 0.22 + Math.sin(k * 0.9) * 0.1;
        if (u < CORTE[4]) {
          const vira = sv(k, 0.15, 1.15),
            solta = u > CORTE[3] ? sv(u, CORTE[3], CORTE[3] + 0.5) : 0;
          mod.ogiva.visible = u < CORTE[2] + 0.35;
          mod.voa(dt, 1, yf + Math.PI * vira, 0.08 + z.coice * 0.16 + solta * 0.25);
          mod.g.rotation.z += solta * 0.5 * Math.sin((u - CORTE[3]) * 1.6);
        }
        if (u > CORTE[2] - 0.05 && !z.bum) {
          /* o inimigo vem de frente pra bazuca */
          const m = u - CORTE[2];
          I.g.visible = true;
          I.g.position.copy(z.b).addScaledVector(z.f, -118 + m * 76);
          I.g.position.y += 5 - m * 2.5;
          I.g.rotation.set(-0.05, yf, 0.35 - m * 0.3);
          if (m > 0.35 && z.pc < 2) {
            z.pc = 2;
            z.coice = 1;
            mod.g.updateMatrixWorld();
            a.set(0, 0, -1.5).applyMatrix4(mod.tubo.matrixWorld);
            b.set(0, 0, 1.4).applyMatrix4(mod.tubo.matrixWorld);
            for (const v of [a, b]) for (let i = 0; i < 3; i++) X.puff(v.x, v.y, v.z, 0, 0, 0, 0.11, 0.9, 1.6, 1, 0.66, 0.28, 1, 1);
            for (let i = 0; i < 10; i++) X.puff(b.x, b.y, b.z, z.f.x * rnd(20, 6) + rnd(3, -3), rnd(3, -3), z.f.z * rnd(20, 6) + rnd(3, -3), rnd(0.8, 0.4), 0.5, 2.6, 0.8, 0.77, 0.73, 0.4, 0);
            z.fog = a.clone();
            X.sfx(420, 0.9, 1);
            X.sfx(2400, 0.7, 0.8, "bandpass");
            X.treme(0.8);
          }
          if (z.fog) {
            /* o foguete, com rastro de fumaça */
            const f = clamp((m - 0.35) / (CORTE[3] - CORTE[2] - 0.35), 0, 1);
            a.lerpVectors(z.fog, I.g.position, f);
            X.puff(a.x, a.y, a.z, 0, 0, 0, 0.09, 1.6, 0.6, 1, 0.75, 0.35, 1, 1);
            X.puff(a.x, a.y, a.z, rnd(1, -1), rnd(1, -1), rnd(1, -1), 1.6, 0.5, 2.2, 0.85, 0.85, 0.85, 0.5, 0);
          }
        }
        if (u >= CORTE[3] && !z.bum) {
          z.bum = u;
          I.g.visible = false;
          a.copy(I.g.position);
          z.onde = a.clone();
          X.boom(a, 2.1);
          X.sfx(120, 2.4, 1);
          X.sfx(500, 1.6, 1);
          X.treme(1.6);
          /* pedaços voando na direção da câmera */
          for (let i = 0; i < 46; i++) {
            const s = rnd(75, 20);
            X.puff(a.x, a.y, a.z, z.f.x * s + rnd(32, -32), rnd(30, -18), z.f.z * s + rnd(32, -32), rnd(1.5, 0.7), rnd(1.1, 0.4), 0.2, i % 3 ? 1 : 0.1, i % 3 ? 0.55 : 0.09, i % 3 ? 0.18 : 0.1, 1, i % 3 ? 1 : 0);
          }
        }
        if (z.bum && u - z.bum > 0.28 * z.pc - 0.3 && z.pc < 6) {
          z.pc++;
          X.boom(b.copy(z.onde).add(a.set(rnd(13, -13), rnd(9, -9), rnd(13, -13))).addScaledVector(z.f, (u - z.bum) * 22), rnd(1.5, 0.8));
          X.sfx(400, 1, 0.6);
          X.treme(0.6);
        }
        if (u > CORTE[4]) {
          pousa();
          return mergulha(z);
        }
      }
      if (I.m && I.g.visible) I.m.atualizar(dt, I.q);
      mod.g.position.copy(z.p);
      pousa();
    }
    function camFilme(cam, z, u) {
      const pe = cam.aspect < 1;
      if (u < CORTE[0]) {
        /* de frente: tu na ponta, ele na tua cola */
        b.copy(P.p).addScaledVector(z.f, (pe ? 34 : 25) + u * 2).addScaledVector(z.l, 9 - u * 5);
        b.y += 1.5 + u * 1.5;
        olha(cam, b, a.copy(P.p).addScaledVector(z.f, -16).addScaledVector(z.l, -3).setY(P.p.y + 2.5));
      } else if (u < CORTE[1]) {
        const k = u - CORTE[0];
        a.copy(z.p).lerp(P.p, 0.45);
        b.copy(a).addScaledVector(z.l, (pe ? 34 : 24) - k * 4).addScaledVector(z.f, 5);
        b.y -= 4;
        olha(cam, b, a);
      } else if (u < CORTE[2]) {
        /* os dois flutuando, vistos de cima, o chão lá embaixo */
        const k = u - CORTE[1];
        b.copy(z.p).addScaledVector(z.l, (pe ? 14 : 9.5) - k * 1.3).addScaledVector(z.f, 4 - k * 2);
        b.y += 5;
        olha(cam, b, a.copy(z.p).lerp(P.p, 0.3));
      } else if (u < CORTE[3]) {
        /* no ombro dele, o inimigo crescendo no fundo */
        const k = u - CORTE[2];
        b.copy(z.p).addScaledVector(z.f, (pe ? 3.6 : 2.7) - k * 0.3).addScaledVector(z.l, 1.9);
        b.y += 0.95;
        olha(cam, b, a.copy(z.p).addScaledVector(z.f, -9).addScaledVector(z.l, pe ? -1.8 : -0.6).setY(z.p.y + 1));
      } else {
        /* a explosão atrás, ele na frente */
        const k = u - CORTE[3];
        b.copy(z.p).addScaledVector(z.f, (pe ? 7.5 : 5.6) + k * 1.2).addScaledVector(z.l, 2.6 - k * 1.9);
        b.y += 0.2 + k * 0.25;
        olha(cam, b, a.copy(z.p).addScaledVector(z.f, -14).addScaledVector(z.l, -1.5).setY(z.p.y + 1.6));
      }
      const s = z.bum && u - z.bum < 1 ? 0.22 * (1 - (u - z.bum)) : 0.025;
      cam.position.add(a.set(Math.sin(u * 47) * s, Math.sin(u * 53 + 1) * s, Math.sin(u * 43 + 2) * s));
    }
    const muda = (z, f) => {
      z.fase = f;
      z.t = 0;
    };
    /* dt aqui é tempo real: a câmera lenta vale pro resto do mundo (ver tempo()) */
    function passo(dt, ix, iy, fogo) {
      const z = P.baz;
      if (!z) return;
      z.t += dt;
      z.rec -= dt;
      z.coice = Math.max(0, z.coice - dt * 3);
      const piso = Math.max(0, o.chao(z.p.x, z.p.z)) + 8,
        u = z.t,
        sv = (x, m, n) => {
          const k = clamp((x - m) / (n - m), 0, 1);
          return k * k * (3 - 2 * k);
        };
      if (z.fase === 0) {
        /* 1. o caça empina e o piloto cai de costas pra fora */
        P.pitch = lerp(z.p0, 1.3, sv(u, 0, 0.6));
        P.roll *= Math.exp(-dt * 6);
        X.sp = lerp(X.sp, 26, 1 - Math.exp(-dt * 3.4));
        dirOf(P.yaw, P.pitch, P.d);
        P.p.addScaledVector(P.d, X.sp * dt);
        pousa();
        if (u < 0.42) {
          noCaca(BANCO[0], BANCO[1] + 0.6, BANCO[2], z.p);
          z.giro = P.pitch;
          z.v.copy(P.d).multiplyScalar(X.sp * 0.45).addScaledVector(z.f, -9).add(a.set(0, 3, 0));
        } else {
          z.v.y -= 26 * dt;
          z.p.addScaledVector(z.v, dt);
          z.giro += 5.2 * dt;
        }
        mod.g.position.copy(z.p);
        mod.voa(dt, u < 0.42 ? 4 : 0, P.yaw, 0, z.giro);
        if (u > 1.15) {
          muda(z, 1);
          if (z.alvo) {
            a.subVectors(z.alvo.p, z.p).normalize();
            z.yaw = Math.atan2(-a.x, -a.z);
            z.pitch = clamp(Math.asin(a.y), -1, 1);
          } else {
            z.yaw = P.yaw + Math.PI;
            z.pitch = 0;
          }
          /* começa um pouco fora do alvo, pra ter o gosto de mirar */
          z.yaw += rnd(0.2, -0.2);
          dirOf(z.yaw, z.pitch, z.d);
          q.setFromEuler(e.set(z.pitch, z.yaw, 0));
          X.feed(z.alvo ? "Mira e atira! 2 tiros" : "Ninguém por perto! 2 tiros");
          X.sfx(140, 1.4, 0.8);
        }
      } else if (z.fase === 1) {
        /* 2. câmera lenta: flutua, mira pra qualquer lado e atira */
        z.v.multiplyScalar(Math.exp(-dt * 2.4));
        z.p.addScaledVector(z.v, dt);
        z.p.y = Math.max(piso, z.p.y - 5 * dt);
        const cur = (v) => Math.sign(v) * (0.35 * Math.abs(v) + 0.65 * v * v);
        z.yaw -= cur(ix) * 2.2 * dt;
        z.pitch = clamp(z.pitch + cur(iy) * 1.45 * dt, -1.3, 1.3);
        /* ajuda de mira: a bazuca acompanha quem já tá perto do centro */
        const t = X.lock || (z.alvo?.vivo !== false ? z.alvo : null);
        if (t && z.tiros) {
          a.subVectors(t.p, z.p).normalize();
          dirOf(z.yaw, z.pitch, z.d);
          if (a.dot(z.d) > 0.86) {
            const k = (1 - Math.exp(-dt * 2.6)) * (Math.abs(ix) + Math.abs(iy) > 0.25 ? 0.35 : 1);
            z.yaw += wrapA(Math.atan2(-a.x, -a.z) - z.yaw) * k;
            z.pitch += (Math.asin(clamp(a.y, -1, 1)) - z.pitch) * k;
          }
        }
        dirOf(z.yaw, z.pitch, z.d);
        if (fogo && !apertou) atira();
        /* o caça vazio plana de bico pra cima, perto dele */
        a.copy(z.p).addScaledVector(z.f, 9).addScaledVector(z.l, -13);
        a.y += 7;
        P.p.lerp(a, 1 - Math.exp(-dt * 1.7));
        P.pitch = lerp(P.pitch, 0.55, 1 - Math.exp(-dt * 0.7));
        P.roll = Math.sin(u * 0.8) * 0.3;
        X.sp = 20;
        pousa();
        mod.g.position.copy(z.p);
        mod.ogiva.visible = z.tiros > 0 && z.rec < 0.4;
        mod.voa(dt, 1, z.yaw, z.pitch + z.coice * 0.14);
        if (Math.floor(u / 0.95) !== Math.floor((u - dt) / 0.95)) X.sfx(60, 0.4, 0.9);
        if (z.matou && !z.fim) z.fim = 0.55;
        if (u > 6.5 && !z.fim) z.fim = 0.01;
        if (z.fim && (z.fim -= dt) <= 0) {
          if (z.matou && z.ini && !X.calmo) comecaFilme(z, piso);
          else mergulha(z);
        }
      } else if (z.fase === 5) {
        filme(z, dt, u);
      } else if (z.fase === 2) {
        /* 3. mergulha de volta pro cockpit */
        const k = sv(u, 0, 1.25);
        a.copy(z.de).addScaledVector(z.f, 19);
        a.y = Math.max(piso + 4, z.de.y - 7);
        P.p.lerp(a, 1 - Math.exp(-dt * 3.2));
        P.pitch = lerp(P.pitch, 0.03, 1 - Math.exp(-dt * 3.4));
        P.roll = lerp(P.roll, 0, 1 - Math.exp(-dt * 5));
        pousa();
        noCaca(-0.9, BANCO[1] + 1.1, BANCO[2] + 1.2, b);
        z.p.lerpVectors(z.de, b, k);
        z.p.y += Math.sin(k * Math.PI) * 1.6;
        a.subVectors(b, z.de);
        z.yaw += wrapA(Math.atan2(-a.x, -a.z) - z.yaw) * (1 - Math.exp(-dt * 12));
        mod.g.position.copy(z.p);
        mod.voa(dt, 2, z.yaw, 0);
        if (u > 1.25) {
          muda(z, 3);
          X.sfx(260, 0.3, 0.8);
          X.treme(0.4);
        }
      } else if (z.fase === 3) {
        /* 4. agarra a borda e entra */
        const k = sv(u, 0.15, 0.6);
        P.p.addScaledVector(z.f, 14 * dt);
        pousa();
        noCaca(-0.95 + 0.95 * k, BANCO[1] + 0.95 - 1.5 * k * k, BANCO[2] + 0.7 - 0.5 * k, z.p);
        mod.g.position.copy(z.p);
        mod.voa(dt, u > 0.62 ? 4 : 3, P.yaw, 0);
        if (u > 0.72) {
          muda(z, 4);
          noCaca(5.6, 1.5, 15.5, z.cam);
        }
      } else {
        /* 5. o motor acende e o caça dispara */
        const k = u - 0.38;
        z.motor = k > 0;
        X.sp = k > 0 ? Math.min(270, 30 + k * k * 1500) : 14;
        P.p.addScaledVector(z.f, X.sp * dt);
        P.pitch = lerp(P.pitch, k > 0 ? 0.12 : 0, dt * 3);
        pousa();
        if (k > 0 && !z.acendeu) {
          z.acendeu = true;
          X.sfx(700, 1.4, 1, "bandpass");
          X.sfx(120, 1.2, 1);
          X.treme(0.9);
          for (const x of [-1.6, 1.6]) for (let i = 0; i < 4; i++) X.puff(noCaca(x, 0, 9, a).x, a.y, a.z, -z.f.x * 30, 0, -z.f.z * 30, 0.16, 3.4, 1.2, 0.75, 0.85, 1, 1, 1);
        }
        z.p.copy(P.p);
        mod.voa(dt, 4, P.yaw, 0);
        if (u > 1) return embarca();
      }
      apertou = fogo;
    }
    function pousa() {
      dirOf(P.yaw, P.pitch, P.d);
      P.g.position.copy(P.p);
      P.g.rotation.set(P.pitch, P.yaw, P.roll);
      P.g.updateMatrixWorld();
    }
    const olha = (cam, de, para) => {
      cam.position.copy(de);
      cam.up.set(0, 1, 0);
      cam.lookAt(para);
    };
    function camera(cam, dt) {
      const z = P.baz;
      if (!z) return false;
      X.semEu = true;
      const u = z.t,
        pe = cam.aspect < 1;
      if (z.fase === 5) camFilme(cam, z, u);
      else if (z.fase === 0) {
        /* de lado, os dois no quadro */
        a.copy(z.p).lerp(P.p, 0.5);
        b.copy(a).addScaledVector(z.l, (pe ? 34 : 25) - u * 4).addScaledVector(z.f, -7);
        b.y -= 3;
        olha(cam, b, a);
      } else if (z.fase === 1) {
        const alvo = new T.Quaternion().setFromEuler(e.set(z.pitch, z.yaw, Math.sin(u * 1.3) * 0.05));
        q.slerp(alvo, 1 - Math.exp(-dt * 20));
        cam.position.set(pe ? 0.3 : 1, pe ? 1.75 : 1.35, (pe ? 5 : 4) + z.coice * 0.5).applyQuaternion(q).add(z.p);
        cam.quaternion.copy(q);
      } else if (z.fase === 2) {
        noCaca(BANCO[0], BANCO[1], BANCO[2], a);
        b.copy(z.p).addScaledVector(z.l, pe ? 7.5 : 6).addScaledVector(z.f, -4.2);
        b.y += 1.7;
        olha(cam, b, a.lerp(z.p, pe ? 0.82 : 0.62));
      } else if (z.fase === 3) {
        noCaca(pe ? -6.2 : -5.4, 3.1 - u * 0.4, BANCO[2] - 5.4, b);
        olha(cam, b, noCaca(0, BANCO[1] + 0.3, BANCO[2] + 0.6, a));
      } else {
        /* câmera parada no ar: o caça acende e vai embora */
        olha(cam, z.cam, noCaca(0, 0.4, 4, a));
      }
      return true;
    }
    return {
      abate,
      passo,
      camera,
      limpa,
      zera() {
        limpa();
        conta = 0;
        pronto = false;
      },
      /* o mesmo botão salta e atira */
      usa: () => (P.baz ? atira() : salta()),
      /* toque na tela durante o filme: volta direto pro voo */
      pula() {
        const z = P.baz;
        if (!z?.filme || (z.fase === 5 && z.t < 0.6)) return;
        P.yaw = Math.atan2(-z.f.x, -z.f.z);
        P.pitch = P.roll = 0;
        embarca();
      },
      /* câmera lenta só quando não tem outra pessoa jogando junto */
      tempo() {
        const z = P.baz;
        if (!z || !z.solo) return 1;
        if (z.filme) return z.fase === 5 && z.bum ? 0.7 : 1;
        return z.fase === 0 ? 0.45 : z.fase === 1 ? (z.tiros < 2 && z.rec > -0.8 ? 0.65 : 0.28) : 0.6;
      },
      get pronto() {
        return pronto;
      },
      get conta() {
        return conta;
      },
      PRECISA,
    };
  },
};
