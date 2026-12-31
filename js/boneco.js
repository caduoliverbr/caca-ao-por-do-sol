/* Pilotos em pé, de corpo inteiro, com esqueleto e dança.
   Corpo, pele e cabelo: MakeHuman (CC0). Macacão e penteado da Neide: Elvaerwyn (CC-BY). Botas e boné: Mindfront (CC-BY 4.0).
   Óculos: punkduck (CC-BY 3.0). Gorro: Elvaerwyn (CC-BY). Montagem em dados/mh/monta.py. */
window.Boneco = (() => {
  const T = window.THREE,
    ESC = 0.1; // decímetros -> unidades do jogo
  const carrega = (id) =>
    window.BonecoDados?.[id]
      ? Promise.resolve()
      : new Promise((ok, ruim) => {
          const s = document.createElement("script");
          s.src = "js/p_" + id + ".js";
          s.onload = ok;
          s.onerror = () => (s.remove(), ruim(new Error("sem piloto")));
          document.head.append(s);
        });
  const buf = (b, C) => {
    const s = atob(b),
      u = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return new C(u.buffer);
  };
  const tex = {},
    foto = (n) => {
      if (tex[n]) return tex[n];
      const t = (tex[n] = new T.TextureLoader().load("img/p/" + n + ".webp"));
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    };
  const F = new Set(["bia", "neide", "luna", "nina"]),
    EXTRA = { tico: "punkduck_sport-sunglasses", capi: "mindfront_patrol_cap", parafuso: "punkduck_goggles", beto: "elvs_slouchy_beanie1" };

  /* macacão pintado pela posição do corpo: zíper, cinto, arreio, bolsos, distintivos, faixa lateral */
  const ESTAMPA = ["liso", "camuflado", "listras", "raios", "estrelas", "xadrez", "degrade"];
  function tecido(cor, det, H, J, est) {
    const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0 });
    m.userData.u = { uA: { value: new T.Color(cor) }, uB: { value: new T.Color(det) }, uE: { value: Math.max(0, ESTAMPA.indexOf(est)) } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, m.userData.u);
      s.uniforms.uH = { value: H };
      const v = (n, k) => J[n][k];
      s.uniforms.uP = { value: [new T.Vector2(v("coxaE", 1), v("coxaE", 2)), new T.Vector2(v("canelaE", 1), v("canelaE", 2)), new T.Vector2(v("peE", 1), v("peE", 2))] };
      s.uniforms.uO = { value: new T.Vector3(...J.bracoE) };
      s.uniforms.uW = { value: new T.Vector3(...J.maoE) };
      s.uniforms.uM = { value: [new T.Vector2(v("bracoE", 0), v("bracoE", 2)), new T.Vector2(v("anteE", 0), v("anteE", 2)), new T.Vector2(v("maoE", 0), v("maoE", 2))] };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vR,vM;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvR=position;vM=normal;");
      s.fragmentShader = s.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vR,vM;uniform vec3 uA,uB;uniform float uH,uE;uniform vec2 uP[3],uM[3];uniform vec3 uO,uW;
float eixo(vec2 a,vec2 b,vec2 c,float t){return (t-b.x)*sign(a.x-b.x)>0.?mix(b.y,a.y,(t-b.x)/(a.x-b.x)):mix(c.y,b.y,(t-c.x)/(b.x-c.x));}
float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float nz(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float cx(vec2 p,vec2 c,vec2 r){vec2 d=abs(p-c)-r;return max(d.x,d.y);}
vec3 estampa(vec3 p,vec3 a,vec3 b){if(uE<.5)return a;
if(uE<1.5){float n=nz(p*.62)+.35*nz(p*1.5+4.),m=nz(p*.55+9.)+.35*nz(p*1.6);vec3 c=mix(a,a*.42,smoothstep(.70,.73,n));return mix(c,mix(b,a,.35)*.75,smoothstep(.76,.79,m));}
if(uE<2.5)return mix(a,b,smoothstep(.0,.05,abs(fract((p.y+abs(p.x)*.55)*.34)-.5)-.24));
if(uE<3.5){float d=p.y*.42+1.5*abs(fract(p.x*.33+.25)-.5)+1.1*abs(fract(p.x*.79)-.5);float f=abs(fract(d*.5)-.5);return mix(b,a,smoothstep(.09,.12,f));}
if(uE<4.5){vec2 g=vec2(p.x+step(.5,fract(p.y*.25))*.95,p.y)/vec2(1.9,2.);vec2 q=fract(g)-.5;float w=atan(q.x,q.y),k=length(q)*(1.+.42*cos(w*5.));return mix(b,a,smoothstep(.20,.23,k));}
if(uE<5.5){vec2 g=floor(vec2(p.x+p.z*.7,p.y)*.78);return mix(a,b,mod(g.x+g.y,2.));}
return mix(b,a,smoothstep(.12,.86,p.y/uH));}`,
        )
        .replace(
          "#include <map_fragment>",
          `vec3 q=vR;float y=q.y/uH,ax=abs(q.x);vec3 n0=normalize(vM);vec3 c=estampa(q,uA,uB);float asp=0.;
vec3 om=vec3(ax,q.y,q.z)-uO,ma=uW-uO;float kb=dot(om,ma)/dot(ma,ma);bool br=kb>.10&&length(om-ma*clamp(kb,0.,1.))<1.35&&y>.42,pn=!br&&y<.50;float fr=step(.0,q.z-.0);
/* faixa lateral da perna e do braço */
float lado=n0.x*sign(q.x);if(pn||(!br&&y<.56)){float zc=eixo(uP[0],uP[1],uP[2],q.y)+.05,d=abs(q.z-zc),s=smoothstep(.30,.27,d)*step(.05,lado);c=mix(c,uB,s);c*=1.-.4*smoothstep(.04,.0,abs(d-.29))*step(.05,lado);}
if(br){float d=abs(q.z-eixo(uM[0],uM[1],uM[2],ax)),s=smoothstep(.22,.19,d)*step(.1,n0.y);c=mix(c,uB,s);c*=1.-.4*smoothstep(.04,.0,abs(d-.21))*step(.1,n0.y);}
/* ombro reforçado */
if(!pn&&y>.80)c=mix(c,c*.62,.85*smoothstep(.80,.803,y));
float cost=1.;
if(!br&&y>.46){
 float zi=smoothstep(.13,.10,ax)*fr;c=mix(c,vec3(.10),zi);float de=smoothstep(.055,.035,ax)*fr;c=mix(c,vec3(.55,.52,.46)*(.6+.4*step(.5,fract(q.y*7.))),de);asp+=de*.6;
 /* arreio de paraquedas */
 float al=smoothstep(.20,.17,abs(ax-1.02))*step(y,.835),pe=smoothstep(.19,.16,abs(q.y-uH*.735));float ar=max(al*step(.60,y),pe);ar*=1.-zi;c=mix(c,vec3(.085,.095,.075),ar);c=mix(c,vec3(.17,.18,.14),ar*smoothstep(.13,.15,abs(ax-1.02))*al*step(.60,y)*.8);
 float fv=smoothstep(.02,-.02,cx(vec2(ax,q.y),vec2(1.02,uH*.735),vec2(.26,.24)));c=mix(c,vec3(.45,.45,.43),fv);asp+=fv*.7;
 /* cinto */
 float ci=smoothstep(.24,.21,abs(q.y-uH*.598));c=mix(c,vec3(.075,.08,.07),ci);float fi=smoothstep(.02,-.02,cx(vec2(q.x,q.y),vec2(0.,uH*.598),vec2(.34,.20)))*fr;c=mix(c,vec3(.42,.40,.36),fi);asp+=fi*.7;
 /* plaqueta do nome e asinha dourada */
 float pl=smoothstep(.02,-.02,cx(q.xy,vec2(1.62,uH*.775),vec2(.42,.15)))*fr;c=mix(c,vec3(.05,.05,.055),pl);c=mix(c,vec3(.85,.83,.75),pl*step(.35,h3(floor(vec3(q.x*16.,q.y*11.,1.))))*step(abs(q.y-uH*.775),.07)*step(abs(q.x-1.62),.32));
 vec2 a=q.xy-vec2(-1.62,uH*.778);float as=smoothstep(.02,-.02,max(abs(a.y)-.10*(1.-abs(a.x)*1.5)-.02,abs(a.x)-.5))*fr;c=mix(c,vec3(.80,.58,.18),as);asp+=as*.6;
 /* bolsos do peito */
 float bo=cx(vec2(ax,q.y),vec2(1.62,uH*.685),vec2(.44,.44));c*=1.-.45*smoothstep(.05,.0,abs(bo))*fr;c*=1.-.25*smoothstep(.04,.0,abs(q.y-uH*.685-.26))*step(bo,0.)*fr;
}
/* bolso da coxa e joelheira */
if(pn){float cxx=ax-1.05;float bo=cx(vec2(cxx+.1,q.y),vec2(0.,uH*.385),vec2(.62,.72));c*=1.-.45*smoothstep(.055,.0,abs(bo))*fr;c*=1.-.3*smoothstep(.04,.0,abs(q.y-uH*.385-.42))*step(bo,0.)*fr;float mp=smoothstep(.02,-.02,cx(vec2(cxx+.1,q.y),vec2(0.,uH*.385-.1),vec2(.42,.36)))*fr*step(0.,q.x);c=mix(c,vec3(.62,.60,.52)*(.8+.3*nz(q*4.)),mp*.85);
 float jo=cx(vec2(cxx,q.y),vec2(-.05,uH*.275),vec2(.62,.62));c=mix(c,uA*.55,smoothstep(.02,-.02,jo)*fr);}
/* distintivo no braço: cocar verde, amarelo e azul */
if(br&&kb<.42){vec2 a=vec2(q.z-uO.z-.05,(kb-.22)*length(ma));float r=length(a),f=step(.25,n0.x*sign(q.x));c=mix(c,vec3(.02,.27,.10),smoothstep(.47,.44,r)*f);c=mix(c,vec3(.95,.70,.05),smoothstep(.02,-.02,abs(a.x)+abs(a.y)-.37)*f);c=mix(c,vec3(.03,.08,.35),smoothstep(.17,.145,r)*f);}
float fi=nz(q*vec3(3.,1.6,3.)),mi=nz(q*24.);c*=.80+.30*fi+.10*mi;c*=.75+.25*smoothstep(-.6,.3,n0.y+.4);
diffuseColor.rgb=c;`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(roughness,.32,clamp(asp,0.,1.));")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor=clamp(asp,0.,1.)*.7;")
        .replace("#include <normal_fragment_maps>", "{float e=.05;vec3 p=vR*vec3(2.6,1.9,2.6);float a=nz(p)+.35*nz(p*2.7),bx=nz(p+vec3(e,0,0)*3.)+.35*nz(p*2.7+vec3(e,0,0)*6.),by=nz(p+vec3(0,e,0)*3.)+.35*nz(p*2.7+vec3(0,e,0)*6.);normal=normalize(normal+vec3(a-bx,a-by,0.)*1.6);}");
    };
    return m;
  }
  const pele = (id) => {
    const m = new T.MeshStandardMaterial({ map: foto("pele_" + id), roughness: 0.56 });
    /* luz que atravessa a pele: borda quente */
    m.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float bo=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),2.6);outgoingLight+=diffuseColor.rgb*vec3(1.,.42,.26)*bo*.34;\n#include <opaque_fragment>");
    };
    return m;
  };

  /* ---------- danças: posições por batida; os pés ficam no chão por conta (IK) ---------- */
  const S = Math.sin,
    C = Math.cos,
    PI = Math.PI,
    lim = (v, a, b) => Math.min(Math.max(v, a), b),
    mix = (a, b, t) => a + (b - a) * t,
    ch = (x) => x * x * (3 - 2 * x),
    pulo = (b) => Math.abs(S(b * PI)),
    /* passa de pose em pose em tempo de batida, com parada seca no fim */
    seq = (b, L, dur = 0.55) => {
      const i = Math.floor(b),
        k = ch(lim((b - i) / dur, 0, 1)),
        A = L[(((i - 1) % L.length) + L.length) % L.length],
        B = L[((i % L.length) + L.length) % L.length];
      return A.map((v, j) => mix(v, B[j], k));
    };
  /* cada dança devolve: q quadril [x,y,z,ry,rz,rx], t tronco [rx,ry,rz], c cabeça [rx,ry,rz], e/d braço esq/dir [dir. do braço, dir. do antebraço], pe/pd pés [x,y,z,giro] */
  const DANCAS = {
    passinho(b) {
      const r = b * 2,
        s = S(r * PI),
        c = C(r * PI),
        g = Math.floor(b / 8) & 1;
      return { q: [s * 0.5, -0.75 - 0.35 * pulo(r), 0, s * 0.35, s * 0.1, 0.1], t: [0.12, -s * 0.4, -s * 0.1], c: [-0.05 + 0.1 * pulo(r), s * 0.25, 0], e: [[0.75, -0.55 + 0.3 * s, 0.35 * c], [-0.3 + 0.5 * s, 0.35, 0.9]], d: [[-0.75, -0.55 - 0.3 * s, -0.35 * c], [0.3 + 0.5 * s, 0.35, 0.9]], pe: [1.3 + (g ? 0.9 * s : 0.3 * c), Math.max(0, c) * 0.7, 0.9 * s, 0.5 + 0.5 * s], pd: [-1.3 + (g ? 0.9 * s : -0.3 * c), Math.max(0, -c) * 0.7, -0.9 * s, -0.5 + 0.5 * s] };
    },
    samba(b) {
      const r = b * 2,
        s = S(r * PI),
        c = C(r * PI),
        m = S(b * PI * 0.5);
      return { q: [s * 0.45, -0.55 - 0.25 * Math.abs(c), 0.1 * c, -s * 0.45, s * 0.2, 0.04], t: [-0.04, s * 0.5, -s * 0.22], c: [0, m * 0.35, -s * 0.08], e: [[0.9, -0.05 + 0.25 * s, 0.25], [0.35, 0.75 + 0.2 * c, 0.4]], d: [[-0.9, -0.05 - 0.25 * s, 0.25], [-0.35, 0.75 - 0.2 * c, 0.4]], pe: [0.95, Math.max(0, s) * 0.5, 0.75 * c, 0.35], pd: [-0.95, Math.max(0, -s) * 0.5, -0.75 * c, -0.35] };
    },
    disco(b) {
      const p = seq(b, [[0.62, 0.95, 0.35, 0.3, -0.7, 0.55], [-0.55, 0.35, 0.65, -0.3, -0.8, 0.3]], 0.5),
        k = p[0] > 0 ? 1 : -1,
        s = S(b * PI);
      return { q: [-p[0] * 0.8, -0.45 - 0.3 * pulo(b), 0, p[0] * 0.3, -p[0] * 0.18, 0], t: [0, p[0] * 0.35, p[0] * 0.18], c: [-0.12, p[0] * 0.7, 0], e: [[0.85, -0.5, 0.1], [-0.55, -0.35, 0.65]], d: [[mix(-0.75, 0.35, (p[0] + 0.55) / 1.17) * -1 * 0 + (p[0] > 0 ? -0.55 : 0.1), mix(-0.75, 0.85, (p[0] + 0.55) / 1.17), 0.35], [mix(0.75, -0.6, (p[0] + 0.55) / 1.17), mix(-0.75, 0.95, (p[0] + 0.55) / 1.17), 0.25]], pe: [1.5, 0, 0.2 + 0 * s * k, 0.35], pd: [-1.5, 0.35 * lim(-p[0], 0, 1) * 0, 0.3, -0.35] };
    },
    teto(b) {
      const u = pulo(b),
        s = S(b * PI * 0.5);
      return { q: [s * 0.7, -0.7 * u - 0.15, 0, s * 0.2, s * 0.12, 0], t: [0.05, 0, -s * 0.12], c: [-0.1 + 0.15 * u, s * 0.3, s * 0.1], e: [[0.8, 0.15 + 0.35 * (1 - u), 0.3], [0.05, 1, 0.1]], d: [[-0.8, 0.15 + 0.35 * (1 - u), 0.3], [-0.05, 1, 0.1]], pe: [1.25, Math.max(0, s) * 0.45, 0.1, 0.3], pd: [-1.25, Math.max(0, -s) * 0.45, 0.1, -0.3] };
    },
    robo(b) {
      const p = seq(b, [[0, 0, 0.98, 0, -0.98, 0.5], [0.9, 0.35, 0, 1, -0.98, 0], [0.9, -0.35, 0, 1, 0, 1], [0, 0, 0.98, 0, 0, -1], [-0.9, -0.3, -0.98, 0, 0, 1], [-0.9, 0.3, -0.2, 0.9, 0.98, 0]], 0.22);
      return { q: [0, -0.2, 0, p[0] * 0.25, 0, 0], t: [0, p[0] * 0.75, p[1] * 0.2], c: [0, -p[0] * 0.6, p[1] * 0.5], e: [[1, 0, 0.05], [0.04, p[3] - 0.0, 0.35 + Math.abs(p[2]) * 0.6]], d: [[-1, 0, 0.05], [-0.04, p[5], 0.35 + Math.abs(p[4]) * 0.5]], pe: [1.1, 0, 0.1, 0.25], pd: [-1.1, 0, 0.1, -0.25] };
    },
    onda(b) {
      const f = (o) => S(b * PI * 0.5 + o),
        s = S(b * PI),
        s2 = S(b * PI * 0.5);
      return { q: [s2 * 0.8, -0.5 - 0.25 * pulo(b), 0, s2 * 0.35, s * 0.12, 0], t: [0.04 * s, s2 * 0.3, -s2 * 0.15], c: [0, s2 * 0.45, s2 * 0.12], e: [[0.95, 0.28 * f(0), 0.12], [0.9, 0.7 * f(-0.9), 0.15]], d: [[-0.95, 0.28 * f(-2.8), 0.12], [-0.9, 0.7 * f(-1.9), 0.15]], pe: [1.35, 0, 0.1, 0.35], pd: [-1.35, 0, 0.1, -0.35] };
    },
    balanco(b) {
      const s = S(b * PI),
        l = S(b * PI * 0.5),
        u = pulo(b);
      return { q: [l * 1.1, -0.55 - 0.4 * u, 0, l * 0.3, -l * 0.1, 0.08], t: [0.12 + 0.1 * u, -l * 0.25, l * 0.16], c: [0.22 * u - 0.05, l * 0.2, l * 0.1], e: [[0.55, -0.85, 0.15 + 0.35 * s], [-0.35, 0.15 + 0.25 * u, 0.95]], d: [[-0.55, -0.85, 0.15 - 0.35 * s], [0.35, 0.15 + 0.25 * u, 0.95]], pe: [1.35 + Math.min(l, 0) * 0.7, Math.max(0, -l * 1.4 - 0.3) * 0.5, 0.15, 0.4], pd: [-1.35 + Math.max(l, 0) * 0.7, Math.max(0, l * 1.4 - 0.3) * 0.5, 0.15, -0.4] };
    },
    floss(b) {
      const r = b * 2,
        s = S(r * PI * 0.5),
        f = C(r * PI) > 0 ? 1 : 1,
        z = C(r * PI * 0.5 * 0.5 + 0.7) > 0 ? 0.42 : -0.42;
      return { q: [-s * 0.95, -0.35, 0, s * 0.12, s * 0.2, 0], t: [0, -s * 0.08, -s * 0.26], c: [0, 0, s * 0.1], e: [[0.32 + s * 0.62, -0.85, z * f], [0.25 + s * 0.75, -0.8, z * 1.1]], d: [[-0.32 + s * 0.62, -0.85, -z * 0.4 + 0.2], [-0.25 + s * 0.75, -0.8, z]], pe: [1.15, 0, 0.05, 0.2], pd: [-1.15, 0, 0.05, -0.2] };
    },
  };
  const QUAL = { bia: "samba", tico: "disco", neide: "teto", capi: "balanco", parafuso: "robo", luna: "onda", beto: "passinho", nina: "floss" },
    BPM = { bia: 124, tico: 112, neide: 108, capi: 92, parafuso: 104, luna: 100, beto: 118, nina: 116 };

  function criar(id, cores, luz = 0) {
    const D = window.BonecoDados[id],
      g = new T.BufferGeometry(),
      p16 = buf(D.p, Int16Array),
      pos = new Float32Array(p16.length),
      u16 = buf(D.u, Int16Array),
      uv = new Float32Array(u16.length);
    for (let i = 0; i < pos.length; i++) pos[i] = p16[i] / 1500;
    for (let i = 0; i < uv.length; i++) uv[i] = u16[i] / 16000;
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("normal", new T.BufferAttribute(buf(D.n, Int8Array), 3, true));
    g.setAttribute("uv", new T.BufferAttribute(uv, 2));
    g.setAttribute("skinIndex", new T.BufferAttribute(buf(D.j, Uint8Array), 4));
    g.setAttribute("skinWeight", new T.BufferAttribute(buf(D.w, Uint8Array), 4, true));
    g.setIndex(new T.BufferAttribute(buf(D.i, Uint16Array), 1));
    let H = 0;
    for (let i = 1; i < pos.length; i += 3) H = Math.max(H, pos[i]);
    const s = F.has(id) ? "f" : "m",
      pelo = (n, o = {}) => new T.MeshStandardMaterial({ map: foto(n), alphaTest: 0.38, side: T.DoubleSide, roughness: 0.5, ...o }),
      MATS = {
        pele: () => pele(id),
        traje: () => tecido(cores.traje, cores.det, H, Object.fromEntries(D.o.map((o) => [o[0], o[2]])), cores.estampa),
        bota: () => new T.MeshStandardMaterial({ color: 0x17130f, roughness: 0.42 }),
        luva: () => new T.MeshStandardMaterial({ color: 0x24261f, roughness: 0.62 }),
        sobr: () => pelo("sobr_" + s, { transparent: true, alphaTest: 0.05, depthWrite: false, color: id === "neide" ? 0x9a8890 : 0x3a2a20, polygonOffset: true, polygonOffsetFactor: -2 }),
        cilio: () => pelo("cilio", { transparent: true, alphaTest: 0.05, depthWrite: false, color: 0x120c0a }),
        cabelo: () => pelo("cab_" + id, { alphaTest: 0.42 }),
        extra: () => new T.MeshStandardMaterial({ map: foto(EXTRA[id]), roughness: id === "tico" ? 0.12 : 0.7, metalness: id === "tico" ? 0.4 : 0, side: T.DoubleSide, alphaTest: 0.2, ...(id === "beto" ? { color: 0x5c8fe0 } : {}), ...(id === "capi" ? { color: new T.Color(cores.traje).lerp(new T.Color("#fff"), 0.25) } : {}) }),
        olho: () => new T.MeshStandardMaterial({ map: foto("olho"), roughness: 0.08 }),
      },
      mats = [];
    D.g.forEach(([m, a, n], i) => {
      g.addGroup(a, n, i);
      mats.push(MATS[m]());
    });
    /* no céu, contra o sol, a roupa ficava preta: luz de preenchimento na cor de cada material */
    if (luz)
      for (const m of mats) {
        const antes = m.onBeforeCompile,
          chave = antes.toString() + luz;
        m.onBeforeCompile = (s, r) => {
          antes.call(m, s, r);
          s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*" + luz.toFixed(2) + ";");
        };
        m.customProgramCacheKey = () => chave;
      }
    /* tamanho e centro da cabeça, pro capacete */
    const iC = D.o.findIndex((x) => x[0] === "cabeca"),
      J8 = g.attributes.skinIndex,
      W8 = g.attributes.skinWeight,
      cx = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9],
      gp = D.g.find((x) => x[0] === "pele"),
      ix = g.index.array;
    for (let i = gp[1]; i < gp[1] + gp[2]; i++) {
      const v = ix[i];
      if (J8.getX(v) !== iC || W8.getX(v) < 0.8) continue;
      for (let e = 0; e < 3; e++) {
        cx[e] = Math.min(cx[e], pos[v * 3 + e]);
        cx[e + 3] = Math.max(cx[e + 3], pos[v * 3 + e]);
      }
    }
    const ossos = {},
      rest = {},
      lista = D.o.map(([n, pai, q]) => {
        const b = new T.Bone();
        rest[n] = new T.Vector3(...q);
        b.position.copy(rest[n]);
        if (pai) {
          b.position.sub(rest[pai]);
          ossos[pai].add(b);
        }
        return (ossos[n] = b);
      });
    const malha = new T.SkinnedMesh(g, mats);
    malha.add(ossos.quadril);
    malha.updateMatrixWorld(true);
    malha.bind(new T.Skeleton(lista));
    malha.frustumCulled = false;
    malha.castShadow = true;
    const G = new T.Group();
    G.add(malha);
    malha.scale.setScalar(ESC);
    const dir = (a, b) => rest[b].clone().sub(rest[a]),
      R = {};
    for (const l of "ED") {
      R["braco" + l] = dir("braco" + l, "ante" + l).normalize();
      R["ante" + l] = dir("ante" + l, "mao" + l).normalize();
      R["coxa" + l] = dir("coxa" + l, "canela" + l);
      R["canela" + l] = dir("canela" + l, "pe" + l);
    }
    const v1 = new T.Vector3(),
      v2 = new T.Vector3(),
      v3 = new T.Vector3(),
      q1 = new T.Quaternion(),
      q2 = new T.Quaternion(),
      q3 = new T.Quaternion(),
      e1 = new T.Euler();
    const danca = DANCAS[QUAL[id]],
      bpm = BPM[id];
    const tornoz = rest.peE.y;
    let t = 0;
    function pose(P) {
      const Q = ossos.quadril;
      Q.position.copy(rest.quadril).add(v1.set(P.q[0], P.q[1], P.q[2]));
      Q.rotation.set(P.q[5], P.q[3], P.q[4]);
      for (const [n, k] of [["lombar", 0.45], ["torax", 0.55]]) ossos[n].rotation.set(P.t[0] * k, P.t[1] * k, P.t[2] * k);
      ossos.pescoco.rotation.set(P.c[0] * 0.4 - P.t[0] * 0.5, P.c[1] * 0.4, P.c[2] * 0.4 - P.t[2] * 0.4);
      ossos.cabeca.rotation.set(P.c[0] * 0.6, P.c[1] * 0.6, P.c[2] * 0.6);
      for (const [l, B] of [["E", P.e], ["D", P.d]]) {
        /* braço e antebraço por direção, no espaço do tórax; a clavícula sobe junto com o braço */
        const s = l === "E" ? 1 : -1;
        v1.set(...B[0]).normalize();
        const sobe = lim(v1.y + 0.2, 0, 1) * 0.35;
        ossos["clav" + l].rotation.set(0, 0, s * sobe);
        q3.copy(ossos["clav" + l].quaternion).invert();
        q1.setFromUnitVectors(R["braco" + l], v1);
        ossos["braco" + l].quaternion.copy(q3).multiply(q1);
        v2.set(...B[1]).normalize();
        q2.setFromUnitVectors(R["ante" + l], v2);
        ossos["ante" + l].quaternion.copy(q1).invert().multiply(q2);
      }
      Q.updateMatrix();
      q3.copy(Q.quaternion).invert();
      for (const [l, A] of [["E", P.pe], ["D", P.pd]]) {
        const cx = ossos["coxa" + l],
          a = R["coxa" + l].length(),
          b = R["canela" + l].length();
        /* alvo do tornozelo no espaço do quadril */
        v1.set(A[0], tornoz + A[1], rest["pe" + l].z + A[2]).sub(Q.position).applyQuaternion(q3).sub(cx.position);
        const d = Math.min(v1.length(), (a + b) * 0.999);
        v1.normalize();
        const cosA = lim((a * a + d * d - b * b) / (2 * a * d), -1, 1),
          ang = Math.acos(cosA);
        /* joelho pra frente e um pouco pra fora */
        v2.set(Math.sin(A[3]) * 0.8, 0, 1).applyQuaternion(q3);
        v2.addScaledVector(v1, -v2.dot(v1)).normalize();
        v3.copy(v1).multiplyScalar(Math.cos(ang)).addScaledVector(v2, Math.sin(ang)); // direção da coxa
        q1.setFromUnitVectors(v2.copy(R["coxa" + l]).normalize(), v3);
        cx.quaternion.copy(q1);
        v2.copy(v1).multiplyScalar(d).addScaledVector(v3, -a).normalize(); // direção da canela
        q2.setFromUnitVectors(v3.copy(R["canela" + l]).normalize(), v2);
        ossos["canela" + l].quaternion.copy(q1).invert().multiply(q2);
        /* pé de chapa no chão; na ponta quando sobe */
        q1.setFromEuler(e1.set(lim(A[1] * 0.9, 0, 0.7), A[3], 0, "YXZ"));
        ossos["pe" + l].quaternion.copy(q2).invert().multiply(q3).multiply(q1);
        ossos["ponta" + l].rotation.x = -lim(A[1] * 0.9, 0, 0.5);
      }
    }
    let elmo = null;
    const centro = new T.Vector3((cx[0] + cx[3]) / 2, (cx[1] + cx[4]) / 2, (cx[2] + cx[5]) / 2).sub(rest.cabeca),
      raio = (cx[4] - cx[1]) / 2;
    return {
      centro,
      /* capacete de piloto com visor espelhado e máscara, no lugar do cabelo e do chapéu */
      capacete(liga) {
        D.g.forEach(([m], i) => (m === "cabelo" || m === "extra" || m === "sobr" || m === "cilio") && (mats[i].visible = !liga));
        if (elmo) return void (elmo.visible = liga);
        if (!liga) return;
        const cv = document.createElement("canvas");
        cv.width = cv.height = 128;
        const k = cv.getContext("2d"),
          gr = k.createLinearGradient(0, 0, 0, 128);
        for (const [p, c] of [[0, "#a9bcc1"], [0.14, "#566a71"], [0.3, "#1b272c"], [0.46, "#070a0c"], [0.7, "#0b1013"], [0.86, "#39433f"], [1, "#20282a"]]) gr.addColorStop(p, c);
        k.fillStyle = gr;
        k.fillRect(0, 0, 128, 128);
        k.fillStyle = "#f4fbfb";
        k.filter = "blur(3px)";
        k.beginPath();
        k.ellipse(40, 26, 13, 4.5, -0.55, 0, 7);
        k.fill();
        const tx = new T.CanvasTexture(cv);
        tx.colorSpace = T.SRGBColorSpace;
        const st = (color, roughness, metalness = 0) => new T.MeshStandardMaterial({ color, roughness, metalness }),
          mv = new T.MeshMatcapMaterial({ matcap: tx }),
          mc = st(0x8d979b, 0.42, 0.1),
          mt = st(cores.traje, 0.45),
          mp = st(0x16191b, 0.6),
          r = raio * 1.17,
          poe = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
            const o = new T.Mesh(geo, m);
            o.position.set(x, y, z);
            o.scale.set(sx, sy, sz);
            o.layers.enable(4);
            o.castShadow = true;
            elmo.add(o);
            mats.push(m);
            return o;
          },
          PI = Math.PI;
        elmo = new T.Group();
        elmo.position.copy(centro);
        /* casco: aberto na cara */
        poe(new T.SphereGeometry(r, 36, 26, PI * 0.5 + 1.02, PI * 2 - 2.04, 0, PI * 0.8), mc, 0, r * 0.1, -r * 0.05, 0.95, 1.04, 1.1);
        poe(new T.SphereGeometry(r, 36, 14, 0, PI * 2, 0, PI * 0.34), mc, 0, r * 0.1, -r * 0.05, 0.952, 1.042, 1.102);
        for (const x of [-0.09, 0.09]) poe(new T.TorusGeometry(r * 1.06, r * 0.035, 6, 40, PI * 1.02), mt, x * r, r * 0.1, -r * 0.05, 1, 1, 1).rotation.set(0, PI / 2, 0);
        /* visor */
        poe(new T.SphereGeometry(r * 1.06, 36, 20, PI * 0.5 - 1.12, 2.24, PI * 0.27, PI * 0.36), mv, 0, r * 0.1, -r * 0.03, 0.95, 1.02, 1.1);
        poe(new T.TorusGeometry(r * 0.72, r * 0.05, 6, 30, 2.3), mp, 0, r * 0.73, r * 0.03, 1, 1.12, 1).rotation.set(PI / 2, 0, PI / 2 - 1.15 - PI / 2 + 0);
        /* máscara, mangueira e fones */
        poe(new T.SphereGeometry(r * 0.42, 20, 14), mp, 0, -r * 0.52, r * 0.78, 1, 0.95, 0.95);
        poe(new T.CylinderGeometry(r * 0.17, r * 0.2, r * 0.3, 14), mp, 0, -r * 0.62, r * 1.16).rotation.x = PI / 2 - 0.35;
        poe(new T.CylinderGeometry(r * 0.11, r * 0.11, r * 0.05, 14), st(0x9aa3a6, 0.3, 0.6), 0, -r * 0.57, r * 1.32).rotation.x = PI / 2 - 0.35;
        const tu = new T.TubeGeometry(new T.CatmullRomCurve3([[0, -0.72, 1.12], [0.15, -1.15, 1.2], [0.45, -1.6, 0.95], [0.6, -2.1, 0.6]].map((p) => new T.Vector3(...p).multiplyScalar(r))), 26, r * 0.12, 10);
        poe(tu, mp, 0, 0, 0);
        for (const l of [-1, 1]) {
          poe(new T.CylinderGeometry(r * 0.34, r * 0.38, r * 0.16, 18), mp, l * r * 0.93, -r * 0.05, 0).rotation.z = PI / 2;
          const al = poe(new T.BoxGeometry(r * 0.06, r * 0.13, r * 0.95), mp, l * r * 0.7, -r * 0.4, r * 0.42);
          al.rotation.y = l * 0.55;
        }
        poe(new T.BoxGeometry(r * 0.4, r * 0.2, r * 0.16), mp, 0, r * 1.0, r * 0.62).rotation.x = -0.65;
        ossos.cabeca.add(elmo);
      },
      veste(c) {
        for (const m of mats) {
          const u = m.userData.u;
          if (!u) continue;
          u.uA.value.set(c.traje);
          u.uB.value.set(c.det);
          u.uE.value = Math.max(0, ESTAMPA.indexOf(c.estampa));
        }
      },
      g: G,
      H: H * ESC,
      ossos,
      atualizar(dt, parado) {
        t += dt;
        if (parado?.q) return pose(parado);
        const b = parado ? 0.25 : (t * bpm) / 60 / 2;
        pose(parado === "foto" ? { q: [0, -0.05, 0, 0, 0, 0], t: [0, 0, 0], c: [0, 0, 0], e: [[0.35, -0.93, 0.05], [0.2, -0.95, 0.2]], d: [[-0.35, -0.93, 0.05], [-0.2, -0.95, 0.2]], pe: [1, 0, 0, 0.15], pd: [-1, 0, 0, -0.15] } : danca(b));
      },
      libera() {
        G.removeFromParent();
        g.dispose();
        for (const m of mats) m.dispose();
      },
    };
  }
  return { carrega, criar, DANCAS, QUAL };
})();
