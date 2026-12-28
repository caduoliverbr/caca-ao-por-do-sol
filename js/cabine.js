/* Cabine em primeira pessoa: painel com três telas vivas, moldura do vidro, consoles e manche.
   Fica presa à câmera, mas recebe a luz do mundo, então o sol corre pelo painel nas curvas. */
window.Cabine = {
  criar(scene, camada) {
    const T = window.THREE,
      g = new T.Group();
    g.visible = false;
    scene.add(g);
    /* fotos de domínio público (Poly Haven, ambientCG) pro couro, metal riscado e tecido */
    const foto = (n, rx, ry) => {
      const t = new T.TextureLoader().load("img/" + n + ".jpg");
      t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.anisotropy = 8;
      return t;
    };
    let sem = 77;
    const sorte = () => ((sem = (sem * 16807) % 2147483647) - 1) / 2147483646;
    const S = (cor, metal, rug, op) => new T.MeshStandardMaterial({ color: cor, metalness: metal, roughness: rug, fog: false, emissive: op?.map ? 0xffffff : cor, emissiveMap: op?.map || null, emissiveIntensity: 0.13, ...op });
    const couroN = foto("couro_n", 1.1, 1.1),
      risco = foto("risco", 0.6, 0.6),
      tecN = foto("tecido_n", 2.2, 2.2),
      n2 = (k) => new T.Vector2(k, k);
    const couro = S(0x3b3c3e, 0, 0.88, { normalMap: couroN, normalScale: n2(0.7) }),
      preto = S(0x2c2e31, 0.1, 0.55, { roughnessMap: risco }),
      cinza = S(0x757b7f, 0.1, 0.62, { roughnessMap: risco, bumpMap: risco, bumpScale: 0.25 }),
      metal = S(0x9a9fa3, 0.85, 0.42, { roughnessMap: risco, bumpMap: risco, bumpScale: 0.3 }),
      borda = S(0x3f4347, 0.12, 0.5, { roughnessMap: risco }),
      borracha = S(0x1d1e20, 0, 0.9),
      pano = S(0x6a7050, 0, 0.95, { normalMap: tecN, normalScale: n2(1.1) }),
      luva = S(0x4c5240, 0, 0.78, { normalMap: tecN, normalScale: n2(0.5) });
    const poe = (geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx, ry, rz);
      m.frustumCulled = false;
      m.castShadow = m.receiveShadow = !mat.transparent;
      g.add(m);
      return m;
    };
    /* caixa de quina arredondada: nada na cabine de verdade tem canto vivo */
    const cx = (w, h, d, r = Math.min(w, h, d) * 0.22) => {
      const s = new T.Shape(),
        a = w / 2 - r,
        b = h / 2 - r;
      s.absarc(a, b, r, 0, Math.PI / 2);
      s.absarc(-a, b, r, Math.PI / 2, Math.PI);
      s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
      s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
      const e = Math.min(r * 0.6, d * 0.3),
        q = new T.ExtrudeGeometry(s, { depth: d - e * 2, bevelEnabled: true, bevelSize: e, bevelThickness: e, bevelSegments: 2, curveSegments: 5 });
      q.translate(0, 0, -d / 2 + e);
      return q;
    };
    const perfil = (pts, prof, mat, z, bis = 0.05, suave = false) => {
      const s = suave ? new T.Shape(new T.SplineCurve(pts.map((p) => new T.Vector2(...p))).getPoints(60)) : new T.Shape(pts.map((p) => new T.Vector2(...p)));
      return poe(new T.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelSize: bis, bevelThickness: bis, bevelSegments: 4 }), mat, 0, 0, z);
    };
    /* chapa pintada: o desenho faz a cor e o relevo ao mesmo tempo (parafusos, plaquinhas, letras, arranhões) */
    const chapa = (w, h, desenha, base = "#6a7074") => {
      const R = 220,
        c = document.createElement("canvas"),
        b = document.createElement("canvas");
      c.width = b.width = Math.round(w * R);
      c.height = b.height = Math.round(h * R);
      const q = c.getContext("2d"),
        r = b.getContext("2d");
      q.fillStyle = base;
      q.fillRect(0, 0, c.width, c.height);
      r.fillStyle = "#808080";
      r.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < c.width * c.height * 0.006; i++) {
        q.fillStyle = sorte() < 0.5 ? "#ffffff0c" : "#0000001c";
        q.fillRect(sorte() * c.width, sorte() * c.height, 1 + sorte() * 2, 1 + sorte() * 2);
      }
      q.strokeStyle = "#ffffff1a";
      for (let i = 0; i < w * h * 9; i++) {
        q.beginPath();
        const x = sorte() * c.width,
          y = sorte() * c.height;
        q.moveTo(x, y);
        q.lineTo(x + (sorte() - 0.5) * 60, y + (sorte() - 0.5) * 26);
        q.stroke();
      }
      const F = {
        placa(x, y, l, a, cor = "#4a4f53") {
          q.fillStyle = "#0009";
          q.fillRect((x - 0.012) * R, (y - 0.012) * R, (l + 0.024) * R, (a + 0.03) * R);
          q.fillStyle = cor;
          q.fillRect(x * R, y * R, l * R, a * R);
          q.strokeStyle = "#ffffff20";
          q.strokeRect(x * R + 1, y * R + 1, l * R - 2, a * R - 2);
          r.fillStyle = "#000";
          r.fillRect((x - 0.012) * R, (y - 0.012) * R, (l + 0.024) * R, (a + 0.024) * R);
          r.fillStyle = "#b0b0b0";
          r.fillRect(x * R, y * R, l * R, a * R);
          for (const [i, j] of [[0.05, 0.05], [l - 0.05, 0.05], [0.05, a - 0.05], [l - 0.05, a - 0.05]]) F.parafuso(x + i, y + j);
        },
        parafuso(x, y, k = 0.022) {
          q.fillStyle = "#141516";
          q.beginPath();
          q.arc(x * R, y * R, k * R * 1.25, 0, 7);
          q.fill();
          q.fillStyle = "#7d8286";
          q.beginPath();
          q.arc(x * R, y * R, k * R, 0, 7);
          q.fill();
          q.strokeStyle = "#1b1c1d";
          q.lineWidth = 1.6;
          const a = sorte() * 3;
          q.beginPath();
          for (const e of [0, 1.57]) {
            q.moveTo((x - Math.cos(a + e) * k * 0.6) * R, (y - Math.sin(a + e) * k * 0.6) * R);
            q.lineTo((x + Math.cos(a + e) * k * 0.6) * R, (y + Math.sin(a + e) * k * 0.6) * R);
          }
          q.stroke();
          r.fillStyle = "#e0e0e0";
          r.beginPath();
          r.arc(x * R, y * R, k * R, 0, 7);
          r.fill();
        },
        letra(t, x, y, k = 0.05, cor = "#dfe3dc") {
          q.fillStyle = cor;
          q.font = "700 " + k * R + "px Arial";
          q.textAlign = "center";
          q.textBaseline = "middle";
          q.fillText(t, x * R, y * R);
        },
        risca(x, y, l, a, cor) {
          q.fillStyle = cor;
          q.fillRect(x * R, y * R, l * R, a * R);
        },
        q, r, R,
      };
      desenha(F);
      const t = new T.CanvasTexture(c),
        u = new T.CanvasTexture(b);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = u.anisotropy = 8;
      return S(0xffffff, 0.12, 0.6, { map: t, bumpMap: u, bumpScale: 2.2 });
    };
    /* peças pequenas repetidas: chaves, botões giratórios, teclas */
    const teclas = [], // [x,y,z,w,h,cor,rx]
      chaves = [], // [x,y,z,rx,inclina]
      giros = []; // [x,y,z,rx,r]

    /* ---------- aba do painel: couro fosco com corcova e costura ---------- */
    perfil(
      [[-4.2, -1.36], [-2.3, -1.16], [-1.55, -0.98], [-1.08, -0.84], [-0.84, -0.69], [-0.5, -0.655], [0.5, -0.655], [0.84, -0.69], [1.08, -0.84], [1.55, -0.98], [2.3, -1.16], [4.2, -1.36], [4.2, -1.58], [2.2, -1.40], [1.5, -1.2], [0.98, -0.99], [-0.98, -0.99], [-1.5, -1.2], [-2.2, -1.40], [-4.2, -1.58]],
      1.5, couro, -4.3, 0.06,
    );
    {
      const p = [];
      for (const [x, y] of [[-4, -1.29], [-2.3, -1.1], [-1.55, -0.92], [-1.08, -0.78], [-0.84, -0.625], [-0.5, -0.59], [0.5, -0.59], [0.84, -0.625], [1.08, -0.78], [1.55, -0.92], [2.3, -1.1], [4, -1.29]]) p.push(new T.Vector3(x, y, -2.86));
      const c = new T.CatmullRomCurve3(p),
        pt = new T.InstancedMesh(new T.CapsuleGeometry(0.008, 0.03, 2, 6), S(0x77736a, 0, 0.8), 150),
        o = new T.Object3D();
      for (let i = 0; i < 150; i++) {
        c.getPointAt(i / 149, o.position);
        const t = c.getTangentAt(i / 149);
        o.rotation.z = Math.atan2(t.y, t.x) - Math.PI / 2;
        o.updateMatrix();
        pt.setMatrixAt(i, o.matrix);
      }
      pt.frustumCulled = false;
      g.add(pt);
    }
    /* ---------- face do painel ---------- */
    const face = chapa(5.2, 2.1, (F) => {
      const X = (x) => x + 2.6,
        Y = (y) => -0.92 - y;
      F.placa(X(-0.6), Y(-0.95), 1.2, 0.05, "#41464a");
      F.placa(X(-1.5), Y(-2.1), 0.9, 0.55);
      F.placa(X(0.6), Y(-2.1), 0.9, 0.55);
      F.placa(X(-0.56), Y(-2.02), 1.12, 0.62, "#3c4144");
      F.placa(X(-2.5), Y(-1.5), 0.96, 1.35);
      F.placa(X(1.54), Y(-1.5), 0.96, 1.35);
      for (const [t, x, y] of [["MASTER ARM", -2.02, -1.6], ["LDG GEAR", -2.02, -2.02], ["FUEL", 2.02, -1.6], ["O2", 2.02, -2.02], ["ECM", -1.05, -2.17], ["LIGHTS", 1.05, -2.17], ["COMM 1", -0.3, -2.09], ["COMM 2", 0.3, -2.09]]) F.letra(t, X(x), Y(y), 0.055);
      /* luzes de aviso */
      for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) F.risca(X(1.62 + k * 0.21), Y(-2.12 - j * 0.12), 0.19, 0.1, j === 0 && k === 1 ? "#c98a1e" : j === 1 && k === 2 ? "#2f8a45" : "#15110c");
      F.q.globalAlpha = 0.8;
      for (let j = 0; j < 3; j++) for (let k = 0; k < 4; k++) F.letra(["L GEN", "ENG", "HYD", "OIL", "AVI", "SEAT", "NWS", "BLEED", "PROBE", "CABIN", "ECS", "FLCS"][j * 4 + k], X(1.715 + k * 0.21), Y(-2.17 - j * 0.12), 0.035, "#e9c98a");
      F.q.globalAlpha = 1;
    });
    {
      const s = new T.Shape([[-2.6, -1.3], [-1.4, -1.1], [-0.95, -0.92], [0.95, -0.92], [1.4, -1.1], [2.6, -1.3], [2.6, -3.0], [-2.6, -3.0]].map((p) => new T.Vector2(...p))),
        q = new T.ShapeGeometry(s),
        u = q.attributes.uv,
        p = q.attributes.position;
      for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + 2.6) / 5.2, (p.getY(i) + 3.02) / 2.1);
      poe(q, face, 0, 0, -2.99);
    }
    /* ---------- telas com moldura, 20 teclas em volta e vidro ---------- */
    const tela = document.createElement("canvas");
    tela.width = 1536;
    tela.height = 512;
    const t2 = tela.getContext("2d"),
      tt = new T.CanvasTexture(tela);
    t2.scale(2, 2);
    tt.colorSpace = T.SRGBColorSpace;
    tt.anisotropy = 4;
    const TELAS = [[0, -1.40, 0.98, 0.84, 1], [-1.13, -1.60, 0.84, 0.84, 0], [1.13, -1.60, 0.84, 0.84, 2]],
      vidroT = new T.MeshStandardMaterial({ color: 0x000000, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.16, fog: false, depthWrite: false });
    for (const [x, y, w, h, i] of TELAS) {
      const ge = new T.PlaneGeometry(w, h),
        uv = ge.attributes.uv;
      for (let k = 0; k < 4; k++) uv.setX(k, (uv.getX(k) + i) / 3);
      const W = w + 0.3,
        H = h + 0.28,
        sh = new T.Shape(),
        r = 0.07;
      sh.absarc(W / 2 - r, H / 2 - r, r, 0, Math.PI / 2);
      sh.absarc(-W / 2 + r, H / 2 - r, r, Math.PI / 2, Math.PI);
      sh.absarc(-W / 2 + r, -H / 2 + r, r, Math.PI, Math.PI * 1.5);
      sh.absarc(W / 2 - r, -H / 2 + r, r, Math.PI * 1.5, Math.PI * 2);
      const f = new T.Path([[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2]].map((p) => new T.Vector2(...p)));
      sh.holes.push(f);
      poe(new T.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.02, bevelSegments: 3 }), borda, x, y, -2.95);
      const mt = poe(ge, new T.MeshBasicMaterial({ map: tt, toneMapped: false, fog: false }), x, y, -2.89);
      mt.castShadow = false;
      poe(new T.PlaneGeometry(w, h), vidroT, x, y, -2.875);
      for (let k = 0; k < 5; k++) {
        const a = (k / 4 - 0.5) * 0.74;
        teclas.push([x + a * w, y + h / 2 + 0.072, -2.815, 0.085, 0.055, 0x3a3e42, 0], [x + a * w, y - h / 2 - 0.072, -2.815, 0.085, 0.055, 0x3a3e42, 0], [x - w / 2 - 0.077, y + a * h, -2.815, 0.06, 0.08, 0x3a3e42, 0], [x + w / 2 + 0.077, y + a * h, -2.815, 0.06, 0.08, 0x3a3e42, 0]);
      }
      for (const a of [-1, 1]) for (const b of [-1, 1]) giros.push([x + (a * (w + 0.18)) / 2, y + (b * (h + 0.17)) / 2, -2.82, 0, 0.026]);
    }
    /* teclado da frente, embaixo do visor */
    poe(cx(0.9, 0.2, 0.2), borda, 0, -0.8, -2.98, -0.08);
    for (let j = 0; j < 2; j++) for (let k = 0; k < 8; k++) teclas.push([-0.36 + k * 0.103, -0.765 - j * 0.072, -2.868, 0.082, 0.052, k === 7 ? 0x8a5a1e : 0x3f4448, 0]);
    /* fileiras do painel de baixo */
    for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) teclas.push([-0.44 + k * 0.105, -2.18 - j * 0.105, -2.965, 0.085, 0.07, j === 3 && k > 3 ? 0x7a2a1e : 0x3f4448, 0]);
    giros.push([0.33, -2.25, -2.95, 0, 0.075], [0.33, -2.45, -2.95, 0, 0.055]);
    for (let k = 0; k < 5; k++) chaves.push([-1.42 + k * 0.18, -2.35, -2.98, 0, k & 1 ? 0.35 : -0.35], [0.7 + k * 0.18, -2.35, -2.98, 0, k % 3 ? -0.35 : 0.35]);
    for (let k = 0; k < 4; k++) chaves.push([-2.38 + k * 0.23, -1.8, -2.98, 0, k === 1 ? 0.35 : -0.35], [1.68 + k * 0.23, -1.8, -2.98, 0, k === 2 ? 0.35 : -0.35]);
    /* capa vermelha da chave geral de armas e alavanca do trem com rodinha */
    poe(cx(0.13, 0.2, 0.1), S(0xa8241a, 0, 0.45), -2.15, -1.78, -2.93, 0.25);
    poe(new T.CylinderGeometry(0.022, 0.022, 0.34, 10), metal, -2.02, -2.3, -2.86, 1.2);
    poe(new T.CylinderGeometry(0.075, 0.075, 0.06, 20), S(0xe8e4da, 0, 0.5), -2.02, -2.22, -2.7, 0, 0, Math.PI / 2);
    poe(new T.TorusGeometry(0.075, 0.022, 8, 20), borracha, -2.02, -2.22, -2.7, 0, Math.PI / 2);
    /* ---------- consoles laterais ---------- */
    for (const l of [-1, 1]) {
      const m = chapa(0.98, 3.4, (F) => {
        for (let j = 0; j < 5; j++) {
          F.placa(0.05, 0.06 + j * 0.67, 0.88, 0.6, j & 1 ? "#4a4f53" : "#42474a");
          F.letra([["THROTTLE", "FLAPS", "ENG START", "RADAR", "IFF"], ["ELEC", "TEMP", "NAV", "OXYGEN", "SEAT"]][l < 0 ? 0 : 1][j], 0.49, 0.13 + j * 0.67, 0.06);
          for (let k = 0; k < 4; k++) F.letra(["ON", "OFF", "AUTO", "TEST"][(k + j) & 3], 0.17 + k * 0.215, 0.25 + j * 0.67, 0.036, "#b9bdb4");
        }
      });
      const c = poe(cx(0.98, 0.9, 3.4, 0.05), cinza, l * 1.98, -2.58, -1.9);
      c.receiveShadow = true;
      poe(new T.PlaneGeometry(0.94, 3.3).rotateX(-Math.PI / 2), m, l * 1.98, -2.118, -1.9, 0, l > 0 ? 0 : 0);
      for (let j = 0; j < 5; j++) {
        const z = -3.6 + 0.4 + j * 0.67;
        for (let k = 0; k < 4; k++) (j + k + (l > 0 ? 1 : 0)) % 3 ? chaves.push([l * 1.98 - 0.32 + k * 0.215, -2.11, z, -Math.PI / 2, k & 1 ? 0.4 : -0.4]) : giros.push([l * 1.98 - 0.32 + k * 0.215, -2.1, z, -Math.PI / 2, 0.062]);
        for (let k = 0; k < 3; k++) if (j % 2 === 0) teclas.push([l * 1.98 - 0.22 + k * 0.215, -2.1, z + 0.17, 0.13, 0.09, [0x4a4e52, 0x8a5a1e, 0x2f6a3a][k], -Math.PI / 2]);
      }
      /* parede, apoio acolchoado, trilho do vidro com borracha */
      poe(cx(0.12, 2.4, 4.6), cinza, l * 2.66, -2.4, -1.9, 0, l * 0.05, l * -0.12);
      poe(cx(0.34, 0.2, 3.4, 0.09), couro, l * 2.42, -1.98, -1.7, 0, 0, l * 0.1);
      poe(cx(0.32, 0.2, 4.6, 0.07), cinza, l * 2.6, -1.18, -1.9, -0.03, l * 0.05, l * -0.35);
      poe(cx(0.12, 0.09, 4.6, 0.04), borracha, l * 2.52, -1.06, -1.9, -0.03, l * 0.05, l * -0.35);
      const par = new T.InstancedMesh(new T.CylinderGeometry(0.03, 0.034, 0.03, 6), metal, 14),
        o = new T.Object3D();
      for (let i = 0; i < 14; i++) {
        o.position.set(l * (2.6 - (i / 13 - 0.5) * 0.23), -1.06, -4 + i * 0.32);
        o.updateMatrix();
        par.setMatrixAt(i, o.matrix);
      }
      par.frustumCulled = false;
      g.add(par);
      /* alça de entrada e mangueiras */
      const m2 = [];
      for (let i = 0; i <= 10; i++) m2.push(new T.Vector3(l * (1.5 + 0.35 * Math.sin(i * 0.3)), -1.75 - i * 0.12, -2.95 + i * 0.18 + 0.05 * Math.sin(i * 1.7)));
      const ma = new T.TubeGeometry(new T.CatmullRomCurve3(m2), 110, 0.05, 9),
        mp = ma.attributes.position,
        mn = ma.attributes.normal;
      for (let i = 0; i < mp.count; i++) {
        const k = (Math.floor(i / 10) & 1) * 0.013;
        mp.setXYZ(i, mp.getX(i) + mn.getX(i) * k, mp.getY(i) + mn.getY(i) * k, mp.getZ(i) + mn.getZ(i) * k);
      }
      poe(ma, borracha);
    }
    /* coluna do meio */
    perfil([[-0.52, -2.72], [0.52, -2.72], [0.62, -4], [-0.62, -4]], 1.2, cinza, -3.1, 0.05);
    /* alça amarela e preta de ejeção */
    {
      const f = document.createElement("canvas");
      f.width = 128;
      f.height = 32;
      const q = f.getContext("2d");
      q.fillStyle = "#e2b21a";
      q.fillRect(0, 0, 128, 32);
      q.fillStyle = "#121212";
      for (let i = -1; i < 5; i++) {
        q.beginPath();
        q.moveTo(i * 32, 32);
        q.lineTo(i * 32 + 16, 32);
        q.lineTo(i * 32 + 32, 0);
        q.lineTo(i * 32 + 16, 0);
        q.fill();
      }
      const t = new T.CanvasTexture(f);
      t.colorSpace = T.SRGBColorSpace;
      t.wrapS = T.RepeatWrapping;
      t.repeat.set(5, 1);
      const c = new T.CatmullRomCurve3([[-0.2, -2.9, -1.35], [-0.22, -2.62, -1.38], [-0.12, -2.46, -1.4], [0.12, -2.46, -1.4], [0.22, -2.62, -1.38], [0.2, -2.9, -1.35]].map((p) => new T.Vector3(...p)));
      poe(new T.TubeGeometry(c, 40, 0.042, 12), S(0xffffff, 0, 0.5, { map: t }));
    }
    /* ---------- instancia as peças pequenas ---------- */
    {
      const o = new T.Object3D(),
        cor = new T.Color(),
        inst = (geo, mat, n) => {
          const m = new T.InstancedMesh(geo, mat, n);
          m.frustumCulled = false;
          m.castShadow = m.receiveShadow = true;
          g.add(m);
          return m;
        };
      const it = inst(cx(1, 1, 1, 0.16), S(0xffffff, 0, 0.55), teclas.length);
      teclas.forEach(([x, y, z, w, h, c, rx], i) => {
        o.position.set(x, y, z);
        o.rotation.set(rx, 0, 0);
        o.scale.set(w, h, 0.05);
        o.updateMatrix();
        it.setMatrixAt(i, o.matrix);
        it.setColorAt(i, cor.set(c));
      });
      const ib = inst(new T.CylinderGeometry(0.034, 0.038, 0.03, 6).rotateX(Math.PI / 2), metal, chaves.length),
        ih = inst(new T.CylinderGeometry(0.02, 0.011, 0.13, 10).translate(0, 0.065, 0).rotateX(Math.PI / 2), metal, chaves.length);
      chaves.forEach(([x, y, z, rx, t], i) => {
        o.scale.setScalar(1);
        o.position.set(x, y, z);
        o.rotation.set(rx, 0, 0);
        o.updateMatrix();
        ib.setMatrixAt(i, o.matrix);
        o.rotation.set(rx + t, 0, 0);
        o.updateMatrix();
        ih.setMatrixAt(i, o.matrix);
      });
      const kn = new T.CylinderGeometry(0.9, 1, 0.9, 24).rotateX(Math.PI / 2).translate(0, 0, 0.45),
        ik = inst(kn, preto, giros.length),
        il = inst(new T.BoxGeometry(0.14, 0.8, 0.06).translate(0, 0.42, 0.92), S(0xe6e6df, 0, 0.6), giros.length);
      giros.forEach(([x, y, z, rx, r], i) => {
        o.position.set(x, y, z);
        o.rotation.set(rx, 0, 0);
        o.rotateZ(sorte() * 5);
        o.scale.setScalar(r);
        o.updateMatrix();
        ik.setMatrixAt(i, o.matrix);
        il.setMatrixAt(i, o.matrix);
      });
    }
    /* ---------- mãos: luva de voo e manga, de gente de verdade ---------- */
    const mao = new T.Group(),
      gas = new T.Group();
    const em = (gr, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = poe(geo, mat, x, y, z, rx, ry, rz);
      gr.add(m);
      return m;
    };
    const dado = (b, C) => {
      const s = atob(b),
        u = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
      return new C(u.buffer);
    };
    const braco = (gr, l) => {
      const D = window.MaosDados?.[l];
      if (!D) return;
      for (const m in D) {
        const p = dado(D[m].p, Int16Array),
          q = new Float32Array(p.length),
          uv = new Float32Array((p.length / 3) * 2);
        for (let i = 0; i < p.length; i++) q[i] = p[i] / 3000;
        for (let i = 0; i < p.length / 3; i++) {
          const a = Math.atan2(q[i * 3 + 1] - 0.1, q[i * 3]);
          uv[i * 2] = a * 0.5;
          uv[i * 2 + 1] = q[i * 3 + 2] * 0.5;
        }
        const k = new T.BufferGeometry();
        k.setAttribute("position", new T.BufferAttribute(q, 3));
        k.setAttribute("normal", new T.BufferAttribute(dado(D[m].n, Int8Array), 3, true));
        k.setAttribute("uv", new T.BufferAttribute(uv, 2));
        k.setIndex(new T.BufferAttribute(dado(D[m].i, Uint16Array), 1));
        em(gr, k, m === "luva" ? luva : pano, 0, 0, 0);
      }
    };
    g.add(mao, gas);
    mao.position.set(1.22, -2.35, -2.05);
    /* manche: haste com sanfona, punho anatômico, gatilho, botão vermelho e chapeuzinho */
    em(mao, new T.CylinderGeometry(0.05, 0.07, 0.6, 16), metal, 0, 0.12, 0);
    for (let i = 0; i < 5; i++) em(mao, new T.TorusGeometry(0.17 - i * 0.018, 0.028, 8, 24), borracha, 0, -0.1 + i * 0.05, 0, Math.PI / 2);
    const punho = new T.LatheGeometry([[0.001, 0], [0.1, 0], [0.098, 0.04], [0.074, 0.08], [0.07, 0.2], [0.078, 0.3], [0.07, 0.42], [0.088, 0.5], [0.1, 0.56], [0.098, 0.66], [0.07, 0.71], [0.001, 0.72]].map((p) => new T.Vector2(...p)), 24);
    em(mao, punho, preto, 0, 0.36, 0, 0.1);
    em(mao, new T.CylinderGeometry(0.03, 0.034, 0.05, 16), S(0xb8200f, 0, 0.35), 0.045, 1.07, 0.1, 0.5);
    em(mao, new T.CylinderGeometry(0.032, 0.024, 0.05, 8), borda, -0.045, 1.08, 0.09, 0.5);
    em(mao, cx(0.05, 0.12, 0.05), S(0xb8200f, 0, 0.4), 0, 0.88, -0.05, 0.4);
    const pd = new T.Group();
    pd.position.set(0, 0.66, 0.03);
    pd.scale.setScalar(0.4);
    pd.rotation.set(0.42, 0.22, 0);
    mao.add(pd);
    const pd2 = new T.Group();
    pd2.rotation.z = Math.PI / 2;
    pd.add(pd2);
    braco(pd2, "R");
    /* acelerador duplo */
    gas.position.set(-1.25, -2.0, -2.1);
    for (const x of [-0.12, 0.12]) em(gas, cx(0.06, 0.5, 0.1), metal, x, 0.0, 0);
    em(gas, new T.CapsuleGeometry(0.085, 0.34, 6, 18), preto, 0, 0.26, 0, 0, 0, 1.57);
    em(gas, new T.SphereGeometry(0.03, 12, 8), S(0xb8200f, 0, 0.4), 0.18, 0.33, -0.03);
    const pg = new T.Group();
    pg.position.set(0.02, 0.27, 0.03);
    pg.scale.setScalar(0.4);
    pg.rotation.set(0.38, -0.3, 0);
    gas.add(pg);
    braco(pg, "L");
    /* pernas de macacão, com prancheta de voo na coxa */
    for (const l of [-1, 1]) {
      const c = new T.CatmullRomCurve3([[l * 0.62, -3.0, -2.9], [l * 0.66, -2.78, -2.2], [l * 0.72, -2.82, -1.4], [l * 0.7, -3.0, -0.4]].map((p) => new T.Vector3(...p))),
        q = new T.TubeGeometry(c, 60, 0.36, 24),
        p = q.attributes.position,
        n = q.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        const a = Math.floor(i / 25),
          k = 0.025 * Math.sin(a * 0.9 + Math.sin((i % 25) * 0.6) * 2.2) + 0.015 * Math.sin(a * 2.1 + (i % 25));
        p.setXYZ(i, p.getX(i) + n.getX(i) * k, p.getY(i) + n.getY(i) * k, p.getZ(i) + n.getZ(i) * k);
      }
      q.computeVertexNormals();
      poe(q, pano);
      poe(new T.TorusGeometry(0.375, 0.03, 8, 40), borracha, l * 0.68, -2.79, -1.85, 0.1).scale.set(1, 1, 3);
    }
    {
      const m = chapa(0.5, 0.7, (F) => {
        F.risca(0, 0, 0.5, 0.7, "#d8d4c4");
        F.q.strokeStyle = "#7a8a90";
        F.q.lineWidth = 1.5;
        for (let i = 0; i < 9; i++) {
          F.q.beginPath();
          F.q.moveTo(8, 50 + i * 11);
          F.q.bezierCurveTo(30, 30 + i * 14, 70, 70 + i * 8, 104, 44 + i * 12);
          F.q.stroke();
        }
        F.letra("CARTA 07", 0.25, 0.09, 0.06, "#2a2a28");
        F.risca(0.2, 0.32, 0.12, 0.012, "#c0321e");
        F.risca(0.3, 0.3, 0.012, 0.2, "#c0321e");
      });
      poe(cx(0.54, 0.05, 0.74, 0.02), borda, 0.74, -2.42, -1.75, 0.02, 0, -0.18);
      poe(new T.PlaneGeometry(0.48, 0.66).rotateX(-Math.PI / 2), m, 0.745, -2.392, -1.75, 0.02, 0, -0.18);
    }
    /* ---------- arco do vidro: perfil largo com borracha e parafusos ---------- */
    const arco = (rx, ry, y0, z, larg, esp, mat, incl) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * Math.PI;
        pts.push(new T.Vector3(Math.cos(a) * rx, y0 + Math.sin(a) * ry, z - Math.sin(a) * incl));
      }
      const c = new T.CatmullRomCurve3(pts),
        q = new T.TubeGeometry(c, 60, 1, 12),
        p = q.attributes.position,
        o = new T.Vector3();
      /* achata: largo pra frente e fino pra dentro */
      for (let i = 0; i < p.count; i++) {
        c.getPointAt(Math.floor(i / 13) / 60, o);
        const x = p.getX(i) - o.x,
          y = p.getY(i) - o.y,
          k = p.getZ(i) - o.z;
        p.setXYZ(i, o.x + x * esp, o.y + y * esp, o.z + k * larg);
      }
      q.computeVertexNormals();
      return poe(q, mat);
    };
    const arcos = [arco(2.72, 3.05, -1.2, -2.5, 0.2, 0.1, cinza, -0.5), arco(2.62, 2.95, -1.2, -2.46, 0.16, 0.035, borracha, -0.5)];
    {
      const pr = new T.InstancedMesh(new T.CylinderGeometry(0.028, 0.03, 0.03, 6), metal, 26),
        o = new T.Object3D();
      for (let i = 0; i < 26; i++) {
        const a = ((i + 0.5) / 26) * Math.PI;
        o.position.set(Math.cos(a) * 2.65, -1.2 + Math.sin(a) * 2.98, -2.38 + Math.sin(a) * 0.5);
        o.rotation.set(1.3, 0, a);
        o.updateMatrix();
        pr.setMatrixAt(i, o.matrix);
      }
      pr.frustumCulled = false;
      g.add(pr);
      arcos.push(pr);
    }
    /* visor: duas lâminas de vidro inclinadas num suporte de metal */
    const lam = new T.MeshStandardMaterial({ color: 0x86b89a, transparent: true, opacity: 0.09, roughness: 0.04, metalness: 0, depthWrite: false, fog: false, side: T.DoubleSide });
    for (const l of [-1, 1]) {
      poe(cx(0.05, 0.96, 0.09, 0.02), preto, l * 0.62, -0.2, -3.32, -0.16);
      poe(cx(0.09, 0.2, 0.34, 0.03), preto, l * 0.62, -0.62, -3.24);
    }
    poe(cx(1.2, 0.12, 0.5, 0.04), preto, 0, -0.68, -3.2);
    poe(new T.PlaneGeometry(1.2, 0.92), lam, 0, -0.18, -3.36, -0.16);
    poe(new T.PlaneGeometry(1.2, 0.5), lam, 0, -0.36, -3.12, -0.5);
    poe(new T.CylinderGeometry(0.17, 0.2, 0.05, 28), S(0x0a1a14, 0.1, 0.08), 0, -0.61, -3.2);
    /* espelhos na moldura */
    for (const l of [-1, 1]) {
      poe(new T.CylinderGeometry(0.018, 0.018, 0.4, 8), metal, l * 1.06, 1.72, -2.5, 0.2, 0, -l * 0.25);
      poe(cx(0.46, 0.2, 0.07, 0.08), borda, l * 1.0, 1.5, -2.44, 0.35, -l * 0.3, -l * 0.32);
      poe(cx(0.39, 0.14, 0.01, 0.06), S(0xaab8c2, 1, 0.06), l * 0.995, 1.5, -2.395, 0.35, -l * 0.3, -l * 0.32);
    }
    /* reflexo leve no vidro da capota */
    const rf = document.createElement("canvas");
    rf.width = rf.height = 128;
    const r2 = rf.getContext("2d"),
      gr = r2.createLinearGradient(0, 0, 128, 110);
    gr.addColorStop(0, "#fff0");
    gr.addColorStop(0.3, "#ffffff22");
    gr.addColorStop(0.38, "#ffffff05");
    gr.addColorStop(0.62, "#ffffff00");
    gr.addColorStop(0.7, "#ffffff18");
    gr.addColorStop(0.78, "#fff0");
    r2.fillStyle = gr;
    r2.fillRect(0, 0, 128, 128);
    poe(new T.PlaneGeometry(22, 15), new T.MeshBasicMaterial({ map: new T.CanvasTexture(rf), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.5, fog: false }), 0, 1, -4.6);
    g.traverse((o) => o.layers.set(camada));

    /* ---------- telas ---------- */
    let rel = 0;
    /* desenho das telas em 256x256 cada (o dobro na textura): radar âmbar, horizonte colorido, armas com a silhueta do caça */
    const F1 = (k, b = 700) => `${b} ${k}px "Saira Condensed", "Arial Narrow", Arial`;
    function pinta(d) {
      const V = "#ffb347",
        A = "#ffe0a0",
        q = t2;
      const txt = (t, x, y, k = 14, c = V, al = "left") => {
        q.font = F1(k);
        q.textAlign = al;
        q.fillStyle = c;
        q.fillText(t, x, y);
      };
      const teclado = (x0, c, cima, baixo) => {
        for (let k = 0; k < 5; k++) {
          const x = x0 + 128 + (k / 4 - 0.5) * 0.74 * 256;
          txt(cima[k], x, 14, 12, c, "center");
          txt(baixo[k], x, 250, 12, c, "center");
          q.fillRect(x - 6, 17, 12, 1);
          q.fillRect(x - 6, 238, 12, 1);
        }
      };
      q.fillStyle = "#0a0805";
      q.fillRect(0, 0, 768, 256);
      q.lineWidth = 1.5;
      /* esquerda: radar com mapa, varredura e marcas de rumo */
      q.save();
      q.beginPath();
      q.rect(0, 0, 256, 256);
      q.clip();
      q.translate(128, 146);
      q.save();
      q.rotate(d.yaw);
      const e = 95 / 1000,
        L = d.r;
      if (d.mini) {
        q.globalAlpha = 0.42;
        q.drawImage(d.mini, (-L - d.x) * e, (-L - d.z) * e, 2 * L * e, 2 * L * e);
        q.globalAlpha = 1;
      }
      for (const o of d.outros) {
        q.strokeStyle = q.fillStyle = o.m ? "#ff4530" : A;
        const x = (o.x - d.x) * e,
          y = (o.z - d.z) * e;
        if (o.m) {
          q.beginPath();
          q.moveTo(x, y - 6);
          q.lineTo(x + 5, y + 5);
          q.lineTo(x - 5, y + 5);
          q.fill();
        } else {
          q.fillRect(x - 3, y - 3, 6, 6);
          q.strokeRect(x - 6, y - 6, 12, 12);
        }
      }
      q.strokeStyle = V;
      for (let a = 0; a < 36; a++) {
        const c = Math.cos(a * 0.1745),
          s = Math.sin(a * 0.1745);
        q.globalAlpha = 0.7;
        q.beginPath();
        q.moveTo(c * 98, s * 98);
        q.lineTo(c * (a % 3 ? 94 : 89), s * (a % 3 ? 94 : 89));
        q.stroke();
      }
      q.globalAlpha = 1;
      for (const [t, a] of [["N", 0], ["L", 1.5708], ["S", 3.1416], ["O", 4.7124]]) {
        q.save();
        q.rotate(a);
        q.translate(0, -78);
        q.rotate(-a - d.yaw);
        txt(t, 0, 5, 14, A, "center");
        q.restore();
      }
      q.restore();
      q.globalAlpha = 0.55;
      for (const r of [48, 98]) {
        q.beginPath();
        q.arc(0, 0, r, 0, 7);
        q.stroke();
      }
      const va = ((rel * 0.35) % 2.2) - 1.1;
      for (let k = 0; k < 8; k++) {
        q.globalAlpha = 0.3 - k * 0.035;
        q.beginPath();
        q.moveTo(0, 0);
        q.lineTo(Math.sin(va - k * 0.05) * 98, -Math.cos(va - k * 0.05) * 98);
        q.stroke();
      }
      q.globalAlpha = 1;
      q.fillStyle = "#fff";
      q.beginPath();
      q.moveTo(0, -9);
      q.lineTo(3, 0);
      q.lineTo(9, 5);
      q.lineTo(3, 4);
      q.lineTo(0, 8);
      q.lineTo(-3, 4);
      q.lineTo(-9, 5);
      q.lineTo(-3, 0);
      q.fill();
      q.restore();
      teclado(0, V, ["CRM", "TWS", "RADAR", "NORM", "CNTL"], ["SWAP", "HSD", "FCR", "SMS", "DCLT"]);
      /* centro: horizonte com graus, arco de inclinação, réguas de velocidade e altura */
      q.save();
      q.beginPath();
      q.rect(257, 0, 254, 256);
      q.clip();
      q.translate(384, 128);
      q.save();
      q.rotate(d.roll);
      const y = d.pitch * 172,
        ceu = q.createLinearGradient(0, y - 220, 0, y),
        ch = q.createLinearGradient(0, y, 0, y + 200);
      ceu.addColorStop(0, "#0d3a78");
      ceu.addColorStop(1, "#4a98d6");
      ch.addColorStop(0, "#7a5226");
      ch.addColorStop(1, "#2e1c0c");
      q.fillStyle = ceu;
      q.fillRect(-300, y - 500, 600, 500);
      q.fillStyle = ch;
      q.fillRect(-300, y, 600, 500);
      q.strokeStyle = "#fff";
      q.lineWidth = 2;
      q.beginPath();
      q.moveTo(-300, y);
      q.lineTo(300, y);
      q.stroke();
      q.lineWidth = 1.5;
      for (let k = -9; k <= 9; k++)
        if (k) {
          const w = k % 2 ? 14 : 30,
            yy = y - k * 15;
          if (Math.abs(yy) > 92) continue;
          q.beginPath();
          q.moveTo(-w, yy);
          q.lineTo(w, yy);
          q.stroke();
          if (k % 2 === 0) {
            txt(String(Math.abs(k * 5)), w + 5, yy + 4, 11, "#fff");
            txt(String(Math.abs(k * 5)), -w - 5, yy + 4, 11, "#fff", "right");
          }
        }
      q.fillStyle = "#fff";
      q.beginPath();
      q.moveTo(0, -96);
      q.lineTo(6, -85);
      q.lineTo(-6, -85);
      q.fill();
      q.restore();
      q.strokeStyle = "#fff";
      for (const a of [-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60]) {
        const r = (a * Math.PI) / 180;
        q.beginPath();
        q.moveTo(Math.sin(r) * 98, -Math.cos(r) * 98);
        q.lineTo(Math.sin(r) * (a % 30 ? 104 : 109), -Math.cos(r) * (a % 30 ? 104 : 109));
        q.stroke();
      }
      q.strokeStyle = "#111";
      for (const [w, c] of [[6, "#101010"], [3.4, "#ffd23c"]]) {
        q.lineWidth = w;
        q.strokeStyle = c;
        q.beginPath();
        q.moveTo(-60, 0);
        q.lineTo(-26, 0);
        q.lineTo(-26, 9);
        q.moveTo(60, 0);
        q.lineTo(26, 0);
        q.lineTo(26, 9);
        q.moveTo(-3, 0);
        q.lineTo(3, 0);
        q.stroke();
      }
      for (const [x, v, p] of [[-127, d.vel, 50], [87, d.alt, 50]]) {
        q.fillStyle = "#000a";
        q.fillRect(x, -92, 40, 184);
        q.save();
        q.beginPath();
        q.rect(x, -92, 40, 184);
        q.clip();
        for (let k = -4; k <= 4; k++) {
          const n = Math.round(v / p) * p + k * p;
          if (n >= 0) txt(String(n), x + 20, (v - n) * (26 / p) + 4, 11, "#d8dde0", "center");
        }
        q.restore();
        q.fillStyle = "#000";
        q.fillRect(x - 1, -11, 42, 22);
        q.strokeStyle = "#fff";
        q.lineWidth = 1.5;
        q.strokeRect(x - 1, -11, 42, 22);
        txt(String(Math.round(v)), x + 20, 6, 17, "#7dff9a", "center");
      }
      txt("km/h", -107, 106, 12, "#7dff9a", "center");
      txt("m", 107, 106, 12, "#7dff9a", "center");
      q.fillStyle = "#000b";
      q.fillRect(-24, 106, 48, 20);
      txt(String(Math.round((((-d.yaw * 57.2958) % 360) + 360) % 360)).padStart(3, "0"), 0, 122, 17, "#fff", "center");
      q.restore();
      /* direita: armas com o caça visto de cima */
      q.lineWidth = 1.5;
      q.strokeStyle = V;
      q.save();
      q.translate(640, 112);
      q.globalAlpha = 0.9;
      q.beginPath();
      [[0, -76], [7, -48], [12, -30], [15, -14], [62, 22], [62, 32], [20, 34], [20, 42], [40, 58], [40, 66], [12, 62], [8, 68], [0, 66]].forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
      [[-8, 68], [-12, 62], [-40, 66], [-40, 58], [-20, 42], [-20, 34], [-62, 32], [-62, 22], [-15, -14], [-12, -30], [-7, -48], [0, -76]].forEach(([x, y]) => q.lineTo(x, y));
      q.stroke();
      q.globalAlpha = 1;
      for (let k = 0; k < d.cap; k++) {
        const x = (k & 1 ? 1 : -1) * (26 + (k >> 1) * 15),
          y = 2 + (k >> 1) * 9,
          tem = k < d.ms;
        q.fillStyle = tem ? "#7dff9a" : "#0a0805";
        q.strokeStyle = tem ? "#7dff9a" : "#8a5a24";
        q.beginPath();
        q.moveTo(x, y - 12);
        q.lineTo(x + 3, y - 5);
        q.lineTo(x + 3, y + 22);
        q.lineTo(x - 3, y + 22);
        q.lineTo(x - 3, y - 5);
        q.closePath();
        q.fill();
        q.stroke();
      }
      q.restore();
      const barra = (n, v, x, cor) => {
        q.strokeStyle = V;
        q.strokeRect(x, 50, 13, 138);
        q.fillStyle = cor;
        const h = 134 * Math.max(0, Math.min(1, v));
        q.fillRect(x + 2, 186 - h, 9, h);
        txt(n, x + 6, 204, 13, V, "center");
      };
      barra("Vida", d.hp / 100, 528, d.hp < 35 ? "#ff3a2a" : "#7dff9a");
      barra("Turbo", d.turbo, 739, A);
      txt("Iscas " + d.iscas, 640, 204, 15, A, "center");
      const av = d.alerta ? "MÍSSIL!" : d.travado ? "ALVO TRAVADO" : "";
      if (av) {
        q.fillStyle = d.alerta && rel % 2 ? "#ff3a2a" : "#000";
        q.fillRect(580, 210, 120, 22);
        txt(av, 640, 227, 17, d.alerta ? "#fff" : "#7dff9a", "center");
      }
      teclado(512, V, ["STBY", "A-A", "ARMAS", "INV", "CLR"], ["SWAP", "FLIR", "WPN", "CMDS", "S-J"]);
      q.fillStyle = "#000";
      q.fillRect(254, 0, 3, 256);
      q.fillRect(511, 0, 3, 256);
      tt.needsUpdate = true;
    }
    /* reflexo e luz do céu de verdade nos metais e no couro */
    function ambiente(tex, k) {
      g.traverse((o) => {
        for (const m of [].concat(o.material || []))
          if (m.isMeshStandardMaterial) {
            m.envMap = tex;
            m.envMapIntensity = k;
            m.needsUpdate = true;
          }
      });
    }
    let espera = 0;
    const eu = new T.Euler(),
      qb = new T.Quaternion();
    return {
      g,
      ambiente,
      /* bal: balanço {x,y,r} do corpo do piloto; d: dados das telas */
      atualizar(dt, cam, bal, d) {
        g.position.copy(cam.position);
        g.quaternion.copy(cam.quaternion).multiply(qb.setFromEuler(eu.set(bal.y, bal.x, bal.r)));
        /* em pé o campo é estreito: aproxima as laterais pra moldura aparecer */
        mao.rotation.set((bal.iy || 0) * 0.16, 0, -(bal.ix || 0) * 0.2);
        gas.rotation.x += ((bal.tb ? -0.42 : 0.1) - gas.rotation.x) * 0.12;
        const k = cam.aspect < 1 ? 0.62 : 1;
        const em = cam.aspect < 1;
        mao.position.set(em ? 1.24 : 1.82, em ? -2.36 : -2.08, -2.05);
        gas.position.set(em ? -1.28 : -1.85, em ? -2.02 : -1.72, -2.1);
        g.scale.set(k, cam.aspect < 1 ? 0.92 : 0.82, 1);
        for (const a of arcos) a.scale.set(cam.aspect < 1 ? 0.92 : 1.35, cam.aspect < 1 ? 1.12 : 0.92, 1);
        if ((espera -= dt) <= 0) {
          espera = 0.12;
          rel++;
          pinta(d);
        }
      },
    };
  },
};
