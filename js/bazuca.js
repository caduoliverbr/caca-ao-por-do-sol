/* Poder especial: a cada 2 abates o piloto salta de paraquedas com uma bazuca de 2 tiros.
   Enquanto isso o caça fica rodando sozinho por perto; depois vem buscar o dono. */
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
    function abate(n = 1) {
      if (pronto) return;
      conta += n;
      if (conta < PRECISA) return;
      conta = 0;
      pronto = true;
      X.feed("Bazuca liberada!");
      X.beep(980, 0.12);
      setTimeout(() => X.beep(1480, 0.25), 130);
    }
    function salta() {
      if (!pronto || P.baz || !o.pode()) return X.beep(220, 0.1);
      if (P.p.y - Math.max(0, o.chao(P.p.x, P.p.z)) < 80) return X.feed("Sobe mais pra usar a bazuca");
      pronto = false;
      mod = window.Bazuca.modelo(T, o.cfg());
      S.add(mod.g);
      P.baz = { p: P.p.clone().add(a.set(0, 4, 0)), v: P.d.clone().multiplyScalar(X.sp * 0.3).add(a.set(0, 44, 0)), d: P.d.clone(), yaw: P.yaw, pitch: P.pitch * 0.4, t: 0, tiros: 2, vazio: 0, volta: 0, ang: P.yaw, coice: 0, dir: P.d.clone(), rec: 0.9 };
      P.cobra = 0;
      P.nariz = 0;
      P.quarto = P.giro = 0;
      apertou = true;
      camadas(false);
      q.setFromEuler(e.set(P.pitch, P.yaw, 0));
      X.sfx(300, 0.9, 0.9);
      X.sfx(2600, 0.7, 0.5, "bandpass");
      X.feed("Ejetou! Mira e atira: 2 tiros");
    }
    function atira() {
      const z = P.baz;
      if (!z || z.volta || z.tiros < 1 || z.rec > 0 || z.t < 1.1) return;
      z.tiros--;
      z.rec = 0.9;
      z.coice = 1;
      mod.g.updateMatrixWorld();
      a.set(0, 0, -1.5).applyMatrix4(mod.tubo.matrixWorld);
      o.dispara(a.clone(), z.d.clone());
      b.set(0, 0, 1.4).applyMatrix4(mod.tubo.matrixWorld);
      for (let i = 0; i < 16; i++) {
        const f = rnd(38, 12);
        X.puff(b.x, b.y, b.z, -z.d.x * f + rnd(5, -5), -z.d.y * f + rnd(5, -5), -z.d.z * f + rnd(5, -5), rnd(1.1, 0.5), 0.8, 4.5, 0.85, 0.82, 0.78, 0.5, 0);
      }
      for (let i = 0; i < 5; i++) X.puff(a.x, a.y, a.z, z.d.x * 20, z.d.y * 20, z.d.z * 20, 0.12, 2.6, 1, 1, 0.75, 0.35, 1, 1);
      X.sfx(420, 0.9, 1);
      X.sfx(2400, 0.7, 0.7, "bandpass");
      X.treme(0.7);
      if (!z.tiros) X.feed("Acabou! Chama teu avião");
    }
    function chama() {
      const z = P.baz;
      if (!z || z.volta || z.t < 1.1) return;
      z.volta = 0.001;
      X.feed("Teu avião tá vindo!");
      X.beep(1300, 0.15);
    }
    function limpa() {
      if (!P.baz) return;
      P.baz = null;
      mod?.liberar();
      mod = null;
      camadas(true);
      X.semEu = false;
    }
    /* acabou: o piloto entra e o caça volta pra mão do jogador */
    function embarca() {
      const z = P.baz;
      P.p.copy(z.p);
      P.yaw = Math.atan2(-z.dir.x, -z.dir.z);
      P.pitch = clamp(Math.asin(clamp(z.dir.y, -1, 1)), -0.2, 0.4);
      P.roll = P.base = P.giro = P.quarto = 0;
      dirOf(P.yaw, P.pitch, P.d);
      X.sp = 200;
      X.turbo = 1;
      limpa();
      X.encaixaCamera();
      X.feed("De volta no caça!");
      X.sfx(900, 0.6, 0.8, "bandpass");
      X.treme(0.8);
      o.voltou?.();
    }
    function passo(dt, ix, iy, fogo) {
      const z = P.baz;
      if (!z) return;
      z.t += dt;
      z.rec -= dt;
      z.coice = Math.max(0, z.coice - dt * 3);
      /* o piloto: sobe com o assento, abre o pano e desce devagar */
      const pq = clamp((z.t - 0.45) / 0.6, 0, 1);
      z.v.y += (pq > 0.2 ? (-3.2 - z.v.y) * 2.4 : -30) * dt;
      z.v.x *= Math.exp(-dt * 1.1);
      z.v.z *= Math.exp(-dt * 1.1);
      z.p.addScaledVector(z.v, dt);
      const piso = Math.max(0, o.chao(z.p.x, z.p.z)) + 7;
      if (z.p.y < piso) z.p.y = piso;
      if (z.t < 0.7) X.puff(z.p.x, z.p.y - 1.6, z.p.z, 0, -26, 0, 0.3, 2.4, 1, 1, 0.7, 0.3, 1, 1);
      /* mira livre, 360 graus: devagar no meio do curso pra acertar de longe */
      const cur = (v) => Math.sign(v) * (0.35 * Math.abs(v) + 0.65 * v * v);
      z.yaw -= cur(ix) * 2.1 * dt;
      z.pitch = clamp(z.pitch + cur(iy) * 1.35 * dt, -1.25, 1.3);
      dirOf(z.yaw, z.pitch, z.d);
      if (fogo && !apertou) (z.tiros > 0 ? atira : chama)();
      apertou = fogo;
      if (!z.tiros) z.vazio += dt;
      if (!z.volta && (z.vazio > 6 || z.t > 26 || (z.p.y <= piso + 0.5 && z.t > 4))) chama();
      mod.g.position.copy(z.p);
      mod.ogiva.visible = z.tiros > 0 && z.rec < 0.45;
      mod.atualizar(dt, z.t, pq, z.yaw, z.pitch + z.coice * 0.14);
      /* o caça: roda em volta; chamado, vem direto */
      if (z.volta) {
        z.volta += dt;
        a.subVectors(z.p, P.p);
        const l = a.length();
        if (l < 16 || z.volta > 6) return embarca();
        a.divideScalar(l);
        z.dir.lerp(a, 1 - Math.exp(-dt * (2.5 + z.volta * 4))).normalize();
        X.sp = lerp(X.sp, l > 130 ? 230 : 130, Math.min(1, dt * 3));
        if (l < X.sp * dt * 1.5) return embarca();
      } else {
        z.ang += dt * 1.05;
        a.set(z.p.x + Math.sin(z.ang) * 165, Math.max(z.p.y + 48, piso + 60), z.p.z + Math.cos(z.ang) * 165).sub(P.p).normalize();
        z.dir.lerp(a, 1 - Math.exp(-dt * 2.2)).normalize();
        X.sp = lerp(X.sp, 175, Math.min(1, dt * 2));
      }
      P.p.addScaledVector(z.dir, X.sp * dt);
      const y = Math.atan2(-z.dir.x, -z.dir.z),
        gira = wrapA(y - P.yaw);
      P.yaw = y;
      P.pitch = Math.asin(clamp(z.dir.y, -1, 1));
      P.roll = lerp(P.roll, clamp((gira / Math.max(dt, 0.001)) * 0.9, -1.1, 1.1), Math.min(1, dt * 4));
      P.d.copy(z.dir);
      P.g.position.copy(P.p);
      P.g.rotation.set(P.pitch, P.yaw, P.roll);
      P.g.updateMatrixWorld();
    }
    function camera(cam, dt) {
      const z = P.baz;
      if (!z) return false;
      X.semEu = true;
      /* na volta, olha pro caça chegando */
      if (z.volta > 0.15) {
        b.subVectors(P.p, z.p).normalize();
        e.set(Math.asin(clamp(b.y, -1, 1)) * 0.8, Math.atan2(-b.x, -b.z), 0);
      } else e.set(z.pitch, z.yaw, 0);
      const alvo = new T.Quaternion().setFromEuler(e);
      q.slerp(alvo, 1 - Math.exp(-dt * (z.volta ? 6 : 24)));
      cam.position.set(cam.aspect < 1 ? 0.3 : 0.95, cam.aspect < 1 ? 1.75 : 1.35, (cam.aspect < 1 ? 5 : 4) + z.coice * 0.5).applyQuaternion(q).add(z.p);
      cam.quaternion.copy(q);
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
      /* o mesmo botão salta, atira e chama o avião */
      usa: () => (P.baz ? (P.baz.tiros > 0 ? atira() : chama()) : salta()),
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
