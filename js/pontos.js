/* Pontos turísticos: modelos feitos peça por peça (dados/pt/*.js), com a sombra dos cantos e do sol já calculada.
   Aqui só descompacta, coloca no lugar de verdade (latitude, longitude) e veste de pedra, cobre, vidro, ferro... */
window.PontosTuristicos = (nome, { T, raiz, geo, altura, uL, uT, uR, ceu, HOR, AR, TOM, LZ }) => {
  const K = 0.95, // unidades do jogo por metro: um pouco maior que as ruas, pra aparecer de cima
    caixas = [],
    pontos = [],
    malhas = [];
  const mat = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { l: uL, c: { value: ceu }, t: uT, tR: uR },
    vertexShader: `attribute vec4 k;attribute vec3 n;varying vec3 w,p,no;varying vec3 co;varying float ti,ao,so,li;uniform float es;
void main(){p=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;li=n.x<-.995?0.:1.;vec3 m=vec3(n.x,1.-abs(n.x)-abs(n.y),n.y);if(m.y<0.){vec2 a=(1.-abs(m.zx))*vec2(m.x<0.?-1.:1.,m.z<0.?-1.:1.);m.xz=a;}no=mat3(modelMatrix)*normalize(m);
co=k.rgb*k.rgb;ti=floor(k.a*255.+.5);float a=floor(n.z*255.+.5);ao=floor(a/16.)/15.;so=mod(a,16.)/15.;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:
      "precision highp float;varying vec3 w,p,no,co;varying float ti,ao,so,li;uniform vec3 l;uniform sampler2D c,tR;uniform float t;" + HOR + AR + TOM + LZ +
      `float hs(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*43.7);}
