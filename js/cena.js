/* Cena de cinema: atiraram no jumbo do Barão. Quatro tomadas com os pilotos da escolta no rádio,
   e no fim os cinco largam a formação e vêm atrás do jogador. A gravação (voz + música) é uma faixa só. */
window.Cena = {
  /* começo e fim de cada fala, em segundos (sai de voz2/cena.py) */
  TEMPOS: {"pt": [[0.4, 2.11], [2.15, 3.06], [3.09, 4.5], [4.53, 6.85]], "en": [[0.4, 1.96], [1.99, 2.89], [2.93, 4.22], [4.25, 6.85]], "es": [[0.4, 2.35], [2.38, 3.28], [3.31, 4.69], [4.72, 6.85]]},
  TEXTO: {
    pt: ["Mayday! O jumbo foi atingido!", "Quem foi o maluco?", "Achei! Alvo na mira!", "Escolta, quebrar formação! Derrubem ele!"],
    en: ["Mayday! The Baron's jumbo is hit!", "Who did that?", "Got him! Target locked!", "Escort, break formation! Take him down!"],
    es: ["¡Mayday! ¡Le dieron al jumbo del Barón!", "¿Quién fue el loco?", "¡Lo tengo! ¡Blanco fijado!", "¡Escolta, rompan formación! ¡Derríbenlo!"],
  },
  QUEM: { pt: ["Escolta 3", "Líder da escolta", "Escolta 2", "Líder da escolta"], en: ["Escort 3", "Escort leader", "Escort 2", "Escort leader"], es: ["Escolta 3", "Líder de la escolta", "Escolta 2", "Líder de la escolta"] },
  DURA: 7.6,
  /* o: { com, altura(x,z), mudo, fim() } */
  criar(X, o) {
    const { T, P, clamp, lerp, rnd } = X,
      V = () => new T.Vector3(),
      a = V(),
      b = V(),
      olho = V(),
      alvo = V(),
      com = o.com,
      j = com.jumbo;
    let lg = "pt";
    try {
      lg = document.documentElement.lang.slice(0, 2);
    } catch {}
    if (!window.Cena.TEXTO[lg]) lg = "pt";
    const TM = window.Cena.TEMPOS[lg],
      corte = [0, TM[1][0] - 0.08, TM[2][0] - 0.08, TM[3][0] - 0.08];
    let t = 0,
      tomada = -1,
      acabou = false,
      soltou = false,
      bum = 0;
    const camadas = (mundo) =>
      P.g.traverse((m) => {
        m.layers.set(mundo ? 0 : 1);
        if (mundo) m.layers.enable(4);
      });
    if (!P.baz) camadas(true);
    X.congela = true;
    com.pausa = true;
    if (!o.mudo) window.Falas?.toca("cena_" + lg, "cena", 1.25);
    const leg = document.getElementById("legE"),
      lider = () => com.esc.find((e) => e.vivo) || j,
      dois = () => com.esc.filter((e) => e.vivo)[1] || lider();
    const motor = (v) => v.set(17, -4.2, -4).applyMatrix4(j.g.matrixWorld);
    function passo(dt) {
      if (acabou) return;
      t += dt;
      const n = t < corte[1] ? 0 : t < corte[2] ? 1 : t < corte[3] ? 2 : 3;
      if (n !== tomada) {
        tomada = n;
        leg.replaceChildren(Object.assign(document.createElement("b"), { textContent: window.Cena.QUEM[lg][n] }), window.Cena.TEXTO[lg][n]);
        if (n === 2) X.beep(1250, 0.1);
      }
      /* explosões no motor atingido */
      if (n === 0 && j.g.visible && t > bum) {
        bum = t + rnd(0.75, 0.4);
        X.boom(motor(a), rnd(1, 0.6));
        X.sfx(420, 1.1, 0.8);
        X.treme(0.9);
      }
      if (n === 3 && !soltou) {
        soltou = true;
        com.ataca();
        X.sfx(900, 1.6, 0.8, "bandpass");
      }
      if (t > window.Cena.DURA) fim();
    }
    function camera(cam) {
      X.semEu = true;
      const u = t - corte[tomada < 0 ? 0 : tomada];
      if (tomada <= 0) {
        /* o gigante passa rente à câmera, pegando fogo */
        b.set(-j.d.z, 0, j.d.x);
        olho.copy(j.p).addScaledVector(j.d, 74 - u * 22).addScaledVector(b, 58 - u * 7);
        olho.y += 3 + u * 5;
        alvo.copy(j.p).addScaledVector(j.d, 6 - u * 4);
      } else if (tomada === 1) {
        /* de cara com o líder */
        const e = lider();
        b.set(-e.d.z, 0, e.d.x);
        olho.copy(e.p).addScaledVector(e.d, 17 - u * 2.5).addScaledVector(b, 6.5 - u * 2);
        olho.y += 3.4;
        alvo.copy(e.p).addScaledVector(e.d, 3);
        alvo.y += 1.2;
      } else if (tomada === 2) {
        /* por cima do ombro da escolta, com o jogador na mira */
        const e = dois();
        a.subVectors(P.p, e.p).normalize();
        olho.copy(e.p).addScaledVector(a, -30 + u * 4);
        olho.y += 8;
        olho.x += -a.z * 5;
        olho.z += a.x * 5;
        alvo.copy(P.p);
      } else {
        /* os cinco vindo pra cima do jogador */
        a.set(0, 0, 0);
        let q = 0;
        for (const e of com.esc) if (e.vivo) a.add(e.p), q++;
        q ? a.divideScalar(q) : a.copy(j.p);
        /* do lado do jogador, vendo os cinco virarem de asa em pé e crescerem na tela */
        b.subVectors(P.p, a);
        b.y *= 0.2;
        b.normalize();
        olho.copy(a).addScaledVector(b, 118 + u * 12);
        olho.x += -b.z * (26 - u * 9);
        olho.z += b.x * (26 - u * 9);
        olho.y += 5 + u * 2;
        alvo.copy(a);
      }
      olho.y = Math.max(olho.y, Math.max(0, o.altura(olho.x, olho.z)) + 5);
      const s = 0.09;
      cam.position.copy(olho).add(a.set(Math.sin(t * 7.3) * s, Math.sin(t * 9.1 + 1) * s, Math.sin(t * 8.2 + 2) * s));
      cam.up.set(Math.sin(t * 0.9) * 0.05, 1, 0);
      cam.lookAt(alvo);
      cam.up.set(0, 1, 0);
      return true;
    }
    function fim(calado) {
      if (acabou) return;
      acabou = true;
      if (t < window.Cena.DURA) window.Falas?.para();
      if (!P.baz) camadas(false);
      com.pausa = false;
      if (!soltou) com.ataca();
      X.congela = false;
      X.semEu = false;
      leg.textContent = "";
      if (!calado) X.encaixaCamera();
      o.fim(calado);
    }
    return {
      passo,
      camera,
      fim,
      pula: () => t > 0.8 && fim(),
      get mira() {
        return tomada === 2;
      },
      get t() {
        return t;
      },
    };
  },
};
