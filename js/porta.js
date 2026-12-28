/* Porta-aviões: casco, convés com faixas, ilha com radar girando e 5 vagas de decolagem.
   A proa aponta pra -z no espaço dele. */
window.PortaAvioes = {
  ALTO: 24,
  criar(scene, { x, z, yaw }, brilho) {
    const T = window.THREE,
      A = 24,
      g = new T.Group();
    g.position.set(x, 0, z);
    g.rotation.y = yaw;
    scene.add(g);
    const M = (cor, r = 30) => new T.MeshPhongMaterial({ color: cor, shininess: r, specular: 0x333a40 });
    const casco = M(0x59626b),
      escuro = M(0x2b3036),
      claro = M(0x8b949c);
    const poe = (geo, mat, x, y, z, ry = 0) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.layers.enable(3);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    };
    /* casco: afina na proa e abre em direção ao convés */
    const an = [
      [-172, 2, 14],
      [-150, 9, 24],
      [-105, 17, 30],
      [-20, 21, 32],
      [90, 21, 32],
      [150, 18, 30],
      [160, 15, 28],
    ];
    const p = [],
      ix = [];
    an.forEach(([zz, b, c], i) => {
      p.push(-b * 0.8, -12, zz, -b, 4, zz, -c, A - 1.5, zz, c, A - 1.5, zz, b, 4, zz, b * 0.8, -12, zz);
      if (i)
        for (let k = 0; k < 5; k++) {
          const a = (i - 1) * 6 + k,
            d = i * 6 + k;
          ix.push(a, a + 1, d, a + 1, d + 1, d);
        }
    });
    const n = p.length / 3 - 6;
    ix.push(0, 5, 1, 1, 5, 4, 1, 4, 2, 2, 4, 3);
    ix.push(n, n + 1, n + 5, n + 1, n + 4, n + 5, n + 1, n + 2, n + 4, n + 2, n + 3, n + 4);
    const gc = new T.BufferGeometry();
    gc.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    gc.setIndex(ix);
    const gcf = gc.toNonIndexed();
    gcf.computeVertexNormals();
    casco.side = T.DoubleSide;
    poe(gcf, casco, 0, 0, 0);
    /* convés: contorno irregular, com a pista em ângulo saindo pro lado esquerdo */
    const s = new T.Shape(
      [
        [-15, 172],
        [15, 172],
        [27, 150],
        [31, 100],
        [33, 60],
        [40, 48],
        [40, -70],
        [33, -90],
        [31, -160],
        [-31, -160],
        [-34, -120],
        [-46, -60],
        [-46, 40],
        [-33, 78],
        [-27, 150],
      ].map((q) => new T.Vector2(...q)),
    );
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 2048;
    const q = c.getContext("2d");
    q.fillStyle = "#3b4046";
    q.fillRect(0, 0, 512, 2048);
    let sem = 7;
    const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) {
      q.fillStyle = `rgba(${rnd() < 0.5 ? "12,14,16" : "120,124,128"},${rnd() * 0.09})`;
      q.fillRect(rnd() * 512, rnd() * 2048, 4 + rnd() * 26, 8 + rnd() * 120);
    }
    q.strokeStyle = "#14171a55";
    for (let i = 0; i < 2048; i += 46) q.strokeRect(-2, i, 516, 46);
    /* pixel do canvas a partir de metros: x -48..48, z 176(popa)..-176(proa) */
    const px = (v) => ((v + 48) / 96) * 512,
      py = (v) => ((v + 176) / 352) * 2048;
    const linha = (x0, z0, x1, z1, w, cor, tr) => {
      q.strokeStyle = cor;
      q.lineWidth = w;
      q.setLineDash(tr || []);
      q.beginPath();
      q.moveTo(px(x0), py(z0));
      q.lineTo(px(x1), py(z1));
      q.stroke();
    };
    for (const l of [-13, 13]) {
      linha(l, 150, l, -170, 6, "#0d0f11cc");
      linha(l, 150, l, -170, 2, "#aab0b4");
      linha(l - 9, 150, l - 9, -140, 3, "#e8e4d8bb", [30, 22]);
      linha(l + 9, 150, l + 9, -140, 3, "#e8e4d8bb", [30, 22]);
      /* borracha queimada e vapor na linha da catapulta */
      const gr = q.createLinearGradient(0, py(100), 0, py(-170));
      gr.addColorStop(0, "#0000");
      gr.addColorStop(0.5, "#0b0c0e88");
      gr.addColorStop(1, "#0000");
      q.fillStyle = gr;
      q.fillRect(px(l - 3), py(-170), px(l + 3) - px(l - 3), py(100) - py(-170));
    }
    linha(12, 158, -44, -52, 5, "#f2efe6dd");
    linha(30, 150, -28, -72, 5, "#f2efe6dd");
    linha(21, 154, -36, -62, 3, "#e8b23acc", [40, 30]);
    linha(-27, -150, 27, -150, 5, "#d9442ecc");
    q.setLineDash([]);
    q.save();
    q.translate(px(0), py(-120));
    q.fillStyle = "#e9e6dcbb";
    q.font = "800 120px Arial";
    q.textAlign = "center";
    q.fillText("07", 0, 0);
    q.restore();
    const tx = new T.CanvasTexture(c);
    tx.colorSpace = T.SRGBColorSpace;
    tx.anisotropy = 8;
    const gd = new T.ExtrudeGeometry(s, { depth: 2.2, bevelEnabled: false }),
      uv = gd.attributes.uv,
      po = gd.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (po.getX(i) + 48) / 96, (po.getY(i) + 176) / 352);
    gd.rotateX(-Math.PI / 2);
    const conves = poe(gd, [new T.MeshPhongMaterial({ map: tx, shininess: 12, specular: 0x22262a }), escuro], 0, A - 2.2, 0);
    conves.castShadow = false;
    /* ilha */
    const B = (w, h, d) => new T.BoxGeometry(w, h, d);
    poe(B(9, 13, 34), claro, 34, A + 6.5, 25);
    poe(B(8, 7, 24), casco, 34, A + 16, 22);
    poe(B(9.6, 2.6, 26), new T.MeshPhongMaterial({ color: 0x10202a, shininess: 120, specular: 0x9fc4d8 }), 34, A + 17, 21);
    poe(B(6, 5, 12), claro, 34, A + 22, 26);
    poe(new T.CylinderGeometry(0.7, 1.4, 22, 8), casco, 34, A + 34, 26);
    poe(B(11, 0.5, 0.5), casco, 34, A + 38, 26);
    poe(B(8, 0.5, 0.5), casco, 34, A + 34, 26);
    poe(new T.CylinderGeometry(1.8, 2.2, 7, 10), escuro, 34, A + 24, 35);
    const radar = poe(B(11, 3.2, 0.7), escuro, 34, A + 28, 17);
    poe(new T.SphereGeometry(2.4, 12, 8), new T.MeshPhongMaterial({ color: 0xd9dde0 }), 34, A + 14.5, 45);
    /* defletores de jato levantados atrás das catapultas */
    for (const l of [-13, 13]) {
      const d = poe(B(13, 0.6, 7), escuro, l, A + 2.2, 160);
      d.rotation.x = 0.9;
    }
    /* luzes de borda e da catapulta */
    const luzes = [];
    for (let i = -160; i <= 150; i += 20) luzes.push([-13, i, 0], [13, i, 0]);
    for (let i = -150; i <= 150; i += 25) luzes.push([-29, i, 1], [29, i, 1]);
    const ml = new T.InstancedMesh(new T.SphereGeometry(0.45, 6, 4), new T.MeshBasicMaterial({ toneMapped: false, fog: false }), luzes.length),
      m4 = new T.Matrix4(),
      cor = new T.Color();
    luzes.forEach(([a, b, k], i) => {
      ml.setMatrixAt(i, m4.makeTranslation(a, A + 0.4, b));
      ml.setColorAt(i, cor.set(k ? 0x59c8ff : 0xffb347));
    });
    ml.frustumCulled = false;
    g.add(ml);
    /* esteira de espuma */
    const esp = new T.Mesh(
      new T.PlaneGeometry(150, 460).rotateX(-Math.PI / 2),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: { value: 0 }, k: { value: brilho } },
        vertexShader: "varying vec2 u;varying vec3 q;void main(){u=uv;q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "varying vec2 u;varying vec3 q;uniform float t,k;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float z=q.z+t*9.;float x=abs(q.x);float b=smoothstep(26.,20.,abs(x-23.-max(q.z+110.,0.)*.055))*.8+smoothstep(24.,4.,x)*smoothstep(80.,130.,q.z)*.8;float a=b*(n(vec2(q.x*.16,z*.09))*.6+n(vec2(q.x*.5,z*.3))*.5);a=smoothstep(.28,.75,a)*smoothstep(230.,120.,q.z)*smoothstep(-228.,-195.,q.z);gl_FragColor=vec4(vec3(.86,.90,.93)*k,a*.75);}",
      }),
    );
    esp.position.set(0, 0.6, 30);
    esp.renderOrder = 1;
    g.add(esp);
    g.updateMatrixWorld(true);
    const V = new T.Vector3();
    /* mata: [x, z, atraso da fila] */
    const VAGAS = [
      [-13, 20],
      [13, 45],
      [-13, 72],
      [13, 97],
      [-13, 124],
    ];
    return {
      g,
      vaga(i) {
        const [a, b] = VAGAS[((i % 5) + 5) % 5];
        V.set(a, A + 2.5, b).applyMatrix4(g.matrixWorld);
        return { x: V.x, y: V.y, z: V.z, yaw, corre: b + 172, atraso: i * 0.75 };
      },
      atualizar(dt, t) {
        radar.rotation.y = t * 1.6;
        esp.material.uniforms.t.value = t % 500;
      },
      visivel(v) {
        g.visible = v;
      },
    };
  },
  /* procura água livre na beira do mapa, com a frente aberta */
  acha(m) {
    const p = { x: 0, y: 0, z: 0 };
    for (let r = m.limites.r * 0.8; r < m.limites.r + 250; r += 60)
      for (let k = 0; k < 48; k++) {
        const a = (k / 48) * Math.PI * 2,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r,
          s = Math.sin(a),
          c = Math.cos(a);
        let ok = true;
        for (let i = -200; ok && i <= 200; i += 40) for (const l of [-60, 0, 60]) if (m.altura(x + s * i + c * l, z + c * i - s * l) > -3) ok = false;
        for (let i = 160; ok && i < 620; i += 24) {
          p.x = x - s * i;
          p.z = z - c * i;
          p.y = 30 + i * 0.13;
          if (m.colide(p, 26)) ok = false;
        }
        if (ok) return { x, z, yaw: a };
      }
    return null;
  },
};
