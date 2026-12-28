/* Filme de abertura: espaço, a frota desconhecida, a Terra e o último esquadrão. Tudo desenhado na hora, com narração do aparelho. */
window.Abertura = (() => {
  const FALAS = [
    ["Durante décadas, acreditamos que éramos os únicos capazes de dominar as estrelas.", 3.7],
    ["Estávamos errados.", 1.5, 1],
    ["Uma frota desconhecida surgiu nos limites da galáxia, destruindo tudo em seu caminho.", 3.8],
    ["Agora, o destino da humanidade está nas mãos de um último esquadrão.", 3.1],
    ["Piloto, ligue seus motores. Carregue suas armas.", 2.5],
    ["A sobrevivência da humanidade depende de você.", 2.2],
    ["Autorizado a decolar!", 1.9, 1],
  ];
  const criar = ({ T, R, cfg, som, fim, direto }) => {
    const S = new T.Scene(),
      cam = new T.PerspectiveCamera(50, 1, 0.5, 9000),
      mix = (a, b, t) => a + (b - a) * t,
      suave = (a, b, v) => {
        const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
        return t * t * (3 - 2 * t);
      };
    let k = 7;
    const rnd = () => (k = (k * 16807) % 2147483647) / 2147483647;
    /* ---------- estrelas e nebulosa ---------- */
    const ceu = new T.Mesh(
      new T.SphereGeometry(8000, 24, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: { m: { value: 0 } },
        vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `varying vec3 d;uniform float m;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 v=normalize(d);float a=0.,s=.5;vec3 p=v*3.2;for(int i=0;i<5;i++){a+=s*n(p);p=p*2.07+3.1;s*=.5;}
float f=smoothstep(.42,.85,a)*smoothstep(.75,.0,abs(v.y+.25*v.x));vec3 c=mix(vec3(.10,.09,.34),vec3(.40,.12,.42),n(v*5.));c=mix(c,vec3(.55,.05,.03),m);gl_FragColor=vec4(vec3(.004,.006,.018)+c*f*.55,1.);}`,
      }),
    );
    S.add(ceu);
    const ge = new T.BufferGeometry(),
      pe = [],
      ce = [];
    for (let i = 0; i < 4200; i++) {
      const a = rnd() * 6.283,
        y = rnd() * 2 - 1,
        q = Math.sqrt(1 - y * y),
        b = 0.25 + 0.75 * rnd() ** 4;
      pe.push(Math.cos(a) * q * 7000, y * 7000, Math.sin(a) * q * 7000);
      ce.push(b, b * (0.86 + rnd() * 0.14), b * (0.8 + rnd() * 0.3));
    }
    ge.setAttribute("position", new T.Float32BufferAttribute(pe, 3));
    ge.setAttribute("color", new T.Float32BufferAttribute(ce, 3));
    const estrelas = new T.Points(ge, new T.PointsMaterial({ size: 2.1, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }));
    S.add(estrelas);
    /* ---------- luz ---------- */
    const sol = new T.DirectionalLight(0xffe0b8, 3.6),
      ceuL = new T.HemisphereLight(0x8fb4ff, 0x30204a, 1.1);
    sol.position.set(-0.7, 0.45, 0.5);
    const contra = new T.DirectionalLight(0x8a9bff, 0);
    contra.position.set(0.5, 0.6, -1);
    S.add(sol, ceuL, contra);
    /* ---------- Terra ---------- */
    const terra = new T.Mesh(
      new T.SphereGeometry(1000, 96, 64),
      new T.ShaderMaterial({
        uniforms: { l: { value: new T.Vector3(-0.7, 0.35, 0.45).normalize() }, t: { value: 0 } },
        vertexShader: "varying vec3 n,p,w;void main(){p=position/1000.;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
        fragmentShader: `varying vec3 n,p,w;uniform vec3 l;uniform float t;float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float N(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float F(vec3 p){float a=0.,s=.5;for(int i=0;i<6;i++){a+=s*N(p);p=p*2.03+1.7;s*=.5;}return a;}
void main(){vec3 v=normalize(cameraPosition-w);float d=dot(n,l),dia=smoothstep(-.12,.25,d);float c=F(p*3.6+4.+.35*F(p*7.)),te=smoothstep(.50,.53,c);
vec3 mar=mix(vec3(.01,.045,.14),vec3(.02,.13,.24),smoothstep(.36,.5,c)),chao=mix(vec3(.05,.13,.04),vec3(.36,.27,.14),smoothstep(.55,.66,c+.1*N(p*9.)));vec3 a=mix(mar,chao,te);
a=mix(a,vec3(.8),smoothstep(.90,.97,abs(p.y)+.06*N(p*8.)));float nu=smoothstep(.50,.72,F(p*6.5+vec3(t*.008,0.,9.)+.7*F(p*5.)));a=mix(a,vec3(.92),nu*.9);
vec3 k=a*dia*1.5;float lz=te*(1.-nu)*smoothstep(.60,.85,N(p*170.))*smoothstep(.45,.75,N(p*21.+3.))*1.8;k+=vec3(1.,.62,.25)*lz*(1.-dia)*1.3;
vec3 r=reflect(-l,n);k+=vec3(1.,.85,.6)*pow(max(dot(r,v),0.),30.)*(1.-te)*(1.-nu)*.5*dia;float b=pow(1.-max(dot(n,v),0.),2.6);k+=vec3(.25,.55,1.)*b*(.12+1.3*dia);gl_FragColor=vec4(pow(k,vec3(.4545)),1.);}`,
      }),
    );
    const ar = new T.Mesh(
      new T.SphereGeometry(1050, 64, 48),
      new T.ShaderMaterial({
        side: T.BackSide,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        uniforms: { l: terra.material.uniforms.l },
        vertexShader: "varying vec3 n,w;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}",
        fragmentShader: "varying vec3 n,w;uniform vec3 l;void main(){vec3 v=normalize(cameraPosition-w);float a=pow(clamp(dot(n,-v)*3.2,0.,1.),2.4);gl_FragColor=vec4(vec3(.25,.55,1.)*a*(.10+smoothstep(-.3,.5,dot(n,l))),1.);}",
      }),
    );
    terra.add(ar);
    S.add(terra);
    /* ---------- frota: naves escuras com luz vermelha ---------- */
    const frota = new T.Group();
    S.add(frota);
    const bloco = (l) => {
        const p = [],
          n = [];
        for (const [g, x, y, z, ry = 0] of l) {
          const q = (g.index ? g.toNonIndexed() : g).rotateY(ry).translate(x, y, z);
          q.computeVertexNormals();
          p.push(...q.attributes.position.array);
          n.push(...q.attributes.normal.array);
        }
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
        g.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
        return g;
      },
      cunha = (w, h, d) => {
        const g = new T.CylinderGeometry(0.001, 1, 1, 4, 1).rotateY(Math.PI / 4).rotateX(Math.PI / 2);
        return g.scale(w * 0.7071, h * 0.7071, d);
      };
    const partes = [[cunha(46, 12, 150), 0, 0, 0], [cunha(110, 5, 70), 0, -2, -34], [cunha(16, 16, 60), 0, 8, -30], [cunha(9, 7, 95), 38, 0, -12], [cunha(9, 7, 95), -38, 0, -12]];
    for (let i = 0; i < 46; i++) partes.push([new T.BoxGeometry(2 + rnd() * 7, 1 + rnd() * 5, 3 + rnd() * 12), (rnd() - 0.5) * 44, 2 + rnd() * 5 - Math.abs(i % 5), -66 + rnd() * 80]);
    const gN = bloco(partes),
      mN = new T.MeshStandardMaterial({ color: 0x5a5c70, metalness: 0.25, roughness: 0.55, flatShading: true }),
      gL = bloco([[new T.SphereGeometry(5, 10, 8), 0, 0, -76], [new T.SphereGeometry(3.6, 8, 6), 13, -1, -75], [new T.SphereGeometry(3.6, 8, 6), -13, -1, -75], [new T.BoxGeometry(1.2, 0.8, 80), 9, 4.2, -8], [new T.BoxGeometry(1.2, 0.8, 80), -9, 4.2, -8], [new T.SphereGeometry(2.2, 8, 6), 0, 3, 60]]),
      mL = new T.MeshBasicMaterial({ color: 0xff2a18, toneMapped: false }),
      QT = 74,
      naves = new T.InstancedMesh(gN, mN, QT),
      luzes = new T.InstancedMesh(gL, mL, QT),
      lugar = [];
    for (let i = 0; i < QT; i++) {
      const c = i === 0,
        f = Math.ceil(i / 2),
        l = i & 1 ? 1 : -1;
      lugar.push(c ? [0, 0, 0, 3.4] : [l * (90 + f * 62 + rnd() * 60), (rnd() - 0.5) * 340, -120 - f * 85 - rnd() * 260, 0.55 + rnd() * 1.1]);
    }
    naves.frustumCulled = luzes.frustumCulled = false;
    frota.add(naves, luzes);
    const mt = new T.Matrix4(),
      qt = new T.Quaternion(),
      v = new T.Vector3(),
      es = new T.Vector3();
    /* ---------- raios e explosões ---------- */
    const tiros = new T.InstancedMesh(new T.BoxGeometry(1.3, 1.3, 120), new T.MeshBasicMaterial({ color: 0xff3a20, toneMapped: false }), 40);
    tiros.frustumCulled = false;
    S.add(tiros);
    const cvB = document.createElement("canvas");
    cvB.width = cvB.height = 128;
    {
      const g = cvB.getContext("2d"),
        q = g.createRadialGradient(64, 64, 2, 64, 64, 64);
      q.addColorStop(0, "#fff");
      q.addColorStop(0.18, "#ffe2a0");
      q.addColorStop(0.45, "#ff7a2ab0");
      q.addColorStop(1, "#ff300000");
      g.fillStyle = q;
      g.fillRect(0, 0, 128, 128);
    }
    const tB = new T.CanvasTexture(cvB),
      clar = [...Array(16)].map(() => {
        const s = new T.Sprite(new T.SpriteMaterial({ map: tB, blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
        s.visible = false;
        s.t = 9;
        S.add(s);
        return s;
      });
    let ic = 0;
    const clarao = (x, y, z, r) => {
      const s = clar[ic++ % clar.length];
      s.position.set(x, y, z);
      s.r = r;
      s.t = 0;
      s.visible = true;
    };
    /* ---------- esquadrão ---------- */
    const esq = new T.Group(),
      jatos = [cfg, 0, 1, 2, 3].map((c, i) => {
        const j = window.Cacas.criar(i ? window.Cacas.padrao(c) : cfg);
        j.g.position.set([0, -34, 34, -68, 68][i], [0, 5, 5, 11, 11][i], [0, 32, 32, 66, 66][i]);
        esq.add(j.g);
        return j;
      });
    S.add(esq);

    /* ---------- tela ---------- */
    const cx = document.createElement("div");
    cx.id = "filme";
    const p = document.createElement("p"),
      pula = document.createElement("button");
    pula.className = "pula";
    pula.textContent = "Pular";
    cx.append(p, pula);
    document.body.append(cx);
    let t = 0,
      cena = -1,
      ini = 0,
      rodando = false,
      acabou = false,
      falando = false,
      vozOk = false,
      proxTiro = 0,
      W0 = 0,
      H0 = 0;
    const SS = window.speechSynthesis;
    function narra(f) {
      falando = false;
      if (!SS) return;
      try {
        if (localStorage.getItem("caca-mudo") === "1") return;
        SS.cancel();
        const u = new SpeechSynthesisUtterance(window.Idioma?.t(f) || f),
          lg = document.documentElement.lang || "pt-BR",
          v = SS.getVoices().filter((q) => q.lang.slice(0, 2) === lg.slice(0, 2));
        u.lang = lg;
        const vz = v.find((q) => /felipe|daniel|jorge|ricardo|male|reed|eddy/i.test(q.name)) || v[0];
        if (vz) u.voice = vz;
        u.pitch = 0.45;
        u.rate = 1.3;
        u.onstart = () => (falando = vozOk = true);
        u.onend = u.onerror = () => (falando = false);
        SS.speak(u);
      } catch {}
    }
    const texto = (s, forte) => {
      p.textContent = s;
      p.className = forte ? "forte" : "";
      p.style.animation = "none";
      void p.offsetWidth;
      p.style.animation = "";
    };
    const sfx = (...a) => {
      try {
        som.sfx(...a);
      } catch {}
    };
    function vai(i) {
      cena = i;
      ini = t;
      const f = FALAS[i];
      if (!f) return termina();
      texto(f[0], f[2]);
      narra(f[0]);
      if (i === 1) sfx(90, 2.2, 1);
      if (i === 2) sfx(140, 3, 0.8);
      if (i === 4) sfx(260, 4, 0.7);
      if (i === 6) {
        sfx(500, 3.2, 1);
        sfx(120, 3.2, 1);
      }
    }
    function termina() {
      if (acabou) return;
      acabou = true;
      SS?.cancel?.();
      cx.remove();
      for (const j of jatos) j.liberar?.();
      S.traverse((o) => {
        if (o.parent === esq) return;
        o.geometry?.dispose?.();
      });
      tB.dispose();
      fim();
    }
    pula.onclick = termina;
    const comeca = () => {
      som.audio?.();
      rodando = true;
      t = 0;
      vai(0);
    };
    if (direto) comeca();
    else {
      const b = document.createElement("button");
      b.className = "liga";
      b.append("Caça ao Pôr do Sol", Object.assign(document.createElement("small"), { textContent: "Toca pra começar" }));
      b.onclick = () => {
        b.remove();
        comeca();
      };
      cx.append(b);
      pula.hidden = true;
      b.addEventListener("click", () => (pula.hidden = false));
    }

    function render(dt, W, H) {
      if (acabou) return;
      t += dt;
      const e = t - ini,
        c = Math.max(0, cena),
        dur = FALAS[c]?.[1] || 5,
        a = W / H,
        pe = a < 1,
        u = Math.min(1.25, e / dur);
      if (W !== W0 || H !== H0) {
        W0 = W;
        H0 = H;
        cam.aspect = a;
        cam.clearViewOffset();
      }
      /* espera a voz terminar, sem passar muito do tempo */
      if (rodando && ((e > dur && !falando) || e > dur + 1.2)) {
        vai(cena + 1);
        if (acabou) return;
        return render(0, W, H);
      }
      const tr = c === 1 || c === 2;
      terra.visible = c === 0 || c === 3 || c >= 5;
      frota.visible = (c === 1 && e > 0.35) || c === 2 || c === 3;
      esq.visible = c >= 3;
      tiros.visible = c === 2;
      ceu.material.uniforms.m.value += ((tr ? 0.85 : c === 3 ? 0.35 : 0) - ceu.material.uniforms.m.value) * Math.min(1, dt * 2.5);
      terra.rotation.set(1.15, 0, 0.5 + t * 0.01);
      terra.material.uniforms.t.value = t;
      let fov = pe ? 62 : 46,
        treme = 0;
      sol.intensity = 3.6;
      ceuL.intensity = 1.1;
      contra.intensity = tr || c === 3 ? 4.5 : 0;
      if (c === 0) {
        terra.position.set(0, -1000, -900);
        cam.position.set(mix(-60, 60, u), mix(260, 330, u), mix(700, 560, u));
        cam.lookAt(0, mix(120, 330, u), -900);
      } else if (c === 1) {
        frota.position.set(0, 20, -260);
        sol.intensity = 0.25;
        ceuL.intensity = 0.3;
        cam.position.set(0, -18, mix(150, 105, u));
        cam.lookAt(0, 14, -260);
      } else if (c === 2) {
        frota.position.set(0, 0, mix(-760, 120, u));
        sol.intensity = 2.2;
        cam.position.set(mix(230, 130, u), mix(90, -46, u), mix(300, 420, u));
        cam.lookAt(mix(0, -20, u), 10, mix(-500, -60, u));
        if ((proxTiro -= dt) < 0) {
          proxTiro = 0.1 + Math.random() * 0.16;
          const zz = 40 - Math.random() * 700;
          clarao((Math.random() - 0.5) * 620, (Math.random() - 0.45) * 240, zz, 70 + Math.random() * 170);
          sfx(180 + Math.random() * 300, 0.7, 0.35);
          treme = 1;
        }
      } else if (c === 3) {
        terra.position.set(260, -1010, -1500);
        frota.position.set(0, 330, -2100);
        esq.position.set(0, 0, mix(40, -40, u));
        esq.rotation.set(0, 0, 0);
        cam.position.set(mix(-52, 34, u), mix(26, 34, u), mix(138, 176, u));
        cam.lookAt(0, mix(20, 46, u), -300);
      } else if (c === 4) {
        esq.position.set(0, 0, 0);
        esq.rotation.set(0, 0, 0);
        const g = suave(0.42, 0.55, u);
        /* primeiro os bocais acendendo, depois o nariz */
        if (u < 0.52) {
          cam.position.set(mix(11, 6, u * 2), mix(5, 3.6, u * 2), mix(33, 28, u * 2));
          cam.lookAt(0, 0.6, 6);
          fov = pe ? 58 : 40;
        } else {
          cam.position.set(mix(-15, -9, u), mix(2.2, 5, u), mix(-30, -25, u));
          cam.lookAt(0, 1.2, -4);
          fov = pe ? 62 : 42;
        }
        treme = g * 0.12 + u * 0.1;
      } else if (c === 5) {
        terra.position.set(-420, -960, 1300);
        esq.position.set(0, 0, 0);
        cam.position.set(mix(26, -20, u), mix(-3, 9, u), mix(-70, -58, u));
        cam.lookAt(0, 7, 40);
        fov = pe ? 74 : 50;
      } else {
        terra.position.set(0, -1010, -1500);
        const s = Math.pow(Math.max(0, u - 0.12), 2.2);
        esq.position.set(0, 0, -s * 1500);
        cam.position.set(0, mix(15, 20, u), 118);
        cam.lookAt(0, 8, -300);
        fov = (pe ? 66 : 50) + s * 26;
        treme = 0.5 + s;
      }
      if (treme) {
        cam.position.x += (Math.random() - 0.5) * treme * 1.4;
        cam.position.y += (Math.random() - 0.5) * treme * 1.4;
      }
      cam.fov = fov;
      cam.updateProjectionMatrix();
      ceu.position.copy(cam.position);
      estrelas.position.copy(cam.position);
      if (frota.visible) {
        const pi = c === 1 ? 0.55 + 0.45 * Math.sin(e * 7) : 1;
        mL.color.setRGB(1.6 * pi, 0.12 * pi, 0.06 * pi);
        for (let i = 0; i < QT; i++) {
          const [x, y, z, s] = lugar[i];
          mt.compose(v.set(x, y + Math.sin(t * 0.6 + i) * 4, z), qt, es.setScalar(c === 3 ? s * 1.5 : s));
          naves.setMatrixAt(i, mt);
          luzes.setMatrixAt(i, mt);
        }
        naves.instanceMatrix.needsUpdate = luzes.instanceMatrix.needsUpdate = true;
      }
      if (tiros.visible) {
        for (let i = 0; i < 40; i++) {
          const f = (t * (0.9 + (i % 5) * 0.12) + i * 0.317) % 1;
          mt.compose(v.set(((i * 97) % 640) - 320, ((i * 53) % 260) - 130, mix(-500, 700, f)), qt, es.set(1, 1, 1));
          tiros.setMatrixAt(i, mt);
        }
        tiros.instanceMatrix.needsUpdate = true;
      }
      for (const s of clar) {
        if (!s.visible) continue;
        s.t += dt * 1.7;
        if (s.t > 1 || c !== 2) {
          s.visible = false;
          continue;
        }
        s.scale.setScalar(s.r * (0.35 + 0.9 * Math.sqrt(s.t)));
        s.material.opacity = (1 - s.t) ** 1.6;
      }
      if (esq.visible) {
        const tb = c === 3 ? 0.35 : c === 4 ? suave(0.05, 0.4, u) : c === 5 ? 0.6 : 1;
        jatos.forEach((j, i) => {
          j.g.rotation.z = Math.sin(t * 0.9 + i) * 0.035;
          j.atualizar(dt, { turbo: tb, vel: 200, pitch: 0, roll: 0 });
        });
      }
      const ac = R.autoClear,
        ex = R.toneMappingExposure;
      R.autoClear = true;
      R.toneMappingExposure = 1.05;
      R.setRenderTarget(null);
      R.setViewport(0, 0, W, H);
      R.setClearColor(0, 1);
      R.render(S, cam);
      R.autoClear = ac;
      R.toneMappingExposure = ex;
      /* corte pro preto no "Estávamos errados" e clarão no fim */
      cx.style.background = c === 1 && e < 0.35 ? "#000" : c === 6 && u > 0.8 ? `rgba(255,240,215,${Math.min(1, (u - 0.8) / 0.18)})` : e < 0.18 && c > 1 && c !== 6 ? `rgba(0,0,0,${1 - e / 0.18})` : "none";
    }
    return { render, vai, get cena() { return cena; }, pula: termina, para(c, u) { rodando = true; vai(c); rodando = false; ini = t - u * FALAS[c][1]; } };
  };
  return { criar, FALAS };
})();
