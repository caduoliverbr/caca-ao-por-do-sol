/* Cidades de verdade: São Paulo, Paris, Rio e Imperatriz.
   Ruas, água, parques (e os prédios de Paris) vêm do OpenStreetMap, já assados em js/cid_*.js e img/cid_*.jpg.
   Aqui a gente levanta tudo em 3D: relevo, prédios, ruas, árvores, água, céu e os pontos turísticos (js/pontos.js).
   Mesma interface de js/serra.js. */
/* nomes das pontes: [nome, latitude, longitude] */
const PONTES = {
  paris: [["Pont Neuf", 48.857, 2.3413], ["Pont des Arts", 48.8583, 2.3375], ["Pont du Carrousel", 48.8594, 2.3332], ["Pont Royal", 48.86, 2.3301], ["Pont de la Concorde", 48.8635, 2.3196], ["Pont Alexandre III", 48.8639, 2.3136], ["Pont des Invalides", 48.8636, 2.3105], ["Pont de l'Alma", 48.8634, 2.3017], ["Pont d'Iéna", 48.8598, 2.2923], ["Pont de Bir-Hakeim", 48.8556, 2.2876], ["Pont de Grenelle", 48.8502, 2.28], ["Pont Mirabeau", 48.8466, 2.2757], ["Pont Saint-Michel", 48.854, 2.3447], ["Pont au Change", 48.8567, 2.3467], ["Pont Notre-Dame", 48.8562, 2.3487], ["Pont Marie", 48.8527, 2.3575], ["Pont de Sully", 48.85, 2.3583], ["Pont d'Austerlitz", 48.8447, 2.3649], ["Pont de Bercy", 48.838, 2.375]],
  sp: [["Ponte Cidade Jardim", -23.5925, -46.6972], ["Ponte Eusébio Matoso", -23.5737, -46.703], ["Ponte do Morumbi", -23.6205, -46.701]],
};
window.Cidades = {
  NOMES: ["paris", "sp", "rio", "imp"],
  /* cada cidade só é baixada quando alguém escolhe */
  carrega(nome) {
    if (window.CidadesDados?.[nome]) return Promise.resolve();
    const puxa = (src) =>
      new Promise((ok, ruim) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = ok;
        s.onerror = () => {
          s.remove();
          ruim(new Error("sem cidade"));
        };
        document.head.append(s);
      });
    return Promise.all([puxa("js/pt_" + nome + ".js"), window.fflate ? 0 : puxa("js/fflate.js")]).then(() => puxa("js/cid_" + nome + ".js"));
  },
  criar(scene, renderer, nome) {
    const T = window.THREE,
      D = window.CidadesDados[nome],
      { M, E, N, CEL } = D,
      TEMA = {
        paris: { raio: 4300, teto: 1150, luz: [-0.93, 0.3, 0.2], foto: "ceu_tarde", sol0: [0.1, -1], por: 1, sol: "vec3(3.9,2.15,1.05)", amb: "vec3(.50,.47,.56)", h0: "vec3(.70,.55,.48)", h1: "vec3(.95,.82,.60)", agua: "vec3(.10,.115,.09)", acesa: 0.1, bruma: 0.00009, n: 3 },
        sp: { raio: 4500, teto: 1150, luz: [-0.9, 0.34, -0.38], foto: "ceu_tarde", sol0: [0.1, -1], por: 1, sol: "vec3(3.6,2.1,1.15)", amb: "vec3(.48,.48,.58)", h0: "vec3(.66,.54,.50)", h1: "vec3(.95,.80,.60)", agua: "vec3(.10,.10,.085)", acesa: 0.1, bruma: 0.0001, n: 6 },
        imp: { raio: 4500, teto: 1150, luz: [-0.93, 0.34, -0.12], foto: "ceu_tarde", sol0: [0.1, -1], por: 1, sol: "vec3(3.9,2.35,1.25)", amb: "vec3(.48,.50,.58)", h0: "vec3(.70,.56,.50)", h1: "vec3(1.0,.80,.54)", agua: "vec3(.055,.085,.075)", acesa: 0.05, bruma: 0.000085, n: 14 },
        rio: { raio: 5900, teto: 1300, luz: [0.72, 0.62, -0.5], foto: "ceu_azul", sol0: [0.52, -0.78], por: 0, sol: "vec3(3.55,2.9,2.0)", amb: "vec3(.44,.57,.82)", h0: "vec3(.47,.68,.90)", h1: "vec3(.74,.85,.94)", agua: "vec3(.010,.095,.25)", acesa: 0, bruma: 0.000045, n: 14 },
      }[nome],
      LUZ = new T.Vector3(...TEMA.luz).normalize(),
      RAIO = TEMA.raio,
      VIVO = nome === "rio" || nome === "imp"; // mata tropical e areia clara
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
      lerp = (a, b, t) => a + (b - a) * t;
    let sem = 4711;
    const sorte = () => {
      sem = (sem + 0x6d2b79f5) | 0;
      let t = Math.imul(sem ^ (sem >>> 15), 1 | sem);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const bytes = (b) => {
      const s = atob(b),
        u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return u;
    };
    const geo = (la, lo) => [(lo - D.lo) * D.k * E, (D.la - la) * 110900 * E];

    /* ---------- relevo ---------- */
    const alt = new Int16Array(bytes(D.alt).buffer),
      PASSO = (2 * M) / (N - 1);
    /* mesmo corte em triângulos da malha: nada flutua nem enterra */
    const molhado = bytes(D.agua),
      agua1 = (x, z) => {
        const i = ((x + M) / (2 * M)) * 1024,
          j = ((z + M) / (2 * M)) * 1024;
        if (i < 0 || j < 0 || i >= 1024 || j >= 1024) return nome === "rio";
        const k = (j | 0) * 1024 + (i | 0);
        return (molhado[k >> 3] >> (7 - (k & 7))) & 1;
      };
    /* embaixo d'água o chão some no desenho (a foto do mapa recorta a margem certinha) */
    function altura(x, z) {
      if (agua1(x, z)) return -9;
      const u = clamp((x + M) / PASSO, 0, N - 1.001),
        v = clamp((z + M) / PASSO, 0, N - 1.001),
        i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        k = j * N + i,
        h10 = alt[k + 1],
        h01 = alt[k + N];
      return (a + b < 1 ? alt[k] + (h10 - alt[k]) * a + (h01 - alt[k]) * b : alt[k + N + 1] + (h01 - alt[k + N + 1]) * (1 - a) + (h10 - alt[k + N + 1]) * (1 - b)) * 0.05;
    }
    /* terreno aplainado embaixo de cada ponto turístico, com rampa suave em volta */
    for (const d of window.PontosDados[nome]) {
      if (!d.r || /^(cristo|pao|urca|prn|ponte|mac|sdu|amanha|beira|cacau|meio|bela)$/.test(d.id)) continue;
      const [x, z] = geo(d.la, d.lo),
        R = d.r * 0.95 * d.esc * 0.95,
        F = R * 1.7,
        h = Math.max(altura(x, z), 2.6) / 0.05,
        q = (v) => clamp((v + M) / PASSO, 0, N - 1);
      for (let j = Math.ceil(q(z - F)); j <= q(z + F); j++)
        for (let i = Math.ceil(q(x - F)); i <= q(x + F); i++) {
          const t = clamp((F - Math.hypot(i * PASSO - M - x, j * PASSO - M - z)) / (F - R), 0, 1);
          alt[j * N + i] += (h - alt[j * N + i]) * t * t * (3 - 2 * t);
        }
    }
    const raiz = new T.Group();
    raiz.visible = false;
    scene.add(raiz);

    /* ---------- pedaços de shader em comum ---------- */
    const HOR = `vec3 horiz(vec3 d,vec3 l){float a=max(dot(normalize(vec3(d.x,.02,d.z)),normalize(vec3(l.x,.02,l.z))),0.);return mix(${TEMA.h0},${TEMA.h1},pow(a,2.5));}`,
      AR = `vec3 ar(vec3 c,vec3 w,vec3 v,float D,vec3 l){float b=exp(-max(w.y,0.)*.006);float f=1.-exp(-D*${TEMA.bruma.toFixed(6)}-D*D*4.6e-8-D*b*.00007);return mix(c,horiz(-v,l),clamp(f,0.,1.));}`,
      TOM = `vec3 tom(vec3 c){c=c/(c+.72)*1.42;c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.35);${nome === "rio" ? "c=clamp(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.24),0.,1.);" : ""}return c;}`,
      RND = `float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*43.7);}`,
      LZ = `const vec3 SOL=${TEMA.sol};const vec3 AMB=${TEMA.amb};`,
      uL = { value: LUZ };

    /* ---------- céu: a mesma foto dos outros mapas, girada pro sol cair no lugar certo ---------- */
    const gira = Math.atan2(TEMA.sol0[1], TEMA.sol0[0]) - Math.atan2(LUZ.z, LUZ.x);
    const fotoCeu = new T.Texture();
    fotoCeu.wrapS = T.RepeatWrapping;
    const uC = { l: uL, f: { value: fotoCeu }, tem: { value: 0 } },
      COR_CEU =
        HOR +
        `uniform vec3 l;uniform sampler2D f;uniform float tem;vec3 corCeu(vec3 d){vec3 h=horiz(d,l);if(tem<.5)return h;vec2 q=vec2((atan(d.z,d.x)+${gira.toFixed(5)})*.15915494+.5,asin(clamp(d.y,0.,1.))*.63661977);vec3 c=textureLod(f,vec2(q.x,max(q.y,.004)),0.).rgb;${nome === "rio" ? "float az=smoothstep(.04,.30,c.b-c.r);c=mix(c,c*vec3(.36,.74,1.16)+vec3(0.,.0,.05),az*smoothstep(.0,.35,d.y));c=mix(c,c*vec3(1.05,1.02,.99),1.-az);" : ""}c=mix(h,c,smoothstep(.0,.075,d.y));if(d.y<0.)c=mix(h,vec3(.30,.29,.29),smoothstep(0.,-.35,d.y));return c;}`;
    const ceuRT = new T.WebGLRenderTarget(1024, 512, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping });
    let refletiu = 0;
    function assaCeu() {
      const s = new T.Scene(),
        m = new T.ShaderMaterial({
          uniforms: uC,
          depthTest: false,
          vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
          fragmentShader: "varying vec2 u;" + COR_CEU + "void main(){float t=(u.x-.5)*6.2831853,e=(u.y-.5)*3.14159265;gl_FragColor=vec4(corCeu(vec3(cos(e)*cos(t),sin(e),cos(e)*sin(t))),1.);}",
        }),
        q = new T.Mesh(new T.PlaneGeometry(2, 2), m);
      q.frustumCulled = false;
      s.add(q);
      const antes = renderer.getRenderTarget(),
        ac = renderer.autoClear;
      renderer.autoClear = true;
      renderer.setRenderTarget(ceuRT);
      renderer.render(s, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1));
      renderer.setRenderTarget(antes);
      renderer.autoClear = ac;
      m.dispose();
      refletiu++;
    }
    assaCeu();
    new T.ImageLoader().load("img/" + TEMA.foto + ".jpg", (im) => {
      fotoCeu.image = im;
      fotoCeu.minFilter = T.LinearFilter;
      fotoCeu.generateMipmaps = false;
      fotoCeu.needsUpdate = true;
      uC.tem.value = 1;
      assaCeu();
    });
    const ceu = new T.Mesh(
      new T.SphereGeometry(6300, 32, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: uC,
        vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "varying vec3 d;" + COR_CEU + "void main(){gl_FragColor=vec4(corCeu(normalize(d)),1.);}",
      }),
    );
    ceu.renderOrder = -2;
    ceu.frustumCulled = false;
    raiz.add(ceu);

    /* ---------- texturas ---------- */
    const carrega = (n, rep = true) => {
      const t = new T.TextureLoader().load("img/" + n + ".jpg");
      if (rep) t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    };
    const uM = { value: carrega("cid_" + nome, false) }, // r rua, g água/cidade/verde, b sombra dos prédios
      uR = { value: carrega("rocha") },
      uP = { value: carrega("penhasco") },
      uT = { value: 0 };
    uM.value.flipY = false;
    const MAPA = `vec4 mp(vec2 p){return texture2D(tM,p/${(2 * M).toFixed(1)}+.5);}`;

    /* ---------- chão ---------- */
    {
      const mat = new T.ShaderMaterial({
        uniforms: { l: uL, tM: uM, tR: uR, tP: uP },
        vertexShader: "varying vec3 w,n;void main(){w=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "precision highp float;varying vec3 w,n;uniform vec3 l;uniform sampler2D tM,tR,tP;" + HOR + AR + TOM + LZ + MAPA +
          `void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec4 m=mp(w.xz);if(m.g<.20&&w.y<14.)discard;float fora=step(${M.toFixed(1)},max(abs(w.x),abs(w.z)));
float perto=smoothstep(1300.,100.,D);vec3 a=texture2D(tR,w.xz/70.).rgb,b=texture2D(tR,w.zx/19.).rgb,g=texture2D(tR,w.xz/420.).rgb;
float ve=smoothstep(.62,.82,m.g+(a.b-.5)*.12),praia=smoothstep(.06,.14,m.g)*smoothstep(.46,.30,m.g);
vec3 cid=mix(vec3(.10,.098,.094),vec3(.22,.21,.195),a.b*.6+b.b*.4*perto+g.b*.2)*(.72+.4*g.b);
/* copa das árvores: bolinhas claras e escuras */
float cp=texture2D(tP,w.xz/52.).b*.55+texture2D(tP,w.zx/23.).b*.45;vec3 mata=mix(${VIVO ? "vec3(.010,.030,.006),vec3(.085,.150,.022)" : "vec3(.006,.016,.006),vec3(.048,.082,.024)"},smoothstep(.25,.8,cp)*(.6+.55*g.b));
vec3 grama=mix(vec3(.060,.090,.028),vec3(.135,.165,.060),a.b*.5+g.b*.5);
vec3 verde=mix(grama,mata,smoothstep(.42,.55,g.b+${VIVO ? ".35" : ".04"}));
vec3 nn=normalize(n);${
            nome === "rio"
              ? `float ing=smoothstep(.70,.50,nn.y+(g.b-.5)*.25);vec2 pr=vec2(mix(w.x,w.z,step(abs(nn.z),abs(nn.x))),w.y);vec3 ro=texture2D(tP,vec2(pr.x/90.,pr.y/260.)).rgb,r2=texture2D(tR,pr/55.).rgb;vec3 pedra=mix(vec3(.075,.068,.060),vec3(.33,.30,.265),ro.b*.55+r2.b*.45);verde=mix(verde,pedra,ing);vec3 bump=vec3((ro.r-.5)*1.1*ing,0.,(ro.g-.5)*1.1*ing);nn=normalize(nn+bump);`
              : ""
          }
nn=normalize(nn+vec3(a.r-.5,0.,a.g-.5)*(.25+.9*ve)*perto);
vec3 alb=mix(cid,verde,ve);${VIVO ? nome === "imp" ? "alb=mix(alb,vec3(.40,.315,.20)*(.72+.35*b.b+.25*a.b),praia*step(w.y,9.));" : "alb=mix(alb,vec3(.74,.64,.47)*(.85+.3*b.b),praia*step(w.y,9.));" : "alb=mix(alb,vec3(.33,.31,.27)*(.8+.4*a.b),praia);"}
float ru=smoothstep(.30,.62,m.r)*(1.-fora);alb=mix(alb,vec3(.085,.086,.092)*(.8+.4*a.b),ru*.9);
float so=1.-m.b*1.35*(1.-fora);so=clamp(so,.0,1.);float nl=max(dot(nn,l),0.)/max(l.y,.35);
vec3 luz=SOL*min(nl,1.35)*.62*so+AMB*(.55+.45*nn.y)*(1.-m.b*.45);
gl_FragColor=vec4(ar(tom(alb*luz),w,v,D,l),1.);}`,
      });
      const B = 16,
        seg = (N - 1) / B;
      for (let bj = 0; bj < B; bj++)
        for (let bi = 0; bi < B; bi++) {
          const L = seg + 1,
            p = new Float32Array(L * L * 3),
            n = new Float32Array(L * L * 3),
            ix = [];
          for (let j = 0; j < L; j++)
            for (let i = 0; i < L; i++) {
              const gi = bi * seg + i,
                gj = bj * seg + j,
                k = (j * L + i) * 3,
                h = (a, b) => alt[clamp(b, 0, N - 1) * N + clamp(a, 0, N - 1)] * 0.05;
              p[k] = gi * PASSO - M;
              p[k + 1] = h(gi, gj);
              p[k + 2] = gj * PASSO - M;
              const nx = h(gi - 1, gj) - h(gi + 1, gj),
                nz = h(gi, gj - 1) - h(gi, gj + 1),
                l = 1 / Math.hypot(nx, 2 * PASSO, nz);
              n[k] = nx * l;
              n[k + 1] = 2 * PASSO * l;
              n[k + 2] = nz * l;
              if (i < seg && j < seg) {
                const a = j * L + i;
                ix.push(a, a + L, a + 1, a + 1, a + L, a + L + 1);
              }
            }
          const g = new T.BufferGeometry();
          g.setAttribute("position", new T.BufferAttribute(p, 3));
          g.setAttribute("normal", new T.BufferAttribute(n, 3));
          g.setIndex(ix);
          const m = new T.Mesh(g, mat);
          m.layers.enable(3);
          raiz.add(m);
        }
      /* resto do mundo até o horizonte */
      if (nome !== "rio") {
        const g = new T.RingGeometry(M * 0.995, 7600, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2);
        const s = new T.Shape([[-9000, -9000], [9000, -9000], [9000, 9000], [-9000, 9000]].map((q) => new T.Vector2(...q)));
        s.holes.push(new T.Path([[-M, -M], [-M, M], [M, M], [M, -M]].map((q) => new T.Vector2(...q))));
        g.dispose();
        const m = new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), mat);
        m.position.y = 0;
        m.frustumCulled = false;
        raiz.add(m);
      }
    }

    /* ---------- água ---------- */
    const chapa = new T.PlaneGeometry(nome === "rio" ? 26000 : 2 * M, nome === "rio" ? 26000 : 2 * M).rotateX(-Math.PI / 2);
    if (nome === "imp") {
      /* o Tocantins não acaba na borda do mapa: segue até sumir na bruma */
      const p = [...chapa.attributes.position.array],
        ix = [...chapa.index.array],
        fita = (l) => {
          for (let i = 0; i < l.length; i++) {
            const b = p.length / 3;
            p.push(l[i][0], 0.7, l[i][2], l[i][1], 0.7, l[i][2]);
            if (i) ix.push(b - 2, b, b - 1, b - 1, b, b + 1, b - 2, b - 1, b, b - 1, b + 1, b);
          }
        },
        margem = (z) => {
          let a = null,
            b = null;
          for (let x = -M + 4; x < M; x += 8) if (agua1(x, z)) (a ??= x), (b = x + 8);
          return [a ?? 0, b ?? 0];
        },
        n = margem(-M + 12),
        sl = margem(M - 12);
      fita([[n[0], n[1], -M], [n[0] - 900, n[1] - 700, -M - 1100], [n[0] - 1300, n[1] - 1000, -9000]]);
      fita([[sl[0], sl[1], M], [sl[0] + 250, sl[1] + 300, M + 1300], [sl[0] - 300, sl[1] - 100, 9000]]);
      chapa.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      chapa.setIndex(ix);
      chapa.deleteAttribute("uv");
      chapa.deleteAttribute("normal");
    }
    const agua = new T.Mesh(
      chapa,
      new T.ShaderMaterial({
        uniforms: { l: uL, c: { value: ceuRT.texture }, tR: uR, tM: uM, t: uT },
        vertexShader: "varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "precision highp float;varying vec3 w;uniform vec3 l;uniform sampler2D c,tR,tM;uniform float t;" + HOR + AR + MAPA +
          `vec2 eq(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}
void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;float G=max(abs(w.x),abs(w.z))<${M.toFixed(1)}?mp(w.xz).g:0.;
vec2 a=(texture2D(tR,w.xz/240.+t*vec2(.006,.004)).rg-.5)*.9+(texture2D(tR,w.zx/90.-t*vec2(.013,.009)).rg-.5)*.8+(texture2D(tR,w.xz/27.+t*vec2(-.03,.021)).rg-.5)*.7*smoothstep(1500.,100.,D);
vec3 n=normalize(vec3(a.x*.2,1.,a.y*.2)),r=reflect(-v,n);r.y=abs(r.y)+.02;float f=.025+.975*pow(1.-max(dot(n,v),0.),4.4);
vec3 fundo=${TEMA.agua}*(1.+.6*a.x);${nome === "rio" ? "fundo=mix(fundo,vec3(.04,.36,.36),smoothstep(.0,.2,G)*.8);" : ""}
vec3 k=mix(pow(fundo,vec3(.62)),textureLod(c,eq(normalize(r)),1.5).rgb*.95,clamp(f+.05,0.,1.));k+=${TEMA.por ? "vec3(1.,.66,.32)*2." : "vec3(1.,.95,.85)*1.2"}*pow(max(dot(normalize(r),l),0.),${TEMA.por ? "160." : "300."});
${nome === "rio" ? "float e=texture2D(tR,w.xz/34.+t*.012).b;k=mix(k,vec3(.95,.97,.97),smoothstep(.02,.2,G+(e-.5)*.12+.025*sin(t*.7+w.x*.02+w.z*.017))*smoothstep(.40,.62,e)*.85);" : ""}
gl_FragColor=vec4(ar(k,w,v,D,l),1.);}`,
      }),
    );
    agua.frustumCulled = false;
    agua.layers.enable(3);
    raiz.add(agua);

    /* ---------- prédios: uma forma só (parede, faixa do telhado, topo) repetida com medidas de cada um ---------- */
    const TAM = (2 * M) / CEL,
      celas = [],
      predios = []; // por célula, pra trombada: Float32 [x, y, z, a, w, d, h, t]
    {
      const p = [],
        nn = [],
        ix = [];
      /* position = (canto x, andar 0|1|2, canto z); normal = lado */
      const lados = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      for (const [nx, nz] of lados)
        for (const [a, b] of [[0, 1], [1, 2]]) {
          const o = p.length / 3;
          for (const [s, y] of [[-1, a], [1, a], [1, b], [-1, b]]) {
            p.push(nx - nz * s * 1, y, nz + nx * s * 1);
            nn.push(nx, b === 2 ? 0.6 : 0, nz);
          }
          ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
        }
      const o = p.length / 3;
      for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        p.push(x, 2, z);
        nn.push(0, 1, 0);
      }
      ix.push(o, o + 2, o + 1, o, o + 3, o + 2);
      /* casa de máquinas e caixa d'água no topo das torres: andar 3 e 4 */
      for (const [nx, nz] of [...lados, [0, 0]]) {
        const q = p.length / 3;
        for (const [s, y] of [[-1, 3], [1, 3], [1, 4], [-1, 4]]) {
          if (nx || nz) p.push(nx - nz * s, y, nz + nx * s);
          else p.push(s, 4, y === 3 ? -1 : 1);
          nn.push(nx, nx || nz ? 0 : 1, nz);
        }
        nx || nz ? ix.push(q, q + 2, q + 1, q, q + 3, q + 2) : ix.push(q, q + 2, q + 1, q, q + 3, q + 2);
      }
      const pos = new T.Float32BufferAttribute(p, 3),
        nor = new T.Float32BufferAttribute(nn, 3),
        mat = new T.ShaderMaterial({
          uniforms: { l: uL, tM: uM, tR: uR, c: { value: ceuRT.texture } },
          vertexShader: `attribute vec4 a,b;varying vec3 w,n;varying vec4 q;varying vec3 e;
void main(){float t=b.w,s=fract(a.x*.137+a.z*.311);float ins=t<.5?.80:(t>1.5&&t<2.5?.12:1.),mei=t<.5?.80:(t>1.5&&t<2.5?.62:1.);
vec3 p=vec3(position.x*b.x,position.y<.5?0.:position.y<1.5?b.z*mei:b.z,position.z*b.y);if(position.y>1.5){p.x*=ins;p.z*=t>1.5&&t<2.5?.5:ins;}
if(position.y>2.5){float k=t>.5&&t<1.5?1.:0.;p=vec3(position.x*b.x*(.28+.25*s)*k+b.x*.25*(s-.5),b.z-.3+(position.y>3.5?4.2*k:0.),position.z*b.y*(.34+.3*fract(s*9.))*k);}
float c=cos(a.w),d=sin(a.w);vec3 r=vec3(p.x*c+p.z*d,p.y,-p.x*d+p.z*c);if(position.y<.5)r.y-=14.;w=a.xyz+r;
vec3 m=normalize(normal/vec3(1.,mei<.99?1.:9.,1.));if(normal.y>.9)m=vec3(0.,1.,0.);n=vec3(m.x*c+m.z*d,m.y,-m.x*d+m.z*c);
q=vec4(abs(normal.x)>.5?p.z:p.x,r.y,b.z*mei,b.z);e=vec3(t,s,normal.y>.9||position.y>2.5?2.:position.y>1.5||(normal.y>.3)?1.:0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
          fragmentShader:
            "precision highp float;varying vec3 w,n;varying vec4 q;varying vec3 e;uniform vec3 l;uniform sampler2D tM,tR,c;" + HOR + AR + TOM + LZ + MAPA + RND +
            `void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec3 N=normalize(n);float t=e.x,s=e.y,s2=fract(s*37.3),s3=fract(s*91.7);
float andar=${nome === "paris" ? "3.9" : "3.6"},vao=${nome === "paris" ? "2.5" : "2.1+s3*2.2"};vec3 pa,vid=vec3(.035,.045,.055);float jan=0.,lar=.30,alt=.32,liso=0.;
${
  nome === "paris"
    ? "pa=mix(vec3(.40,.32,.22),vec3(.55,.47,.35),s2);if(t>.5){pa=mix(vec3(.34,.31,.27),vec3(.50,.48,.44),s2);vao=3.6;}"
    : nome === "sp"
      ? "pa=s2<.34?mix(vec3(.42,.39,.35),vec3(.58,.56,.52),s3):s2<.58?mix(vec3(.36,.29,.22),vec3(.48,.40,.31),s3):s2<.78?vec3(.27,.28,.29)*(.8+.5*s3):vec3(.38,.23,.16)*(.8+.4*s3);if(t<1.5&&s>.74){liso=1.;pa=mix(vec3(.05,.08,.10),vec3(.10,.10,.09),s3);}if(t>1.5)pa=mix(vec3(.38,.34,.28),vec3(.52,.48,.42),s2);"
      : "pa=s2<.6?mix(vec3(.46,.44,.40),vec3(.62,.61,.58),s3):s2<.82?mix(vec3(.40,.32,.25),vec3(.50,.42,.33),s3):vec3(.34,.36,.37)*(.9+.4*s3);if(t<1.5&&s>.86){liso=1.;pa=vec3(.06,.09,.11);}"
}
${nome === "paris" ? "" : "float jt=fract(s*13.7);if(jt<.28){lar=.5;alt=.24;}else if(jt<.5){lar=.30;alt=.5;vao*=.8;}else if(jt<.75){lar=.24;alt=.24;}else{lar=.36;alt=.30;}"}
if(t>3.5){float k=floor(s*5.);pa=k<2.?vec3(.42,.20,.11)*(.8+.5*s2):k<3.?vec3(.62,.58,.50):k<4.?mix(vec3(.12,.36,.50),vec3(.66,.42,.12),step(.5,s2)):vec3(.55,.24,.17);}
vec2 g=vec2(q.x/vao+20.,q.y/andar);vec2 f=fract(g),id=floor(g);float som=clamp(fwidth(g.y)*1.3,0.,1.);
vec3 alb;float br=0.;vec3 luzJ=vec3(0.);
if(e.z<.5){vec2 k=abs(f-vec2(.5,.52));vec2 aa=fwidth(g)*.7;jan=smoothstep(lar+aa.x,lar-aa.x,k.x)*smoothstep(alt+aa.y,alt-aa.y,k.y);jan=mix(jan,lar*alt*4.,som*som);if(q.y<andar*.9&&t<1.5)jan*=.6;
if(liso>.5){jan=max(jan,.0);jan=mix(.92,1.,jan);float ca=min(smoothstep(0.,.06+aa.y,f.y),smoothstep(0.,.05+aa.x,f.x));pa=vec3(.16);jan=mix(jan*ca,.86,som);}
float r=hs(id+floor(s*900.));
/* sacadas e cornijas dão a leitura de andar mesmo de longe */
float co=smoothstep(.14+aa.y,.05,f.y)*(1.-som);${nome === "paris" ? "co*=step(1.5,id.y)*step(id.y,2.5)+step(4.5,id.y)*step(id.y,5.5)+.25;" : nome === "rio" ? "co*=.9;" : "co*=step(.4,s3);"}
pa*=1.-.35*co*${nome === "paris" ? "1." : ".5"};pa*=.88+.24*texture2D(tR,vec2(q.x,q.y)/23.).b;
alb=mix(pa,vid,jan*.92);br=jan;float ac=step(1.-${TEMA.acesa.toFixed(2)},r)*jan*(1.-som*.6);luzJ=vec3(1.,.50,.16)*ac*(.25+.6*hs(id.yx+s));}
else if(e.z<1.5){alb=${nome === "paris" ? "mix(vec3(.075,.088,.105),vec3(.12,.135,.155),s3);vec2 k=abs(fract(vec2(q.x/vao,.5))-.5);float jn=step(k.x,.17)*step(.12,fract((q.y-q.z)/4.))*step(fract((q.y-q.z)/4.),.72)*(1.-som);alb=mix(alb,vec3(.55,.50,.42),step(k.x,.22)*jn);alb=mix(alb,vid,jn)" : "mix(vec3(.20,.075,.040),vec3(.30,.13,.070),s2)*(.75+.35*fract(q.x*.9))"};}
else{alb=${nome === "paris" ? "mix(vec3(.085,.098,.115),vec3(.17,.175,.185),s2)*(.6+.7*texture2D(tR,w.xz/17.).b);float ch=step(.90,fract(q.x*.11+s))*step(.5,texture2D(tR,w.xz/9.).b);alb=mix(alb,vec3(.26,.12,.07),ch)" : "(t>1.5&&t<2.5)?mix(vec3(.20,.075,.040),vec3(.30,.13,.070),s2):mix(vec3(.12,.118,.115),vec3(.28,.265,.25),s3)*(.6+.7*texture2D(tR,w.xz/21.).b)"};}
/* na rua estreita a parte de baixo fica na sombra do vizinho */
float b=mp(w.xz+N.xz*5.).b,sob=mix(1.-b*1.2,1.,smoothstep(2.,34.,q.y));sob=e.z>.5?1.:clamp(sob,0.,1.);
float ao=e.z>.5?1.:.55+.45*smoothstep(0.,16.,q.y);float nl=max(dot(N,l),0.);
vec3 ref=textureLod(c,vec2(atan(reflect(-v,N).z,reflect(-v,N).x)*.15915494+.5,.62),2.).rgb;
vec3 k=alb*(SOL*nl*sob+AMB*(.62+.38*N.y)*ao+SOL*.09*ao);k+=ref*ref*br*(.05+.55*pow(1.-max(dot(N,v),0.),3.))*(liso>.5?1.6:.7)*ao;k+=luzJ;
gl_FragColor=vec4(ar(tom(k),w,v,D,l),1.);}`,
        });
      const cont = new Uint16Array(bytes(D.cont).buffer),
        pre = bytes(D.pre),
        dv = new DataView(pre.buffer);
      let i = 0;
      /* nenhum prédio comum nasce dentro de um ponto turístico */
      const dentro = [],
        e0 = window.PontosDados[nome].find((d) => d.id === "mara"),
        est = e0 && geo(e0.la, e0.lo);
      for (const d of window.PontosDados[nome]) {
        const [X, Z] = geo(d.la, d.lo),
          k = 0.95 * d.esc,
          co = Math.cos(d.giro),
          se = Math.sin(d.giro);
        for (const [x, y, z, hx, hy, hz, a] of d.S)
          if (y - hy < 9) dentro.push([X + (x * co + z * se) * k, Z + (-x * se + z * co) * k, Math.cos(a + d.giro), Math.sin(a + d.giro), hx * k + 7, hz * k + 7]);
      }
      const ocupado = (x, z) =>
        dentro.some(([X, Z, co, se, a, b]) => {
          const p = x - X,
            q = z - Z;
          return Math.abs(p * co - q * se) < a && Math.abs(p * se + q * co) < b;
        });
      cont.forEach((total, c) => {
        let n = 0;
        const cx = ((c % CEL) + 0.5) * TAM - M,
          cz = (Math.floor(c / CEL) + 0.5) * TAM - M,
          cheio = new Float32Array(total * 8);
        let topo = 0;
        for (let q = 0; q < total; q++, i++) {
          const o = i * 9,
            x = (dv.getUint16(o, true) / 65535) * 2 * M - M,
            z = (dv.getUint16(o + 2, true) / 65535) * 2 * M - M,
            h = pre[o + 7];
          if (ocupado(x, z) || (est && Math.hypot(x - est[0], z - est[1]) < 235)) continue;
          const y = Math.max(altura(x, z), 0.5);
          cheio.set([x, y, z, (pre[o + 6] / 255) * Math.PI, pre[o + 4] / 4, pre[o + 5] / 4, h, pre[o + 8]], n++ * 8);
          topo = Math.max(topo, y + h);
        }
        const d = cheio.slice(0, n * 8);
        predios.push(d);
        if (!n) return celas.push(null);
        const ib = new T.InstancedInterleavedBuffer(d, 8),
          g = new T.InstancedBufferGeometry();
        g.setAttribute("position", pos);
        g.setAttribute("normal", nor);
        g.setIndex(ix);
        g.setAttribute("a", new T.InterleavedBufferAttribute(ib, 4, 0));
        g.setAttribute("b", new T.InterleavedBufferAttribute(ib, 4, 4));
        g.instanceCount = n;
        g.boundingSphere = new T.Sphere(new T.Vector3(cx, topo / 2, cz), Math.hypot(TAM * 0.75, topo / 2));
        const m = new T.Mesh(g, mat);
        m.layers.enable(3);
        raiz.add(m);
        celas.push({ m, g, n, x: cx, z: cz });
      });
    }

    /* ponte sobre água sobe em rampa e fica alta no meio: cabe um caça por baixo */
    function ergue(ls, LARG) {
      const ALTO = 33,
        RAMPA = 46,
        ch = (q) => Math.round(q[0] / 5) + "," + Math.round(q[1] / 5),
        nos = new Map(),
        pai = ls.map((_, i) => i),
        raizDe = (i) => (pai[i] === i ? i : (pai[i] = raizDe(pai[i])));
      ls.forEach((l, i) => {
        for (const q of [l.pts[0], l.pts[l.pts.length - 1]]) {
          const c = ch(q);
          if (nos.has(c)) pai[raizDe(i)] = raizDe(nos.get(c)[0]);
          else nos.set(c, []);
          nos.get(c).push(i);
        }
        l.agua = l.pts.map(([x, z]) => agua1(x, z));
        l.comp = [0];
        for (let j = 1; j < l.pts.length; j++) l.comp.push(l.comp[j - 1] + Math.hypot(l.pts[j][0] - l.pts[j - 1][0], l.pts[j][1] - l.pts[j - 1][1]));
      });
      const molha = new Map(),
        tam = new Map();
      ls.forEach((l, i) => {
        const q = raizDe(i);
        molha.set(q, (molha.get(q) || 0) + l.agua.filter(Boolean).length * 8);
        tam.set(q, (tam.get(q) || 0) + l.comp[l.comp.length - 1]);
      });
      ls.forEach((l, i) => {
        const q = raizDe(i);
        if (l.k > 6 || molha.get(q) < 28 || tam.get(q) < 60) return;
        const L = l.comp[l.comp.length - 1],
          solto = (p) => nos.get(ch(p)).length < 2,
          a = solto(l.pts[0]),
          b = solto(l.pts[l.pts.length - 1]),
          rampa = Math.min(RAMPA, Math.max(24, tam.get(q) * 0.42));
        l.sobe = l.pts.map(([x, z], j) => {
          const t = clamp(Math.min(a ? l.comp[j] : 1e9, b ? L - l.comp[j] : 1e9) / rampa, 0, 1),
            base = Math.max(altura(x, z), 2.5) + 0.9;
          return lerp(base, Math.max(ALTO, base), t * t * (3 - 2 * t));
        });
        const w = LARG[l.k] * E * 0.62 + 1.2;
        /* vãos: um arco só se for curta, pilares a cada 64 se for comprida */
        const vaos = Math.max(1, Math.round(L / 64)),
          V = L / vaos;
        let ini = -1;
        for (let j = 0; j < l.pts.length - 1; j++) {
          const m = (l.comp[j] + l.comp[j + 1]) / 2,
            u = ((m / V) % 1) * 2 - 1,
            [x, z] = l.pts[j],
            [X, Z] = l.pts[j + 1],
            y = l.sobe[j],
            Y = l.sobe[j + 1],
            chao = Math.max(altura((x + X) / 2, (z + Z) / 2), -2);
          if ((y + Y) / 2 - chao > 3) obras.push({ x, z, X, Z, y, Y, w, e: Math.min(2.2 + (nome === "paris" ? 6 : 3.4) * u * u * u * u, (y + Y) / 2 - chao), chao, pe: vaos > 1 && Math.floor(l.comp[j + 1] / V) > Math.floor(l.comp[j] / V) && l.comp[j + 1] < L - 6 });
        }
        for (let j = 0; j <= l.pts.length; j++) {
          const ok = j < l.pts.length && l.agua[j] && l.sobe[j] > ALTO - 6;
          if (ok && ini < 0) ini = j;
          if (!ok && ini >= 0) {
            const f = j - 1,
              c = (ini + f) >> 1,
              A = l.pts[ini],
              B = l.pts[f],
              d = Math.hypot(B[0] - A[0], B[1] - A[1]);
            if (d > 14 && !passagens.some((p) => Math.hypot(p.x - l.pts[c][0], p.z - l.pts[c][1]) < 75)) passagens.push({ tipo: "ponte", x: l.pts[c][0], z: l.pts[c][1], nx: -(B[1] - A[1]) / d, nz: (B[0] - A[0]) / d, larg: d / 2 + 12, y: ALTO - 2, d });
            ini = -1;
          }
        }
      });
    }

    /* ---------- ruas de perto: fita de asfalto com faixa pintada ---------- */
    const fitas = [],
      obras = [], // pontes altas: pedaços de tabuleiro, viram malha e trombada
      passagens = []; // por onde dá pra passar por baixo
    {
      const linhas = [],
        est = window.PontosDados[nome].find((d) => d.id === "mara"),
        campo = est && geo(est.la, est.lo); // rua nenhuma cruza o gramado
      const LARG = [16, 15, 14, 11, 9, 6.5, 4, 7],
        b = bytes(D.rua),
        dv = new DataView(b.buffer),
        cel = Array.from({ length: CEL * CEL }, () => ({ p: [], u: [], i: [] })),
        nivel = (x, z, ponte) => {
          const h = altura(x, z);
          return h < 1 ? (ponte || h < -1 ? 7 : 2.5) : h + (ponte ? 0.9 : 0.35);
        };
      for (let o = 0; o < b.length; ) {
        const k = b[o] & 15,
          ponte = b[o] & 16,
          n = b[o + 1];
        o += 2;
        const pts = [];
        for (let i = 0; i < n; i++, o += 4) {
          const x = (dv.getUint16(o, true) / 65535) * 2 * M - M,
            z = (dv.getUint16(o + 2, true) / 65535) * 2 * M - M,
            a = pts[pts.length - 1];
          if (a) {
            if (ponte) {
              const L = Math.hypot(x - a[0], z - a[1]),
                c = Math.ceil(L / 8);
              for (let t = 1; t < c; t++) pts.push([lerp(a[0], x, t / c), lerp(a[1], z, t / c)]);
              pts.push([x, z]);
              continue;
            }
            /* segue o morro: parte o trecho comprido */
            const L = Math.hypot(x - a[0], z - a[1]),
              c = Math.ceil(L / 30);
            for (let t = 1; t < c; t++) pts.push([lerp(a[0], x, t / c), lerp(a[1], z, t / c)]);
          }
          pts.push([x, z]);
        }
        linhas.push({ k, ponte, pts });
      }
      ergue(linhas.filter((l) => l.ponte && l.pts.length > 1), LARG);
      for (const { k, ponte, pts, sobe } of linhas) {
        const c = cel[clamp(Math.floor((pts[0][1] + M) / TAM), 0, CEL - 1) * CEL + clamp(Math.floor((pts[0][0] + M) / TAM), 0, CEL - 1)],
          w = LARG[k] * E * 0.62;
        let v = 0;
        pts.forEach(([x, z], i) => {
          const a = pts[Math.max(i - 1, 0)],
            d = pts[Math.min(i + 1, pts.length - 1)],
            l = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1,
            nx = (-(d[1] - a[1]) / l) * w,
            nz = ((d[0] - a[0]) / l) * w,
            y = (sobe ? sobe[i] : nivel(x, z, ponte)) + (7 - k) * 0.03;
          if (i) v += Math.hypot(x - a[0], z - a[1]);
          const q = c.p.length / 3;
          c.p.push(x + nx, y, z + nz, x - nx, y, z - nz);
          c.u.push(-1, v, k, 1, v, k);
          if (i && !(campo && Math.hypot(x - campo[0], z - campo[1]) < 205)) c.i.push(q - 2, q, q - 1, q - 1, q, q + 1);
        });
      }
      const mat = new T.ShaderMaterial({
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        uniforms: { l: uL, tM: uM, tR: uR },
        vertexShader: "attribute vec3 u;varying vec3 w,q;void main(){w=position;q=u;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "precision highp float;varying vec3 w,q;uniform vec3 l;uniform sampler2D tM,tR;" + HOR + AR + TOM + LZ + MAPA +
          `void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec4 m=mp(w.xz);float a=abs(q.x),lar=fwidth(q.x);vec3 r=texture2D(tR,w.xz/16.).rgb;
vec3 c=vec3(.080,.081,.087)*(.75+.5*r.b);float cal=smoothstep(.74,.80+lar,a);
if(q.z>6.5){c=mix(vec3(.17,.145,.12),vec3(.30,.27,.24),step(.72,abs(fract(a*2.)-.5)*2.));cal=0.;}
else{float cen=smoothstep(.05+lar,.02,abs(q.x))*(q.z<4.5?1.:step(.5,fract(q.y/11.)))*.8,fx=q.z<3.5?smoothstep(.05+lar,.02,abs(a-.40))*step(.55,fract(q.y/14.)):0.;c=mix(c,vec3(.72,.70,.62),max(cen*.7,fx)*smoothstep(900.,200.,D));
/* carros: pontinhos coloridos que andam */
c=mix(c,vec3(.36,.35,.33)*(.8+.4*r.b),cal);}
float so=clamp(1.-m.b*1.35,0.,1.);vec3 k=c*(SOL*.62*so*min(l.y/.35,1.35)+AMB*(1.-m.b*.4));gl_FragColor=vec4(ar(tom(k),w,v,D,l),1.);}`,
      });
      cel.forEach((c, i) => {
        if (!c.i.length) return;
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(c.p, 3));
        g.setAttribute("u", new T.Float32BufferAttribute(c.u, 3));
        g.setIndex(c.i);
        const m = new T.Mesh(g, mat);
        m.renderOrder = 1;
        raiz.add(m);
        fitas.push({ m, x: ((i % CEL) + 0.5) * TAM - M, z: (Math.floor(i / CEL) + 0.5) * TAM - M });
      });
    }

    /* ---------- pontos turísticos ---------- */
    const { caixas, pontos, anima, detalhe, mat: matPedra } = window.PontosTuristicos(nome, { T, raiz, geo, altura, uL, uT, uR, ceu: ceuRT.texture, HOR, AR, TOM, LZ });

    /* corpo das pontes: tabuleiro grosso em arco, mureta e pilar */
    const corpos = [];
    {
      const cel = new Map(),
        cor = { paris: [226, 214, 188, 13], sp: [196, 192, 182, 7], rio: [200, 196, 186, 7], imp: [200, 196, 186, 7] }[nome];
      for (const o of obras) {
        const mx = (o.x + o.X) / 2,
          mz = (o.z + o.Z) / 2,
          c = Math.floor((mz + M) / TAM) * CEL + Math.floor((mx + M) / TAM);
        if (!cel.has(c)) cel.set(c, []);
        const P = cel.get(c),
          l = Math.hypot(o.X - o.x, o.Z - o.z) || 1,
          dx = (o.X - o.x) / l,
          dz = (o.Z - o.z) / l,
          bloco = (a, b, y0, Y0, y1, Y1, e0 = 0, e1 = l) => {
            /* a..b de lado, e0..e1 ao longo, embaixo y0/Y0, em cima y1/Y1 */
            const v = (s, t, y) => [o.x + dx * t - dz * s, y, o.z + dz * t + dx * s],
              q = [v(a, e0, y0), v(b, e0, y0), v(b, e1, Y0), v(a, e1, Y0), v(a, e0, y1), v(b, e0, y1), v(b, e1, Y1), v(a, e1, Y1)];
            for (const [i, j, k, m] of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5], [0, 1, 5, 4], [3, 2, 6, 7]]) P.push(...q[i], ...q[j], ...q[k], ...q[i], ...q[k], ...q[m]);
          };
        bloco(-o.w, o.w, o.y - o.e, o.Y - o.e, o.y - 0.25, o.Y - 0.25);
        for (const s of [-1, 1]) bloco(s * o.w - 0.35, s * o.w + 0.35, o.y - 0.9, o.Y - 0.9, o.y + 1.3, o.Y + 1.3);
        const g = Math.atan2(dx, dz);
        caixas.push({ x: mx, y: (o.y + o.Y - o.e) / 2, z: mz, hx: o.w + 0.4, hy: o.e / 2 + Math.abs(o.Y - o.y) / 2 + 0.5, hz: l / 2 + 0.6, c: Math.cos(g), s: Math.sin(g) });
        if (o.pe) {
          const f = o.y - o.e + 1;
          bloco(-o.w + 0.4, o.w - 0.4, -6, -6, f, f, l / 2 - 2.6, l / 2 + 2.6);
          bloco(-o.w - 1.6, o.w + 1.6, -6, -6, 2.6, 2.6, l / 2 - 4.4, l / 2 + 4.4);
          caixas.push({ x: mx, y: f / 2 - 3, z: mz, hx: o.w, hy: f / 2 + 3, hz: 2.6, c: Math.cos(g), s: Math.sin(g) });
        }
      }
      for (const P of cel.values()) {
        const n = P.length / 3,
          g = new T.BufferGeometry(),
          no = new Float32Array(n * 3),
          k = new Uint8Array(n * 4);
        for (let i = 0; i < n; i++) {
          no[i * 3] = -1;
          no[i * 3 + 2] = P[i * 3 + 1] < 24 ? 0.75 : 0.98;
          for (let e = 0; e < 3; e++) k[i * 4 + e] = Math.round(Math.sqrt(cor[e] / 255) * 215);
          k[i * 4 + 3] = cor[3];
        }
        g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
        g.setAttribute("n", new T.BufferAttribute(no, 3));
        g.setAttribute("k", new T.BufferAttribute(k, 4, true));
        g.computeBoundingSphere();
        const m = new T.Mesh(g, matPedra);
        m.layers.enable(3);
        raiz.add(m);
        corpos.push(m);
      }
      /* pontes e portões feitos à mão */
      for (const d of window.PontosDados[nome]) {
        const [X, Z] = geo(d.la, d.lo),
          k = 0.95 * d.esc,
          Y = d.y0 ?? Math.max(altura(X, Z), 0.5),
          co = Math.cos(d.giro),
          se = Math.sin(d.giro);
        if (d.id === "mara") passagens.push({ tipo: "dentro", nome: d.nome, x: X, z: Z, r: 118 * k, y: Y + 31 * k });
        if (d.id === "eiffel") for (const a of [0, Math.PI / 2]) passagens.push({ tipo: "ponte", nome: d.nome, x: X, z: Z, nx: Math.sin(d.giro + a), nz: Math.cos(d.giro + a), larg: 30, y: Y + 50 * k });
        if (d.id === "ponte" && nome === "imp") passagens.push({ tipo: "ponte", nome: d.nome, x: X, z: Z, nx: co, nz: -se, larg: 62 * k, y: Y + 26 * k });
        else if (d.id === "ponte") passagens.push({ tipo: "ponte", nome: d.nome, x: X, z: Z, nx: 1 * co, nz: -se, larg: 95 * k, y: Y + 26 * k });
        if (d.id === "prn") {
          const a = geo(-22.8815, -43.1275),
            q = Math.hypot(a[0] - X, a[1] - Z),
            t = 0.52;
          for (const t of [0.15, 0.35, 0.52, 0.7, 0.88]) passagens.push({ tipo: "ponte", nome: d.nome, x: lerp(X, a[0], t), z: lerp(Z, a[1], t), nx: -(a[1] - Z) / q, nz: (a[0] - X) / q, larg: q * 0.1, y: 40, marco: 30 });
        }
      }
      for (const p of passagens)
        if (!p.nome) {
          let m = 95;
          for (const [q, la, lo] of PONTES[nome] || []) {
            const [x, z] = geo(la, lo),
              d = Math.hypot(x - p.x, z - p.z);
            if (d < m) (m = d), (p.nome = q);
          }
        }
    }
    /* trombada: só olha o que está no mesmo pedaço do mapa */
    const caixasDe = new Map();
    for (const b of caixas) {
      const q = b.hx + b.hz + 24;
      for (let j = Math.floor((b.z - q + M) / 200); j <= Math.floor((b.z + q + M) / 200); j++)
        for (let i = Math.floor((b.x - q + M) / 200); i <= Math.floor((b.x + q + M) / 200); i++) {
          const c = j * 500 + i;
          if (!caixasDe.has(c)) caixasDe.set(c, []);
          caixasDe.get(c).push(b);
        }
    }
    const NADA = [];

    /* ---------- árvores: nascem quando a foto do mapa chega ---------- */
    const arvores = [],
      limpo = window.PontosDados[nome].filter((d) => /^(cristo|pao|urca|amanha|mac|forte|mara)$/.test(d.id)).map((d) => [...geo(d.la, d.lo), { cristo: 46, pao: 34, urca: 44, amanha: 190, mac: 60, forte: 62, mara: 262 }[d.id]]);
    let mini = document.createElement("canvas");
    mini.width = mini.height = 512;
    function comFoto(im) {
      const Q = 1024,
        cv = document.createElement("canvas");
      cv.width = cv.height = Q;
      const g = cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(im, 0, 0, Q, Q);
      const px = g.getImageData(0, 0, Q, Q).data;
      /* radar: mapa da cidade visto de cima, nas cores do painel */
      {
        const q = mini.getContext("2d"),
          I = q.createImageData(512, 512);
        for (let j = 0; j < 512; j++)
          for (let i = 0; i < 512; i++) {
            const x = (((i / 256 - 1) * RAIO + M) / (2 * M)) * Q,
              y = (((j / 256 - 1) * RAIO + M) / (2 * M)) * Q,
              k = (clamp(y | 0, 0, Q - 1) * Q + clamp(x | 0, 0, Q - 1)) * 4,
              f = px[k] / 255,
              v = px[k + 1];
            const c = v < 50 ? [38, 110, 150] : v > 190 ? [30, 84, 50] : [26, 36, 44];
            I.data.set([lerp(c[0], 190, f * 0.8), lerp(c[1], 205, f * 0.8), lerp(c[2], 200, f * 0.8), 230], (j * 512 + i) * 4);
          }
        q.putImageData(I, 0, 0);
        q.fillStyle = "#ffd27a";
        for (const p of pontos) {
          q.beginPath();
          q.arc((p.x / RAIO + 1) * 256, (p.z / RAIO + 1) * 256, 4, 0, 7);
          q.fill();
        }
      }
      const base = new T.IcosahedronGeometry(1, 1),
        gp = base.attributes.position;
      for (let i = 0; i < gp.count; i++) {
        const x = gp.getX(i),
          y = gp.getY(i),
          z = gp.getZ(i),
          r = 0.86 + 0.24 * Math.sin(x * 7 + y * 5) * Math.cos(z * 6);
        gp.setXYZ(i, x * r, y * r * 1.05, z * r);
      }
      base.setAttribute("normal", gp.clone());
      const mat = new T.ShaderMaterial({
        uniforms: { l: uL },
        vertexShader:
          "attribute vec4 a;attribute float s;varying vec3 w,n;varying float k,h;void main(){k=s;n=normal;h=position.y;w=a.xyz+position*vec3(a.w,a.w*(.95+.5*fract(s*7.)),a.w);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
        fragmentShader:
          "precision highp float;varying vec3 w,n;varying float k,h;uniform vec3 l;" + HOR + AR + TOM + LZ +
          "void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec3 c=mix(" + (VIVO ? "vec3(.016,.055,.008),vec3(.110,.175,.026)" : "vec3(.012,.034,.010),vec3(.062,.092,.026)") + ",fract(k*13.))*(.55+.45*h);vec3 N=normalize(n+.35*sin(w.zxy*2.1));vec3 z=c*(SOL*max(dot(N,l)*.75+.25,0.)+AMB*(.6+.4*N.y));gl_FragColor=vec4(ar(tom(z),w,v,D,l),1.);}",
      });
      const grupos = new Map(),
        alvo = VIVO ? 34000 : 24000;
      for (let t = 0, n = 0; t < alvo * 9 && n < alvo; t++) {
        const x = (sorte() * 2 - 1) * M,
          z = (sorte() * 2 - 1) * M,
          k = (((((z + M) / (2 * M)) * Q) | 0) * Q + ((((x + M) / (2 * M)) * Q) | 0)) * 4,
          v = px[k + 1],
          na = v > 205 && px[k] < 60,
          rua = v > 95 && v < 175 && px[k] > 50 && px[k] < 110 && px[k + 2] < 60; // calçada
        if (!na && !(rua && sorte() < 0.35)) continue;
        const h = altura(x, z);
        if (h < 1) continue;
        if (limpo.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue;
        if (nome === "rio" && h > 60 && Math.hypot(altura(x + 18, z) - altura(x - 18, z), altura(x, z + 18) - altura(x, z - 18)) > 46) continue;
        n++;
        const c = Math.floor((z + M) / TAM) * CEL + Math.floor((x + M) / TAM),
          r = na ? lerp(3.6, 6.6, sorte()) : lerp(2.6, 3.8, sorte());
        if (!grupos.has(c)) grupos.set(c, []);
        grupos.get(c).push(x, h + r * 0.75, z, r);
      }
      if (nome === "rio") {
        /* mata fechada no alto do Corcovado, com copas de verdade */
        const [cx, cz] = geo(-22.9519, -43.2105),
          copa = [];
        for (let i = 0; i < 1500; i++) {
          const a = sorte() * 6.283,
            q = 44 + Math.pow(sorte(), 1.5) * 360,
            x = cx + Math.cos(a) * q,
            z = cz + Math.sin(a) * q,
            esc = Math.abs(z - cz) < 13 && x > cx && x < cx + 92; // escadaria livre
          if (!esc) copa.push(x, altura(x, z) + 3.4, z, 3.6 + sorte() * 3.2);
        }
        const p = [],
          no = [];
        for (const [x, y, z, q] of [[0, 0.25, 0, 0.72], [0.55, 0, 0.25, 0.55], [-0.5, -0.05, 0.35, 0.56], [0.1, -0.1, -0.58, 0.58], [-0.42, 0.3, -0.3, 0.48], [0.4, 0.42, -0.2, 0.44]])
          for (let i = 0; i < gp.count; i++) {
            p.push(x + gp.getX(i) * q, y + gp.getY(i) * q * 0.82, z + gp.getZ(i) * q);
            const l = Math.hypot(x + gp.getX(i) * q, y + gp.getY(i) * q + 0.3, z + gp.getZ(i) * q) || 1;
            no.push((x + gp.getX(i) * q) / l, (y + gp.getY(i) * q + 0.3) / l, (z + gp.getZ(i) * q) / l);
          }
        const g = new T.InstancedBufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
        g.setAttribute("normal", new T.Float32BufferAttribute(no, 3));
        g.setAttribute("a", new T.InstancedBufferAttribute(new Float32Array(copa), 4));
        g.setAttribute("s", new T.InstancedBufferAttribute(new Float32Array(copa.length / 4).map(() => sorte()), 1));
        g.instanceCount = copa.length / 4;
        g.boundingSphere = new T.Sphere(new T.Vector3(cx, 460, cz), 460);
        const m = new T.Mesh(g, mat);
        m.layers.enable(3);
        raiz.add(m);
        arvores.push({ m, g, n: copa.length / 4, x: cx, z: cz });
        /* veleiros na enseada */
        const vp = [];
        const tri = (...q) => vp.push(...q);
        tri(-0.9, 0, -3, 0.9, 0, -3, 0, 0, 4.2, -0.9, 0, -3, 0, 1, 4.4, -1.1, 1, -3, -0.9, 0, -3, 0, 0, 4.2, 0, 1, 4.4, 0.9, 0, -3, 1.1, 1, -3, 0, 1, 4.4, 0.9, 0, -3, 0, 1, 4.4, 0, 0, 4.2, -1.1, 1, -3, 0, 1, 4.4, 1.1, 1, -3, -0.9, 0, -3, -1.1, 1, -3, 1.1, 1, -3);
        tri(0, 1.8, -2.8, 0, 1.8, 0.6, 0, 10, 0.5, 0, 1.8, 0.9, 0, 1.6, 4, 0, 8.6, 0.8);
        const vg = new T.BufferGeometry();
        vg.setAttribute("position", new T.Float32BufferAttribute(vp, 3));
        const V = [];
        for (const [la, lo, r2, n] of [[-22.9445, -43.1735, 420, 150], [-22.947, -43.1665, 160, 40], [-22.93, -43.166, 520, 40]]) {
          const [x, z] = geo(la, lo);
          for (let i = 0; i < n; i++) {
            const a = sorte() * 6.283,
              q = Math.sqrt(sorte()) * r2,
              X = x + Math.cos(a) * q,
              Z = z + Math.sin(a) * q;
            if (agua1(X, Z) && agua1(X + 14, Z) && agua1(X - 14, Z) && agua1(X, Z + 14) && agua1(X, Z - 14)) V.push([X, Z]);
          }
        }
        const vm = new T.InstancedMesh(vg, new T.MeshBasicMaterial({ color: 0xf4f6f6, side: T.DoubleSide }), V.length),
          o = new T.Object3D();
        V.forEach(([x, z], i) => {
          o.position.set(x, 0.1, z);
          o.rotation.y = 0.9 + sorte() * 0.7;
          o.scale.setScalar(1 + sorte() * 0.9);
          o.updateMatrix();
          vm.setMatrixAt(i, o.matrix);
        });
        vm.frustumCulled = false;
        raiz.add(vm);
      }
      for (const [c, d] of grupos) {
        const g = new T.InstancedBufferGeometry(),
          n = d.length / 4;
        g.setAttribute("position", base.attributes.position);
        g.setAttribute("normal", base.attributes.normal);
        g.setAttribute("a", new T.InstancedBufferAttribute(new Float32Array(d), 4));
        g.setAttribute("s", new T.InstancedBufferAttribute(new Float32Array(n).map(() => sorte()), 1));
        g.instanceCount = n;
        const x = ((c % CEL) + 0.5) * TAM - M,
          z = (Math.floor(c / CEL) + 0.5) * TAM - M;
        g.boundingSphere = new T.Sphere(new T.Vector3(x, altura(x, z), z), TAM * 1.1);
        const m = new T.Mesh(g, mat);
        m.layers.enable(3);
        raiz.add(m);
        arvores.push({ m, g, n, x, z });
      }
    }
    new T.ImageLoader().load("img/cid_" + nome + ".jpg", comFoto);

    /* ---------- trombada ---------- */
    const bate = { nx: 0, ny: 1, nz: 0, prof: 0, tipo: "serra" };
    function naCaixa(p, r, x0, y0, z0, c, s, hx, hy, hz) {
      const dx = p.x - x0,
        dz = p.z - z0,
        x = dx * c - dz * s,
        z = dx * s + dz * c,
        y = p.y - y0,
        ax = Math.abs(x) - hx,
        ay = Math.abs(y) - hy,
        az = Math.abs(z) - hz;
      if (ax > r || ay > r || az > r) return false;
      let nx = 0,
        ny = 0,
        nz = 0,
        q;
      if (ax <= 0 && ay <= 0 && az <= 0) {
        if (ay >= ax && ay >= az) ny = y < 0 ? -1 : 1;
        else if (ax >= az) nx = x < 0 ? -1 : 1;
        else nz = z < 0 ? -1 : 1;
        q = r - Math.max(ax, ay, az);
      } else {
        nx = Math.max(ax, 0) * (x < 0 ? -1 : 1);
        ny = Math.max(ay, 0) * (y < 0 ? -1 : 1);
        nz = Math.max(az, 0) * (z < 0 ? -1 : 1);
        const d = Math.hypot(nx, ny, nz);
        if (d >= r) return false;
        nx /= d;
        ny /= d;
        nz /= d;
        q = r - d;
      }
      if (bate.prof >= q) return false;
      bate.nx = nx * c + nz * s;
      bate.nz = -nx * s + nz * c;
      bate.ny = ny;
      bate.prof = q;
      bate.tipo = "concreto";
      return true;
    }
    const celasPerto = (x, z, r, f) => {
      const a = clamp(Math.floor((x - r + M) / TAM), 0, CEL - 1),
        b = clamp(Math.floor((x + r + M) / TAM), 0, CEL - 1),
        c = clamp(Math.floor((z - r + M) / TAM), 0, CEL - 1),
        d = clamp(Math.floor((z + r + M) / TAM), 0, CEL - 1);
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) if (f(predios[j * CEL + i])) return true;
      return false;
    };
    function colide(p, r) {
      const e = PASSO * 0.6,
        h = altura(p.x, p.z);
      bate.prof = 0;
      let achou = false;
      if (h > -3 || p.y < h + r) {
        const gx = (altura(p.x + e, p.z) - altura(p.x - e, p.z)) / (2 * e),
          gz = (altura(p.x, p.z + e) - altura(p.x, p.z - e)) / (2 * e),
          l = 1 / Math.sqrt(1 + gx * gx + gz * gz),
          q = r - (p.y - h) * l;
        if (q > 0) {
          bate.nx = -gx * l;
          bate.ny = l;
          bate.nz = -gz * l;
          bate.prof = Math.min(q, 60);
          bate.tipo = "serra";
          achou = true;
        }
      }
      if (p.y < h + 280)
        celasPerto(p.x, p.z, r + 45, (d) => {
          for (let i = 0; i < d.length; i += 8) {
            const dx = p.x - d[i],
              dz = p.z - d[i + 2],
              m = d[i + 4] + d[i + 5] + r;
            if (dx > m || dx < -m || dz > m || dz < -m || p.y > d[i + 1] + d[i + 6] + r) continue;
            if (naCaixa(p, r, d[i], d[i + 1] + d[i + 6] / 2 - 5, d[i + 2], Math.cos(d[i + 3]), Math.sin(d[i + 3]), d[i + 4], d[i + 6] / 2 + 5, d[i + 5])) achou = true;
          }
        });
      for (const b of caixasDe.get(Math.floor((p.z + M) / 200) * 500 + Math.floor((p.x + M) / 200)) || NADA) if (Math.abs(p.x - b.x) < b.hx + b.hz + r && Math.abs(p.z - b.z) < b.hx + b.hz + r && naCaixa(p, r, b.x, b.y, b.z, b.c, b.s, b.hx, b.hy, b.hz)) achou = true;
      return achou ? bate : null;
    }
    const pb = { x: 0, y: 0, z: 0 };
    function bloqueia(a, b) {
      const L = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z),
        n = Math.max(1, Math.ceil(L / 14)),
        passo = n > 60 ? n / 60 : 1;
      for (let i = passo; i <= n; i += passo) {
        const t = i / n;
        pb.x = lerp(a.x, b.x, t);
        pb.y = lerp(a.y, b.y, t);
        pb.z = lerp(a.z, b.z, t);
        if (pb.y < Math.max(altura(pb.x, pb.z), 0)) return true;
        if (pb.y < 420 && colide(pb, 0.6)) return true;
      }
      return false;
    }
    /* quanto precisa subir pra passar por cima de tudo aqui */
    function topo(x, z, r) {
      let h = Math.max(altura(x, z), 0);
      for (let a = 0; a < 6.2; a += 0.785) h = Math.max(h, altura(x + Math.cos(a) * r, z + Math.sin(a) * r));
      celasPerto(x, z, r, (d) => {
        for (let i = 0; i < d.length; i += 8) if (Math.abs(d[i] - x) < r + d[i + 4] && Math.abs(d[i + 2] - z) < r + d[i + 4]) h = Math.max(h, d[i + 1] + d[i + 6]);
      });
      for (const b of caixas) if (Math.hypot(b.x - x, b.z - z) < r + b.hx + b.hz) h = Math.max(h, b.y + b.hy);
      return h;
    }

    /* confere cada passagem voando reto por ela: a que não cabe sai; na que cabe, luz verde marca o vão */
    {
      const lu = [],
        t = { x: 0, y: 0, z: 0 };
      for (let i = passagens.length - 1; i >= 0; i--) {
        const p = passagens[i];
        if (p.tipo === "dentro") continue;
        const w = p.larg - 8,
          bons = [];
        for (let j = -6; j <= 6; j++)
          for (const y of [10, 14, 18, 24, 32]) {
            const l = (w * j) / 6;
            if (y > p.y - 9) continue;
            let ok = true;
            for (let d = -42; ok && d <= 42; d += 7) {
              t.x = p.x + p.nx * d + p.nz * l;
              t.y = y;
              t.z = p.z + p.nz * d - p.nx * l;
              if (colide(t, 9)) ok = false;
            }
            if (ok) bons.push([l, y]);
          }
        if (!bons.length) {
          passagens.splice(i, 1);
          continue;
        }
        bons.sort((a, b) => Math.abs(a[0]) - Math.abs(b[0]) || a[1] - b[1]);
        const [l, y] = bons[0];
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * Math.PI * 2;
          lu.push([p.x + p.nz * (l + Math.cos(a) * 10), y + Math.sin(a) * 9, p.z - p.nx * (l + Math.cos(a) * 10)]);
        }
      }
      const luz = new T.InstancedMesh(new T.SphereGeometry(0.6, 8, 6), new T.MeshBasicMaterial({ color: 0x8dffb0, toneMapped: false, fog: false }), Math.max(1, lu.length)),
        mm = new T.Matrix4();
      lu.forEach((q, i) => luz.setMatrixAt(i, mm.makeTranslation(...q)));
      luz.count = lu.length;
      luz.frustumCulled = false;
      raiz.add(luz);
    }

    /* ---------- rotas, partida, itens ---------- */
    const CEN = { paris: [-300, 200], sp: [500, -900], rio: [1500, 300], imp: [-300, 300] }[nome],
      livre = [];
    for (let x = -2100; x <= 2100; x += 420)
      for (let z = -2100; z <= 2100; z += 420) {
        const X = CEN[0] + x + (sorte() - 0.5) * 160,
          Z = CEN[1] + z + (sorte() - 0.5) * 160;
        if (Math.hypot(X, Z) < RAIO - 300) livre.push({ x: X, z: Z, y: topo(X, Z, 60) + 45 + sorte() * 60, ligs: [] });
      }
    for (let i = 0; i < livre.length; i++)
      for (let j = i + 1; j < livre.length; j++) {
        const a = livre[i],
          b = livre[j],
          d = Math.hypot(a.x - b.x, a.z - b.z);
        if (d > 760 || Math.abs(a.y - b.y) > 330 || a.ligs.length > 8) continue;
        let ok = true;
        for (let t = 0; ok && t <= 1; t += 28 / d) {
          pb.x = lerp(a.x, b.x, t);
          pb.y = lerp(a.y, b.y, t);
          pb.z = lerp(a.z, b.z, t);
          if (colide(pb, 20)) ok = false;
        }
        if (ok) {
          a.ligs.push(j);
          b.ligs.push(i);
        }
      }
    const alvo = pontos[0];
    const partidas = [0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2 + { paris: 1.2, sp: 2.6, rio: 0.5, imp: 4.4 }[nome],
        x = alvo.x + Math.sin(a) * 1500,
        z = alvo.z + Math.cos(a) * 1500;
      let h = 0;
      for (let t = 0; t < 0.6; t += 0.04) h = Math.max(h, topo(lerp(x, alvo.x, t), lerp(z, alvo.z, t), 25));
      return { x, y: h + 70, z, yaw: Math.atan2(x - alvo.x, z - alvo.z) };
    });
    const itens = [],
      aneis = [];
    pontos.forEach((p, i) => {
      const a = i * 2.4,
        x = p.x + Math.cos(a) * (p.r + 60),
        z = p.z + Math.sin(a) * (p.r + 60);
      if (i < 14) itens.push({ x, z, y: topo(x, z, 25) + 30, tipo: ["missil", "vida", "turbo"][i % 3] });
      if (i < 7) {
        const X = p.x - Math.sin(a) * (p.r + 130),
          Z = p.z + Math.cos(a) * (p.r + 130);
        aneis.push({ x: X, z: Z, y: topo(X, Z, 42) + 52, nx: Math.sin(a), ny: 0, nz: Math.cos(a), r: 38 });
      }
    });

    let quadro = 0;
    return {
      altura,
      colide,
      bloqueia,
      topo: altura,
      livre,
      partidas,
      itens,
      aneis,
      brechas: [],
      passagens,
      pontos,
      limites: { r: RAIO, teto: TEMA.teto },
      mini,
      semPorto: nome !== "rio",
      porto: nome === "rio" ? { x: geo(-22.985, -43.158)[0], z: geo(-22.985, -43.158)[1], yaw: 0.75 } : null,
      sol: LUZ,
      ceu: ceuRT.texture,
      get versaoCeu() {
        return refletiu;
      },
      raiz,
      foto: true,
      tarde: !!TEMA.por,
      ativar(v) {
        raiz.visible = v;
      },
      atualizar(dt, tempo, cam) {
        ceu.position.copy(cam);
        uT.value = tempo % 1000;
        anima?.(tempo);
        if (quadro++ % 10) return;
        /* longe só os maiores: a lista de cada pedaço já vem do maior pro menor */
        for (const c of celas) {
          if (!c) continue;
          const d = Math.max(0, Math.hypot(c.x - cam.x, c.z - cam.z) - TAM * 0.6);
          c.m.visible = d < 5600;
          c.g.instanceCount = Math.ceil(c.n * (d < 900 ? 1 : d < 1900 ? 0.72 : d < 3200 ? 0.42 : 0.2));
        }
        detalhe(cam);
        for (const m of corpos) m.visible = m.geometry.boundingSphere.center.distanceTo(cam) < 3000;
        for (const f of fitas) f.m.visible = Math.hypot(f.x - cam.x, f.z - cam.z) < 1500 + TAM;
        for (const a of arvores) {
          const d = Math.hypot(a.x - cam.x, a.z - cam.z) - TAM * 0.6;
          a.m.visible = d < 2300;
          a.g.instanceCount = Math.ceil(a.n * (d < 900 ? 1 : 0.5));
        }
      },
    };
  },
};
