/* "Jogada lendária": o jogo pausa e passa a jogada da bazuca como filme, com o caça, o boneco e o mapa da partida.
   Dez planos. As posições são marcadas no espaço da câmera (nx,ny de -1 a 1 e distância) ou no espaço do caça. */
window.Lenda = (() => {
  const PLANOS = { rasante: 2.3, frente: 2.3, olha: 1.7, sobe: 1.7, rosto: 1.35, salto: 4.05, fogo: 3.1, entra: 2.3, turbina: 1.5, vai: 1.9 },
    NOMES = Object.keys(PLANOS),
    INI = {};
  let DUR = 0;
  for (const n of NOMES) (INI[n] = DUR), (DUR += PLANOS[n]);

  /* ruído que emenda nas bordas: serve de céu, nuvem, fogo e fumaça */
  let tRuido = null;
  function ruido(T) {
    if (tRuido) return tRuido;
    const N = 256,
      d = new Uint8Array(N * N * 4);
    for (let c = 0; c < 3; c++) {
      const s = new Float32Array(N * N);
      let amp = 1,
        soma = 0;
      for (let f = c === 2 ? 16 : 4; f <= 128; f *= 2) {
        const g = Float32Array.from({ length: f * f }, () => Math.random());
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++) {
            const u = (x / N) * f,
              v = (y / N) * f,
              i = u | 0,
              j = v | 0;
            let a = u - i,
              b = v - j;
            a = a * a * (3 - 2 * a);
            b = b * b * (3 - 2 * b);
            const i1 = (i + 1) % f,
              j1 = (j + 1) % f;
            s[y * N + x] += amp * ((g[j * f + i] * (1 - a) + g[j * f + i1] * a) * (1 - b) + (g[j1 * f + i] * (1 - a) + g[j1 * f + i1] * a) * b);
          }
        soma += amp;
        amp *= 0.55;
      }
      for (let i = 0; i < N * N; i++) d[i * 4 + c] = Math.max(0, Math.min(255, ((s[i] / soma - 0.5) * 1.9 + 0.5) * 255));
    }
    for (let i = 3; i < d.length; i += 4) d[i] = 255;
    tRuido = new T.DataTexture(d, N, N);
    tRuido.wrapS = tRuido.wrapT = T.RepeatWrapping;
    tRuido.minFilter = T.LinearMipmapLinearFilter;
    tRuido.magFilter = T.LinearFilter;
    tRuido.generateMipmaps = true;
    tRuido.needsUpdate = true;
    return tRuido;
  }

  /* interior da cabine: painel com telas acesas, banco e paredes */
  function interior(T, cab, lixo) {
    const g = new T.Group(),
      { z, y, w, h, c, posto } = cab,
      fica = (o) => (lixo.push(o), o),
      preto = fica(new T.MeshStandardMaterial({ color: 0x15181b, roughness: 0.7, metalness: 0.2 })),
      cinza = fica(new T.MeshStandardMaterial({ color: 0x4d565a, roughness: 0.75, metalness: 0.1 })),
      vis = fica(new T.MeshBasicMaterial({ color: 0x5dffb0, transparent: true, opacity: 0.3, depthWrite: false })),
      pano = fica(new T.MeshStandardMaterial({ color: 0x2b3026, roughness: 0.95 })),
      cv = document.createElement("canvas");
    cv.width = 256;
    cv.height = 96;
    const k = cv.getContext("2d");
    k.fillStyle = "#050807";
    k.fillRect(0, 0, 256, 96);
    k.strokeStyle = k.fillStyle = "#5dffb0";
    k.lineWidth = 2;
    for (const x of [6, 92, 178]) k.strokeRect(x, 8, 72, 80);
    k.beginPath();
    k.arc(42, 48, 26, 0, 7);
    k.arc(42, 48, 12, 0, 7);
    k.moveTo(100, 52);
    k.lineTo(156, 40);
    k.stroke();
    for (let i = 0; i < 9; i++) k.fillRect(186, 16 + i * 7, 14 + ((i * 29) % 38), 3);
    const tx = fica(new T.CanvasTexture(cv));
    tx.colorSpace = T.SRGBColorSpace;
    const tela = fica(new T.MeshBasicMaterial({ map: tx, toneMapped: false })),
      poe = (geo, m, px, py, pz, rx = 0, ry = 0) => {
        const o = new T.Mesh(fica(geo), m);
        o.position.set(px, py, pz);
        o.rotation.set(rx, ry, 0);
        g.add(o);
        return o;
      },
      pz = posto[2];
    /* painel com a aba por cima, visor de mira, banco com almofadas */
    poe(new T.BoxGeometry(w * 1.3, 0.46, 0.42), preto, 0, y + 0.0, pz - 1.4);
    const aba = poe(new T.SphereGeometry(w * 0.66, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cinza, 0, y + 0.2, pz - 1.7);
    aba.scale.set(1, 0.5, 1.1);
    poe(new T.PlaneGeometry(w * 1.2, 0.4), tela, 0, y + 0.3, pz - 1.0, -0.35);
    poe(new T.BoxGeometry(0.4, 0.34, 0.03), vis, 0, y + 0.62, pz - 1.42, -0.5);
    for (const l of [-1, 1]) poe(new T.BoxGeometry(0.014, 0.34, 0.02), cinza, l * 0.2, y + 0.62, pz - 1.44, -0.4);
    const macio = (a, b, c, m, x, yy, zz) => {
      const o = poe(new T.SphereGeometry(0.5, 16, 12), m, x, yy, zz, -0.12);
      o.geometry.attributes.position.array.forEach((v, i, A) => (A[i] = (Math.sign(v) * Math.abs(v * 2) ** 0.45) / 2));
      o.geometry.computeVertexNormals();
      o.scale.set(a, b, c);
    };
    macio(0.74, 1.2, 0.24, pano, 0, posto[1] - 0.72, pz + 0.46);
    macio(0.5, 0.4, 0.26, cinza, 0, posto[1] + 0.02, pz + 0.52);
    macio(0.92, 1.7, 0.2, cinza, 0, posto[1] - 0.72, pz + 0.62);
    for (const l of [-1, 1]) macio(0.2, 0.2, c * 0.7, cinza, l * w * 0.72, y - 0.02, pz - 0.35);
    return g;
  }

  function criar(X, o) {
    const { T, S, P, clamp, lerp, rnd } = X,
      V = () => new T.Vector3(),
      a = V(),
      b = V(),
      c = V(),
      M4 = new T.Matrix4(),
      q1 = new T.Quaternion(),
      E = new T.Euler(0, 0, 0, "YXZ"),
      lixo = [],
      fica = (x) => (lixo.push(x), x),
      G = new T.Group(),
      tex = ruido(T),
      B = o.base.clone(),
      yf = o.yaw,
      n = o.vitimas.length,
      sv = (x, m, k) => {
        const u = clamp((x - m) / (k - m), 0, 1);
        return u * u * (3 - 2 * u);
      },
      mix = (x, m, k, p, q) => lerp(p, q, sv(x, m, k));
    S.add(G);

    /* ---------- clima ---------- */
    const antes = { cor: S.fog.color.clone(), near: S.fog.near, far: S.fog.far, dc: X.luzes.dl.color.clone(), di: X.luzes.dl.intensity, hc: X.luzes.hemi.color.clone(), hg: X.luzes.hemi.groundColor.clone(), hi: X.luzes.hemi.intensity, pv: P.g.visible };
    const NEV = new T.Color(0x71868c);
    const ceu = new T.Mesh(
      fica(new T.SphereGeometry(4200, 32, 20)),
      fica(new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        depthTest: false,
        fog: false,
        uniforms: { t: { value: tex }, s: { value: X.luzes.SUN }, u: { value: 0 } },
        vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `varying vec3 d;uniform sampler2D t;uniform vec3 s;uniform float u;void main(){vec3 n=normalize(d);float h=abs(n.y);
vec2 p=n.xz/(h+.22);vec2 w=(texture2D(t,p*.05+u*.002).rg-.5)*.35;
float a=texture2D(t,p*.07+w*.6+u*.003).r,b=texture2D(t,p*.19+w+.3).g,e=texture2D(t,p*.6+w*1.5).r;
float f=a*.58+b*.3+e*.12;float k=smoothstep(.34,.68,f);
float lz=pow(max(dot(n,s)*.5+.5,0.),3.);
vec3 az=mix(vec3(.13,.24,.29),vec3(.055,.12,.16),h);vec3 nu=mix(vec3(.20,.265,.285),vec3(.66,.73,.73),smoothstep(.42,.74,a*.45+b*.35+e*.2+lz*.12));
vec3 c=mix(az,nu,k);c+=vec3(.5,.52,.46)*lz*lz*k*.5;
c=mix(vec3(.40,.485,.505),c,smoothstep(.0,.20,h));if(n.y<0.)c=mix(c,vec3(.24,.31,.33),smoothstep(.0,.4,h)*.8);
gl_FragColor=vec4(c,1.);}`,
      })),
    );
    ceu.renderOrder = -1;
    ceu.frustumCulled = false;
    G.add(ceu);
    /* nuvens infinitas: dão a volta na câmera e somem de perto e de longe */
    const QG = (N, attrs) => {
      const g = fica(new T.InstancedBufferGeometry()),
        p = new T.PlaneGeometry(1, 1);
      g.index = p.index;
      g.setAttribute("position", p.attributes.position);
      for (const [nome, k] of attrs) {
        const at = new T.InstancedBufferAttribute(new Float32Array(N * k), k);
        at.setUsage(T.DynamicDrawUsage);
        g.setAttribute(nome, at);
      }
      g.instanceCount = N;
      return g;
    };
    const NN = 74,
      gn = QG(NN, [["aS", 4], ["aR", 2]]);
    for (let i = 0; i < NN; i++) {
      gn.attributes.aS.setXYZW(i, Math.random(), Math.random(), Math.random(), rnd(420, 170));
      gn.attributes.aR.setXY(i, rnd(6.28), rnd(1));
    }
    const mn = fica(new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      fog: false,
      premultipliedAlpha: true,
      blending: T.CustomBlending,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: { t: { value: tex }, C: { value: V() }, W: { value: V() }, B: { value: new T.Vector3(1300, 620, 1300) }, n: { value: 60 }, k: { value: 1 } },
      vertexShader: `attribute vec4 aS;attribute vec2 aR;uniform vec3 C,B,W;uniform float n;varying vec2 u;varying float f,r,y;void main(){
vec3 p=mod(aS.xyz*B-C+W,B)-B*.5;vec3 v=mat3(viewMatrix)*p;float d=length(p.xz);f=smoothstep(n,n*3.,-v.z)*(1.-smoothstep(B.x*.36,B.x*.49,d))*(1.-smoothstep(B.y*.38,B.y*.49,abs(p.y)));
r=aR.y;y=position.y;u=position.xy;float c=cos(aR.x*.12-.3),s=sin(aR.x*.12-.3);vec2 q=mat2(c,s,-s,c)*position.xy*vec2(1.5,1.)*aS.w;v.xy+=q;gl_Position=f>.001?projectionMatrix*vec4(v,1.):vec4(2.,2.,2.,1.);}`,
      fragmentShader: `varying vec2 u;varying float f,r,y;uniform sampler2D t;uniform float k;void main(){float l=length(u)*2.;vec4 a=texture2D(t,u*.55+r),b=texture2D(t,u*1.7+r*3.);
float d=(1.-l)*1.15+(a.r-.55)*1.5+(b.g-.5)*.45;float al=smoothstep(.0,.8,d)*smoothstep(1.,.6,l)*f*.92*k;if(al<.004)discard;
float lz=clamp(.42+y*.8+(a.g-.5)*.7+(b.r-.5)*.3,0.,1.);vec3 c=mix(vec3(.30,.37,.39),vec3(.80,.85,.84),lz);gl_FragColor=vec4(c*al,al);}`,
    }));
    const nuv = new T.Mesh(gn, mn);
    nuv.frustumCulled = false;
    nuv.renderOrder = 2;
    G.add(nuv);

    /* ---------- fogo e fumaça ---------- */
    const FN = 190,
      gf = QG(FN, [["iP", 3], ["iA", 4], ["iC", 3]]),
      mf = fica(new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        premultipliedAlpha: true,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: { t: { value: tex } },
        vertexShader: `attribute vec3 iP,iC;attribute vec4 iA;varying vec2 u;varying vec3 c;varying float s,r;void main(){u=position.xy;c=iC;s=iA.z;r=iA.y;float k=cos(iA.y),z=sin(iA.y);vec4 v=viewMatrix*vec4(iP,1.);v.xy+=mat2(k,z,-z,k)*position.xy*iA.x;gl_Position=projectionMatrix*v;}`,
        fragmentShader: `varying vec2 u;varying vec3 c;varying float s,r;uniform sampler2D t;void main(){float l=length(u)*2.;vec2 w=u*.5+s;vec4 a=texture2D(t,w),b=texture2D(t,u*1.25+s*2.7);
float n=a.r*.55+b.g*.45,d=1.02-l+(n-.5)*1.5;float al=smoothstep(.16,.46,d)*smoothstep(1.,.86,l)*c.y;if(al<.004)discard;
float n2=texture2D(t,w+vec2(sin(r),cos(r))*.02).r*.55+texture2D(t,u*1.25+s*2.7+vec2(sin(r),cos(r))*.035).g*.45;
float up=dot(u,vec2(sin(r),cos(r)));float lz=clamp(.38+up*.7+(n-n2)*5.,0.,1.);
vec3 fu=mix(vec3(.018,.02,.022),vec3(.27,.28,.28),lz)*mix(1.,3.1,c.z);
float q=c.x*(.55+d*.9)-(1.-n)*.95;vec3 fo=vec3(.80,.15,.015)*smoothstep(.0,.34,q)+vec3(.55,.33,.06)*smoothstep(.26,.62,q)+vec3(.35,.45,.30)*smoothstep(.62,1.05,q);
gl_FragColor=vec4((fu*(1.-smoothstep(.0,.5,q)*.8)+fo*1.15)*al,al);}`,
      })),
      fogo = new T.Mesh(gf, mf),
      FP = Array.from({ length: FN }, () => ({ vivo: false, p: V(), v: V() })),
      ord = FP.slice();
    fogo.frustumCulled = false;
    fogo.renderOrder = 5;
    G.add(fogo);
    let fi = 0;
    /* q calor inicial, al claridade da fumaça */
    function solta(p, v, s0, s1, vida, q, alb = 0, alfa = 1, freio = 1.2) {
      const x = FP[fi++ % FN];
      x.vivo = true;
      x.p.copy(p);
      x.v.copy(v);
      Object.assign(x, { s0, s1, t: 0, vida, q, alb, alfa, freio, rot: rnd(6.28), vr: rnd(0.5, -0.5), sem: rnd(1) });
      return x;
    }
    /* faíscas esticadas na direção do voo */
    const SN = 190,
      gs = QG(SN, [["iP", 3], ["iV", 3], ["iC", 2]]),
      ms = fica(new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        blending: T.AdditiveBlending,
        vertexShader: `attribute vec3 iP,iV;attribute vec2 iC;varying vec2 u;varying float k;void main(){u=position.xy;k=iC.y;vec4 v=viewMatrix*vec4(iP,1.);vec3 d=mat3(viewMatrix)*iV;float l=length(d.xy);vec2 e=l>.001?d.xy/l:vec2(0.,1.);
v.xy+=e*position.y*(iC.x*2.+l*.035)+vec2(-e.y,e.x)*position.x*iC.x;gl_Position=k>.0?projectionMatrix*v:vec4(2.,2.,2.,1.);}`,
        fragmentShader: "varying vec2 u;varying float k;void main(){float a=smoothstep(.5,.0,abs(u.x))*smoothstep(.5,.1,abs(u.y))*k;gl_FragColor=vec4(vec3(1.,.62,.24)*a*2.2,a);}",
      })),
      faisca = new T.Mesh(gs, ms),
      SP = Array.from({ length: SN }, () => ({ t: 1, vida: 1, p: V(), v: V(), s: 0 }));
    faisca.frustumCulled = false;
    faisca.renderOrder = 6;
    G.add(faisca);
    let si = 0;
    function chispa(p, v, s, vida) {
      const x = SP[si++ % SN];
      x.p.copy(p);
      x.v.copy(v);
      x.s = s;
      x.t = 0;
      x.vida = vida;
    }
    /* estilhaços; os maiores deixam rastro de fumaça */
    const CN = 46,
      caco = new T.InstancedMesh(fica(new T.TetrahedronGeometry(1, 0)), fica(new T.MeshStandardMaterial({ color: 0x23282b, roughness: 0.6, metalness: 0.4, flatShading: true })), CN),
      CP = Array.from({ length: CN }, () => ({ s: 0, p: V(), v: V(), r: V(), w: V(), ras: 0 }));
    caco.frustumCulled = false;
    G.add(caco);
    let ci = 0;
    const O = new T.Object3D();
    const solto = () => a.set(rnd(1, -1), rnd(1, -1), rnd(1, -1)).normalize();
    function explode(p, k, raio) {
      for (let i = 0; i < Math.round(30 * raio); i++) {
        solto();
        c.copy(p).addScaledVector(a, rnd(5.5) * k);
        b.copy(a).multiplyScalar(rnd(13, 4) * k);
        b.y += 1.5 * k;
        solta(c, b, rnd(7, 4) * k, rnd(17, 10) * k, rnd(4.4, 2.6), rnd(1.5, 0.75), 0, 1, 1.5);
      }
      for (let i = 0; i < Math.round(80 * raio); i++) {
        solto();
        chispa(p, a.multiplyScalar(rnd(75, 14) * k), rnd(0.42, 0.16) * k, rnd(2.6, 0.8));
      }
      for (let i = 0; i < Math.round(26 * raio); i++) {
        const x = CP[ci++ % CN];
        x.p.copy(p);
        x.v.copy(solto()).multiplyScalar(rnd(48, 16) * k);
        x.r.set(rnd(6), rnd(6), rnd(6));
        x.w.set(rnd(9, -9), rnd(9, -9), rnd(9, -9));
        x.ras = i < 7 ? 1 : 0;
        x.s = (x.ras ? rnd(1.3, 0.8) : rnd(0.7, 0.2)) * k;
        x.e = rnd(3, 1);
        x.k = k;
      }
      g.clarao = Math.max(g.clarao, 1);
      X.sfx(120, 2.6, 1);
      X.sfx(520, 1.8, 1);
      X.sfx(60, 3, 1);
    }
    function particulas(dt, cam) {
      for (const x of CP) {
        if (!x.s) continue;
        x.v.multiplyScalar(Math.exp(-dt * 0.55));
        x.v.y -= 9 * dt * x.k;
        x.p.addScaledVector(x.v, dt);
        x.r.addScaledVector(x.w, dt);
        if (x.ras && (x.ras += dt) > 1.045) {
          x.ras = 1;
          solta(x.p, b.set(0, 0.4, 0), 1.1 * x.k, 3.4 * x.k, 1.9, x.e > 2 ? 1.25 : 0.7, 0, 0.8);
        }
      }
      CP.forEach((x, i) => {
        O.position.copy(x.p);
        O.rotation.set(x.r.x, x.r.y, x.r.z);
        O.scale.set(x.s, x.s * 0.25, x.s * (x.e || 1) * 0.8);
        O.updateMatrix();
        caco.setMatrixAt(i, O.matrix);
      });
      caco.instanceMatrix.needsUpdate = true;
      for (const x of FP) {
        if (!x.vivo) continue;
        x.t += dt / x.vida;
        if (x.t >= 1) x.vivo = false;
        x.v.multiplyScalar(Math.exp(-dt * x.freio));
        x.p.addScaledVector(x.v, dt);
        x.rot += x.vr * dt;
        x.z = x.p.distanceToSquared(cam.position);
      }
      ord.sort((x, y) => (y.vivo ? y.z : -1) - (x.vivo ? x.z : -1));
      const { iP, iA, iC } = gf.attributes;
      let m = 0;
      for (const x of ord) {
        if (!x.vivo) break;
        const e = 1 - (1 - x.t) ** 2.4;
        iP.setXYZ(m, x.p.x, x.p.y, x.p.z);
        iA.setXYZW(m, lerp(x.s0, x.s1, e), x.rot, x.sem, 0);
        iC.setXYZ(m, x.q * Math.max(0, 1 - x.t * 1.9), x.alfa * Math.min(1, (1 - x.t) * 2.4) * Math.min(1, x.t * 30 + 0.3), x.alb);
        m++;
      }
      gf.instanceCount = m;
      fogo.visible = m > 0;
      iP.needsUpdate = iA.needsUpdate = iC.needsUpdate = true;
      const s = gs.attributes;
      SP.forEach((x, i) => {
        x.t += dt / x.vida;
        if (x.t < 1) {
          x.v.multiplyScalar(Math.exp(-dt * 0.9));
          x.v.y -= 7 * dt;
          x.p.addScaledVector(x.v, dt);
        }
        s.iP.setXYZ(i, x.p.x, x.p.y, x.p.z);
        s.iV.setXYZ(i, x.v.x, x.v.y, x.v.z);
        s.iC.setXY(i, x.s, Math.max(0, 1 - x.t) * (0.6 + 0.4 * Math.sin(x.t * 60 + i)));
      });
      s.iP.needsUpdate = s.iV.needsUpdate = s.iC.needsUpdate = true;
    }

    /* ---------- atores ---------- */
    const nitido = (x) => x.traverse((m) => m.isMesh && (m.layers.set(0), m.layers.enable(4))),
      eu = window.Cacas.criar(o.cfg, { jogador: false, aberta: true }),
      cab = eu.cab,
      dentro = interior(T, cab, lixo),
      pil = o.modelo,
      qEu = { turbo: 1, vel: 200, pitch: 0, roll: 0 };
    eu.g.add(dentro);
    nitido(eu.g);
    G.add(eu.g);
    const ruins = o.vitimas.map((v) => {
      const m = window.Cacas.criar(v, { jogador: false });
      nitido(m.g);
      G.add(m.g);
      return { g: m.g, m, q: { turbo: 1, vel: 200, pitch: 0, roll: 0 } };
    });
    pil.capacete(true);
    const g = { clarao: 0, preto: 1, quente: 0, treme: 0.012 };
    let t = 0,
      plano = "",
      cam = null,
      h0 = 1,
      largo = 1.25,
      k = 0,
      dt = 0,
      feito = {},
      vel = 0,
      acabou = false;
    const uma = (nome, f) => {
      if (!feito[nome]) {
        feito[nome] = 1;
        f();
      }
    };
    const lente = (fov) => {
      h0 = Math.tan((fov * Math.PI) / 360);
      const pe = cam.aspect < 1;
      largo = pe ? 0.86 : 1.3;
      const H = pe ? (h0 * 0.86) / cam.aspect : h0 / 0.84;
      cam.fov = (Math.atan(H) * 360) / Math.PI;
      cam.near = 0.12;
      cam.updateProjectionMatrix();
    };
    /* câmera no mundo: guinada em relação ao caça, inclinação e rolagem */
    const olho = (dx, dy, dz, yaw, pitch, roll) => {
      cam.position.set(dx, dy, dz).applyAxisAngle(cam.up.set(0, 1, 0), yf).add(B);
      cam.quaternion.setFromEuler(E.set(pitch, yf + yaw, roll));
      cam.updateMatrixWorld();
    };
    const tela = (nx, ny, d, v) => v.set(nx * h0 * largo * d, ny * h0 * d, -d).applyQuaternion(cam.quaternion).add(cam.position);
    const poe = (x, nx, ny, d, ex, ey, ez) => {
      tela(nx, ny, d, x.position);
      x.quaternion.copy(cam.quaternion).multiply(q1.setFromEuler(E.set(ex, ey, ez)));
      x.visible = true;
      x.updateMatrixWorld(true);
    };
    const mira = (x, alvo, cima) => x.quaternion.setFromRotationMatrix(M4.lookAt(x.position, alvo, cima));
    /* câmera presa no caça */
    const noCaca = (px, py, pz, tx, ty, tz, rol = 0) => {
      a.set(px, py, pz).applyMatrix4(eu.g.matrixWorld);
      b.set(tx, ty, tz).applyMatrix4(eu.g.matrixWorld);
      c.set(Math.sin(rol), Math.cos(rol), 0).transformDirection(eu.g.matrixWorld);
      cam.position.copy(a);
      cam.quaternion.setFromRotationMatrix(M4.lookAt(a, b, c));
      cam.updateMatrixWorld();
    };
    const voo = (roll, pitch, sobe = 0) => {
      eu.g.position.copy(B).addScaledVector(a.set(-Math.sin(yf), 0, -Math.cos(yf)), vel * t);
      eu.g.position.y += sobe;
      eu.g.quaternion.setFromEuler(E.set(pitch, yf, roll));
      eu.g.visible = true;
      eu.g.updateMatrixWorld(true);
    };
    /* piloto sentado, com a cabeça na altura certa da cabine */
    const EC = 1.72;
    function senta(cabeca, sobe = 0) {
      pil.g.scale.setScalar(EC);
      pil.g.visible = true;
      pil.posa(dt, { q: [0, 0, 0, 0, 0, 0], t: [0.05, cabeca[1] * 0.18, 0], c: cabeca, e: [[0.35, -0.75, 0.5], [0.05, -0.35, 0.93]], d: [[-0.35, -0.75, 0.5], [-0.05, -0.35, 0.93]], pe: [1, 3.8, 5.4, 0.1], pd: [-1, 3.8, 5.4, -0.1] });
      pil.g.quaternion.copy(eu.g.quaternion);
      pil.g.position.set(0, 0, 0);
      pil.g.updateMatrixWorld(true);
      pil.cabeca(a);
      b.set(0, cab.posto[1] - 0.1 + sobe, cab.posto[2] - 0.02).applyMatrix4(eu.g.matrixWorld);
      pil.g.position.copy(b).sub(a);
      pil.g.updateMatrixWorld(true);
    }
    const bate = (v) => (g.treme = Math.max(g.treme, v));
    const vira = (f) => ruins.forEach(f);
    const inim = (i) => (i ? (i % 2 ? -1 : 1) * Math.ceil(i / 2) : 0);

    const CENA = {
      rasante() {
        vel = 0;
        lente(40);
        olho(0, 60, 0, 0.15 + k * 0.03, -0.55, -0.06);
        W(-55, 6, -20);
        const u = 1 - (1 - sv(k, 0, 2.1)) ** 1.6;
        poe(eu.g, lerp(1.7, -0.12, u) - Math.max(0, k - 1.5) * 0.35, lerp(-0.5, 0.18, u) + Math.sin(k * 2) * 0.03, lerp(34, 52, u), 0.5, 1.15 + k * 0.1, -0.35 + k * 0.32);
        vira((r, i) => {
          const z = clamp(u - 0.3 - Math.abs(inim(i)) * 0.04, -0.3, 1);
          poe(r.g, lerp(2.1, 0.62, z) + inim(i) * 0.14 - Math.max(0, k - 1.5) * 0.3, lerp(-0.75, -0.02, z) - Math.abs(inim(i)) * 0.09, lerp(46, 78, z) + i * 5, 0.5, 1.2, -0.3 + k * 0.3);
        });
      },
      frente() {
        lente(36);
        olho(0, 0, 0, Math.PI + 0.12 - k * 0.1, 0.05, Math.sin(k * 1.3) * 0.12);
        W(0, 0, 0, 170);
        const s = Math.sin(k * 1.9 - 0.7);
        poe(eu.g, -s * 0.42 + 0.1, -0.16 + Math.sin(k * 1.5) * 0.12, 30 - k * 3.4, -0.12, Math.PI - s * 0.25, s * 0.95);
        vira((r, i) => {
          const s2 = Math.sin(k * 1.9 - 1.6);
          poe(r.g, s2 * 0.62 + inim(i) * 0.3, 0.32 + Math.sin(k * 1.5 + i) * 0.07 - Math.abs(inim(i)) * 0.08, 92 - k * 9 + i * 7, -0.05, Math.PI + s2 * 0.2, -s2 * 0.8);
        });
        /* balas passando raspando */
        if (Math.floor(k / 0.07) !== Math.floor((k - dt) / 0.07) && k % 0.9 < 0.55) {
          const r = ruins[Math.floor(k * 3) % n];
          tela(eu.g.position.x * 0 + rnd(0.9, -0.9), rnd(0.35, -0.6), 9, b);
          a.copy(r.g.position);
          b.sub(a).normalize().multiplyScalar(330);
          chispa(a, b, 0.55, 0.5);
          X.sfx(2000, 0.07, 0.3, "bandpass");
        }
      },
      olha() {
        vel = 130;
        voo(-0.42 + k * 0.1, 0.06);
        eu.capota(0);
        const v = sv(k, 0.25, 0.75) * 1.75 - sv(k, 1.35, 1.7) * 0.7;
        senta([-0.12 * sv(k, 0.25, 0.75), v, 0], 0.16);
        lente(34);
        const y = cab.posto[1],
          z = cab.posto[2];
        noCaca(2.75 - k * 0.12, y + 0.42, z - 2.75 + k * 0.1, 0.12, y - 0.12, z + 0.45, 0.1);
        vira((r, i) => {
          r.g.position.set(-9 + inim(i) * 9 + k * 2.5, 6 - Math.abs(inim(i)) * 2, 74 + i * 5 - k * 6).applyMatrix4(eu.g.matrixWorld);
          r.g.quaternion.copy(eu.g.quaternion);
          r.g.visible = true;
        });
        g.treme = 0.012;
      },
      sobe() {
        vel = 0;
        lente(38);
        olho(0, 90, 0, -0.5, 0.42 + k * 0.05, 0.12);
        W(0, -170, 0);
        const u = sv(k, -0.4, 1.9);
        eu.capota(0);
        poe(eu.g, lerp(-0.28, 0.08, u), lerp(-0.62, 0.42, u), lerp(38, 62, u), 1.12 - k * 0.12, -0.55, 0.5 - k * 0.75);
        vira((r, i) => poe(r.g, lerp(-0.42, -0.16, u) + inim(i) * 0.25, lerp(-1.5, -0.42, u) - Math.abs(inim(i)) * 0.13, 82 + i * 6, 1.12, -0.5, 0.4 - k * 0.4));
        uma("motor", () => X.sfx(800, 1.8, 1, "bandpass"));
      },
      rosto() {
        vel = 60;
        voo(0.18, 0.75);
        const ab = sv(k, 0.98, 1.2);
        eu.capota(ab * 1.15);
        senta([-0.05 + 0.6 * sv(k, 0.62, 0.95), -0.4 + 0.4 * sv(k, 0.3, 0.7), 0.08], 0.42 + ab * 0.9);
        lente(32);
        pil.cabeca(c);
        a.copy(c);
        eu.g.worldToLocal(a);
        const { x, y, z } = a;
        noCaca(x + 0.62 - k * 0.12, y - ab * 0.9 - 0.02, z - 1.75 + k * 0.12, x - 0.02, y - ab * 0.9 - 0.1, z, 0.14);
        if (k > 0.98) {
          uma("ejeta", () => {
            X.sfx(1800, 0.9, 1, "bandpass");
            X.sfx(160, 1.4, 1);
          });
          g.quente = sv(k, 0.98, 1.16);
          bate(0.05);
          for (let i = 0; i < 4; i++) {
            a.set(rnd(0.7, -0.7), cab.y + 0.1, cab.posto[2] + rnd(0.5, -0.6)).applyMatrix4(eu.g.matrixWorld);
            chispa(a, b.set(rnd(5, -5), rnd(13, 5), rnd(5, -5)), 0.04, 0.4);
          }
        }
      },
      /* um plano só, visto de cima: sai do caça, gira, cresce até a câmera e atira */
      salto() {
        vel = 0;
        lente(46);
        olho(0, 120, -k * 9, 0.55 - k * 0.05, -1.02 + k * 0.03, 0.22 - k * 0.05);
        W(10, 34, 0);
        eu.capota(1.15);
        poe(eu.g, mix(k, 0, 3.4, 0.2, 0.42), mix(k, 0, 3.4, 0.52, 0.42), mix(k, 0, 3.4, 33, 23), 0.5 + k * 0.03, 1.2 + k * 0.06, -0.12 + Math.sin(k) * 0.05);
        const u = clamp(k / 3, 0, 1),
          d0 = 32 - 0.5;
        /* começa em cima do banco */
        a.set(0, cab.posto[1] + 0.9, cab.posto[2]).applyMatrix4(eu.g.matrixWorld);
        const e = sv(k, 0.05, 1.05),
          prof = k < 1.05 ? lerp(d0, 21, e) : 21 * Math.pow(4.3 / 21, sv(k, 1.05, 2.85));
        tela(mix(k, 0, 1.05, 0.0, 0.12) + mix(k, 1.05, 2.85, 0, 0.42), mix(k, 0.1, 1.2, 0.3, -0.14) + mix(k, 1.2, 2.85, 0, 0.0), prof, b);
        pil.g.scale.setScalar(1.35);
        pil.g.position.lerpVectors(a, b, sv(k, 0.0, 0.7));
        pil.g.visible = true;
        const alvoP = tela(-0.42, -0.36, mix(k, 1.3, 3.4, 230, 50), c).clone();
        vira((r, i) => {
          const j = inim(i);
          tela(-0.42 + j * 0.24, -0.36 - Math.abs(j) * 0.16, mix(k, 1.3, 3.4, 230, 50) + i * 6, r.g.position);
          r.g.visible = k > 1.2 && !feito["bum" + i];
          mira(r.g, a.copy(cam.position).addScaledVector(c.set(0, 0, -1).applyQuaternion(cam.quaternion), 14), b.set(0.3, 1, 0).applyQuaternion(cam.quaternion));
          r.g.rotateZ(j * 0.3 + 0.4 - k * 0.1);
        });
        if (k < 1.55) {
          pil.solta(dt, 0);
          pil.g.quaternion.copy(cam.quaternion).multiply(q1.setFromEuler(E.set(1.4 - k * 5.4, 0.9 + k * 0.5, k * 0.7)));
        } else {
          const s = sv(k, 1.55, 2.25),
            rec = k > 2.95 ? Math.exp(-(k - 2.95) * 7) : 0;
          pil.solta(dt, 1, 0.12 + rec * 0.25);
          q1.setFromEuler(E.set(1.4 - 1.55 * 5.4, 0.9 + 0.775, 1.085));
          a.set(0, 0, 0);
          const qA = cam.quaternion.clone().multiply(q1);
          mira(pil.g, alvoP, a.set(-0.25, 1, 0.25).applyQuaternion(cam.quaternion));
          pil.g.quaternion.slerpQuaternions(qA, pil.g.quaternion.clone(), s);
        }
        pil.g.updateMatrixWorld(true);
        pil.ogiva.visible = k < 2.95;
        /* tiros: um foguete pra cada caça */
        for (let i = 0; i < n; i++) {
          const t0 = 2.95 + i * (n > 1 ? 0.1 : 0),
            t1 = t0 + 0.5;
          if (k < t0) continue;
          uma("tiro" + i, () => {
            pil.boca(a);
            pil["b" + i] = a.clone();
            for (let j = 0; j < (n > 1 ? 3 : 7); j++) solta(a, b.copy(solto()).multiplyScalar(2.2).clone(), 0.25, 1.1, 0.6, 0.6, 1, 0.55);
            solto();
            pil.boca(a, 1.5);
            for (let j = 0; j < (n > 1 ? 2 : 8); j++) solta(a, b.set(rnd(2, -2), rnd(3, 0), rnd(4, 1)).applyQuaternion(cam.quaternion).clone(), 0.15, 0.8, 0.7, 0.55, 0.9, 0.5);
            for (let j = 0; j < 14; j++) chispa(a, b.set(rnd(5, -5), rnd(5, -5), rnd(12, 2)).applyQuaternion(cam.quaternion).clone(), 0.035, 0.45);
            g.clarao = Math.max(g.clarao, 0.35);
            bate(0.05);
            X.sfx(420, 0.9, 1);
            X.sfx(2400, 0.7, 0.8, "bandpass");
          });
          if (k < t1) {
            a.lerpVectors(pil["b" + i], ruins[i].g.position, ((k - t0) / 0.5) ** 1.3);
            const di = a.distanceTo(cam.position);
            solta(a, b.set(0, 0, 0), di * 0.014, di * 0.03, 0.12, 2.4, 1, 1);
            solta(a, b.set(rnd(0.5, -0.5), 0.5, rnd(0.5, -0.5)), di * 0.01, di * 0.05, 1.3, 0.5, 0.9, 0.6);
          } else
            uma("bum" + i, () => {
              explode(a.copy(ruins[i].g.position), 1.15, n > 1 ? 0.45 : 1);
              bate(0.09);
            });
        }
        const f = 3.45 + (n - 1) * (n > 1 ? 0.1 : 0);
        if (k > f + 0.2) g.quente = sv(k, f + 0.2, Math.min(f + 0.5, PLANOS.salto));
      },
      fogo() {
        lente(44);
        olho(0, 40, 0, 0.35 + k * 0.02, 0.1, -0.08 + k * 0.02);
        W(-6, -9, 0);
        eu.g.visible = false;
        vira((r) => (r.g.visible = false));
        uma("limpa", () => {
          for (const x of FP) x.vivo = false;
          for (const x of CP) x.s = 0;
          for (const x of SP) x.t = 1;
          tela(-0.42, 0.2, 40, a);
          explode(a.clone(), 1.25, 1.5);
          g.clarao = 1.2;
          bate(0.12);
        });
        for (let i = 1; i < Math.max(2, n); i++)
          if (k > 0.22 + i * 0.3)
            uma("mais" + i, () => {
              tela([0.45, -0.75, 0.05, 0.75][i - 1] ?? 0.2, [0.5, -0.25, 0.62, 0.05][i - 1] ?? 0.4, 46 + i * 5, a);
              explode(a.clone(), 0.9, n > 1 ? 0.5 : 0.3);
              g.clarao = 0.25;
              bate(0.05);
            });
        /* o piloto passa rodando na frente do fogo */
        const u = k / PLANOS.fogo;
        pil.g.scale.setScalar(1.35);
        pil.solta(dt, 0);
        poe(pil.g, lerp(1.25, -0.5, u ** 0.85), 0.1 + Math.sin(u * 2.6) * 0.16 - u ** 3 * 1.2, lerp(4.6, 6.2, u), -0.9 - k * 1.05, 1.15 + k * 0.42, 0.35 + k * 0.35);
      },
      entra() {
        vel = 45;
        voo(0.1, 0.02 + Math.sin(k * 2) * 0.01);
        lente(40);
        eu.capota(1.15 - 1.15 * sv(k, 1.75, 2.1));
        const y = cab.posto[1],
          z = cab.posto[2],
          u = sv(k, 0.25, 0.75);
        pil.g.scale.setScalar(EC);
        pil.g.visible = k > 0.2;
        if (k < 0.75) {
          /* despenca de cima, de lado */
          pil.solta(dt, 2);
          a.set(lerp(3.4, 1.5, u), y + lerp(5.8, 0.9, u ** 1.4), z + lerp(4.5, 0.5, u)).applyMatrix4(eu.g.matrixWorld);
          pil.g.position.copy(a);
          pil.g.quaternion.copy(eu.g.quaternion).multiply(q1.setFromEuler(E.set(-1.0 + u * 0.7, 1.1, 0.5 - u * 0.4)));
        } else {
          uma("agarra", () => {
            bate(0.09);
            X.sfx(240, 0.4, 1);
            X.sfx(90, 0.5, 1);
          });
          const s = sv(k, 0.95, 1.55),
            bal = Math.sin((k - 0.75) * 9) * Math.exp(-(k - 0.75) * 4);
          if (k < 1.5) {
            pil.solta(dt, 3);
            a.set(lerp(1.42, 0.12, s), y + lerp(-0.55, -0.35, s) + Math.sin(s * Math.PI) * 0.55 + bal * 0.12, z + lerp(0.25, 0.1, s)).applyMatrix4(eu.g.matrixWorld);
            pil.g.position.copy(a);
            pil.g.quaternion.copy(eu.g.quaternion).multiply(q1.setFromEuler(E.set(-0.3 + s * 0.2, lerp(1.45, 0.1, s), bal * 0.25)));
          } else senta([0.25 - 0.3 * sv(k, 1.6, 1.9), 0, 0], 0.4 * (1 - sv(k, 1.5, 1.72)));
        }
        pil.g.updateMatrixWorld(true);
        noCaca(2.9 - k * 0.1, y + 1.0, z - 4.6 + k * 0.12, 0.35, y + 0.35, z - 0.2, -0.1);
        if (k > 1.95) uma("fecha", () => X.sfx(320, 0.3, 0.9));
      },
      turbina() {
        vel = 45;
        voo(-0.05, 0);
        eu.capota(0);
        pil.g.visible = false;
        const f = eu.bicos[eu.bicos.length - 1],
          l = Math.sign(f.x) || 1,
          r = f.r;
        lente(38);
        noCaca(f.x + l * r * 3.4, f.y + r * 1.15, f.z + r * 3.6, f.x + l * r * 0.55, f.y - r * 0.05, f.z - r * 0.4, 0.08);
        const p = sv(k, 0.5, 1.05);
        qEu.turbo = k > 1.05 ? 1 : p * 0.35;
        eu.chama.visible = k > 0.5;
        if (k > 0.5) uma("liga", () => X.sfx(300, 1, 0.7, "bandpass"));
        if (k > 1.05) {
          uma("fogoT", () => {
            X.sfx(700, 1.6, 1, "bandpass");
            X.sfx(110, 1.6, 1);
            g.clarao = 0.5;
          });
          bate(0.02);
        }
      },
      vai() {
        lente(42);
        olho(0, 30, 0, -0.12, 0.02 - k * 0.015, 0.05);
        W(0, 0, 0, 60);
        eu.chama.visible = true;
        qEu.turbo = 1;
        const d = 11 + 7 * k + 90 * k ** 2.6;
        poe(eu.g, mix(k, 0, 1.6, -0.62, 0.1), mix(k, 0, 1.6, -0.2, 0.08), d, 0.06, -0.12 + k * 0.05, 0.25 - k * 0.2);
        uma("some", () => X.sfx(500, 1.9, 1, "bandpass"));
        if (k > 1.55) g.preto = sv(k, 1.55, 1.9);
      },
    };
    /* vento nas nuvens; o último é o quanto elas correm na direção da câmera */
    const vento = V();
    function W(x, y, z, frente = 0) {
      a.set(x, y, z).applyAxisAngle(b.set(0, 1, 0), yf);
      if (frente) a.addScaledVector(c.set(0, 0, frente).applyQuaternion(cam.quaternion), -1);
      vento.addScaledVector(a, dt);
    }

    function clima(liga) {
      const { dl, hemi } = X.luzes,
        f = S.fog;
      if (liga) {
        f.color.copy(NEV);
        f.near = 60;
        f.far = 1050;
        dl.color.set(0xdfeef0);
        dl.intensity = 2.1 + g.clarao * 1.5;
        hemi.color.set(0xa9c3c9).lerp(QUENTE, clamp(g.clarao, 0, 1) * 0.9);
        hemi.groundColor.set(0x2c3a3e).lerp(QUENTE, clamp(g.clarao, 0, 1) * 0.6);
        hemi.intensity = 0.95 + g.clarao * 1.6;
      } else {
        f.color.copy(antes.cor);
        f.near = antes.near;
        f.far = antes.far;
        dl.color.copy(antes.dc);
        dl.intensity = antes.di;
        hemi.color.copy(antes.hc);
        hemi.groundColor.copy(antes.hg);
        hemi.intensity = antes.hi;
      }
    }
    const QUENTE = new T.Color(0xff8a34);
    const ui = document.getElementById("ui"),
      faixa = document.getElementById("lenda");
    if (faixa) {
      faixa.textContent = window.Idioma?.t("Jogada lendária") || "Jogada lendária";
      faixa.hidden = false;
      faixa.classList.remove("vai");
      void faixa.offsetWidth;
      faixa.classList.add("vai");
    }
    ui?.classList.add("lenda");
    clima(true);

    function quadro(camera, dtR) {
      if (acabou) return;
      cam = camera;
      dt = Math.min(dtR, 0.05);
      t += dt;
      if (t >= DUR) {
        acabou = true;
        return;
      }
      let nome = NOMES[0];
      for (const x of NOMES) if (t >= INI[x]) nome = x;
      k = t - INI[nome];
      if (nome !== plano) {
        plano = nome;
        feito = {};
        g.quente = 0;
        g.treme = 0.012;
        eu.chama.visible = true;
        qEu.turbo = nome === "salto" || nome === "entra" ? 0 : 1;
        eu.chama.visible = qEu.turbo > 0;
        pil.g.visible = false;
        pil.arma(nome === "salto");
        vira((r) => (r.g.visible = false));
        if (nome !== "salto" && nome !== "fogo") {
          for (const x of FP) x.vivo = false;
          for (const x of CP) x.s = 0;
        }
        for (const x of SP) x.t = 1;
        vento.set(rnd(900), rnd(400), rnd(900));
      }
      P.g.visible = false;
      g.clarao *= Math.exp(-dt * 3.2);
      g.treme = Math.max(0.012, g.treme * Math.exp(-dt * 4));
      g.preto = 1 - sv(t, 0, 0.45);
      mn.uniforms.n.value = nome === "salto" ? 60 : 45;
      CENA[nome]();
      eu.atualizar(dt, qEu);
      vira((r) => r.g.visible && r.m.atualizar(dt, r.q));
      /* câmera na mão */
      const s = g.treme;
      cam.quaternion.multiply(q1.setFromEuler(E.set((Math.sin(t * 9.1) + Math.sin(t * 23.7) * 0.6) * s * 0.35, (Math.sin(t * 7.7 + 1) + Math.sin(t * 27.3) * 0.6) * s * 0.35, Math.sin(t * 5.3) * s * 0.3)));
      cam.updateMatrixWorld();
      ceu.position.copy(cam.position);
      ceu.material.uniforms.u.value = t;
      mn.uniforms.C.value.copy(cam.position);
      mn.uniforms.W.value.copy(vento);
      particulas(dt * (nome === "fogo" ? mix(k, 0.15, 0.6, 1, 0.42) : 1), cam);
      clima(true);
      X.grade = { v: Math.max(g.clarao > 0.3 ? (g.clarao - 0.3) * 0.7 : 0, g.quente), p: g.preto, t };
      if (faixa && t > 3.6) faixa.hidden = true;
    }
    function liberar() {
      acabou = true;
      clima(false);
      X.grade = null;
      P.g.visible = antes.pv;
      if (cam) {
        cam.near = 1;
        cam.fov = cam.aspect < 1 ? 76 : 58;
        cam.updateProjectionMatrix();
      }
      ui?.classList.remove("lenda");
      if (faixa) faixa.hidden = true;
      S.remove(G);
      eu.liberar();
      vira((r) => r.m.liberar());
      caco.dispose?.();
      for (const x of lixo) x.dispose();
    }
    return {
      quadro,
      liberar,
      get fim() {
        return acabou;
      },
      get t() {
        return t;
      },
      get plano() {
        return plano;
      },
      DUR,
    };
  }
  return { criar, DUR, INI };
})();
