/* Arena: até 5 caças, gente de verdade pela sala ao vivo e robôs pra completar.
   Cada aparelho manda só o próprio estado. Quem atira avisa o acerto, quem leva aplica o dano.
   O aparelho de quem chegou primeiro cuida dos robôs, do relógio e das rodadas. */
window.Arena = {
  MAX: 5,
  MISSEIS: [
    { nome: "Básico", preco: 0, vel: 430, giro: 2.6, dano: 40, cap: 2, n: 1, txt: "Lento, dá pra fugir" },
    { nome: "Veloz", preco: 150, vel: 610, giro: 2.7, dano: 45, cap: 3, n: 1, txt: "Chega antes da reação" },
    { nome: "Caçador", preco: 350, vel: 520, giro: 4.6, dano: 50, cap: 3, n: 1, txt: "Faz curva fechada" },
    { nome: "Duplo", preco: 600, vel: 540, giro: 3.6, dano: 45, cap: 4, n: 2, txt: "Dois de cada vez" },
    { nome: "Devastador", preco: 1000, vel: 520, giro: 4, dano: 120, cap: 3, n: 1, area: 75, txt: "Um acerto derruba" },
  ],
  /* contra a máquina. giro: curva; mira: erro do tiro; dano: por bala; missil: espera entre mísseis; juntos: quantos da escolta atiram de uma vez */
  DIF: {
    facil: { nome: "Fácil", giro: 0.72, vel: 0.88, mira: 0.07, dano: 1.6, missil: 2.2, rajada: 0.4, ve: 620, isca: 0.25, juntos: 1, n: 0.7 },
    medio: { nome: "Médio", giro: 1, vel: 1, mira: 0.03, dano: 3, missil: 1, rajada: 0.8, ve: 850, isca: 0.45, juntos: 2, n: 1 },
    dificil: { nome: "Difícil", giro: 1.3, vel: 1.1, mira: 0.016, dano: 4, missil: 0.65, rajada: 1.1, ve: 1150, isca: 0.65, juntos: 3, n: 1.3 },
    insano: { nome: "Muito difícil", giro: 1.6, vel: 1.2, mira: 0.007, dano: 5, missil: 0.42, rajada: 1.45, ve: 1500, isca: 0.88, juntos: 4, n: 1.6 },
  },
  BAZUCA: { nome: "Bazuca", vel: 470, giro: 3.4, dano: 135, area: 70, cap: 0, n: 1 },
  /* atributos de 0 a 1; na loja cada um sobe até 1 (100%) */
  ATRIB: { vel: "Velocidade", giro: "Curva", vida: "Blindagem", canhao: "Canhão", misseis: "Mísseis" },
  NAVES: {
    gaviao: { vel: 0.8, giro: 0.76, vida: 0.62, canhao: 0.7, misseis: 0.78, pro: "Furtivo: demora o dobro pra ser travado", contra: "Blindagem mediana" },
    arara: { vel: 0.7, giro: 0.95, vida: 0.52, canhao: 0.72, misseis: 0.62, pro: "Faz a curva mais fechada", contra: "Aguenta pouco tiro" },
    harpia: { vel: 0.96, giro: 0.58, vida: 0.6, canhao: 0.7, misseis: 0.62, pro: "A mais rápida de todas", contra: "Vira devagar" },
    boto: { vel: 0.52, giro: 0.58, vida: 0.97, canhao: 0.76, misseis: 0.7, pro: "Tanque: aguenta muito tiro", contra: "A mais lenta" },
    arraia: { vel: 0.68, giro: 0.64, vida: 0.66, canhao: 0.48, misseis: 0.97, pro: "Um míssil a mais e recarga rápida", contra: "Canhão fraco" },
    libelula: { vel: 0.62, giro: 0.8, vida: 0.64, canhao: 0.97, misseis: 0.46, pro: "Canhão que rasga", contra: "Recarga lenta de míssil" },
  },
  TIPOS: {
    dardo: { v: 1, g: 1, d: 1, txt: "Equilibrado" },
    foguete: { v: 0.82, g: 0.88, d: 1.35, txt: "Pesado: bate mais forte" },
    lapis: { v: 1.3, g: 0.95, d: 0.82, txt: "Veloz: chega antes" },
    peixe: { v: 0.92, g: 1.4, d: 0.9, txt: "Curva fechada" },
    broca: { v: 1, g: 0.95, d: 0.85, a: 45, txt: "Explode em área" },
  },
  RADIO: ["Atrás de ti!", "Me cobre!", "Tô indo aí", "Boa!", "Vem pro centro", "Te peguei!", "Socorro!", "Bora de novo"],
  MISSOES: [
    { txt: "Passe por 3 anéis", c: "aneis", n: 3, paga: 120 },
    { txt: "Derrube 2 caças", c: "abates", n: 2, paga: 200 },
    { txt: "Atravesse o túnel submerso", c: "tunel", n: 1, paga: 180 },
    { txt: "Passe de lado numa brecha", c: "brecha", n: 1, paga: 200 },
    { txt: "Passe por baixo de uma ponte", c: "ponte", n: 1, paga: 200 },
    { txt: "Entre por cima e dê uma volta no Maracanã", c: "estadio", n: 1, paga: 250 },
    { txt: "Quebre a barreira do som", c: "som", n: 1, paga: 80 },
    { txt: "Pegue 3 itens", c: "itens", n: 3, paga: 120 },
    { txt: "Despiste um míssil com iscas", c: "despiste", n: 1, paga: 160 },
    { txt: "Acerte um míssil", c: "missil", n: 1, paga: 150 },
  ],
  /* X: peças do jogo principal (ver index.html). sala: null = só robôs neste aparelho. */
  criar(X, { sala, cfg, regra, mapa }) {
    const { T, S, P, clamp, lerp, rnd, wrapA, dirOf } = X;
    const V = () => new T.Vector3(),
      D = window.Arena.DIF[regra.dif] || window.Arena.DIF.medio,
      a1 = V(),
      a2 = V(),
      a3 = V(),
      a4 = V();
    /* chegada: quem entrou primeiro é o dono da sala */
    const pres0 = (sala ? sala.peers() : []).filter((p) => !p.sameTab && p.presence?.v === 1 && p.presence.on).map((p) => +p.presence.j || 0),
      chegada = pres0.length ? Math.max(...pres0) + 1 : Date.now();
    const EU = sala ? sala.peers().find((p) => p.sameTab)?.peer || "eu" : "eu";
    let eu = EU,
      k = 0,
      d = 0,
      seq = 0,
      fila = [],
      acum = new Map(),
      acumT = 0,
      vivo = true,
      morto = 0,
      prot = 2.5,
      rd = null,
      dif = 0,
      temHora = false,
      host = !sala,
      hostId = null,
      pubT = 0,
      batida = 0,
      alerta = 0,
      bip = 0,
      fimVisto = 0,
      saiu = false,
      fora = false, // no Battle Royale: caiu ou chegou no meio, só assiste
      moeda = 0,
      tipoM = 0,
      tem = new Set([0]),
      cargas = 3,
      cargaT = 0,
      vooT = 0,
      missao = 0,
      feito = 0,
      eraSom = false,
      eraSub = 0,
      cine = null,
      zonaT = 0,
      avisoZ = -1,
      chuva = false,
      seguidos = 0,
      foraT = 0,
      alertaV = 0,
      lanca = null,
      asa = 0, // 1 = perdeu a esquerda, 2 = a direita
      ultimo = null; // quem acertou por último, pra dar o ponto se a queda vier depois
    const ataques = new Map(); // quem tá atirando em mim: id -> {t, forte}
    const base = window.Arena.NAVES[cfg.modelo] || window.Arena.NAVES.gaviao,
      nave = {},
      nivel = {};
    function zeraNave() {
      for (const a in window.Arena.ATRIB) {
        nave[a] = base[a];
        nivel[a] = 0;
      }
      aplicaNave();
    }
    /* transforma atributo em efeito de jogo */
    function aplicaNave() {
      Object.assign(X.nave, {
        vel: 0.82 + 0.3 * nave.vel,
        giro: 0.74 + 0.42 * nave.giro,
        canhao: 0.6 + 0.62 * nave.canhao,
        recarga: 13 - 7 * nave.misseis,
      });
    }
    const vidaDe = (v) => 0.55 + 0.75 * v,
      capDe = (i) => LOJA[i].cap + (nave.misseis > 0.94 ? 1 : 0);
    const conta = {},
      quedas = [],
      iscas = [],
      LOJA = window.Arena.MISSEIS,
      ordem = window.Arena.MISSOES.filter((m) => (m.c !== "tunel" || mapa.submerso) && (m.c !== "brecha" || mapa.brechas?.length) && (m.c !== "ponte" || mapa.passagens?.some((p) => p.tipo === "ponte")) && (m.c !== "estadio" || mapa.passagens?.some((p) => p.tipo === "dentro"))).map((m) => [Math.random(), m]).sort((a, b) => a[0] - b[0]).map((m) => m[1]);
    const royale = () => rd?.m === "royale",
      dura = () => rd?.t || 300;
    let lugarA = null,
      com = null,
      cenaP = false, // cena esperando a vez
      comR = -1;
    zeraNave();
    /* cerco do Battle Royale: espera, fecha, espera, fecha... igual pra todo mundo da sala, só depende da hora de início */
    const cerco = { x: 0, z: 0, r: 0, px: 0, pz: 0, pr: 0, fase: 0, fecha: false, resta: 0, dano: 6 };
    let plano = null;
    function zonaAgora() {
      const L = mapa.limites.r;
      if (!royale()) return Object.assign(cerco, { x: 0, z: 0, r: L, pr: 0 });
      if (plano?.ini !== rd.ini) {
        let k = Math.floor(rd.ini * 10) % 2147483647 || 7;
        const sorte = () => (k = (k * 48271) % 2147483647) / 2147483647,
          n = mapa.partidas.length || 1,
          px = mapa.partidas.reduce((q, p) => q + p.x, 0) / n,
          pz = mapa.partidas.reduce((q, p) => q + p.z, 0) / n,
          /* quem sai do porta-aviões também começa dentro */
          po = mapa.semPorto || !mapa.porto ? { x: px, z: pz } : mapa.porto,
          R0 = Math.min(L, Math.max(2400, Math.hypot(po.x - px, po.z - pz) / 2 + 1900)),
          c = [{ x: (px + po.x) / 2, z: (pz + po.z) / 2, r: R0 }];
        for (const f of [0.62, 0.38, 0.22, 0.1]) {
          const q = c[c.length - 1],
            r = Math.max(f * R0, 210),
            v = sorte() * 6.283,
            d = (q.r - r) * 0.75 * Math.sqrt(sorte());
          let x = q.x + Math.cos(v) * d,
            z = q.z + Math.sin(v) * d;
          const h = Math.hypot(x, z),
            m = Math.max(0, L - r);
          if (h > m) (x *= m / h), (z *= m / h);
          c.push({ x, z, r });
        }
        plano = { ini: rd.ini, c };
      }
      const c = plano.c,
        F = (dura() * 0.82) / 4,
        t = Math.max(0, tempo() - rd.ini),
        i = Math.min(4, Math.floor(t / F)),
        u = t - i * F,
        A = c[i],
        B = c[Math.min(4, i + 1)],
        ESP = F * 0.45,
        f = i > 3 ? 0 : clamp((u - ESP) / (F - ESP), 0, 1);
      cerco.x = lerp(A.x, B.x, f);
      cerco.z = lerp(A.z, B.z, f);
      cerco.r = lerp(A.r, B.r, f);
      cerco.px = B.x;
      cerco.pz = B.z;
      cerco.pr = i > 3 ? 0 : B.r;
      cerco.fase = i;
      cerco.fecha = i < 4 && u >= ESP;
      cerco.resta = i > 3 ? 0 : Math.ceil(cerco.fecha ? F - u : ESP - u);
      cerco.dano = [6, 8, 11, 15, 20][i];
      return cerco;
    }
    const foraZona = (p, folga = 0) => {
      const z = zonaAgora();
      return Math.hypot(p.x - z.x, p.z - z.z) > z.r - folga;
    };
    /* conta algo pras missões e paga quando completa */
    function marca(c, v = 1) {
      conta[c] = (conta[c] || 0) + v;
      const m = ordem[missao % ordem.length];
      if (m.c !== c) return;
      feito += v;
      if (feito < m.n) return;
      moeda += m.paga;
      missao++;
      feito = 0;
      X.feed("Missão cumprida! +" + m.paga + " moedas");
      X.beep(1320, 0.25);
    }
    const todos = new Map(), // id -> outro caça (gente ou robô)
      vistos = new Map(), // participante -> {pres, em, seq}
      misseis = [],
      itensFora = new Map(),
      n1 = (v) => Math.round(v * 10) / 10,
      n3 = (v) => Math.round(v * 1000) / 1000,
      num = (v, a, b, p = 0) => (Number.isFinite(v) ? clamp(v, a, b) : p);
    const agora = () => (Date.now() / 1000) % 36000,
      tempo = () => agora() + dif;
    const pontas = (c, a, b, g) => {
      a.copy(c?.pontas?.[0] || { x: -8.4, y: 0, z: 4 }).applyMatrix4(g.matrixWorld);
      b.copy(c?.pontas?.[1] || { x: 8.4, y: 0, z: 4 }).applyMatrix4(g.matrixWorld);
    };
    const rastros = window.Cacas.criarRastros(S),
      cone = window.Cacas.criarConeSonico(S);

    /* ---------- itens e anéis ---------- */
    const COR = { vida: 0x6dff9c, missil: 0xff5a3c, turbo: 0x9a7bff },
      grupo = new T.Group();
    S.add(grupo);
    const itens = mapa.itens.map((it, i) => {
      const m = new T.Mesh(
        it.tipo === "vida"
          ? new T.OctahedronGeometry(9)
          : it.tipo === "missil"
            ? new T.ConeGeometry(6, 18, 8)
            : new T.TorusGeometry(8, 3, 8, 16),
        new T.MeshBasicMaterial({ color: COR[it.tipo], toneMapped: false, fog: false }),
      );
      m.position.set(it.x, it.y, it.z);
      m.layers.enable(4);
      grupo.add(m);
      return { ...it, i, m };
    });
    const aneis = mapa.aneis.map((a) => {
      const m = new T.Mesh(
        new T.TorusGeometry(a.r, X.foto ? 1 : 2.4, 8, 56),
        new T.MeshBasicMaterial({ color: X.foto ? 0xffc27a : 0x9a7bff, toneMapped: false }),
      );
      m.position.set(a.x, a.y, a.z);
      m.lookAt(a.x + a.nx, a.y + a.ny, a.z + a.nz);
      m.layers.enable(3);
      grupo.add(m);
      return { ...a, m, lado: 0, t: 0 };
    });

    /* parede da zona do Battle Royale */
    const zona = new T.Mesh(
      new T.CylinderGeometry(1, 1, 1, 72, 1, true),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        uniforms: { t: { value: 0 }, r: { value: 1000 }, q: { value: 0 } },
        vertexShader:
          "varying vec2 u;varying float y;void main(){u=uv;vec4 p=modelMatrix*vec4(position,1.);y=p.y;gl_Position=projectionMatrix*viewMatrix*p;}",
        fragmentShader:
          "varying vec2 u;varying float y;uniform float t,r,q;void main(){float a=u.x*r*.16;float g=smoothstep(.93,1.,abs(sin(a)))+smoothstep(.95,1.,abs(sin(y*.05-t*1.5)));float f=.13+.38*g+q*(.10+.08*sin(t*6.));f*=smoothstep(900.,200.,y);gl_FragColor=vec4(mix(vec3(.42,.2,1.),vec3(.95,.3,1.),g)*f*1.25,1.);}",
      }),
    );
    zona.visible = false;
    zona.frustumCulled = false;
    grupo.add(zona);

    /* ---------- caças ---------- */
    function novo(id, c, robo) {
      c = window.Cacas.normalizar(c);
      const o = {
        id,
        robo,
        cfg: c,
        txt: JSON.stringify(c),
        nome: c.nome || "Piloto",
        cor: c.cor2,
        c: window.Cacas.criar(c, { jogador: false }),
        p: V(),
        d: V(),
        pE: V(),
        pD: V(),
        yaw: 0,
        pitch: 0,
        roll: 0,
        sp: 165,
        turbo: 0,
        hp: 100,
        max: 100,
        r: 15,
        k: 0,
        dm: 0,
        vivo: true,
        prot: 2,
        fogo: 0,
        alvo: "",
        gun: 0,
        alvoS: null,
        em: 0,
        dist: 1,
        ang: 9,
      };
      o.g = o.c.g;
      o.g.traverse((q) => {
        if (q.isMesh && !q.material.transparent) q.layers.enable(4);
      });
      S.add(o.g);
      todos.set(id, o);
      return o;
    }
    function tira(o) {
      S.remove(o.g);
      o.c.liberar();
      o.bzM?.liberar();
      todos.delete(o.id);
    }
    const acha = (id) => (id === eu ? euO : todos.get(id) || com?.acha(id));
    const euO = {
      id: eu,
      get p() {
        return P.p;
      },
      get d() {
        return P.d;
      },
      get sp() {
        return X.sp;
      },
      get vivo() {
        return vivo && !morto && !fora;
      },
      get nome() {
        return cfg.nome || "Você";
      },
      get k() {
        return k;
      },
      get dm() {
        return d;
      },
      cor: cfg.cor2,
      eu: true,
      pE: V(),
      pD: V(),
    };
    const vivos = () => {
      const l = euO.vivo ? [euO] : [];
      for (const o of todos.values()) if (o.vivo) l.push(o);
      return l;
    };
    function lugar(id) {
      let bom = mapa.partidas[0],
        n = -1;
      for (const s of mapa.partidas) {
        let m = 1e9;
        for (const o of vivos()) if (o.id !== id) m = Math.min(m, Math.hypot(o.p.x - s.x, o.p.z - s.z));
        m = Math.min(m, 1500) + Math.random() * 300;
        if (m > n) {
          n = m;
          bom = s;
        }
      }
      return bom;
    }
    /* gente nas vagas da frente, robô nas de trás */
    const fila5 = (id) => (/^b\d$/.test(id) ? 4 - id[1] : [eu, ...[...todos.values()].filter((o) => !o.robo).map((o) => o.id)].sort().indexOf(id));
    function nascer(inicio) {
      X.bazuca?.limpa();
      X.cena?.fim(true);
      if (cargas > 3) cargas = 3;
      const s = mapa.porta ? mapa.porta.vaga(fila5(eu)) : lugar(eu);
      lanca = mapa.porta ? { s, t: 0, espera: inicio ? 1.4 + s.atraso : 0.7, v: 0 } : null;
      P.p.set(s.x, s.y, s.z);
      P.yaw = s.yaw;
      P.pitch = P.roll = P.base = P.giro = P.quarto = 0;
      dirOf(P.yaw, 0, P.d);
      X.hp = 100;
      X.turbo = 1;
      X.ms = capDe(tipoM);
      cargas = 3;
      X.foco = null;
      eraSub = 0;
      X.sp = lanca ? 0 : 200;
      X.lancando = !!lanca;
      vivo = true;
      morto = 0;
      prot = 2.5;
      asa = X.asa = 0;
      ataques.clear();
      P.g.visible = true;
      X.encaixaCamera();
    }

    /* ---------- asa arrancada ---------- */
    const pedacos = [];
    function soltaAsa(o, lado) {
      const g = o.eu ? P.g : o.g,
        ds = window.Cacas.criarDestrocos(o.eu ? cfg : o.cfg),
        sin = lado === 1 ? -1 : 1;
      let bom = null;
      for (const p of ds.pecas) if (p.centro.x * sin > 2 && (!bom || p.centro.x * sin - Math.abs(p.centro.y) > bom.centro.x * sin - Math.abs(bom.centro.y))) bom = p;
      g.updateMatrixWorld();
      a1.set(sin * 5, 0, 4).applyMatrix4(g.matrixWorld);
      for (let i = 0; i < 14; i++) X.puff(a1.x, a1.y, a1.z, rnd(60, -60), rnd(50, -20), rnd(60, -60), 0.6, 3.5, 1, 1, 0.75, 0.35, 1, 1);
      for (let i = 0; i < 5; i++) X.puff(a1.x, a1.y, a1.z, rnd(12, -12), rnd(14), rnd(12, -12), 1.3, 7, 22, 0.2, 0.16, 0.16, 0.6, 0);
      X.sfx(1500, 0.5, clamp(1 - o.p.distanceTo(P.p) / 700, 0.05, 0.9));
      if (!bom || pedacos.length > 3) return ds.liberar();
      for (const p of ds.pecas) if (p !== bom) p.m.removeFromParent();
      ds.g.position.copy(o.p);
      ds.g.quaternion.copy(g.quaternion);
      ds.g.traverse((m) => m.isMesh && m.layers.enable(4));
      S.add(ds.g);
      a2.set(sin * 26, 12, 0).applyQuaternion(ds.g.quaternion);
      pedacos.push({ ds, m: bom.m, v: o.d.clone().multiplyScalar(o.sp * 0.55).add(a2), w: new T.Vector3(rnd(5, 2), rnd(3, -3), sin * rnd(9, 5)), t: 0 });
    }
    function passoPedacos(dt) {
      for (let i = pedacos.length - 1; i >= 0; i--) {
        const p = pedacos[i];
        p.t += dt;
        p.v.multiplyScalar(Math.exp(-dt * 0.55));
        p.v.y -= 24 * dt;
        p.ds.g.position.addScaledVector(p.v, dt);
        p.m.rotation.x += p.w.x * dt;
        p.m.rotation.y += p.w.y * dt;
        p.m.rotation.z += p.w.z * dt;
        p.m.getWorldPosition(a1);
        if (Math.random() < 0.7) X.puff(a1.x, a1.y, a1.z, 0, 3, 0, 1.6, 2, 8, 0.2, 0.17, 0.17, 0.45, 0);
        const agua = mapa.altura(a1.x, a1.z) < 0 && a1.y < 0;
        if (agua) espirra(a1.x, a1.z, 0.5);
        if (agua || p.t > 6 || a1.y < mapa.altura(a1.x, a1.z)) {
          p.ds.g.removeFromParent();
          p.ds.liberar();
          pedacos.splice(i, 1);
        }
      }
    }
    /* fogo e fumaça saindo do toco da asa */
    function tocoFuma(o, lado) {
      a1.set(lado === 1 ? -4 : 4, 0, 4).applyMatrix4((o.eu ? P.g : o.g).matrixWorld);
      X.puff(a1.x, a1.y, a1.z, o.d.x * o.sp * 0.5, o.d.y * o.sp * 0.5, o.d.z * o.sp * 0.5, 0.16, 4.5, 1.5, 1, 0.55, 0.18, 0.9, 1);
      X.puff(a1.x, a1.y, a1.z, rnd(3, -3), 5, rnd(3, -3), 2.4, 3.5, 19, 0.13, 0.11, 0.12, 0.62, 0);
    }
    function espirra(x, z, k) {
      for (let i = 0; i < 26 * k; i++) {
        const a = rnd(6.28),
          r = rnd(16, 3) * k;
        X.puff(x + Math.cos(a) * r, 1, z + Math.sin(a) * r, Math.cos(a) * rnd(26, 8) * k, rnd(75, 25) * k, Math.sin(a) * rnd(26, 8) * k, rnd(1.7, 0.8), 6 * k, 19 * k, 0.86, 0.91, 0.94, 0.55, 0);
      }
      for (let i = 0; i < 10 * k; i++) X.puff(x + rnd(5, -5), 2, z + rnd(5, -5), 0, rnd(110, 60) * k, 0, 1.5, 9 * k, 24 * k, 0.92, 0.95, 0.97, 0.6, 0);
      const l = Math.hypot(x - P.p.x, z - P.p.z);
      X.sfx(1100, 1.5, clamp(1 - l / 1100, 0.05, 1) * k);
      X.sfx(260, 1.1, clamp(1 - l / 1100, 0.05, 1) * k);
    }
    const ladoDaBatida = (yaw, h) => {
      const s = Math.cos(yaw) * h.nx - Math.sin(yaw) * h.nz;
      return Math.abs(s) < 0.12 ? (Math.random() < 0.5 ? 1 : 2) : s > 0 ? 1 : 2;
    };

    /* ---------- dano ---------- */
    const evento = (tipo, de, para, v, w = 0) => {
      if (!sala) return;
      fila.push([++seq, tipo, de, para, v, w]);
      if (fila.length > 14) fila.shift();
    };
    function dano(de, para, v, mis = 0) {
      if (rd?.v) return;
      if (/^x[0-4b]$/.test(para)) return void (de === eu && com?.acha(para) && com.leva(com.acha(para), v, mis));
      if (para === eu) return levar(de, v, mis);
      const o = todos.get(para);
      if (!o || !o.vivo) return;
      if (o.robo && host) return roboLeva(o, de, v, mis);
      if (mis) return evento("h", de, para, v, 1);
      const q = de + "|" + para;
      acum.set(q, (acum.get(q) || 0) + v);
    }
    function levar(de, v, mis = 0) {
      if (!euO.vivo || prot > 0 || X.congela || lanca) return;
      const antes = X.hp;
      X.levou(v / vidaDe(nave.vida));
      if (antes >= 30 && X.hp < 30 && X.hp > 0) window.Falas?.diz("fraco", cfg);
      if (de) {
        ultimo = { de, t: tempo() };
        ataques.set(de, { t: performance.now(), forte: 1 });
      }
      if (X.hp <= 0) derruba(de, mis);
    }
    /* mis: 0 tiro ou batida, 1 míssil, 2 água */
    function derruba(de, mis) {
      if (!euO.vivo) return;
      if (!de && ultimo && Math.abs(tempo() - ultimo.t) < 7) de = ultimo.de;
      ultimo = null;
      X.hp = 0;
      d++;
      morto = mis ? 4.6 : 3.4;
      vivo = false;
      if (royale()) fora = true;
      P.g.visible = false;
      X.release();
      evento("k", eu, de || "", mis);
      contaMorte(euO, de, mis);
    }
    function roboLeva(o, de, v, mis = 0) {
      if (o.prot > 0 || o.lanca) return;
      o.hp -= v / vidaDe(window.Arena.NAVES[o.cfg.modelo]?.vida ?? 0.6);
      if (o.hp <= 0) {
        o.hp = 0;
        o.vivo = false;
        o.dm++;
        o.volta = royale() ? 1e9 : 3.5;
        evento("k", o.id, de || "", mis);
        contaMorte(o, de, mis);
      }
    }
    /* Vale pra todo mundo: explosão, aviso e ponto pra quem este aparelho cuida. */
    function contaMorte(o, de, mis) {
      const m = de && de !== o.id ? acha(de) : null;
      cai(o, m, mis);
      if (m === euO) {
        k++;
        X.bazuca?.abate(1, o);
        moeda += mis === 1 ? 200 : 150;
        marca("abates");
        if (mis === 1) marca("missil");
      }
      else if (m?.robo && host) m.k++;
      const F = window.Falas,
        eles = (q) => ({ piloto: q.cfg.piloto, nome: q.nome });
      if (o.eu) {
        seguidos = 0;
        F?.zera();
        if (m && Math.random() < 0.6) F?.diz("provoca", eles(m));
        else F?.diz("morri", cfg);
      } else if (m === euO) {
        seguidos++;
        if (F?.abateu(...(X.saidaSom?.() || []))) {
          /* o locutor já falou */
        } else if (seguidos < 2 && Math.random() < 0.3) F?.diz("morri", eles(o));
        else F?.diz(seguidos > 2 ? "tripla" : seguidos === 2 ? "dupla" : "abate", cfg);
      }
      if (m && m !== euO) F?.outroMatou();
      if (royale() && euO.vivo && vivos().length === 2) setTimeout(() => !saiu && F?.diz("ultimos", cfg), 3500);
      if (o.eu) X.feed(m ? m.nome + " te derrubou" : mis === 2 ? "Caiu na água!" : "Tu bateu!");
      else if (m === euO) X.feed("Tu derrubou " + o.nome + "!");
      else if (m) X.feed(m.nome + " derrubou " + o.nome, 1);
    }

    /* ---------- queda: destroços, fogo, piloto ejetando e a câmera do abate ---------- */
    function cai(o, quem, mis) {
      const longe = o.eu ? 0 : o.p.distanceTo(P.p),
        filma = o.eu || (quem === euO && mis === 1 && !X.calmo && !cine && !X.cena && !P.baz && euO.vivo);
      if (!filma && (longe > 1400 || quedas.length > 2)) {
        X.boom(o.p, 1.3);
        return;
      }
      if (mis === 2) espirra(o.p.x, o.p.z, 1.3);
      const c = o.eu ? cfg : o.cfg,
        ds = window.Cacas.criarDestrocos(c),
        q = {
          ds,
          c,
          p: o.p.clone(),
          v: o.d.clone().multiplyScalar(Math.min(o.sp, 200) * 0.45),
          t: 0,
          agua: mis === 2,
          espera: filma && mis === 1 ? 0.75 : 0,
          mis: null,
          pil: null,
          foi: false,
          longe,
          som: clamp(1.1 - longe / 1500, 0.15, 1),
        };
      ds.g.position.copy(o.p);
      ds.g.rotation.set(o.eu ? P.pitch : o.pitch, o.eu ? P.yaw : o.yaw, o.eu ? P.roll : o.roll, "YXZ");
      ds.g.updateMatrixWorld();
      q.quat = ds.g.quaternion.clone();
      ds.g.traverse((m) => m.isMesh && m.layers.enable(4));
      S.add(ds.g);
      for (const x of ds.pecas) {
        x.v = x.centro.clone().multiplyScalar(rnd(5.5, 2.5)).add(new T.Vector3(rnd(9, -9), rnd(16, 0), rnd(9, -9)));
        x.w = new T.Vector3(rnd(4, -4), rnd(4, -4), rnd(5, -5));
      }
      if (q.espera) {
        q.mis = window.Cacas.criarMissil(quem?.eu ? cfg : quem?.cfg || c);
        q.de = new T.Vector3(rnd(0.5, -0.5), rnd(0.5, 0.1), 1).applyQuaternion(q.quat).normalize();
        S.add(q.mis);
      }
      quedas.push(q);
      if (filma) {
        /* procura um lado sem parede pra pôr a câmera */
        const yaw = o.eu ? P.yaw : o.yaw;
        let ang = yaw + 2.2;
        for (const a of [2.2, -2.2, 1.4, -1.4, 0.6, -0.6]) {
          a1.set(-Math.sin(yaw + a), 0.22, -Math.cos(yaw + a)).multiplyScalar(46).add(o.p);
          if (visada(o.p, a1)) {
            ang = yaw + a;
            break;
          }
        }
        cine = { q, ang, t: 0, dura: o.eu ? (mis ? 4.3 : 3) : 5, meu: !!o.eu, giro: rnd() < 0.5 ? 0.35 : -0.35 };
        if (!o.eu) {
          X.congela = true;
          window.Falas?.trilha();
        }
      }
    }
    function fimCine() {
      if (!cine) return;
      if (!cine.meu) {
        window.Falas?.trilhaFim();
        X.congela = false;
        prot = Math.max(prot, 1.4);
        X.encaixaCamera();
      }
      cine = null;
    }
    function passoQuedas(dtR) {
      for (let i = quedas.length - 1; i >= 0; i--) {
        const q = quedas[i],
          foco = cine?.q === q,
          dt = foco ? dtR * (q.espera > 0 ? 0.55 : q.t < 0.9 ? 0.4 : 0.85) : dtR;
        if (q.espera > 0) {
          q.espera -= dt;
          q.p.addScaledVector(q.v, dt);
          q.ds.g.position.copy(q.p);
          const l = Math.max(q.espera, 0) * 210;
          q.mis.position.copy(q.p).addScaledVector(q.de, l);
          a2.copy(q.de).negate();
          q.mis.quaternion.setFromRotationMatrix(MT.lookAt(ZERO, a2, CIMA));
          const m = q.mis.position;
          X.puff(m.x, m.y, m.z, 0, 0, 0, 1.1, 2.2, 7, 1, 0.93, 0.9, 0.6, 0);
          X.puff(m.x, m.y, m.z, 0, 0, 0, 0.08, 7, 3, 1, 0.7, 0.3, 1, 1);
          if (q.espera > 0) continue;
          S.remove(q.mis);
        }
        if (q.agua) {
          /* afunda: freia na água, boia um instante e desce de bico, soltando bolha */
          q.foi = true;
          q.t += dtR;
          q.v.multiplyScalar(Math.exp(-dtR * 2.6));
          q.p.x += q.v.x * dtR;
          q.p.z += q.v.z * dtR;
          q.p.y = 0.8 + 0.5 * Math.sin(q.t * 3) * Math.exp(-q.t) - Math.max(0, q.t - 0.9) ** 1.7 * 2.6;
          q.ds.g.position.copy(q.p);
          q.ds.g.rotation.x = -Math.min(q.t * 0.22, 0.95);
          q.ds.g.rotation.z += (0.35 - q.ds.g.rotation.z) * dtR * 0.5;
          q.ds.brasa?.(0);
          if (Math.random() < 0.6) X.puff(q.p.x + rnd(12, -12), 0.8, q.p.z + rnd(12, -12), 0, rnd(5, 1), 0, 1.1, 2.5, 9, 0.88, 0.92, 0.94, 0.4, 0);
          if (Math.random() < 0.3) X.puff(q.p.x, 2, q.p.z, rnd(3, -3), 9, rnd(3, -3), 2.6, 4, 20, 0.7, 0.72, 0.74, 0.35, 0);
          if (q.t > 6) {
            S.remove(q.ds.g);
            q.ds.liberar();
            quedas.splice(i, 1);
          }
          continue;
        }
        if (!q.foi) {
          q.foi = true;
          X.boom(q.p, foco ? 0.75 : 1.4);
          X.sfx(500, 1.8, q.som);
          X.sfx(140, 1.4, q.som);
          if (foco) X.treme(2.2);
        }
        q.t += dt;
        q.p.addScaledVector(q.v, dt);
        q.v.multiplyScalar(Math.exp(-dt * 0.5));
        q.v.y -= 9 * dt;
        q.ds.brasa?.(clamp(1 - q.t / 4, 0, 1));
        q.ds.g.position.copy(q.p);
        for (const x of q.ds.pecas) {
          x.m.position.addScaledVector(x.v, dt);
          x.v.multiplyScalar(Math.exp(-dt * 0.7));
          x.m.rotation.x += x.w.x * dt;
          x.m.rotation.y += x.w.y * dt;
          x.m.rotation.z += x.w.z * dt;
          if (Math.random() < (x.fogo ? 0.75 : 0.25)) {
            a1.copy(x.centro).add(x.m.position).applyQuaternion(q.quat).add(q.p);
            X.puff(a1.x, a1.y, a1.z, 0, 5, 0, 0.45, 3.4, 1, 1, 0.5, 0.16, 0.8, 1);
            X.puff(a1.x, a1.y, a1.z, rnd(2, -2), 7, rnd(2, -2), 1.5, 2, 7, 0.16, 0.13, 0.15, 0.42, 0);
          }
        }
        if (!q.pil && q.t > 0.22) {
          q.pil = window.Bazuca.modelo(T, q.c, true);
          q.pp = q.p.clone().add(a1.set(0, 3, -4).applyQuaternion(q.quat));
          q.pv = new T.Vector3(q.v.x * 0.5, 46, q.v.z * 0.5);
          q.pil.g.traverse((m) => m.isMesh && m.layers.enable(4));
          S.add(q.pil.g);
        }
        if (q.pil) {
          const pq = clamp((q.t - 1) / 0.6, 0, 1);
          q.pv.y += (pq > 0.2 ? (-7 - q.pv.y) * 2.4 : -26) * dt;
          q.pv.x *= Math.exp(-dt * 0.8);
          q.pv.z *= Math.exp(-dt * 0.8);
          q.pp.addScaledVector(q.pv, dt);
          q.pil.g.position.copy(q.pp);
          q.pil.g.rotation.y += dt * 0.5;
          q.pil.atualizar(dt, q.t, pq, null, 0);
          if (q.t < 0.8) X.puff(q.pp.x, q.pp.y - 2, q.pp.z, 0, -30, 0, 0.3, 4, 1, 1, 0.7, 0.3, 1, 1);
        }
        if (q.t > (q.longe > 700 ? 4 : 7)) {
          S.remove(q.ds.g);
          q.ds.liberar();
          if (q.pil) {
            S.remove(q.pil.g);
            q.pil.liberar();
          }
          quedas.splice(i, 1);
        }
      }
      if (cine && (cine.t += dtR) > cine.dura) fimCine();
    }
    /* devolve true quando a câmera é do abate */
    function camera(cam, dt) {
      if (!cine) return false;
      const q = cine.q;
      cine.ang += cine.giro * dt * (q.foi ? 0.6 : 1);
      const alvo = q.pil && q.t > 0.9 ? a1.copy(q.p).lerp(q.pp, clamp((q.t - 0.9) * 1.6, 0, 0.92)) : a1.copy(q.p);
      if (q.agua) alvo.y = Math.max(alvo.y, -2);
      const l = q.espera > 0 ? lerp(30, 42, q.espera / 0.75) : q.pil && q.t > 1 ? 26 : 38;
      cine.l = cine.l === undefined ? l : lerp(cine.l, l, Math.min(1, dt * 3));
      cam.position.set(alvo.x - Math.sin(cine.ang) * cine.l, (q.agua ? 11 : alvo.y + 9), alvo.z - Math.cos(cine.ang) * cine.l);
      cam.up.set(0, 1, 0);
      cam.lookAt(alvo);
      return true;
    }

    /* ---------- iscas ---------- */
    function soltaIscas(o) {
      const l = [];
      for (let i = 0; i < 8; i++) {
        const f = {
          p: o.p.clone(),
          v: new T.Vector3(Math.cos(i * 0.785) * 55, rnd(30, -5), Math.sin(i * 0.785) * 55).addScaledVector(o.d, o.sp * 0.35),
          l: rnd(2.6, 1.9),
        };
        iscas.push(f);
        l.push(f);
      }
      if (iscas.length > 40) iscas.splice(0, iscas.length - 40);
      X.sfx(3200, 0.5, clamp(0.6 - o.p.distanceTo(P.p) / 900, 0.05, 0.6), "highpass");
      for (const m of misseis) {
        if (m.para !== o.id || m.isca || m.p.distanceTo(o.p) > 650 || Math.random() > (m.tipo === 4 ? 0.7 : 0.88)) continue;
        m.isca = l[Math.floor(Math.random() * l.length)];
        if (o.eu) {
          marca("despiste");
          X.feed("Despistou!");
          window.Falas?.diz("despiste", cfg);
        }
      }
    }
    function isca() {
      if (!euO.vivo || cargas < 1 || cine || X.cena) return X.beep(220, 0.1);
      cargas--;
      com?.cega();
      soltaIscas(euO);
      evento("f", eu, "", 0);
    }
    function passoIscas(dt) {
      for (let i = iscas.length - 1; i >= 0; i--) {
        const f = iscas[i];
        if ((f.l -= dt) <= 0) {
          iscas.splice(i, 1);
          continue;
        }
        f.v.multiplyScalar(Math.exp(-dt * 0.9));
        f.v.y -= 16 * dt;
        f.p.addScaledVector(f.v, dt);
        X.puff(f.p.x, f.p.y, f.p.z, 0, 0, 0, 0.12, 13, 6, 1, 0.85, 0.55, 1, 1);
        if (Math.random() < 0.5) X.puff(f.p.x, f.p.y, f.p.z, 0, 2, 0, 1.3, 1.5, 6, 1, 0.95, 0.92, 0.4, 0);
      }
    }

    /* ---------- tiros e mísseis ---------- */
    const perto = (o, p, q, r) => {
      a3.subVectors(q, p);
      a4.subVectors(o, p);
      const t = clamp(a4.dot(a3) / (a3.lengthSq() || 1), 0, 1);
      return a4.addScaledVector(a3, -t).lengthSq() < r * r;
    };
    function bala(b) {
      if (mapa.bloqueia(b.o, b.p)) {
        b.l = 0;
        X.puff(b.p.x, b.p.y, b.p.z, 0, 6, 0, 0.25, 8, 3, 1, 0.75, 0.4, 0.9, 1);
        return;
      }
      if (!b.real) return;
      if (b.dono === eu && com?.bala(b.o, b.p, 4 * X.nave.canhao)) return void (b.l = 0);
      for (const o of vivos()) {
        if (o.id === b.dono || !perto(o.p, b.o, b.p, b.dono === eu ? 14 : 8)) continue;
        b.l = 0;
        X.puff(o.p.x + rnd(5, -5), o.p.y + rnd(4, -4), o.p.z + rnd(5, -5), 0, 0, 0, 0.16, 15, 5, 1, 0.7, 0.35, 0.9, 1);
        dano(b.dono, o.id, b.dono === eu ? 4 * X.nave.canhao : D.dano);
        return;
      }
    }
    function missil(de, para, real, tipo = 0, lado = 0, orig = null) {
      const o = acha(de),
        M = tipo === 9 ? window.Arena.BAZUCA : LOJA[tipo] || LOJA[0],
        c = o === euO ? cfg : o?.cfg;
      if (!o || !c || misseis.length > 14) return;
      const g = window.Cacas.criarMissil(c);
      S.add(g);
      if (tipo === 4) g.scale.setScalar(1.5);
      if (tipo === 9) g.scale.setScalar(0.8);
      const J = tipo === 9 ? { v: 1, g: 1, d: 1 } : window.Arena.TIPOS[c.missil] || window.Arena.TIPOS.dardo,
        MM = { ...M, vel: M.vel * J.v, giro: M.giro * J.g, dano: M.dano * J.d, area: Math.max(M.area || 0, J.a || 0) };
      const m = { g, de, para, real, tipo, M: MM, p: o.p.clone().addScaledVector(o.d, 6), d: o.d.clone(), o: V(), l: 5.5, sp: o.sp + 70 };
      if (orig) {
        m.p.copy(orig.p);
        m.d.copy(orig.d).normalize();
        m.sp = 210;
      }
      if (lado) m.d.add(a1.set(-o.d.z, 0.1, o.d.x).multiplyScalar(lado * 0.35)).normalize();
      misseis.push(m);
      X.sfx(2600, 0.9, clamp(0.7 - o.p.distanceTo(P.p) / 1200, 0.05, 0.6), "bandpass");
    }
    function lancar() {
      if (P.baz) return X.bazuca.usa();
      if (!euO.vivo || X.ms < 1 || rd?.v || cine || lanca) return;
      if (!X.travado) return X.beep(220, 0.12);
      X.ms--;
      const M = LOJA[tipoM];
      for (let i = 0; i < M.n; i++) missil(eu, X.lock.id, true, tipoM, M.n > 1 ? (i ? 1 : -1) : 0);
      evento("m", eu, X.lock.id, tipoM);
      window.Falas?.diz("missil", cfg, 0.6);
    }
    function passoMisseis(dt) {
      alerta = 0;
      for (let i = misseis.length - 1; i >= 0; i--) {
        const m = misseis[i],
          alvo = acha(m.para);
        m.l -= dt;
        m.sp = Math.min(m.sp + 300 * dt, m.M.vel);
        m.o.copy(m.p);
        if (m.isca) {
          a1.subVectors(m.isca.p, m.p);
          if (a1.length() < 14 || m.isca.l <= 0) m.l = 0;
          m.d.lerp(a1.normalize(), Math.min(1, dt * 6)).normalize();
        } else if (alvo?.vivo && !(m.tipo === 9 && m.l > 5.3)) {
          a1.subVectors(alvo.p, m.p);
          const dist = a1.length();
          a1.divideScalar(dist || 1);
          if (a1.dot(m.d) > -0.1) m.d.lerp(a1, Math.min(1, dt * m.M.giro)).normalize();
          if (alvo === euO) alerta = Math.max(alerta, clamp(1.4 - dist / 900, 0.25, 1));
        }
        m.p.addScaledVector(m.d, m.sp * dt);
        m.g.position.copy(m.p);
        m.g.quaternion.setFromRotationMatrix(MT.lookAt(ZERO, m.d, CIMA));
        X.puff(m.p.x, m.p.y, m.p.z, 0, 0, 0, 0.9, 3, 9, 1, 0.93, 0.9, 0.55, 0);
        let fim = m.l <= 0 || mapa.bloqueia(m.o, m.p);
        /* a bazuca sem mira travada explode em quem estiver no caminho */
        if (m.tipo === 9 && !fim) {
          const q = [...vivos(), ...(com?.alvos() || [])].find((o) => o.id !== m.de && (o.id === "xb" ? com.noJumbo(m.p, 4) : perto(o.p, m.o, m.p, 18)));
          if (q) {
            fim = m.bateu = true;
            if (m.real) dano(m.de, q.id, m.M.dano, 1);
          }
        }
        if (m.bateu) {
          /* já contou */
        } else if (!fim && !m.isca && alvo?.vivo && (alvo.id === "xb" ? com.noJumbo(m.p, 5) : perto(alvo.p, m.o, m.p, 16))) {
          fim = true;
          if (m.real) dano(m.de, m.para, m.M.dano, 1);
        } else if (fim && m.real && m.M.area)
          for (const o of vivos()) if (o.id !== m.de && o.p.distanceTo(m.p) < m.M.area) dano(m.de, o.id, 40, 1);
        if (fim) {
          X.boom(m.p, m.tipo === 9 ? 1.5 : m.tipo === 4 ? 1.1 : 0.5);
          S.remove(m.g);
          misseis.splice(i, 1);
        }
      }
      if (alerta && !alertaV) window.Falas?.diz("travado", cfg, 0.75);
      alertaV = alerta;
      if (alerta && (bip -= dt) <= 0) {
        bip = lerp(0.5, 0.12, alerta);
        X.beep(880, 0.07, 0.16);
      }
    }
    const MT = new T.Matrix4(),
      ZERO = V(),
      CIMA = new T.Vector3(0, 1, 0);

    /* tiros dos outros: robô deste aparelho vale dano, o resto é só visual */
    function atira(o, dt) {
      o.gun -= dt;
      if (!o.fogo || !o.vivo || o.gun > 0) return;
      o.gun = 0.1;
      const alvo = acha(o.alvo);
      a1.copy(o.d);
      if (alvo?.vivo) {
        const l = alvo.p.distanceTo(o.p);
        a1.copy(alvo.d).multiplyScalar((alvo.sp * l) / 900).add(alvo.p).sub(o.p).normalize();
        const q = o.robo ? D.mira : 0.006;
        a1.x += rnd(q, -q);
        a1.y += rnd(q, -q);
        a1.z += rnd(q, -q);
        a1.normalize();
      }
      a2.copy(o.p).addScaledVector(o.d, 11);
      const b = X.shot(a2, a1, 900, false);
      b.dono = o.id;
      b.real = !!(o.robo && host);
      const l = o.p.distanceTo(P.p);
      if (l < 500) X.sfx(2000, 0.08, 0.12 * (1 - l / 500), "bandpass");
    }

    /* catapulta: segura, solta o vapor e joga o caça pra fora do convés. true = já tá voando */
    function corre(l, o, dt) {
      l.t += dt;
      const p = o.p;
      if (l.t < l.espera) {
        o.sp = 0;
        if (Math.random() < 0.5) X.puff(p.x + rnd(6, -6), l.s.y - 2, p.z + rnd(6, -6), rnd(3, -3), rnd(7, 2), rnd(3, -3), 1.3, 3, 14, 0.85, 0.88, 0.9, 0.3, 0);
        return false;
      }
      l.v += 125 * dt;
      o.sp = l.v;
      const f = l.v * dt;
      l.d = (l.d || 0) + f;
      p.x -= Math.sin(l.s.yaw) * f;
      p.z -= Math.cos(l.s.yaw) * f;
      if (Math.random() < 0.8) X.puff(p.x, l.s.y - 2.2, p.z, rnd(3, -3), rnd(5, 1), rnd(3, -3), 1.6, 3, 16, 0.85, 0.88, 0.9, 0.34, 0);
      const sai = l.d > l.s.corre - 8;
      if (sai) p.y += 1;
      return sai;
    }

    /* ---------- robôs ---------- */
    function visada(p, q) {
      const l = p.distanceTo(q),
        n = Math.ceil(l / 60);
      const u = V().copy(p),
        w = V();
      for (let i = 1; i <= n; i++) {
        w.lerpVectors(p, q, i / n);
        if (mapa.bloqueia(u, w)) return false;
        u.copy(w);
      }
      return true;
    }
    function pontoPerto(p) {
      const l = mapa.livre
        .map((w, i) => [i, Math.hypot(w.x - p.x, w.y - p.y, w.z - p.z) + (w.ligs.length ? 0 : 1e5)])
        .sort((a, b) => a[1] - b[1]);
      for (const [i] of l.slice(0, 5)) if (visada(p, a4.copy(mapa.livre[i]).clone())) return i;
      return l[0][0];
    }
    function nasceRobo(o) {
      const s = mapa.porta ? mapa.porta.vaga(fila5(o.id)) : lugar(o.id);
      o.lanca = mapa.porta ? { s, t: 0, espera: 0.8 + s.atraso, v: 0 } : null;
      o.p.set(s.x, s.y, s.z);
      o.yaw = s.yaw;
      o.pitch = o.roll = 0;
      dirOf(o.yaw, 0, o.d);
      Object.assign(o, { asa: 0, hp: 100, vivo: true, prot: 2.5, wp: -1, foge: 0, pensa: 0, fogo: 0, ms: rnd(12, 6) * D.missil, batida: 0 });
    }
    function robo(o, dt) {
      if (!o.vivo) {
        if ((o.volta -= dt) <= 0) nasceRobo(o);
        return;
      }
      if (o.lanca) {
        if (corre(o.lanca, o, dt)) {
          o.lanca = null;
          o.prot = 2;
          o.pitch = 0.22;
        }
        dirOf(o.yaw, o.pitch, o.d);
        o.turbo = 1;
        return;
      }
      o.prot -= dt;
      o.foge -= dt;
      o.ms -= dt;
      o.batida -= dt;
      o.isca = (o.isca ?? 0) - dt;
      if (o.isca <= 0)
        for (const m of misseis)
          if (m.para === o.id && !m.isca && m.p.distanceTo(o.p) < 320) {
            o.isca = 13;
            if (Math.random() < D.isca) {
              soltaIscas(o);
              evento("f", o.id, "", 0);
            }
            break;
          }
      if (o.wp === undefined) o.wp = -1;
      if ((o.pensa -= dt) <= 0) {
        o.pensa = rnd(0.8, 0.4);
        let m = 1e9,
          al = null;
        for (const q of vivos())
          if (q !== o) {
            const l = q.p.distanceTo(o.p) * (q.id === o.alvo ? 0.7 : 1);
            if (l < m) {
              m = l;
              al = q;
            }
          }
        o.alvo = al?.id || "";
        o.ve = !!al && m < D.ve && visada(o.p, al.p);
      }
      const al = acha(o.alvo),
        l = al ? al.p.distanceTo(o.p) : 1e9;
      const caca = o.ve && al?.vivo && o.foge <= 0;
      if (caca) {
        a1.copy(al.d).multiplyScalar((al.sp * l) / 900).add(al.p).sub(o.p).normalize();
        o.wp = -1;
        if (l < 150) {
          o.foge = rnd(4, 2);
          o.ve = false;
        }
      } else {
        if (!mapa.livre[o.wp]) {
          o.wp = pontoPerto(o.p);
          o.wpT = 12;
        }
        let w = mapa.livre[o.wp];
        o.wpT -= dt;
        if (Math.hypot(w.x - o.p.x, w.y - o.p.y, w.z - o.p.z) < 110) {
          const ops = w.ligs.filter((i) => i !== o.wpA);
          let bom = ops[Math.floor(Math.random() * ops.length)] ?? w.ligs[0];
          if (al && Math.random() < 0.65)
            for (const i of ops) if (al.p.distanceTo(a4.copy(mapa.livre[i])) < al.p.distanceTo(a3.copy(mapa.livre[bom]))) bom = i;
          o.wpA = o.wp;
          o.wp = bom ?? -1;
          o.wpT = 14;
          w = mapa.livre[bom] || w;
        } else if (o.wpT < 0) o.wp = -1;
        a1.set(w.x, w.y, w.z).sub(o.p).normalize();
      }
      if (royale() && foraZona(o.p, Math.min(120, cerco.r * 0.3))) a1.set(cerco.x - o.p.x, 120 - o.p.y * 0.3, cerco.z - o.p.z).normalize();
      /* desvia de quem vem na direção dele */
      for (const q of vivos())
        if (q !== o) {
          a2.subVectors(o.p, q.p);
          const l2 = a2.length();
          if (l2 < 130 && a2.dot(o.d) < 0) a1.addScaledVector(a2, (1.5 * (1 - l2 / 130)) / (l2 || 1)).normalize();
        }
      const c = mapa.colide(a2.copy(o.p).addScaledVector(o.d, 85), 20);
      if (c) {
        a1.x += c.nx * 1.6;
        a1.y += c.ny * 1.6;
        a1.z += c.nz * 1.6;
        a1.normalize();
      }
      /* quem vem colado numa Cobra não consegue frear a tempo: passa do lado e fica na frente */
      if (al && (al === euO ? P.nariz : al.nariz) > 0.5 && l < 500 && !(o.passou > 0) && a2.subVectors(al.p, o.p).dot(o.d) > l * 0.7) {
        o.passou = 3.4;
        o.passouY = (al === euO ? P.yaw : al.yaw) + (Math.random() < 0.5 ? 0.09 : -0.09);
      }
      const passou = (o.passou = (o.passou || 0) - dt) > 0;
      if (passou && !mapa.colide(a2.copy(o.p).addScaledVector(o.d, 85), 20)) {
        o.foge = Math.max(o.foge, 0.5);
        a1.set(-Math.sin(o.passouY), 0.05, -Math.cos(o.passouY));
      }
      const dy = wrapA(Math.atan2(-a1.x, -a1.z) - o.yaw),
        pi = clamp(Math.asin(clamp(a1.y, -1, 1)), -0.95, 0.95);
      o.yaw += clamp(dy, -1.35 * D.giro * dt, 1.35 * D.giro * dt);
      o.pitch += clamp(pi - o.pitch, -1.3 * D.giro * dt, 1.3 * D.giro * dt);
      o.roll = lerp(o.roll, clamp(dy * 2.2, -1.25, 1.25), Math.min(1, dt * 4));
      dirOf(o.yaw, o.pitch, o.d);
      const quer = (passou ? 215 : Math.abs(dy) > 0.7 ? 115 : caca ? 165 : 185) * (0.85 + 0.22 * (window.Arena.NAVES[o.cfg.modelo]?.vel ?? 0.7)) * D.vel;
      o.sp = lerp(o.sp, quer, Math.min(1, dt * 1.6));
      o.turbo = o.sp > 175 ? 0.6 : 0.2;
      o.p.addScaledVector(o.d, o.sp * dt);
      const h = mapa.colide(o.p, 7);
      if (h) {
        o.p.x += h.nx * h.prof;
        o.p.y += h.ny * h.prof;
        o.p.z += h.nz * h.prof;
        o.pitch = clamp(o.pitch + h.ny * 0.4 + 0.1, -0.9, 0.9);
        o.yaw = lerp(o.yaw, o.yaw + wrapA(Math.atan2(-h.nx, -h.nz) - o.yaw), h.ny > 0.7 ? 0 : 0.25);
        o.wp = -1;
        if (o.batida <= 0) {
          o.batida = 1.6;
          if (o.asa) roboLeva(o, "", 30);
          else {
            o.asa = ladoDaBatida(o.yaw, h);
            roboLeva(o, "", 9);
          }
        }
      }
      if (!mapa.submerso?.(o.p)) o.p.y = clamp(o.p.y, 14, mapa.limites.teto);
      if (foraZona(o.p)) {
        o.zt = (o.zt || 0) + dt;
        if (royale() && o.zt > 1) {
          o.zt = 0;
          roboLeva(o, "", 5);
        }
      }
      a1.copy(al ? al.p : o.p).sub(o.p).normalize();
      const mira = caca && l < 620 && a1.dot(o.d) > 0.965;
      o.rajada = mira ? (o.rajada || 0) + dt : 0;
      o.fogo = mira && o.rajada % 1.9 < D.rajada ? 1 : 0;
      if (mira && o.ms <= 0 && l > 180) {
        o.ms = rnd(18, 10) * D.missil;
        const tp = Math.min(3, Math.floor(o.k / 2));
        missil(o.id, o.alvo, true, tp);
        evento("m", o.id, o.alvo, tp);
      }
    }

    /* ---------- rede ---------- */
    const recente = (v) => performance.now() - v.em < 3000;
    function recebe(dt) {
      if (!sala) return;
      const ps = sala.peers(),
        ativos = new Set();
      for (const p of ps) {
        if (p.sameTab) {
          if (eu !== p.peer) {
            eu = euO.id = p.peer;
          }
          continue;
        }
        const q = p.presence;
        if (p.kind !== "viewer" || !q || q.v !== 1) continue;
        let v = vistos.get(p.peer);
        if (!v) vistos.set(p.peer, (v = { pres: null, em: 0, seq: -1 }));
        const mudou = v.pres !== q;
        if (mudou) {
          v.pres = q;
          v.em = performance.now();
        }
        if (!q.on || !recente(v)) continue;
        ativos.add(p.peer);
        const txt = typeof q.c === "object" ? JSON.stringify(q.c) : "";
        let o = todos.get(p.peer);
        if (!o) {
          if (gente() >= window.Arena.MAX) continue;
          o = novo(p.peer, q.c, false);
          o.bruto = txt;
          X.feed(o.nome + " entrou");
        } else if (o.bruto !== txt) {
          o.bruto = txt;
          o.cfg = window.Cacas.normalizar(q.c);
          o.nome = o.cfg.nome || "Piloto";
          o.cor = o.cfg.cor2;
          o.c.mudar(o.cfg);
        }
        if (mudou && Array.isArray(q.s)) {
          estado(o, q.s);
          o.hp = num(q.hp, 0, 100);
          o.k = num(q.k, 0, 99);
          o.dm = num(q.d, 0, 999);
          o.fogo = q.f ? 1 : 0;
          o.alvo = String(q.a || "");
          o.vivo = !!q.w;
          o.asa = num(q.as, 0, 2);
          o.prot = q.pt ? 1 : 0;
          o.bz = Array.isArray(q.bz) && q.bz.length === 6 ? q.bz.map((x, i) => num(x, i < 3 ? -9000 : -1e4, i < 3 ? 9000 : 1e4)) : null;
          o.es = Array.isArray(q.es) && q.es.length === 5 && q.es.every((r) => Array.isArray(r) && r.length === 7) ? q.es.map((r) => r.map((x, i) => num(x, i < 3 ? -9000 : -1e4, i < 3 ? 9000 : 1e4))) : null;
        }
        if (mudou && Array.isArray(q.ev)) {
          let maior = v.seq;
          for (const e of q.ev) {
            if (!Array.isArray(e) || !(e[0] > v.seq)) continue;
            maior = Math.max(maior, e[0]);
            if (v.seq < 0) continue; // acabou de aparecer: eventos velhos não contam
            const [, tipo, de, para, val, w] = e;
            // cada um só fala por si; os robôs falam pela boca do dono da sala
            if (de !== p.peer && !(p.peer === hostId && /^b\d$/.test(de))) continue;
            if (tipo === "h") {
              if (para === eu) levar(de, num(val, 0, 130), w ? 1 : 0);
              else {
                const r = todos.get(para);
                if (r?.robo && host && r.vivo) roboLeva(r, de, num(val, 0, 130), w ? 1 : 0);
              }
            } else if (tipo === "k") {
              const r = todos.get(de);
              if (r) {
                r.vivo = false;
                contaMorte(r, String(para), num(val, 0, 2));
              }
            } else if (tipo === "t") {
              const r = todos.get(para);
              if (para === eu) {
                if (prot <= 0 && !lanca && !X.congela) {
                  ultimo = null;
                  derruba("", 0);
                }
              } else if (r?.robo && host && r.vivo) roboLeva(r, "", 999);
            } else if (tipo === "r") {
              const r = todos.get(de),
                t = window.Arena.RADIO[num(val, 0, 7)];
              if (r && t) X.radio(r.nome, t);
            } else if (tipo === "f") {
              const r = todos.get(de);
              if (r) soltaIscas(r);
            } else if (tipo === "m") {
              const tp = Math.floor(num(val, 0, 4));
              for (let i = 0; i < LOJA[tp].n; i++) missil(de, String(para), false, tp, LOJA[tp].n > 1 ? (i ? 1 : -1) : 0);
            }
            else if (tipo === "z") {
              /* bazuca de um amigo: aqui é só visual, o acerto chega por "h" */
              if (Array.isArray(val) && val.length === 5) {
                const n = val.map((x, i) => num(x, i < 3 ? -9000 : -1e4, i < 3 ? 9000 : 1e4));
                missil(de, String(para), false, 9, 0, { p: new T.Vector3(n[0], n[1], n[2]), d: dirOf(n[3], n[4], new T.Vector3()) });
              }
            } else if (tipo === "b") {
              X.feed((todos.get(de)?.nome || "Alguém") + " derrubou o jumbo do Barão!");
              com?.jumboCai();
            } else if (tipo === "i") itensFora.set(num(para, 0, 99), tempo() + 15);
          }
          v.seq = Math.max(maior, 0);
        }
      }
      for (const o of [...todos.values()])
        if (!o.robo && !ativos.has(o.id)) {
          X.feed(o.nome + " saiu");
          tira(o);
        }
      /* dono da sala: menor código entre os ativos */
      let h = eu,
        hj = chegada;
      for (const id of ativos) {
        const j = +vistos.get(id).pres.j || 0;
        if (j < hj || (j === hj && id < h)) {
          h = id;
          hj = j;
        }
      }
      hostId = h;
      host = h === eu;
      if (!host) {
        const q = vistos.get(h)?.pres;
        if (q) {
          if (Number.isFinite(q.ck) && q !== recebe.ult) {
            recebe.ult = q;
            const alvo = q.ck - agora();
            dif = temHora && Math.abs(alvo - dif) < 1 ? lerp(dif, alvo, 0.05) : alvo;
            temHora = true;
          }
          if (q.rd && typeof q.rd === "object") {
            const r = { n: num(q.rd.n, 0, 1e6), ini: num(q.rd.ini, -4e4, 8e4), v: String(q.rd.v || ""), f: num(q.rd.f, -4e4, 8e4), m: q.rd.m === "royale" ? "royale" : "mata", t: num(q.rd.t, 60, 1200, 300), b: q.rd.b ? 1 : 0, mp: ["cidade", "tarde", "serra", "rio", "sp", "paris", "imp"].includes(q.rd.mp) ? q.rd.mp : "tarde" };
            const antes = rd;
            rd = r;
            if (antes && r.n !== antes.n) novaRodada();
            else if (!antes && royale() && tempo() - r.ini > 12 && !r.v) {
              fora = true;
              vivo = false;
              P.g.visible = false;
              X.feed("Partida em andamento: tu entra na próxima");
            }
          }
          const tem = new Set();
          for (const b of Array.isArray(q.bt) ? q.bt.slice(0, 4) : []) {
            if (!Array.isArray(b)) continue;
            const i = num(b[0], 0, 4),
              id = "b" + i;
            tem.add(id);
            const o = todos.get(id) || novo(id, window.Cacas.padrao(i), true);
            if (o.ult === q) continue;
            o.ult = q;
            estado(o, b.slice(1, 9));
            o.fogo = b[9] ? 1 : 0;
            o.hp = num(b[10], 0, 100);
            o.k = num(b[11], 0, 99);
            o.dm = num(b[12], 0, 999);
            o.vivo = !!b[13];
            o.alvo = String(b[14] || "");
            o.asa = num(b[15], 0, 2);
          }
          for (const o of [...todos.values()]) if (o.robo && !tem.has(o.id)) tira(o);
        }
      }
    }
    const gente = () => {
      let n = 1;
      for (const o of todos.values()) if (!o.robo) n++;
      return n;
    };
    function estado(o, s) {
      const L = mapa.limites.r + 900;
      const t = {
        x: num(s[0], -L, L),
        y: num(s[1], -50, 3000),
        z: num(s[2], -L, L),
        yaw: num(s[3], -1e4, 1e4),
        pitch: num(s[4], -1.6, 1.6),
        roll: num(s[5], -4, 4),
        sp: num(s[6], 0, 500),
        t: performance.now(),
      };
      o.turbo = num(s[7], 0, 1);
      t.nariz = num(s[8], 0, 3);
      if (!o.alvoS || Math.hypot(t.x - o.p.x, t.y - o.p.y, t.z - o.p.z) > 260) {
        o.p.set(t.x, t.y, t.z);
        o.yaw = t.yaw;
      }
      o.alvoS = t;
    }
    /* suaviza: segue prevendo pra onde o caça ia até chegar notícia nova */
    function segue(o, dt) {
      const s = o.alvoS;
      if (!s) return;
      const id = Math.min((performance.now() - s.t) / 1000, 0.5),
        q = 1 - Math.exp(-dt * 11);
      dirOf(s.yaw, s.pitch, a1);
      a2.set(s.x, s.y, s.z).addScaledVector(a1, s.sp * id);
      o.p.addScaledVector(o.d, s.sp * dt).lerp(a2, q);
      o.yaw += wrapA(s.yaw - o.yaw) * q;
      o.pitch += (s.pitch - o.pitch) * q;
      o.roll += wrapA(s.roll - o.roll) * q;
      o.sp = s.sp;
      o.nariz = (o.nariz || 0) + ((s.nariz || 0) - (o.nariz || 0)) * q;
      dirOf(o.yaw, o.pitch, o.d);
    }
    function publica(dt) {
      if (!sala || (pubT -= dt) > 0) return;
      pubT = 0.045;
      const m = {
        v: 1,
        on: 1,
        j: chegada,
        c: cfg,
        s: [n1(P.p.x), n1(P.p.y), n1(P.p.z), n3(P.yaw), n3(P.pitch), n3(P.roll), Math.round(X.sp), X.turbinando ? 1 : 0.3, n3(P.nariz || 0)],
        hp: Math.round(X.hp),
        k,
        d,
        f: X.atirando && euO.vivo && !P.baz ? 1 : 0,
        bz: P.baz ? [n1(P.baz.p.x), n1(P.baz.p.y), n1(P.baz.p.z), n3(P.baz.yaw), n3(P.baz.pitch), P.baz.fase === 0 && P.baz.t < 0.42 ? 4 : P.baz.fase] : null,
        es: com?.publica() || null,
        a: X.lock?.id || "",
        w: euO.vivo ? 1 : 0,
        as: asa,
        pt: prot > 0 || X.congela || lanca ? 1 : 0,
        ev: fila,
        ck: n3(tempo()),
        rd: rd || null,
        bt: null,
      };
      if (host) {
        m.bt = [];
        for (const o of todos.values())
          if (o.robo)
            m.bt.push([+o.id[1], n1(o.p.x), n1(o.p.y), n1(o.p.z), n3(o.yaw), n3(o.pitch), n3(o.roll), Math.round(o.sp), o.turbo, o.fogo, Math.round(o.hp), o.k, o.dm, o.vivo ? 1 : 0, o.alvo, o.asa || 0]);
      }
      sala.presence(m).catch(() => {});
    }

    /* ---------- rodada ---------- */
    function novaRodada() {
      com?.liberar();
      com = null;
      X.bazuca?.zera();
      k = d = 0;
      moeda = tipoM = missao = feito = 0;
      tem = new Set([0]);
      fora = false;
      fimCine();
      if (host)
        for (const o of todos.values())
          if (o.robo) {
            o.k = o.dm = 0;
            nasceRobo(o);
          }
      zeraNave();
      nascer(true);
      window.Falas?.zera(true);
      X.feed("Nova rodada!");
    }
    const placar = () => [euO, ...todos.values()].sort((a, b) => b.k - a.k || a.dm - b.dm || (a.id < b.id ? -1 : 1));
    function rodada() {
      const t = tempo();
      if (host) {
        if (!rd) rd = { n: 1, ini: n3(t), v: "", f: 0, m: regra.modo, t: regra.min * 60, b: regra.robos ? 1 : 0, mp: regra.mapa };
        const l = placar();
        const vv = vivos(),
          so = royale() && t - rd.ini > 8 && l.length > 1 && vv.length <= 1;
        if (!rd.v && (so || t - rd.ini > dura() || t < rd.ini - 5)) rd = { ...rd, v: (royale() && vv.sort((a, b) => b.k - a.k)[0]?.id) || l[0].id, f: n3(t) };
        else if (rd.v && (t - rd.f > 9 || t < rd.f - 5)) {
          rd = { ...rd, n: rd.n + 1, ini: n3(t), v: "", f: 0 };
          novaRodada();
        }
        const quer = rd.b ? Math.max(0, window.Arena.MAX - gente()) : 0;
        for (let i = 0; i < 4; i++) {
          const o = todos.get("b" + i);
          if (i < quer && !o) {
            const b = novo("b" + i, window.Cacas.padrao(i), true);
            nasceRobo(b);
            if (royale() && t - rd.ini > 12) Object.assign(b, { vivo: false, volta: 1e9 });
          }
          else if (i >= quer && o) tira(o);
        }
      }
      if (rd?.v && fimVisto !== rd.n) {
        fimVisto = rd.n;
        const g = acha(rd.v);
        window.Falas?.diz(g?.eu ? "venci" : "perdi", cfg);
        X.fimRodada(g?.eu ? "Vitória!" : (g?.nome || "Alguém") + " venceu", placar());
      } else if (rd && !rd.v && fimVisto) {
        fimVisto = 0;
        X.fimRodada(null);
      }
    }

    /* ---------- meu caça no mundo ---------- */
    const euCat = {
      p: P.p,
      set sp(v) {
        X.sp = v;
      },
    };
    function meuMundo(dt) {
      prot -= dt;
      batida -= dt;
      if (morto || fora) {
        if (morto && (morto -= dt) <= 0) {
          morto = 0;
          if (!fora) return nascer();
        }
        if (fora && !morto) {
          const v = vivos();
          if (!X.foco?.vivo) X.foco = v.sort((a, b) => b.k - a.k)[0] || null;
        }
        return;
      }
      if (X.congela) return;
      if (P.baz) {
        prot = Math.max(prot, 0.4); // pendurado no paraquedas ninguém te acerta
        return;
      }
      if (lanca) {
        const antes = lanca.v;
        if (corre(lanca, euCat, dt)) {
          lanca = null;
          X.lancando = false;
          prot = 2.5;
          P.pitch = 0.2;
          X.sp = 200;
          X.feed("No ar!");
          window.Falas?.diz("inicio", cfg);
        } else {
          X.sp = lanca.v;
          if (!antes && lanca.v) {
            X.sfx(1800, 1.8, 0.9);
            X.sfx(200, 1.2, 0.9);
          }
          if (lanca.v) X.treme(0.35);
        }
        return;
      }
      cargaT += dt;
      if (cargas >= 3) cargaT = 0;
      else if (cargaT > 9) {
        cargas++;
        cargaT = 0;
      }
      if ((vooT += dt) > 10) {
        vooT = 0;
        moeda += 20;
      }
      const som = X.sp * 4.4 > 1235;
      if (som && !eraSom) {
        cone.disparar();
        X.sfx(120, 1.5, 1);
        X.sfx(900, 0.5, 0.5);
        X.treme(1.1);
        X.feed("Barreira do som!");
        window.Falas?.diz("som", cfg, 0.5);
        marca("som");
      }
      if (som || X.sp * 4.4 < 1100) eraSom = som;
      const sub = !!mapa.submerso?.(P.p);
      if (sub) eraSub += dt;
      else if (eraSub) {
        if (eraSub > 0.8) marca("tunel");
        eraSub = 0;
      }
      if (X.deLado)
        for (const b of mapa.brechas || []) {
          const x = P.p.x - b.x,
            z = P.p.z - b.z;
          if (Math.abs(x * b.nx + z * b.nz) < 10 && Math.abs(x * b.nz - z * b.nx) < b.larg / 2 && Math.abs(P.p.y - b.y) < b.alt / 2 + 5 && tempo() - (b.t || -9) > 4) {
            b.t = tempo();
            marca("brecha");
            moeda += 30;
            X.feed("Passou na brecha! +30");
            X.sfx(3000, 0.4, 0.5, "bandpass");
          }
        }
      X.recinto = false;
      for (const b of mapa.passagens || []) {
        const x = P.p.x - b.x,
          z = P.p.z - b.z;
        if (b.tipo === "dentro") {
          const d2 = x * x + z * z;
          /* perto da boca do estádio o caça freia e vira mais: dá pra fazer a volta lá dentro */
          if (d2 < (b.r + 60) ** 2 && P.p.y < b.y + 110) X.recinto = true;
          if (d2 > b.r * b.r || P.p.y > b.y) {
            if (d2 > (b.r + 80) ** 2 || P.p.y > b.y + 40) b.volta = b.la = 0;
            b.la = 0;
            continue;
          }
          const a = Math.atan2(x, z);
          if (b.la) b.volta = (b.volta || 0) + wrapA(a - b.la);
          b.la = a || 1e-6;
          if (Math.abs(b.volta || 0) > 6.0) {
            b.volta = 0;
            marca("estadio");
            moeda += 150;
            window.Falas?.diz("volta", cfg);
            X.feed("Volta no " + b.nome + "! +150");
            X.sfx(1500, 0.7, 0.6, "bandpass");
          } else if (tempo() - (b.t || -99) > 20) {
            moeda += 50;
            window.Falas?.diz("entrou", cfg);
            X.feed("Entrou no " + b.nome + "! +50");
            X.sfx(3000, 0.4, 0.5, "bandpass");
          }
          b.t = tempo();
          continue;
        }
        if (P.p.y > b.y || tempo() - (b.t || -99) < 12 || Math.abs(x * b.nx + z * b.nz) > 9 || Math.abs(x * b.nz - z * b.nx) > b.larg) continue;
        b.t = tempo();
        marca("ponte");
        moeda += 40;
        window.Falas?.diz("ponte", cfg);
        X.feed(b.nome ? "Por baixo: " + b.nome + "! +40" : "Por baixo da ponte! +40");
        X.sfx(3000, 0.4, 0.5, "bandpass");
      }
      if (royale()) {
        const z = zonaAgora(),
          s = z.fase * 2 + (z.fecha ? 1 : 0);
        if (s !== avisoZ) {
          avisoZ = s;
          if (z.fecha) {
            X.feed("O cerco tá fechando!");
            window.Falas?.diz("cerco", cfg);
            X.sfx(300, 0.9, 0.7);
          } else if (z.pr) X.feed("O cerco fecha em " + z.resta + " s");
          else X.feed("Último cerco!");
        }
      } else avisoZ = -1;
      const naChuva = royale() && euO.vivo && foraZona(P.p);
      if (!naChuva) foraT = 0;
      if (naChuva !== chuva) document.getElementById("roxo")?.classList.toggle("on", (chuva = naChuva));
      if (naChuva) {
        if ((zonaT += dt) > 1) {
          zonaT = 0;
          levar("", cerco.dano);
        }
        if (!foraT) window.Falas?.diz("fora", cfg);
        foraT = 1;
        X.feed("Fora do cerco! Segue a seta verde");
      }
      const h = mapa.colide(P.p, X.deLado ? 3.5 : 8.5);
      if (h) {
        const dentro = -(P.d.x * h.nx + P.d.y * h.ny + P.d.z * h.nz);
        P.p.x += h.nx * (h.prof + 0.5);
        P.p.y += h.ny * (h.prof + 0.5);
        P.p.z += h.nz * (h.prof + 0.5);
        if (dentro > 0) {
          a1.set(P.d.x + h.nx * dentro * 1.35, P.d.y + h.ny * dentro * 1.35, P.d.z + h.nz * dentro * 1.35).normalize();
          P.yaw += wrapA(Math.atan2(-a1.x, -a1.z) - P.yaw);
          P.pitch = Math.asin(clamp(a1.y, -0.8, 0.8));
        }
        if (batida <= 0) {
          batida = 1.1;
          X.treme(2);
          for (let i = 0; i < 8; i++) X.puff(P.p.x - h.nx * 6, P.p.y - h.ny * 6, P.p.z - h.nz * 6, rnd(50, -50), rnd(50, -20), rnd(50, -50), 0.6, 4, 1, 1, 0.75, 0.35, 1, 1);
          if (X.recinto && prot <= 0) levar("", 6); // lá dentro do estádio só raspa
          else if (prot <= 0) {
            if (asa) return derruba("", 0); // sem uma asa, a segunda batida é o fim
            asa = ladoDaBatida(P.yaw, h);
            X.asa = asa;
            soltaAsa(euO, asa);
            X.feed("Perdeu uma asa!");
            window.Falas?.diz("asa", cfg);
            levar("", 12 + 22 * Math.max(0, dentro));
            if (!euO.vivo) return;
          }
        }
      }
      if (asa) tocoFuma(euO, asa);
      if (!sub && P.p.y < 4 && mapa.altura(P.p.x, P.p.z) < -1.5) {
        if (prot > 0) {
          P.p.y = 5;
          P.pitch = Math.max(P.pitch, 0.25);
        } else return derruba("", 2);
      }
      /* chegou perto de um ponto turístico: diz o nome uma vez por visita */
      if (mapa.pontos) {
        let perto = null;
        for (const q of mapa.pontos) if (Math.hypot(P.p.x - q.x, P.p.z - q.z) < q.r + 260) perto = q;
        if (perto && perto !== lugarA) {
          X.feed(perto.nome);
          window.Falas?.diz("lugar", cfg, 0.45);
        }
        if (perto) lugarA = perto;
      }
      const L = mapa.limites,
        r = Math.hypot(P.p.x, P.p.z);
      if (r > L.r) {
        const v = wrapA(Math.atan2(P.p.x, P.p.z) - P.yaw);
        P.yaw += clamp(v, -1, 1) * dt * clamp((r - L.r) / 60, 0.6, 3.2);
        X.feed("Volta pra arena!");
      }
      P.p.y = Math.min(P.p.y, L.teto);
      for (const it of itens)
        if (it.m.visible && P.p.distanceToSquared(it.m.position) < 24 * 24) {
          itensFora.set(it.i, tempo() + 15);
          evento("i", eu, it.i, 0);
          if (it.tipo === "vida") {
            X.hp = Math.min(100, X.hp + 40);
            asa = X.asa = 0;
          }
          else if (it.tipo === "missil") X.ms = capDe(tipoM);
          else X.turbo = 1;
          X.beep(1500, 0.18);
          marca("itens");
          if (it.tipo === "vida") window.Falas?.diz("vida", cfg, 0.6);
          X.feed(it.tipo === "vida" ? "+40 de vida" : it.tipo === "missil" ? "Mísseis cheios" : "Turbo cheio");
        }
      for (const a of aneis) {
        a.t -= dt;
        const x = P.p.x - a.x,
          y = P.p.y - a.y,
          z = P.p.z - a.z,
          s = Math.sign(x * a.nx + y * a.ny + z * a.nz);
        if (a.lado && s !== a.lado && a.t <= 0 && x * x + y * y + z * z < a.r * a.r) {
          a.t = 1;
          marca("aneis");
          X.turbo = 1;
          X.sp = 340;
          X.sfx(3000, 0.7, 0.6, "bandpass");
        }
        a.lado = s;
      }
    }

    function passo(dt) {
      if (saiu) return;
      mapa.atualizar(dt, tempo(), X.cam.position);
      recebe(dt);
      rodada();
      for (const o of todos.values()) {
        if (o.robo && host) robo(o, dt);
        else segue(o, dt);
        o.g.visible = o.vivo && !(o.prot > 0 && !o.bz && Math.floor(performance.now() / 90) % 2);
        penduraAmigo(o, dt);
        if (o.vivo) {
          o.g.position.copy(o.p);
          o.g.rotation.set(o.pitch, o.yaw, o.roll);
          if (o.nariz > 0.01) o.g.rotateX(o.nariz);
          o.g.updateMatrixWorld();
          pontas(o.c, o.pE, o.pD, o.g);
          o.c.atualizar(dt, o.quadro ? Object.assign(o.quadro, { trem: !!o.lanca, turbo: o.turbo, vel: o.sp, pitch: o.pitch, roll: o.roll, fumaca: 1 - o.hp / 100, asa: o.asa || 0 }) : (o.quadro = { turbo: o.turbo, vel: o.sp, pitch: o.pitch, roll: o.roll, cam: X.cam }));
        }
        if (o.vivo && o.hp < 45 && Math.random() < 0.5) X.puff(o.p.x, o.p.y, o.p.z, 0, 6, 0, 1.3, 4, 13, 0.18, 0.14, 0.16, 0.5, 0);
        if (o.asa !== o.asaV) {
          if (o.asa && o.vivo) soltaAsa(o, o.asa);
          o.asaV = o.asa;
        }
        if (o.vivo && o.asa) tocoFuma(o, o.asa);
        /* tá com a mira em mim? */
        if (o.vivo && o.fogo && o.alvo === eu && o.p.distanceTo(P.p) < 900) {
          const q = ataques.get(o.id);
          ataques.set(o.id, { t: performance.now(), forte: q && performance.now() - q.t < 500 ? q.forte * 0.97 : 0.4 });
        }
        o.ameaca = performance.now() - (ataques.get(o.id)?.t || -1e9) < 2500;
        atira(o, dt);
      }
      meuMundo(dt);
      passoPedacos(dt);
      trombadas(dt);
      passoComboio(dt);
      X.E = [...todos.values()].filter((o) => o.vivo).concat(com?.alvos() || []);
      passoMisseis(dt);
      passoIscas(dt);
      passoQuedas(dt);
      cone.atualizar(dt, P.g.matrixWorld);
      zona.visible = royale();
      if (zona.visible) {
        const { x: zx, z: zz, r: z, fecha } = zonaAgora();
        zona.scale.set(z, 1000, z);
        zona.position.set(zx, 480, zz);
        zona.material.uniforms.q.value = fecha ? 1 : 0;
        zona.material.uniforms.t.value = tempo() % 100;
        zona.material.uniforms.r.value = Math.PI * 2 * Math.round(z / 60);
      }
      if ((acumT -= dt) <= 0) {
        acumT = 0.12;
        for (const [q, v] of acum) {
          const [de, para] = q.split("|");
          evento("h", de, para, v);
        }
        acum.clear();
      }
      const t = tempo();
      for (const it of itens) {
        const f = itensFora.get(it.i);
        if (f && (t > f || t < f - 20)) itensFora.delete(it.i);
        it.m.visible = !itensFora.has(it.i);
        it.m.rotation.set(0.4, t * 2, 0);
      }
      pontas(P.c, euO.pE, euO.pD, P.g);
      rastros.atualizar(
        dt,
        [euO, ...todos.values()].map((o) => ({ id: o.id, pE: o.pE, pD: o.pD, cor: X.foto ? "#dfe6ea" : (o.eu ? P.c : o.c)?.corTurbina || o.cor, ativo: o.vivo && !(o.eu ? P.baz && (!P.baz.motor || P.baz.fase === 5) : o.bz) })),
      );
      publica(dt);
    }

    /* amigo que ejetou: paraquedas e bazuca no lugar certo */
    function penduraAmigo(o, dt) {
      if (!o.bz || !o.vivo) {
        if (o.bzM) {
          o.bzM.liberar();
          o.bzM = null;
        }
        return;
      }
      if (!o.bzM) {
        o.bzM = window.Bazuca.modelo(T, o.cfg);
        o.bzM.g.position.set(o.bz[0], o.bz[1], o.bz[2]);
        S.add(o.bzM.g);
      }
      o.bzM.g.position.lerp(a1.set(o.bz[0], o.bz[1], o.bz[2]), 1 - Math.exp(-dt * 9));
      const f = clamp(Math.round(o.bz[5]), 0, 4);
      o.bzG = f === 0 ? (o.bzG || 1.2) + dt * 5.2 : 0;
      o.bzM.voa(dt, f, o.bz[3], o.bz[4], o.bzG);
    }
    /* o jumbo do Barão e a escolta: um passeio por rodada, na mesma hora pra todo mundo */
    function passoComboio(dt) {
      if (!rd || rd.v || !window.Barao) return;
      if (!com || comR !== rd.n) {
        com?.liberar();
        comR = rd.n;
        const n = mapa.partidas.length || 1;
        com = window.Barao.criar(X, {
          altura: mapa.altura,
          colide: mapa.colide,
          limite: mapa.limites.r,
          teto: mapa.limites.teto,
          centro: { x: mapa.partidas.reduce((q, p) => q + p.x, 0) / n, z: mapa.partidas.reduce((q, p) => q + p.z, 0) / n },
          semente: rd.ini + 1,
          dif: D,
          alvo: () => euO,
          cena: () => (cenaP = true),
          comecou: () => (cargas = 50),
          terminou: () => (cargas = Math.min(cargas, 3)),
          escapou() {
            moeda += 300;
            window.Falas?.diz("despiste", cfg);
          },
          /* rente ao chão ou à água, dentro do estádio, ou com prédio e morro tapando a visão de todos */
          escondido(l) {
            if (P.baz || !euO.vivo) return false;
            if (X.recinto || mapa.submerso?.(P.p) || P.p.y - Math.max(0, mapa.altura(P.p.x, P.p.z)) < 42) return true;
            return l.length > 0 && l.every((e) => e.p.distanceTo(P.p) > 1500 || !visada(e.p, P.p));
          },
          jato(i) {
            const cfg = window.Cacas.normalizar({ ...window.Cacas.padrao(1), nome: "Escolta", modelo: "gaviao", pintura: "lisa", cor1: "#59616b", cor2: "#e9b32a", cor3: "#2a2f37", emblema: "estrela" });
            return { cfg, c: window.Cacas.criar(cfg, { jogador: false }) };
          },
          tiro(e, dir) {
            const b = X.shot(a2.copy(e.p).addScaledVector(e.d, 11), dir, 900, false);
            b.dono = e.id;
            b.real = true;
            const l = e.p.distanceTo(P.p);
            if (l < 500) X.sfx(2000, 0.08, 0.12 * (1 - l / 500), "bandpass");
          },
          missil: (e) => missil(e.id, eu, true, 1),
          caiu(e, mis) {
            cai(e, euO, mis);
            k++;
            X.bazuca?.abate(1, e);
            moeda += 200;
            marca("abates");
            X.feed("Tu derrubou um caça da escolta! +200");
          },
          escoltaCaiu() {
            moeda += 500;
            setTimeout(() => !saiu && X.feed("Escolta inteira no chão! +500 moedas"), 1500);
          },
          jumboCaiu(meu) {
            if (!meu) return;
            evento("b", eu, "", 0);
            moeda += 1000;
            X.bazuca?.abate(2);
            X.feed("Tu derrubou o jumbo do Barão! +1000 moedas");
          },
        });
      }
      const quem = [...todos.values()].find((o) => !o.robo && o.es);
      com.recebe(quem ? quem.es : null);
      if (cenaP && !cine && euO.vivo && !lanca) {
        cenaP = false;
        X.comecaCena(com, () => (prot = 2.5));
      } else if (cenaP && !euO.vivo) {
        cenaP = false;
        com.ataca();
      }
      com.passo(dt, tempo() - rd.ini - dura() * (0.14 + ((Math.abs(rd.ini) * 10) % 100) / 1000));
      /* bater no gigante é o fim */
      if (euO.vivo && prot <= 0 && !lanca && !X.congela && !P.baz && com.noJumbo(P.p, 4)) {
        ultimo = null;
        X.feed("Tu bateu no jumbo!");
        derruba("", 0);
      }
    }

    /* ---------- dois caças se topam: os dois explodem ---------- */
    const topou = (a, b, dt, r = 15) => {
      a3.subVectors(b.p, a.p);
      a4.copy(b.d).multiplyScalar(b.sp).addScaledVector(a.d, -a.sp); // velocidade de um visto pelo outro
      const l = a4.lengthSq(),
        t = l ? clamp(a3.dot(a4) / l, 0, dt * 1.5) : 0; // menor distância no quadro que passou
      return a3.addScaledVector(a4, -t).lengthSq() < r * r;
    };
    function trombadas(dt) {
      if (rd?.v) return;
      const l = [...todos.values()].filter((o) => o.vivo && !(o.prot > 0) && !o.lanca);
      if (euO.vivo && prot <= 0 && !lanca && !X.congela)
        for (const o of l)
          if (topou(euO, o, dt)) {
            ultimo = null;
            X.feed("Trombada com " + o.nome + "!");
            if (o.robo && host) roboLeva(o, "", 999);
            else evento("t", eu, o.id, 0);
            derruba("", 0);
            break;
          }
      if (host)
        for (let i = 0; i < l.length; i++)
          for (let j = i + 1; j < l.length; j++)
            if (l[i].robo && l[j].robo && l[i].vivo && l[j].vivo && topou(l[i], l[j], dt, 9)) {
              roboLeva(l[i], "", 999);
              roboLeva(l[j], "", 999);
            }
    }

    /* ---------- painel: radar virado pra frente do caça, ameaças ao redor da mira ---------- */
    const seta = (h, x, y, a, l) => {
      h.save();
      h.translate(x, y);
      h.rotate(a);
      h.beginPath();
      h.moveTo(l, 0);
      h.lineTo(-l * 0.7, -l * 0.75);
      h.lineTo(-l * 0.25, 0);
      h.lineTo(-l * 0.7, l * 0.75);
      h.fill();
      h.restore();
    };
    function desenha(h, W, H, mx, my) {
      const VD = "#ffffff";
      const m = W < 500 ? 92 : 88,
        R = m / 2,
        x0 = W - R - 14,
        recuo = parseFloat(getComputedStyle(document.getElementById("top")).top) - 10 || 0,
        y0 = recuo + (document.body.classList.contains("pc") ? 96 : H < 460 ? 64 : 72) + R,
        alc = 950,
        e = R / alc,
        pisca = Math.floor(performance.now() / 130) % 2;
      const F = X.foco || P.baz || P,
        cos = Math.cos(F.yaw),
        sen = Math.sin(F.yaw);
      const ponto = (p) => {
        const x = p.x - F.p.x,
          z = p.z - F.p.z;
        return [x * cos - z * sen, x * sen + z * cos];
      };
      h.save();
      h.shadowBlur = 0;
      h.beginPath();
      h.arc(x0, y0, R, 0, 7);
      h.fillStyle = alerta && pisca ? "#ff5a3cb3" : "#0b1219b3";
      h.fill();
      h.clip();
      h.save();
      h.translate(x0, y0);
      h.rotate(F.yaw);
      const L = mapa.limites.r;
      h.globalAlpha = 0.4;
      h.drawImage(mapa.mini, (-L - F.p.x) * e, (-L - F.p.z) * e, 2 * L * e, 2 * L * e);
      h.globalAlpha = 1;
      if (royale()) {
        h.strokeStyle = "#b06bff";
        h.lineWidth = 3;
        h.beginPath();
        const z = zonaAgora();
        h.arc((z.x - F.p.x) * e, (z.z - F.p.z) * e, z.r * e, 0, 7);
        h.stroke();
        if (z.pr) {
          h.strokeStyle = "#ffffffcc";
          h.lineWidth = 1.5;
          h.setLineDash([4, 3]);
          h.beginPath();
          h.arc((z.px - F.p.x) * e, (z.pz - F.p.z) * e, z.pr * e, 0, 7);
          h.stroke();
          h.setLineDash([]);
        }
      }
      h.restore();
      h.strokeStyle = VD + "88";
      h.lineWidth = 1;
      h.beginPath();
      h.arc(x0, y0, R * 0.5, 0, 7);
      h.moveTo(x0, y0);
      const v = performance.now() / 700;
      h.lineTo(x0 + Math.cos(v) * R, y0 + Math.sin(v) * R);
      h.stroke();
      const borda = (p, cor, l) => {
        let [x, y] = ponto(p);
        const d2 = Math.hypot(x, y),
          k2 = d2 * e > R - 6 ? (R - 6) / d2 : e;
        h.fillStyle = cor;
        h.beginPath();
        h.arc(x0 + x * k2, y0 + y * k2, l, 0, 7);
        h.fill();
      };
      for (const o of todos.values()) if (o.vivo && o !== F) borda(o.p, o.robo ? "#ffd08a" : "#fff", 3.6);
      for (const o of com?.alvos() || []) borda(o.p, o.id === "xb" ? "#ffd21f" : "#ff5a3c", o.id === "xb" ? 6 : 3.4);
      for (const q of misseis) if (q.para === eu && !q.isca) borda(q.p, pisca ? "#fff" : "#ff2a1c", 4.6);
      h.fillStyle = VD;
      seta(h, x0, y0, -Math.PI / 2, 7);
      h.restore();
      if (X.foto) {
        h.strokeStyle = VD;
        h.lineWidth = 1.5;
        h.beginPath();
        h.arc(x0, y0, R, 0, 7);
        h.stroke();
      }
      if (!euO.vivo) return;
      const r2 = Math.min(W, H) * 0.25,
        agoraP = performance.now();
      h.textAlign = "center";
      const rotulo = (t, a, r, cor) => {
        const x = clamp(mx + Math.cos(a) * r, 46, W - 46),
          y = clamp(my + Math.sin(a) * r, 60, H - 60);
        h.font = '800 16px "Saira Condensed",sans-serif';
        h.lineWidth = 4;
        h.strokeStyle = "#000a";
        h.strokeText(t, x, y + 5);
        h.fillStyle = cor;
        h.fillText(t, x, y + 5);
      };
      /* cerco: seta verde pro próximo círculo e a contagem embaixo do radar */
      if (royale()) {
        const z = zonaAgora(),
          fora = foraZona(P.p),
          longe = z.pr ? Math.hypot(P.p.x - z.px, P.p.z - z.pz) > z.pr : fora;
        if (longe || fora) {
          const [x, y] = ponto({ p: 0, x: z.pr ? z.px : z.x, z: z.pr ? z.pz : z.z }),
            a = Math.atan2(y, x);
          h.fillStyle = "#6dff9c";
          seta(h, mx + Math.cos(a) * r2 * 0.8, my + Math.sin(a) * r2 * 0.8, a, 15);
        }
        if (z.pr) {
          h.font = '800 15px "Saira Condensed",sans-serif';
          h.lineWidth = 4;
          h.strokeStyle = "#000a";
          h.fillStyle = z.fecha ? "#d9b3ff" : "#fff";
          const tx = (z.fecha ? "Fechando " : "Cerco ") + z.resta + " s";
          h.strokeText(tx, x0, y0 + R + 18);
          h.fillText(tx, x0, y0 + R + 18);
        }
      }
      /* arco vermelho do lado de onde vem o tiro, com o nome de quem atira */
      for (const [id, q] of ataques) {
        const o = acha(id),
          v = 1 - (agoraP - q.t) / 1800;
        if (v <= 0 || !o?.vivo) {
          if (v < -2) ataques.delete(id);
          continue;
        }
        const [x, y] = ponto(o.p),
          a = Math.atan2(y, x);
        h.globalAlpha = Math.min(1, v * 1.6) * (0.45 + 0.55 * q.forte);
        h.strokeStyle = "#ff3322";
        h.lineWidth = 5 + 5 * q.forte;
        h.beginPath();
        h.arc(mx, my, r2, a - 0.3, a + 0.3);
        h.stroke();
        rotulo(o.nome, a, r2 + 24, "#ffd9d2");
        h.globalAlpha = 1;
      }
      if (!alerta) return;
      let dono = "";
      for (const q of misseis) {
        if (q.para !== eu || q.isca) continue;
        const [x, y] = ponto(q.p),
          a = Math.atan2(y, x),
          n = acha(q.de)?.nome || "";
        dono = n || dono;
        h.fillStyle = pisca ? "#ff2a1c" : "#fff";
        seta(h, mx + Math.cos(a) * r2 * 0.8, my + Math.sin(a) * r2 * 0.8, a, 16);
      }
      h.textAlign = "center";
      h.font = '25px Titulo,"Saira Condensed",sans-serif';
      h.lineWidth = 5;
      h.strokeStyle = "#000a";
      const tx = dono ? "Míssil de " + dono + "!" : "Míssil!";
      const yM = H * (com?.modo === "caca" ? 0.315 : 0.36);
      h.strokeText(tx, W / 2, yM);
      h.fillStyle = pisca ? "#ff5a3c" : "#fff";
      h.fillText(tx, W / 2, yM);
    }
    function resumo() {
      const l = placar(),
        t = rd ? Math.max(0, dura() - (tempo() - rd.ini)) : 0,
        m = ordem[missao % ordem.length];
      return {
        pos: l.indexOf(euO) + 1,
        lider: !l[0].k ? "" : l[0].eu ? "Tu tá na frente" : l[0].nome + " na frente",
        k,
        vivos: vivos().length,
        royale: royale(),
        fora,
        moeda,
        cargas,
        tipoM,
        tem,
        missao: m.txt + (m.n > 1 ? " (" + feito + "/" + m.n + ")" : ""),
        cine: !!cine,
        lanca: !!lanca,
        t: Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0"),
      };
    }
    function compra(i) {
      const M = LOJA[i];
      if (!M) return false;
      if (!tem.has(i)) {
        if (moeda < M.preco) return false;
        moeda -= M.preco;
        tem.add(i);
        X.beep(1500, 0.2);
        X.ms = 9;
      }
      tipoM = i;
      X.ms = Math.min(X.ms, capDe(i));
      return true;
    }
    function sair() {
      saiu = true;
      X.cena?.fim(true);
      com?.liberar();
      com = null;
      X.bazuca?.zera();
      document.getElementById("roxo")?.classList.remove("on");
      window.Falas?.cala();
      for (const o of [...todos.values()]) tira(o);
      for (const m of misseis) S.remove(m.g);
      misseis.length = 0;
      rastros.liberar();
      cone.liberar();
      for (const q of quedas) {
        S.remove(q.ds.g);
        q.ds.liberar();
        if (q.mis) S.remove(q.mis);
        if (q.pil) {
          S.remove(q.pil.g);
          q.pil.liberar();
        }
      }
      quedas.length = 0;
      for (const p of pedacos) {
        p.ds.g.removeFromParent();
        p.ds.liberar();
      }
      pedacos.length = 0;
      X.asa = 0;
      cine = null;
      X.congela = false;
      X.foco = null;
      S.remove(grupo);
      grupo.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      X.E = [];
      if (sala) {
        const limpa = {};
        for (const c of ["v", "j", "as", "c", "s", "hp", "k", "d", "f", "a", "w", "pt", "ev", "ck", "rd", "bt", "bz", "es"]) limpa[c] = null;
        sala.presence({ ...limpa, on: 0 }).catch(() => {});
        sala.leave?.().catch?.(() => {});
      }
    }
    window.Falas?.zera(true);
    nascer(true);
    return {
      passo,
      bala,
      lancar,
      desenha,
      resumo,
      placar,
      sair,
      topo: (x, z) => mapa.altura(x, z),
      /* o aparelho saiu da tela: some da arena; ao voltar, nasce de novo */
      ausente(v) {
        if (v) sala?.presence({ on: 0 }).catch(() => {});
        else {
          for (const q of vistos.values()) q.seq = -1;
          if (!royale()) nascer();
        }
      },
      isca,
      radio(i) {
        evento("r", eu, "", i);
        X.radio(cfg.nome || "Tu", window.Arena.RADIO[i]);
      },
      online: !!sala,
      nomeDe: (id) => acha(id)?.nome || "",
      _asa(l) {
        asa = X.asa = l;
        soltaAsa(euO, l);
      },
      derruba,
      compra,
      /* melhoria da aeronave: cada passo soma 8 pontos, até 100% */
      nave,
      precoUp: (a) => (nave[a] >= 0.995 ? 0 : 100 + nivel[a] * 60),
      melhora(a) {
        const p = 100 + nivel[a] * 60;
        if (!(a in nave) || nave[a] >= 0.995 || moeda < p) return false;
        moeda -= p;
        nivel[a]++;
        nave[a] = Math.min(1, nave[a] + 0.08);
        aplicaNave();
        X.beep(1500, 0.2);
        return true;
      },
      travaEm: (o) => (o?.cfg?.modelo === "gaviao" ? 1.2 : 0.6),
      get alerta() {
        return alerta;
      },
      get cargas() {
        return cargas;
      },
      /* a bazuca saiu do ombro: míssil de verdade aqui, visual nos outros */
      bazuca(p, dir) {
        const id = (P.baz?.premium ? P.baz.mirado?.id : X.lock?.id) || "";
        missil(eu, id, true, 9, 0, { p, d: dir });
        evento("z", eu, id, [n1(p.x), n1(p.y), n1(p.z), n3(Math.atan2(-dir.x, -dir.z)), n3(Math.asin(clamp(dir.y, -1, 1)))]);
      },
      podeBazuca: () => euO.vivo && !lanca && !cine && !rd?.v && !mapa.submerso?.(P.p) && !X.recinto,
      voltou: () => (prot = 2),
      get com() {
        return com;
      },
      dif: D,
      camera,
      pulaCine: () => X.cena ? X.cena.pula() : P.baz ? X.bazuca.pula() : cine && cine.t > 0.6 && !cine.meu && fimCine(),
      get capMissil() {
        return capDe(tipoM);
      },
      get moeda() {
        return moeda;
      },
      set moeda(v) {
        moeda = v;
      },
      levar,
      quedas,
      get tempo() {
        return tempo();
      },
      get meu() {
        return eu;
      },
      get host() {
        return host;
      },
      get rd() {
        return rd;
      },
      set rd(v) {
        rd = v;
      },
      todos,
      misseis,
      dano,
    };
  },
};
