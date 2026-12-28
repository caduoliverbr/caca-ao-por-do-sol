/* Serra: arena de montanha nevada com cara de foto.
   O relevo é um mapa de alturas com erosão, calculado com semente fixa (todo aparelho monta igual).
   Sombra do sol e oclusão são calculadas uma vez e guardadas em textura, então saem de graça no celular.
   Mesma interface de js/mapa.js, mais ceu/ambiente pro resto do jogo combinar com a luz daqui. */
window.Serra = {
  /* tarde: mesma serra com sol baixo e laranja na frente da pista */
  criar(scene, renderer, tarde) {
    const T = window.THREE,
      N = 512, // células do relevo
      MEIO = 3400, // metade do lado do terreno
      CEL = (2 * MEIO) / (N - 1),
      RAIO = 2300,
      TETO = 1250,
      LUZ = (tarde ? new T.Vector3(0.1, 0.19, -1) : new T.Vector3(0.52, 0.36, -0.78)).normalize();
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
      lerp = (a, b, t) => a + (b - a) * t,
      suave = (a, b, v) => {
        const t = clamp((v - a) / (b - a), 0, 1);
        return t * t * (3 - 2 * t);
      };
    let sem = 90210;
    const sorte = () => {
      sem = (sem + 0x6d2b79f5) | 0;
      let t = Math.imul(sem ^ (sem >>> 15), 1 | sem);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const H = (i, j) => {
      let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    };
    const ruido = (x, y) => {
      const i = Math.floor(x),
        j = Math.floor(y);
      let u = x - i,
        v = y - j;
      u = u * u * u * (u * (u * 6 - 15) + 10);
      v = v * v * v * (v * (v * 6 - 15) + 10);
      return lerp(lerp(H(i, j), H(i + 1, j), u), lerp(H(i, j + 1), H(i + 1, j + 1), u), v);
    };
    const fbm = (x, y, o) => {
      let s = 0,
        a = 0.5;
      for (let i = 0; i < o; i++) {
        s += a * ruido(x, y);
        const t = x * 1.6 - y * 1.2 + 17.3;
        y = x * 1.2 + y * 1.6 - 9.1;
        x = t;
        a *= 0.5;
      }
      return s;
    };
    /* cristas: cada oitava só cresce onde a de cima já é alta, igual serra de verdade */
    const crista = (x, y, o) => {
      let s = 0,
        a = 0.55,
        w = 1;
      for (let i = 0; i < o; i++) {
        let n = 1 - Math.abs(ruido(x, y) * 2 - 1);
        n *= n * w;
        w = clamp(n * 2.1, 0, 1);
        s += n * a;
        const t = x * 1.62 - y * 1.18 + 5.7;
        y = x * 1.18 + y * 1.62 + 11.9;
        x = t;
        a *= 0.5;
      }
      return s;
    };

    /* ---------- relevo ---------- */
    const alt = new Float32Array(N * N);
    /* vale sinuoso que atravessa a arena: é a pista principal */
    const vale = (x, z) => {
      const e1 = Math.abs(x - 420 * Math.sin(z / 720) - 130 * Math.sin(z / 310 + 1)),
        e2 = Math.abs(z + 260 - 360 * Math.sin(x / 640 + 2));
      return Math.min(suave(60, 620, e1), suave(50, 540, e2));
    };
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = i * CEL - MEIO,
          z = j * CEL - MEIO,
          qx = fbm(x / 900 + 3, z / 900 + 8, 3) * 380,
          qz = fbm(x / 900 + 31, z / 900 + 17, 3) * 380,
          c = crista((x + qx) / 1150 + 7.3, (z + qz) / 1150 + 2.1, 6),
          v = vale(x, z),
          fora = suave(1900, 3100, Math.hypot(x, z));
        const h = -26 + v * (46 + c * 690) + fbm(x / 240, z / 240, 4) * 46 * (0.3 + v) + fora * c * 330,
          mar = suave(1280, 1720, z + 150 * Math.sin(x / 330)) * suave(1900, 1150, Math.abs(x - 330));
        alt[j * N + i] = lerp(h, -45, mar);
      }
    /* gotas de chuva cavam sulcos e largam sedimento embaixo */
    {
      const g = [0, 0, 0];
      const grad = (x, y) => {
        const i = x | 0,
          j = y | 0,
          u = x - i,
          v = y - j,
          k = j * N + i,
          a = alt[k],
          b = alt[k + 1],
          c = alt[k + N],
          d = alt[k + N + 1];
        g[0] = (b - a) * (1 - v) + (d - c) * v;
        g[1] = (c - a) * (1 - u) + (d - b) * u;
        g[2] = a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
      };
      const poe = (x, y, q) => {
        const i = x | 0,
          j = y | 0,
          u = x - i,
          v = y - j,
          k = j * N + i;
        alt[k] += q * (1 - u) * (1 - v);
        alt[k + 1] += q * u * (1 - v);
        alt[k + N] += q * (1 - u) * v;
        alt[k + N + 1] += q * u * v;
      };
      for (let n = 0; n < 70000; n++) {
        let x = 2 + sorte() * (N - 5),
          y = 2 + sorte() * (N - 5),
          dx = 0,
          dy = 0,
          vel = 1,
          agua = 1,
          sed = 0;
        for (let p = 0; p < 34; p++) {
          grad(x, y);
          const h = g[2];
          dx = dx * 0.08 - g[0] * 0.92;
          dy = dy * 0.08 - g[1] * 0.92;
          const l = Math.hypot(dx, dy);
          if (l < 1e-4) break;
          dx /= l;
          dy /= l;
          const x2 = x + dx,
            y2 = y + dy;
          if (x2 < 1 || y2 < 1 || x2 > N - 3 || y2 > N - 3) break;
          grad(x2, y2);
          const dh = g[2] - h,
            cap = Math.max(-dh, 0.15) * vel * agua * 0.55;
          if (sed > cap || dh > 0) {
            const q = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.3;
            sed -= q;
            poe(x, y, q);
          } else {
            const q = Math.min((cap - sed) * 0.32, -dh);
            sed += q;
            poe(x, y, -q);
          }
          vel = Math.min(Math.sqrt(Math.max(vel * vel - dh * 0.12, 0.01)), 3.2);
          agua *= 0.975;
          x = x2;
          y = y2;
        }
      }
    }
    /* o que passa do ângulo de repouso desmorona pro lado; depois a crista ganha dentes pequenos */
    for (let p = 0; p < 26; p++)
      for (let j = 1; j < N - 1; j++)
        for (let i = 1; i < N - 1; i++) {
          const k = j * N + i;
          for (const [o, t] of [[1, 17], [-1, 17], [N, 17], [-N, 17], [N + 1, 24], [-N - 1, 24]]) {
            const d = alt[k] - alt[k + o] - t;
            if (d > 0) {
              alt[k] -= d * 0.22;
              alt[k + o] += d * 0.22;
            }
          }
        }
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const k = j * N + i,
          x = i * CEL,
          z = j * CEL,
          q = suave(20, 170, alt[k]);
        alt[k] += q * ((crista(x / 150 + 3, z / 150 + 9, 4) - 0.42) * 62 + (crista(x / 420 + 13, z / 420 + 4, 3) - 0.4) * 60);
      }
    function altura(x, z) {
      const u = clamp((x + MEIO) / CEL, 0, N - 1.001),
        v = clamp((z + MEIO) / CEL, 0, N - 1.001),
        i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        k = j * N + i;
      return (alt[k] * (1 - a) + alt[k + 1] * a) * (1 - b) + (alt[k + N] * (1 - a) + alt[k + N + 1] * a) * b;
    }

    /* ---------- luz assada: normal (rg), sombra do sol (b), oclusão (a) ---------- */
    const pix = new Uint8Array(N * N * 4),
      altT = new Float32Array(N * N);
    altT.set(alt);
    {
      const lx = LUZ.x / Math.hypot(LUZ.x, LUZ.z),
        lz = LUZ.z / Math.hypot(LUZ.x, LUZ.z),
        sobe = (LUZ.y / Math.hypot(LUZ.x, LUZ.z)) * CEL;
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const k = j * N + i,
            h = alt[k],
            nx = alt[j * N + Math.max(i - 1, 0)] - alt[j * N + Math.min(i + 1, N - 1)],
            nz = alt[Math.max(j - 1, 0) * N + i] - alt[Math.min(j + 1, N - 1) * N + i],
            l = Math.hypot(nx, 2 * CEL, nz);
          let s = 1;
          for (let p = 1.5; p < 90; p *= 1.13) {
            const a = i + lx * p,
              b = j + lz * p;
            if (a < 0 || b < 0 || a >= N - 1 || b >= N - 1) break;
            const q = (h + 2 + sobe * p - alt[(b | 0) * N + (a | 0)]) / (p * CEL * 0.055 + 3);
            if (q < s) s = q;
            if (s <= 0) break;
          }
          let o = 0;
          for (let d = 0; d < 8; d++) {
            const cx = Math.cos(d * 0.785),
              cz = Math.sin(d * 0.785);
            let m = 0;
            for (const p of [2, 5, 11]) {
              const a = clamp(Math.round(i + cx * p), 0, N - 1),
                b = clamp(Math.round(j + cz * p), 0, N - 1);
              m = Math.max(m, (alt[b * N + a] - h) / (p * CEL));
            }
            o += Math.min(m, 1.4);
          }
          pix[k * 4] = (nx / l) * 127 + 128;
          pix[k * 4 + 1] = (nz / l) * 127 + 128;
          pix[k * 4 + 2] = clamp(s, 0, 1) * 255;
          pix[k * 4 + 3] = clamp(1 - o / 8 / 0.95, 0.12, 1) * 255;
        }
    }
    const texLuz = new T.DataTexture(pix, N, N);
    texLuz.magFilter = T.LinearFilter;
    texLuz.minFilter = T.LinearMipmapLinearFilter;
    texLuz.generateMipmaps = true;
    texLuz.anisotropy = 4;
    texLuz.needsUpdate = true;
    /* altura em 8+8 bits pras nuvens encostarem na serra sem corte */
    const pa = new Uint8Array(256 * 256 * 4);
    for (let j = 0; j < 256; j++)
      for (let i = 0; i < 256; i++) pa[(j * 256 + i) * 4] = clamp((altura((i / 255) * 2 * MEIO - MEIO, (j / 255) * 2 * MEIO - MEIO) + 60) / 1100, 0, 1) * 255;
    const texAlt = new T.DataTexture(pa, 256, 256);
    texAlt.magFilter = texAlt.minFilter = T.LinearFilter;
    texAlt.needsUpdate = true;

    /* ---------- textura de rocha que se repete: relevo (rg), variação (b), fendas (a) ---------- */
    const Q = 256,
      th = new Float32Array(Q * Q);
    const rep = (x, y, f, s) => {
      const i = Math.floor(x * f),
        j = Math.floor(y * f);
      let u = x * f - i,
        v = y * f - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const m = (a) => ((a % f) + f) % f;
      return lerp(lerp(H(m(i) + s, m(j)), H(m(i + 1) + s, m(j)), u), lerp(H(m(i) + s, m(j + 1)), H(m(i + 1) + s, m(j + 1)), u), v);
    };
    for (let j = 0; j < Q; j++)
      for (let i = 0; i < Q; i++) {
        const x = i / Q,
          y = j / Q;
        let s = 0,
          a = 0.5;
        for (const f of [4, 8, 16, 32, 64]) {
          const n = 1 - Math.abs(rep(x, y, f, f * 7) * 2 - 1);
          s += n * n * a;
          a *= 0.56;
        }
        th[j * Q + i] = s;
      }
    const pr = new Uint8Array(Q * Q * 4);
    for (let j = 0; j < Q; j++)
      for (let i = 0; i < Q; i++) {
        const v = (a, b) => th[((b + Q) % Q) * Q + ((a + Q) % Q)],
          k = (j * Q + i) * 4;
        pr[k] = clamp((v(i - 1, j) - v(i + 1, j)) * 520 + 128, 0, 255);
        pr[k + 1] = clamp((v(i, j - 1) - v(i, j + 1)) * 520 + 128, 0, 255);
        pr[k + 2] = rep(i / Q, j / Q, 6, 91) * 150 + rep(i / Q, j / Q, 24, 13) * 105;
        pr[k + 3] = clamp(v(i, j) * 235, 0, 255);
      }
    const texRocha = new T.DataTexture(pr, Q, Q);
    texRocha.wrapS = texRocha.wrapT = T.RepeatWrapping;
    texRocha.magFilter = T.LinearFilter;
    texRocha.minFilter = T.LinearMipmapLinearFilter;
    texRocha.generateMipmaps = true;
    texRocha.anisotropy = 8;
    texRocha.needsUpdate = true;

    /* fotos de rocha e neve (Poly Haven e ambientCG, domínio público): relevo em rg, claridade em b */
    const foto = (n) => {
      const t = new T.TextureLoader().load("img/" + n + ".jpg");
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.anisotropy = 8;
      return t;
    };
    const texP = foto("rocha"),
      texC = foto("penhasco"),
      texN = foto("neve");

    /* ---------- céu nublado: pintado uma vez numa textura e reaproveitado no reflexo dos caças ---------- */
    const RUIDO = `float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}`;
    const HOR = `vec3 horiz(vec3 d,vec3 l){float a=max(dot(normalize(vec3(d.x,.02,d.z)),normalize(vec3(l.x,.02,l.z))),0.);return ${tarde ? 'mix(vec3(.70,.54,.48),vec3(.95,.85,.60),pow(a,2.4))' : 'mix(vec3(.52,.67,.84),vec3(.78,.84,.88),pow(a,2.6))'};}`;
    const ceuRT = new T.WebGLRenderTarget(2048, 1024, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      wrapS: T.RepeatWrapping,
    });
    /* céu com nuvens de volume, calculado antes (raio a raio) e guardado em foto: metade de cima da esfera */
    const fotoCeu = new T.Texture();
    fotoCeu.wrapS = T.RepeatWrapping;
    fotoCeu.anisotropy = 4;
    const uC = { l: { value: LUZ }, f: { value: fotoCeu }, tem: { value: 0 } };
    const COR_CEU =
      HOR +
      `uniform vec3 l;uniform sampler2D f;uniform float tem;vec3 corCeu(vec3 d){vec3 h=horiz(d,l);if(tem<.5)return h;vec2 q=vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,0.,1.))*.63661977);vec3 c=textureLod(f,vec2(q.x,max(q.y,.004)),0.).rgb;c=mix(h,c,smoothstep(.0,.055,d.y));if(d.y<0.)c=mix(h,${tarde ? "vec3(.26,.20,.20)" : "vec3(.26,.29,.33)"},smoothstep(0.,-.35,d.y));return c;}`;
    let refletiu = 0;
    function assaCeu() {
      const s = new T.Scene(),
        c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
        m = new T.ShaderMaterial({
          uniforms: uC,
          depthTest: false,
          vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
          fragmentShader:
            "varying vec2 u;" + COR_CEU + "void main(){float t=(u.x-.5)*6.2831853,e=(u.y-.5)*3.14159265;gl_FragColor=vec4(corCeu(vec3(cos(e)*cos(t),sin(e),cos(e)*sin(t))),1.);}",
        });
      const q = new T.Mesh(new T.PlaneGeometry(2, 2), m);
      q.frustumCulled = false;
      s.add(q);
      const antes = renderer.getRenderTarget(),
        mask = renderer.autoClear;
      renderer.autoClear = true;
      renderer.setRenderTarget(ceuRT);
      renderer.render(s, c);
      renderer.setRenderTarget(antes);
      renderer.autoClear = mask;
      m.dispose();
      refletiu++;
    }
    assaCeu();
    new T.ImageLoader().load("img/" + (tarde ? "ceu_tarde" : "ceu_azul") + ".jpg", (im) => {
      fotoCeu.image = im;
      fotoCeu.minFilter = T.LinearFilter;
      fotoCeu.generateMipmaps = false;
      fotoCeu.needsUpdate = true;
      uC.tem.value = 1;
      assaCeu();
    });

    const raiz = new T.Group();
    raiz.visible = false;
    scene.add(raiz);
    const EQ = "vec2 eq(vec3 d){return vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5);}";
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

    /* ---------- terreno ---------- */
    /* ar: mais denso no fundo do vale, dourado na direção do sol */
    const AR = `vec3 ar(vec3 c,vec3 w,vec3 v,float D,vec3 l){float b=exp(-max(w.y+20.,0.)*.0075);float f=1.-exp(-D*${tarde ? '.000105' : '.000075'}-D*b*${tarde ? '.00026' : '.00012'});vec3 h=horiz(-v,l);return mix(c,h,clamp(f,0.,1.));}`;
    const matT = new T.ShaderMaterial({
      uniforms: { tL: { value: texLuz }, tR: { value: texRocha }, tP: { value: texP }, tC: { value: texC }, tN: { value: texN }, l: { value: LUZ }, t: { value: 0 } },
      vertexShader: "varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        `precision highp float;varying vec3 w;uniform sampler2D tL,tR,tP,tC,tN;uniform vec3 l;uniform float t;` +
        HOR +
        AR +
        `void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec4 L=texture2D(tL,(w.xz/${(2 * MEIO).toFixed(1)}+.5)*${((N - 1) / N).toFixed(6)}+${(0.5 / N).toFixed(6)});
vec3 n;n.xz=(L.rg*255.-128.)/127.;n.y=sqrt(max(1.-dot(n.xz,n.xz),.02));vec3 an=abs(n);
float lado=step(.5,smoothstep(.35,.65,an.x/(an.x+an.z)));vec2 pa=mix(w.xy,w.zy,lado),pr=n.y>.72?w.xz:pa;
vec4 g1=texture2D(tR,w.xz/210.),g2=texture2D(tR,pa/vec2(95.,150.)),g4=texture2D(tR,w.xz/760.+.3);
/* foto da rocha em três distâncias; a de perto some ao longe pra não repetir */
float perto=smoothstep(1100.,80.,D),pert2=smoothstep(330.,30.,D);
vec3 f1=texture2D(tC,pa/vec2(120.,170.)).rgb,f2=texture2D(tP,pr/47.).rgb,f3=texture2D(tP,pr.yx/11.).rgb,f4=texture2D(tC,pr/300.+.2).rgb;
vec2 r=(g1.rg-.5)*.8+(g2.rg-.5)*.9*(1.-n.y*.6)+(f1.rg-.5)*1.5+(f2.rg-.5)*1.7*perto+(f3.rg-.5)*1.3*pert2+(f4.rg-.5)*.9;
float cl=f1.b*.34+f2.b*.36*perto+f4.b*.30+.18*(1.-perto);
/* neve: assenta no plano e no alto, escorrega do íngreme, para nas saliências */
float s=n.y*1.95-1.50+(g4.b-.45)*.62+(g1.a-.45)*.42+(g2.a-.5)*.5+(w.y-200.)*.0011+(cl-.5)*.75+(f2.b-.5)*.5*perto;float neve=smoothstep(.04,.17,s);
vec3 sn=texture2D(tN,w.xz/36.).rgb;vec2 rn=(sn.rg-.5)*.8*perto+(g1.rg-.5)*.35+(f4.rg-.5)*.25;
vec2 rr=mix(r,rn,neve);vec3 m=normalize(vec3(n.x+rr.x,n.y,n.z+rr.y));
float mata=smoothstep(.62,.8,n.y)*smoothstep(${tarde ? '150.,40.' : '260.,90.'},w.y+(g4.b-.5)*130.)*(1.-neve*.75);
vec3 rocha=mix(vec3(.040,.041,.047),vec3(.27,.25,.232),smoothstep(.25,.85,cl));rocha*=.62+.62*g2.a;rocha=mix(rocha,rocha*vec3(1.25,1.0,.80),smoothstep(.5,.8,g4.a)*.6);
vec3 verde=mix(${tarde ? 'vec3(.014,.021,.018),vec3(.050,.056,.038)' : 'vec3(.012,.030,.014),vec3(.060,.092,.030)'},f2.b*.7+g1.b*.3)*(.5+.8*cl);
vec3 alb=mix(rocha,verde,mata);alb=mix(alb,vec3(.60,.63,.68)*(.80+.28*sn.b),neve);
alb=mix(alb,vec3(.06,.056,.052),smoothstep(6.,1.,w.y)*(1.-neve));
float so=L.b*L.b*(3.-2.*L.b),ao=L.a*(.62+.5*g2.a)*(.72+.42*cl);float nl=clamp(dot(m,l),0.,1.);
vec3 luz=${tarde ? "vec3(4.2,2.1,.95)*nl*so+vec3(.46,.42,.52)" : "vec3(4.1,3.7,3.1)*nl*so+vec3(.40,.56,.86)"}*(.5+.5*m.y)*ao+${tarde ? "vec3(.20,.12,.08)" : "vec3(.16,.13,.10)"}*max(dot(m,normalize(vec3(-l.x,.1,-l.z))),0.)*ao*.6;
vec3 c=alb*luz;vec3 hh=normalize(l+v);c+=${tarde ? "vec3(1.,.58,.28)" : "vec3(1.,.86,.66)"}*so*neve*pow(max(dot(m,hh),0.),30.)*.20+vec3(.5,.55,.65)*(1.-neve)*pow(max(dot(m,hh),0.),14.)*.09*so;
c=c/(c+.70)*1.42;c=pow(clamp(c,0.,1.),vec3(.4545));c=mix(c,c*c*(3.-2.*c),.42);
c=ar(c,w,v,D,l);
/* bruma que corre no fundo do vale */
float br=texture2D(tR,w.xz/1500.+vec2(t*.0011,0.)).b*.6+texture2D(tR,w.xz/520.-vec2(0.,t*.0019)).b*.4;br=smoothstep(.30,.66,br)*smoothstep(190.,30.,w.y)*smoothstep(120.,900.,D);
c=mix(c,horiz(-v,l)*1.02,br*${tarde ? '.55' : '.25'});
gl_FragColor=vec4(c,1.);}`,
    });
    /* pedaços com três níveis de detalhe no mesmo buffer; a saia tapa a emenda */
    const K = 8,
      SEG = 64,
      niveis = [1, 2, 4].map((p) => {
        const ix = [],
          L = SEG + 1;
        for (let j = 0; j < SEG; j += p)
          for (let i = 0; i < SEG; i += p) {
            const a = j * L + i,
              b = a + p,
              c = a + p * L,
              d = c + p;
            ix.push(a, c, b, b, c, d);
          }
        const S = L * L,
          borda = (idx, sIdx, gira) => {
            for (let i = 0; i < SEG; i += p) {
              const a = idx(i),
                b = idx(i + p),
                c = S + sIdx * L + i,
                d = c + p;
              gira ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d);
            }
          };
        borda((i) => i, 0, true);
        borda((i) => SEG * L + i, 1, false);
        borda((i) => i * L, 2, false);
        borda((i) => i * L + SEG, 3, true);
        return new T.BufferAttribute(new Uint16Array(ix), 1);
      }),
      pedacos = [];
    for (let pj = 0; pj < K; pj++)
      for (let pi = 0; pi < K; pi++) {
        const L = SEG + 1,
          p = new Float32Array((L * L + 4 * L) * 3),
          t = (2 * MEIO) / K,
          x0 = pi * t - MEIO,
          z0 = pj * t - MEIO;
        const poe = (k, i, j, desce) => {
          const x = x0 + (i / SEG) * t,
            z = z0 + (j / SEG) * t;
          p[k * 3] = x;
          p[k * 3 + 1] = altura(x, z) - desce;
          p[k * 3 + 2] = z;
        };
        for (let j = 0; j < L; j++) for (let i = 0; i < L; i++) poe(j * L + i, i, j, 0);
        for (let i = 0; i < L; i++) {
          poe(L * L + i, i, 0, 60);
          poe(L * L + L + i, i, SEG, 60);
          poe(L * L + 2 * L + i, 0, i, 60);
          poe(L * L + 3 * L + i, SEG, i, 60);
        }
        const geos = niveis.map((ix) => {
          const g = new T.BufferGeometry();
          g.setIndex(ix);
          return g;
        });
        const at = new T.BufferAttribute(p, 3);
        for (const g of geos) g.setAttribute("position", at);
        geos[0].computeBoundingSphere();
        geos[1].boundingSphere = geos[2].boundingSphere = geos[0].boundingSphere;
        const m = new T.Mesh(geos[0], matT);
        m.layers.enable(3);
        raiz.add(m);
        pedacos.push({ m, geos, x: x0 + t / 2, z: z0 + t / 2 });
      }
    /* serras distantes, só silhueta com neve, uma atrás da outra */
    for (let c = 0; c < 3; c++) {
      const R = 3900 + c * 850,
        A = 220,
        p = [],
        ix = [];
      for (let i = 0; i <= A; i++) {
        const a = (i / A) * Math.PI * 2,
          x = Math.cos(a) * R,
          z = Math.sin(a) * R,
          h = 120 + crista(Math.cos(a) * 3.2 + c * 9 + 5, Math.sin(a) * 3.2 + c * 4, 5) * (980 + c * 330);
        p.push(x, -120, z, x, h, z);
        if (i < A) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      }
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
      g.setIndex(ix);
      const m = new T.Mesh(
        g,
        new T.ShaderMaterial({
          side: T.DoubleSide,
          uniforms: { l: { value: LUZ }, tR: { value: texRocha }, k: { value: 0.84 + c * 0.06 } },
          vertexShader: "varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:
            "varying vec3 w;uniform vec3 l;uniform sampler2D tR;uniform float k;" +
            HOR +
            "void main(){vec3 v=normalize(w-cameraPosition);float a=atan(w.z,w.x)*9.;vec4 r=texture2D(tR,vec2(a*.35,w.y/900.)),q=texture2D(tR,vec2(a*1.3,w.y/260.));float n=smoothstep(.30,.75,r.a*.45+q.a*.55+(w.y-420.)*.0005);vec3 c=mix(vec3(.22,.25,.30),vec3(.72,.74,.76),n)*(.75+.5*r.r);float f=clamp(k+smoothstep(350.,0.,w.y)*.3,0.,1.);gl_FragColor=vec4(mix(c,horiz(v,l),f),1.);}",
        }),
      );
      m.renderOrder = -1;
      m.frustumCulled = false;
      raiz.add(m);
    }

    /* ---------- lago do vale ---------- */
    const lago = new T.Mesh(
      new T.PlaneGeometry(5400, 5400).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        uniforms: { l: { value: LUZ }, c: { value: ceuRT.texture }, tR: { value: texP }, h: { value: texAlt }, t: { value: 0 } },
        vertexShader: "varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "precision highp float;varying vec3 w;uniform vec3 l;uniform sampler2D c,tR,h;uniform float t;" +
          HOR +
          AR +
          EQ +
          `void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;
vec2 a=(texture2D(tR,w.xz/260.+t*vec2(.006,.004)).rg-.5)*.9+(texture2D(tR,w.zx/95.-t*vec2(.013,.009)).rg-.5)*.8+(texture2D(tR,w.xz/29.+t*vec2(-.03,.021)).rg-.5)*.7*smoothstep(1500.,100.,D);
vec3 n=normalize(vec3(a.x*.22,1.,a.y*.22));vec3 r=reflect(-v,n);r.y=abs(r.y)+.02;float f=.025+.975*pow(1.-max(dot(n,v),0.),4.2);
vec3 ceu=textureLod(c,eq(normalize(r)),1.5).rgb;vec3 fundo=${tarde ? "vec3(.075,.085,.095)" : "vec3(.020,.13,.17)"}*(1.+.6*a.x);
vec3 k=mix(fundo,ceu*.92,clamp(f+.06,0.,1.));k+=${tarde ? "vec3(1.,.62,.28)*2.4" : "vec3(1.,.90,.74)*1.3"}*pow(max(dot(normalize(r),l),0.),180.);
/* espuma na beira e cristas de onda */
float g=texture2D(h,w.xz/${(2 * MEIO).toFixed(1)}+.5).r*1100.-60.;float e=texture2D(tR,w.xz/40.+t*.01).b;k=mix(k,vec3(.86,.89,.90),smoothstep(-13.,1.,g+e*9.-4.+1.5*sin(t*.8+w.x*.03))*smoothstep(.45,.7,e)*.75);
k=mix(k,vec3(.80,.85,.88),smoothstep(.36,.52,a.x+a.y*.6)*.35*smoothstep(1300.,200.,D));
gl_FragColor=vec4(ar(k,w,v,D,l),1.);}`,
      }),
    );
    lago.position.y = 0;
    lago.layers.enable(3);
    raiz.add(lago);

    /* ---------- barragem e viaduto: obstáculos de concreto ---------- */
    const caixas = []; // {x,y,z, hx,hy,hz, cos, sen}
    const poeCaixa = (x, y, z, hx, hy, hz, a) => caixas.push({ x, y, z, hx, hy, hz, c: Math.cos(a), s: Math.sin(a) });
    const eixo = (z) => 420 * Math.sin(z / 720) + 130 * Math.sin(z / 310 + 1);
    const brechas = [],
      aneis = [];
    const rumo = (z) => Math.atan2(eixo(z + 30) - eixo(z - 30), 60);
    /* parede atravessada no vale com vãos: [centro, largura] */
    function parede(z0, alto, vaos, esp) {
      const a = rumo(z0),
        cx = eixo(z0),
        L = 430,
        co = Math.cos(a),
        se = Math.sin(a);
      let u = -L;
      const fecha = (v) => {
        if (v - u > 1) poeCaixa(cx + ((u + v) / 2) * co, alto / 2 - 20, z0 - ((u + v) / 2) * se, (v - u) / 2, alto / 2 + 20, esp, a);
      };
      for (const [c, w] of vaos) {
        fecha(c - w / 2);
        u = c + w / 2;
        const x = cx + c * co,
          z = z0 - c * se;
        if (w < 20) brechas.push({ x, y: Math.max(alto * 0.55, altura(x, z) + 40), z, nx: se, nz: co, larg: w, alt: alto * 0.9 });
      }
      fecha(L);
    }
    parede(-900, 190, [[-70, 15.5], [15, 92], [105, 15.5]], 9);
    parede(330, 170, [[-95, 15], [0, 84], [90, 15]], 9);
    /* torres gêmeas de antena, com a brecha no meio */
    for (const [z, d] of [[960, 50], [-330, -60]]) {
      const a = rumo(z) + 0.2,
        x = eixo(z) + d,
        h0 = altura(x, z),
        w = 15.5;
      for (const l of [-1, 1]) poeCaixa(x + l * (w / 2 + 11) * Math.cos(a), h0 + 65, z - l * (w / 2 + 11) * Math.sin(a), 11, 85, 11, a);
      brechas.push({ x, y: h0 + 90, z, nx: Math.sin(a), nz: Math.cos(a), larg: w, alt: 120 });
    }
    /* viaduto cruzando o vale */
    {
      const z = -1560,
        a = rumo(z),
        cx = eixo(z);
      poeCaixa(cx, 150, z, 460, 5, 11, a);
      for (const u of [-330, -190, -60, 60, 190, 330]) poeCaixa(cx + u * Math.cos(a), 60, z - u * Math.sin(a), 8, 88, 8, a);
    }
    const geoC = new T.BoxGeometry(2, 2, 2),
      matC = new T.ShaderMaterial({
        uniforms: { l: { value: LUZ }, tR: { value: texC } },
        vertexShader:
          "varying vec3 w,n,q;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(instanceMatrix)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));q=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));gl_Position=projectionMatrix*viewMatrix*p;}",
        fragmentShader:
          "precision highp float;varying vec3 w,n,q;uniform vec3 l;uniform sampler2D tR;" +
          HOR +
          AR +
          "void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec2 u=abs(n.y)>.6?q.xz:vec2(q.x+q.z,q.y);vec4 a=texture2D(tR,u/80.),b=texture2D(tR,vec2(u.x/36.,u.y/260.));b.a=b.b;float j=min(abs(fract(u.y/9.)-.5),abs(fract(u.x/14.)-.5));float k=smoothstep(.0,.03+D*.00008,j);vec3 c=mix(vec3(.10,.098,.094),vec3(.29,.28,.265),a.b*.6+b.b*.4)*(.6+.6*b.a)*mix(.62,1.,k)*mix(.45,1.,smoothstep(-20.,45.,w.y));float nl=max(dot(n,l),0.);c*=" + (tarde ? "vec3(3.2,1.6,.75)*nl+vec3(.34,.31,.38)" : "vec3(3.0,2.7,2.3)*nl+vec3(.32,.42,.58)") + "*(.6+.4*n.y);c=c/(c+.72)*1.42;c=pow(c,vec3(.4545));gl_FragColor=vec4(ar(c,w,v,D,l),1.);}",
      }),
      malhaC = new T.InstancedMesh(geoC, matC, caixas.length),
      O = new T.Object3D();
    caixas.forEach((b, i) => {
      O.position.set(b.x, b.y, b.z);
      O.rotation.set(0, Math.atan2(b.s, b.c), 0);
      O.scale.set(b.hx, b.hy, b.hz);
      O.updateMatrix();
      malhaC.setMatrixAt(i, O.matrix);
    });
    /* o navio é sólido, mas quem desenha é js/porta.js */
    const porto = { x: eixo(1950), z: 2010, yaw: 0 };
    poeCaixa(porto.x, 8, porto.z - 6, 38, 15, 162, 0);
    poeCaixa(porto.x + 34, 42, porto.z + 24, 6, 24, 18, 0);
    malhaC.frustumCulled = false;
    malhaC.layers.enable(3);
    raiz.add(malhaC);
    /* faixas acesas marcando as brechas */
    const marca = new T.InstancedMesh(geoC, new T.MeshBasicMaterial({ color: 0xff5a2a, toneMapped: false, fog: false }), brechas.length * 4);
    brechas.forEach((b, i) => {
      const a = Math.atan2(b.nx, b.nz);
      for (let k = 0; k < 4; k++) {
        const l = k & 1 ? 1 : -1,
          f = k & 2 ? 1 : -1;
        O.position.set(b.x + l * (b.larg / 2 + 0.9) * Math.cos(a) + f * b.nx * 12, b.y, b.z - l * (b.larg / 2 + 0.9) * Math.sin(a) + f * b.nz * 12);
        O.rotation.set(0, a, 0);
        O.scale.set(0.7, b.alt * 0.42, 0.7);
        O.updateMatrix();
        marca.setMatrixAt(i * 4 + k, O.matrix);
      }
    });
    marca.frustumCulled = false;
    raiz.add(marca);

    /* ---------- nuvens: cartões que olham pra câmera, somem perto da serra e perto de ti ---------- */
    const atlas = new T.TextureLoader().load("img/tufos.png");
    atlas.anisotropy = 4;
    const NU = 110,
      nuv = [];
    while (nuv.length < NU) {
      const a = sorte() * Math.PI * 2,
        r = Math.sqrt(sorte()) * 3000,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        h = altura(x, z),
        baixa = nuv.length < NU * (tarde ? 0.74 : 0.5);
      if (baixa && (h > 260 || h < -20)) continue;
      const t = baixa ? lerp(280, 600, sorte()) : lerp(420, 800, sorte());
      nuv.push({ x, z, y: baixa ? Math.max(h, 0) + lerp(70, 170, sorte()) : lerp(520, 860, sorte()), t, c: nuv.length % 4, v: sorte() < 0.5 ? -1 : 1 });
    }
    const gN = new T.InstancedBufferGeometry();
    gN.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    gN.setIndex([0, 1, 2, 0, 2, 3]);
    const nA = new T.InstancedBufferAttribute(new Float32Array(NU * 4), 4),
      nB = new T.InstancedBufferAttribute(new Float32Array(NU * 2), 2);
    gN.setAttribute("a", nA);
    gN.setAttribute("b", nB);
    gN.instanceCount = NU;
    const matN = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { t: { value: atlas }, h: { value: texAlt }, l: { value: LUZ } },
      vertexShader:
        "attribute vec4 a;attribute vec2 b;varying vec3 w;varying vec2 u;varying float p;void main(){vec3 dir=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),up=normalize(mix(vec3(0.,1.,0.),vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),.45));w=a.xyz+dir*position.x*a.w*b.y+up*position.y*a.w*.72;u=(position.xy*.5+.5+vec2(mod(b.x,2.),floor(b.x/2.)))*.5;p=distance(a.xyz,cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}",
      fragmentShader:
        "precision highp float;varying vec3 w;varying vec2 u;varying float p;uniform sampler2D t,h;uniform vec3 l;" +
        HOR +
        `void main(){vec4 q=texture2D(t,u);vec3 v=w-cameraPosition;float D=length(v);v/=D;float g=texture2D(h,w.xz/${(2 * MEIO).toFixed(1)}+.5).r*1100.-60.;
float a=q.a*smoothstep(-8.,75.,w.y-g)*smoothstep(70.,340.,D)*.92;if(a<.004)discard;float s=max(dot(v,l),0.);
vec3 c=mix(${tarde ? 'vec3(.40,.32,.36),vec3(1.,.80,.60)' : 'vec3(.46,.56,.70),vec3(.86,.88,.90)'},smoothstep(.08,.85,q.r));c=mix(c,${tarde ? 'vec3(1.,.70,.42)' : 'vec3(.95,.93,.90)'},pow(s,3.)*.5*(1.-q.a*.35));c=mix(c,horiz(v,l),1.-exp(-D*.00030));gl_FragColor=vec4(c,a);}`,
    });
    const nuvens = new T.Mesh(gN, matN);
    nuvens.frustumCulled = false;
    nuvens.renderOrder = 2;
    raiz.add(nuvens);
    function ordena(cam) {
      for (const n of nuv) n.d = (n.x - cam.x) ** 2 + (n.y - cam.y) ** 2 + (n.z - cam.z) ** 2;
      nuv.sort((a, b) => b.d - a.d);
      nuv.forEach((n, i) => {
        nA.setXYZW(i, n.x, n.y, n.z, n.t);
        nB.setXY(i, n.c, n.v);
      });
      nA.needsUpdate = nB.needsUpdate = true;
    }

    /* ---------- colisão ---------- */
    const bate = { nx: 0, ny: 1, nz: 0, prof: 0, tipo: "serra" };
    function colide(p, r) {
      const e = CEL * 0.8,
        h = altura(p.x, p.z), // água não segura ninguém: quem encosta, afunda
        gx = (altura(p.x + e, p.z) - altura(p.x - e, p.z)) / (2 * e),
        gz = (altura(p.x, p.z + e) - altura(p.x, p.z - e)) / (2 * e),
        l = 1 / Math.sqrt(1 + gx * gx + gz * gz);
      let achou = null,
        prof = r - (p.y - h) * l;
      if (prof > 0) {
        bate.nx = -gx * l;
        bate.ny = l;
        bate.nz = -gz * l;
        bate.prof = Math.min(prof, 60);
        bate.tipo = "serra";
        achou = bate;
      }
      for (const b of caixas) {
        const dx = p.x - b.x,
          dz = p.z - b.z,
          x = dx * b.c - dz * b.s,
          z = dx * b.s + dz * b.c,
          y = p.y - b.y,
          ax = Math.abs(x) - b.hx,
          ay = Math.abs(y) - b.hy,
          az = Math.abs(z) - b.hz;
        if (ax > r || ay > r || az > r) continue;
        let nx = 0,
          ny = 0,
          nz = 0,
          q;
        if (ax <= 0 && ay <= 0 && az <= 0) {
          if (ax >= ay && ax >= az) nx = x < 0 ? -1 : 1;
          else if (az >= ay) nz = z < 0 ? -1 : 1;
          else ny = y < 0 ? -1 : 1;
          q = r - Math.max(ax, ay, az);
        } else {
          nx = Math.max(ax, 0) * (x < 0 ? -1 : 1);
          ny = Math.max(ay, 0) * (y < 0 ? -1 : 1);
          nz = Math.max(az, 0) * (z < 0 ? -1 : 1);
          const d = Math.hypot(nx, ny, nz);
          if (d >= r) continue;
          nx /= d;
          ny /= d;
          nz /= d;
          q = r - d;
        }
        if (achou && achou.prof > q) continue;
        bate.nx = nx * b.c + nz * b.s;
        bate.nz = -nx * b.s + nz * b.c;
        bate.ny = ny;
        bate.prof = q;
        bate.tipo = "concreto";
        achou = bate;
      }
      return achou;
    }
    function bloqueia(a, b) {
      if (b.y < Math.max(altura(b.x, b.z), 0)) return true;
      if ((a.y + b.y) / 2 < altura((a.x + b.x) / 2, (a.z + b.z) / 2)) return true;
      for (const k of caixas) {
        const dx = a.x - k.x,
          dz = a.z - k.z,
          ex = b.x - k.x,
          ez = b.z - k.z;
        let t0 = 0,
          t1 = 1;
        const corta = (p, q, h) => {
          const d = q - p;
          if (Math.abs(d) < 1e-6) return Math.abs(p) <= h;
          let u = (-h - p) / d,
            v = (h - p) / d;
          if (u > v) [u, v] = [v, u];
          t0 = Math.max(t0, u);
          t1 = Math.min(t1, v);
          return t0 <= t1;
        };
        if (corta(dx * k.c - dz * k.s, ex * k.c - ez * k.s, k.hx) && corta(a.y - k.y, b.y - k.y, k.hy) && corta(dx * k.s + dz * k.c, ex * k.s + ez * k.c, k.hz)) return true;
      }
      return false;
    }

    /* ---------- rotas dos robôs ---------- */
    const livre = [];
    const limpa = (a, b, folga) => {
      const l = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z),
        n = Math.ceil(l / 25),
        p = { x: 0, y: 0, z: 0 };
      for (let i = 0; i <= n; i++) {
        p.x = lerp(a.x, b.x, i / n);
        p.y = lerp(a.y, b.y, i / n);
        p.z = lerp(a.z, b.z, i / n);
        if (colide(p, folga)) return false;
      }
      return true;
    };
    for (let z = -1900; z <= 1900; z += 190) livre.push({ x: eixo(z), z, y: 0 });
    for (let x = -1900; x <= 1900; x += 420) for (let z = -1900; z <= 1900; z += 420) if (Math.hypot(x, z) < 2000 && Math.abs(x - eixo(z)) > 260) livre.push({ x, z, y: 0 });
    for (const p of livre) {
      let h = 0;
      for (let a = 0; a < 6.2; a += 0.785) h = Math.max(h, altura(p.x + Math.cos(a) * 70, p.z + Math.sin(a) * 70), altura(p.x, p.z));
      p.y = h + 105;
      for (let k = 0; k < 12 && colide(p, 34); k++) p.y += 25;
      p.ligs = [];
    }
    for (let i = 0; i < livre.length; i++)
      for (let j = i + 1; j < livre.length; j++) {
        const a = livre[i],
          b = livre[j];
        if (Math.hypot(a.x - b.x, a.z - b.z) < 640 && Math.abs(a.y - b.y) < 330 && a.ligs.length < 9 && limpa(a, b, 24)) {
          a.ligs.push(j);
          b.ligs.push(i);
        }
      }
    const partidas = [0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2 + 0.5,
        x = Math.cos(a) * 1650,
        z = Math.sin(a) * 1650;
      let h = 0;
      for (let t = 0; t < 1; t += 0.04) h = Math.max(h, altura(x * (1 - t * 0.5), z * (1 - t * 0.5)));
      return { x, y: h + 90, z, yaw: Math.atan2(x, z) };
    });
    const itens = [-1500, -1100, -640, -130, 420, 1050, 1600].map((z, i) => ({ x: eixo(z), y: Math.max(altura(eixo(z), z), 0) + 48, z, tipo: ["missil", "turbo", "vida"][i % 3] }));
    for (const [x, z] of [[900, -500], [-950, 300], [700, 900], [-800, -1000]]) itens.push({ x, z, y: altura(x, z) + 45, tipo: itens.length % 2 ? "vida" : "missil" });
    for (const z of [-1250, -560, 640, 1240]) {
      const a = rumo(z),
        x = eixo(z);
      aneis.push({ x, y: Math.max(altura(x, z), 0) + 80, z, nx: Math.sin(a), ny: 0, nz: Math.cos(a), r: 38 });
    }

    /* ---------- vista de cima pro radar: curvas de nível em verde ---------- */
    const mini = document.createElement("canvas");
    mini.width = mini.height = 256;
    {
      const g = mini.getContext("2d"),
        im = g.createImageData(256, 256);
      for (let j = 0; j < 256; j++)
        for (let i = 0; i < 256; i++) {
          const x = (i / 128 - 1) * RAIO,
            z = (j / 128 - 1) * RAIO,
            h = altura(x, z),
            c = Math.floor(h / 80) !== Math.floor(altura(x + 14, z) / 80) || Math.floor(h / 80) !== Math.floor(altura(x, z + 14) / 80),
            k = (j * 256 + i) * 4,
            f = clamp(h / 650, 0, 1);
          im.data.set(h < 0 ? [20, 70, 90, 230] : c ? [110, 200, 140, 200] : [14 + f * 70, 34 + f * 78, 34 + f * 66, 225], k);
        }
      g.putImageData(im, 0, 0);
    }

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
      brechas,
      limites: { r: RAIO, teto: TETO },
      mini,
      porto,
      sol: LUZ,
      ceu: ceuRT.texture,
      get versaoCeu() {
        return refletiu;
      },
      raiz,
      foto: true,
      tarde: !!tarde,
      ativar(v) {
        raiz.visible = v;
      },
      atualizar(dt, tempo, cam) {
        ceu.position.copy(cam);
        lago.material.uniforms.t.value = matT.uniforms.t.value = tempo % 1000;
        if (quadro++ % 12 === 0) {
          ordena(cam);
          for (const p of pedacos) {
            const d = Math.hypot(p.x - cam.x, p.z - cam.z),
              g = p.geos[d < 950 ? 0 : d < 2000 ? 1 : 2];
            if (p.m.geometry !== g) p.m.geometry = g;
          }
        }
      },
    };
  },
};