vec3 refl(vec3 r,float b){return textureLod(c,vec2(atan(r.z,r.x)*.15915494+.5,asin(clamp(abs(r.y),0.,1.))*.31830989+.5),b).rgb;}
void main(){vec3 v=cameraPosition-w;float D=length(v);v/=D;vec3 fl=normalize(cross(dFdx(w),dFdy(w)));if(dot(fl,v)<0.)fl=-fl;vec3 N=li>.5?normalize(no):fl;if(dot(N,v)<-.15)N=-N;
/* plano da face no espaço da peça: u deitado, y em pé */
vec3 lf=normalize(cross(dFdx(p),dFdy(p)));vec3 al=abs(lf);vec2 u=al.y>.75?p.xz:vec2(al.x>al.z?p.z:p.x,p.y);if(li>.5&&al.y<=.75)u.x=(atan(p.x,p.z))*9.+u.x*.2;
float px=max(fwidth(u.x),fwidth(u.y)),lon=smoothstep(.05,.45,px),T=ti;vec3 a=co;float br=0.,esp=20.,ref=0.;vec3 em=vec3(0.);
vec3 g1=texture2D(tR,u/7.3).rgb,g2=texture2D(tR,u.yx/1.9).rgb,g3=texture2D(tR,u/31.).rgb;float es1=texture2D(tR,vec2(u.x/3.1,u.y/46.)).b;
vec2 bu=(g1.rg-.5)*.5*(1.-lon)+(g2.rg-.5)*.45*smoothstep(.03,.004,px);
if(T<.5||T==18.){/* pedra: fiadas, juntas, blocos de tons diferentes, escorrido e fuligem */
 float H=T<.5?.62:.0,f=0.,tom=0.;if(H>0.){float r=u.y/H,fi=floor(r);vec2 b=vec2(u.x/1.35+mod(fi,2.)*.5,r);vec2 q=abs(fract(b)-.5);f=max(smoothstep(.5-.035-px*.8,.5-.008,q.x),smoothstep(.5-.06-px*1.6,.5-.015,q.y))*(1.-lon);tom=(hs(floor(b)+7.)-.5)*(1.-lon);}
 else{vec2 b=u/.55;b.x+=b.y*.5;vec2 q=fract(b);float d=min(min(q.x,q.y),abs(q.x-q.y));f=smoothstep(.06,.0,d)*.5*(1.-lon);tom=(hs(floor(b)+step(q.x,q.y))-.5)*.5*(1.-lon);}
 a*=(1.+tom*.17)*(.80+.24*g3.b+.18*g1.b);a*=1.-.34*f;a*=mix(1.,.72,smoothstep(.45,.78,es1)*(al.y<.6?1.:.4));a=mix(a*vec3(.66,.60,.54),a,smoothstep(.12,.72,ao));bu*=1.1;}
else if(T==1.){vec2 q=abs(fract(u/vec2(1.1,1.35))-.5);float m=smoothstep(.41-px,.45,max(q.x,q.y))*(1.-lon);a=mix(a*.8,vec3(.20,.17,.13),m);br=(1.-m);ref=.9;em=vec3(1.,.58,.22)*.10*step(.72,hs(floor(u/vec2(3.6,4.4))))*(1.-m);bu*=.1;}
else if(T==2.){em=a*1.9;}
else if(T==3.){vec2 b=u/vec2(1.55,3.7);vec2 q=fract(b);float m=max(smoothstep(.05+px*.6,.025,min(q.x,1.-q.x)),smoothstep(.09+px*.3,.05,min(q.y,1.-q.y)))*(1.-smoothstep(.2,.9,px));float n=hs(floor(b));a=mix(a*(.5+.5*n),vec3(.34,.35,.36),m);br=mix(.95,.1,m);ref=1.;N=normalize(N+vec3(n-.5,hs(floor(b)+3.)-.5,hs(floor(b)+9.)-.5)*.018);em=vec3(1.,.62,.28)*.16*step(.90,n)*(1.-m);bu*=.02;}
else if(T==4.){a*=.86+.26*g1.b;a*=mix(1.,.78,smoothstep(.55,.8,es1));br=.10;ref=.5;esp=36.;bu*=.35;}
else if(T==5.){a*=.75+.45*g1.b;br=.75;ref=1.;esp=50.;bu*=.55;}
else if(T==6.){a*=.30;br=1.;ref=1.25;bu*=.02;}
else if(T==7.){float f=smoothstep(.42+px*.0,.5,abs(fract(u.y/1.1)-.5))*(1.-lon);a*=(.80+.22*g1.b+.20*g3.b)*(1.-.13*f);a*=mix(1.,.62,smoothstep(.46,.82,es1)*(al.y<.6?1.:.3));a=mix(a*.62,a,smoothstep(.1,.6,ao));}
else if(T==8.){float s=smoothstep(.35,.75,es1);a=mix(a*vec3(.62,.72,.66),a*vec3(1.12,1.1,1.06),s)*(.78+.35*g1.b);a=mix(a,vec3(.12,.085,.05),smoothstep(.62,.85,g3.b+g1.b*.25)*.45);br=.12;ref=.5;bu*=.5;}
else if(T==9.){float f=max(smoothstep(.40,.5,abs(fract(u.y/.42)-.5)),smoothstep(.44,.5,abs(fract(u.x/.5+floor(u.y/.42)*.5)-.5)))*(1.-lon);a*=(.72+.4*g1.b+.2*g3.b)*(1.-.3*f)*(1.+.18*(hs(floor(vec2(u.x/.5+floor(u.y/.42)*.5,u.y/.42)))-.5)*(1.-lon));br=.16;ref=.55;esp=30.;bu*=.5;}
else if(T==10.){float k=1.-smoothstep(.02,.12,px);float r=u.y/.09,fi=floor(r);vec2 b=vec2(u.x/.27+mod(fi,2.)*.5,r),q=abs(fract(b)-.5);float f=max(smoothstep(.44,.5,q.x),smoothstep(.36,.46,q.y))*k;a=mix(a*(.78+.34*g1.b)*(1.+.3*(hs(floor(b))-.5)*k),vec3(.40,.36,.31),f*.75);a*=mix(1.,.75,smoothstep(.5,.8,es1));a=mix(a*.6,a,smoothstep(.1,.6,ao));}
else if(T==11.){a*=.6+.8*g2.b*(1.-lon)+.4*g3.b;bu*=1.5;}
else if(T==12.){vec2 q=(texture2D(tR,u/9.+t*.012).rg-.5)*.5+(texture2D(tR,u.yx/4.-t*.02).rg-.5)*.4;N=normalize(N+vec3(q.x,0.,q.y)*.35);br=.6;ref=1.;a*=.6;bu*=0.;}
else if(T==13.){a*=.88+.16*g3.b+.08*g1.b;a*=mix(1.,.80,smoothstep(.52,.85,es1));a=mix(a*.72,a,smoothstep(.1,.55,ao));bu*=.25;}
else if(T==14.){vec2 b=u/.42;vec2 i=floor(b),q=fract(b);float n=hs(i),m=smoothstep(.12,.04,min(min(q.x,1.-q.x),min(q.y,1.-q.y)));vec3 vi=n<.3?vec3(.05,.10,.42):n<.52?vec3(.40,.04,.05):n<.68?vec3(.45,.28,.04):n<.8?vec3(.05,.26,.12):vec3(.12,.05,.26);vi=mix(vi,vec3(.10,.09,.16),smoothstep(.1,.5,px));a=mix(vi*.55,vec3(.03),m*(1.-lon));br=.4*(1.-m);ref=.6;em=vi*.10;bu*=.1;}
else if(T==15.){a*=.6;bu*=0.;}
else if(T==16.){vec2 q=abs(fract(vec2(u.x/.9+floor(u.y/.6)*.5,u.y/.6))-.5);float f=max(smoothstep(.45,.5,q.x),smoothstep(.43,.5,q.y))*(1.-lon);a*=(.75+.3*g1.b+.2*g3.b)*(1.-.25*f);}
else if(T==17.){a*=.7+.5*g1.b;a=mix(a,vec3(.16,.30,.24),smoothstep(.55,.8,es1)*.5);br=.3;ref=.6;esp=26.;bu*=.5;}
vec3 tx=normalize(cross(vec3(0.,1.,.001),N)),ty=cross(N,tx);N=normalize(N+tx*bu.x+ty*bu.y);
float nl=max(dot(N,l),0.),oc=.20+.80*ao;vec3 z=a*(SOL*nl*so+AMB*(.60+.40*N.y)*oc*oc*1.12+SOL*.10*oc*max(.3-dot(N.xz,l.xz)*.5,0.));
vec3 h=normalize(l+v),r=reflect(-v,N);float fr=.05+.95*pow(1.-max(dot(N,v),0.),5.);
if(ref>0.){vec3 e=refl(r,T==5.||T==4.||T==8.||T==9.||T==17.?3.5:1.2);e*=e;vec3 f0=T==5.?a*2.2:vec3(1.);z+=e*f0*ref*(T==5.?.85:br*(.10+.9*fr))*(.35+.65*ao);}
z+=SOL*so*pow(max(dot(N,h),0.),esp)*(T==5.?.9:br*.35+.015)*(T==5.?co*1.4:vec3(1.));z+=em;
gl_FragColor=vec4(ar(tom(z*.92),w,v,D,l),1.);}`,
  });
  for (const d of window.PontosDados[nome]) {
    const [X, Z] = geo(d.la, d.lo),
      k = K * d.esc,
      Y = d.y0 ?? Math.max(altura(X, Z), 0.5),
      b = window.fflate.unzlibSync(Uint8Array.from(atob(d.g), (c) => c.charCodeAt(0))),
      n = d.nv,
      I = d.ni,
      dv = new DataView(b.buffer, b.byteOffset),
      pos = new Float32Array(n * 3),
      no = new Uint8Array(n * 4),
      cor = new Uint8Array(n * 4),
      ix = n < 65536 ? new Uint16Array(I) : new Uint32Array(I);
    for (let e = 0, o = 0; e < 3; e++) for (let i = 0, s = 0; i < n; i++, o += 2) pos[i * 3 + e] = ((s = (s + dv.getInt16(o, true)) & 65535), s) * d.es + d.mn[e];
    const o = n * 6;
    for (let i = 0; i < n; i++) {
      no[i * 4] = b[o + i];
      no[i * 4 + 1] = b[o + n + i];
      no[i * 4 + 2] = b[o + 3 * n + i];
      const q = d.pal[b[o + 2 * n + i]];
      /* raiz: guarda os tons escuros melhor em 8 bits */
      for (let e = 0; e < 3; e++) cor[i * 4 + e] = Math.round(Math.sqrt(q[e] / 255) * 255);
      cor[i * 4 + 3] = q[3];
    }
    const j = o + 4 * n;
    for (let i = 0, s = 0; i < I; i++) {
      const q = b[j + i] | (b[j + I + i] << 8) | (b[j + 2 * I + i] << 16);
      s += q & 1 ? -((q + 1) >> 1) : q >> 1;
      ix[i] = s;
    }
    const g = new T.BufferGeometry(),
      nn = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      nn[i * 3] = ((no[i * 4] << 24) >> 24) / 127;
      nn[i * 3 + 1] = ((no[i * 4 + 1] << 24) >> 24) / 127;
      nn[i * 3 + 2] = no[i * 4 + 2] / 255;
    }
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("n", new T.BufferAttribute(nn, 3));
    g.setAttribute("k", new T.BufferAttribute(cor, 4, true));
    g.setIndex(new T.BufferAttribute(ix, 1));
    const m = new T.Mesh(g, mat);
    m.position.set(X, Y, Z);
    m.rotation.y = d.giro;
    m.scale.setScalar(k);
    m.layers.enable(3);
    raiz.add(m);
    malhas.push({ m, g, x: X, z: Z, I, c: d.cortes });
    if (d.nome) pontos.push({ nome: d.nome, x: X, z: Z, y: Y, r: d.r * k });
    const co = Math.cos(d.giro),
      se = Math.sin(d.giro);
    for (const [x, y, z, hx, hy, hz, a] of d.S) caixas.push({ x: X + (x * co + z * se) * k, y: Y + y * k, z: Z + (-x * se + z * co) * k, hx: hx * k, hy: hy * k, hz: hz * k, c: Math.cos(a + d.giro), s: Math.sin(a + d.giro) });
  }
  let anima = null;
  if (nome === "imp") {
    for (const [a, b, q] of [[-5.5205, -47.5045, "Rio Tocantins"], [-5.5338, -47.4928, "Lagoa da Beira-Rio"], [-5.5065, -47.4775, "50º BIS"], [-5.519, -47.4727, "BR-010, a Belém-Brasília"], [-5.505, -47.489, "Bacuri"], [-5.52, -47.462, "Nova Imperatriz"], [-5.564, -47.4835, "Praia do Carinho"]]) {
      const [x, z] = geo(a, b);
      pontos.push({ nome: q, x, z, y: Math.max(altura(x, z), 0), r: 130 });
    }
    /* voadeiras subindo e descendo o rio, e a balsa da Bela Vista */
    const M3 = (c) => new T.MeshPhongMaterial({ color: c, shininess: 40, specular: 0x555555 }),
      cores = [0x2a7fd4, 0xf4f4f0, 0xe23b3b, 0xf2c81e, 0x3fae49].map(M3),
      branco = M3(0xf2f2ea),
      leito = [[-5.5665, -47.4862], [-5.5595, -47.4866], [-5.549, -47.4893], [-5.5405, -47.4948], [-5.531, -47.4955], [-5.523, -47.5015], [-5.512, -47.5135], [-5.5, -47.5225]].map(([a, b]) => new T.Vector3(geo(a, b)[0], 0.6, geo(a, b)[1])),
      curso = new T.CatmullRomCurve3(leito),
      frota = [];
    for (let i = 0; i < 7; i++) {
      const g = new T.Group(),
        casco = new T.Mesh(new T.CylinderGeometry(1, 0.6, 8, 4, 1).rotateX(Math.PI / 2).scale(1, 0.55, 1), cores[i % 5]),
        bico = new T.Mesh(new T.ConeGeometry(1, 3.4, 4).rotateX(-Math.PI / 2).scale(1, 0.55, 1), cores[i % 5]),
        toldo = new T.Mesh(new T.BoxGeometry(1.7, 0.12, 4.4), branco);
      bico.position.z = -5.6;
      toldo.position.set(0, 1.9, 0.6);
      g.add(casco, bico, toldo);
      g.scale.setScalar(1.25);
      g.traverse((m) => m.isMesh && m.layers.enable(3));
      raiz.add(g);
      frota.push([g, i / 7, i % 2 ? 1 : -1, 14 + (i % 3) * 9]);
    }
    const balsa = new T.Group(),
      deque = new T.Mesh(new T.BoxGeometry(13, 1.4, 26), M3(0x9a9f98)),
      torre = new T.Mesh(new T.BoxGeometry(3, 5, 4), branco);
    torre.position.set(4.6, 3, 6);
    balsa.add(deque, torre);
    [[-3, -7, 0xd0d4d6], [1.5, -7, 0xb02a24], [-3, 1, 0x22262a], [1.5, 1, 0x3a62a0]].forEach(([x, z, c]) => {
      const m = new T.Mesh(new T.BoxGeometry(2.2, 1.7, 5), M3(c));
      m.position.set(x, 1.5, z);
      balsa.add(m);
    });
    balsa.traverse((m) => m.isMesh && m.layers.enable(3));
    raiz.add(balsa);
    const c1 = new T.Vector3(geo(-5.5268, -47.4958)[0], 0.5, geo(-5.5268, -47.4958)[1]),
      c2 = new T.Vector3(geo(-5.5285, -47.504)[0], 0.5, geo(-5.5285, -47.504)[1]),
      dir = new T.Vector3();
    anima = (t) => {
      for (const [g, f, s, lado] of frota) {
        const k = (((f + s * t * 0.0055) % 1) + 1) % 1;
        curso.getPointAt(k, g.position);
        curso.getTangentAt(k, dir).multiplyScalar(s);
        g.position.x += -dir.z * lado;
        g.position.z += dir.x * lado;
        g.position.y = 0.6 + Math.sin(t * 2 + f * 40) * 0.12;
        g.rotation.set(0.05, Math.atan2(-dir.x, -dir.z), Math.sin(t * 1.7 + f * 9) * 0.05);
      }
      const k = 0.5 - 0.5 * Math.cos(t * 0.05);
      balsa.position.lerpVectors(c1, c2, k);
      balsa.rotation.y = Math.atan2(c1.x - c2.x, c1.z - c2.z);
    };
  }
  if (nome === "rio") {
    for (const [a, b, q] of [[-22.988, -43.244, "Dois Irmãos"], [-22.9976, -43.2847, "Pedra da Gávea"], [-22.973, -43.2115, "Lagoa Rodrigo de Freitas"], [-22.9745, -43.1825, "Praia de Copacabana"], [-22.9885, -43.205, "Praia de Ipanema"], [-22.9885, -43.248, "Rocinha"]]) {
      const [x, z] = geo(a, b);
      pontos.push({ nome: q, x, z, y: Math.max(altura(x, z), 0), r: 160 });
    }
    /* bondinho do Pão de Açúcar */
    const alto = (la, lo) => {
        const [x, z] = geo(la, lo);
        return new T.Vector3(x, Math.max(altura(x, z), 0) + 9, z);
      },
      A = alto(-22.9555, -43.1665),
      B = alto(-22.9519, -43.1648),
      D = alto(-22.9486, -43.1566),
      cabo = new T.LineBasicMaterial({ color: 0x20242a, fog: false }),
      carros = [];
    for (const [a, b, f] of [[A, B, 18], [B, D, 34]]) {
      const c = new T.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(0.5).add(new T.Vector3(0, -f, 0)), b);
      raiz.add(new T.Line(new T.BufferGeometry().setFromPoints(c.getPoints(40)), cabo));
      for (const q of [0, 1]) {
        const m = new T.Mesh(new T.SphereGeometry(4.6, 18, 12), new T.MeshPhongMaterial({ color: 0xcfe3ea, shininess: 90, specular: 0xffffff }));
        m.scale.set(1, 0.85, 1.5);
        m.layers.enable(3);
        raiz.add(m);
        carros.push([m, c, q]);
      }
    }
    anima = (t) => {
      for (const [m, c, f] of carros) {
        const k = 0.5 - 0.5 * Math.cos(t * 0.09 + f * Math.PI);
        c.getPoint(k, m.position);
        m.position.y -= 5;
        const g = c.getTangent(k);
        m.rotation.y = Math.atan2(g.x, g.z);
      }
    };
  }
  /* de longe só o vulto: as peças miúdas vêm no fim da lista */
  const detalhe = (cam) => {
    for (const q of malhas) {
      const d = Math.hypot(q.x - cam.x, q.z - cam.z);
      q.g.setDrawRange(0, d < 420 ? q.I : d < 800 ? q.c[2] : d < 1700 ? q.c[1] : q.c[0] || q.c[1]);
    }
  };
  return { caixas, pontos, anima, detalhe, mat };
};
