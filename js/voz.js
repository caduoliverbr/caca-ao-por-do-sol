/* Canal de voz da sala. O navegador não deixa ligar aparelho com aparelho aqui, então a voz vai
   comprimida (qualidade de rádio, 8 kHz) por uma sala só de áudio ao lado da sala do jogo. */
window.Voz = {
  /* no site a voz vai direto de um celular pro outro, com som bom */
  direta(r) {
    const caixas = new Map();
    let fluxo = null,
      ac = null,
      meu = null;
    const nivel = (fl) => {
      try {
        ac ||= new (window.AudioContext || window.webkitAudioContext)();
        const a = ac.createAnalyser();
        a.fftSize = 512;
        ac.createMediaStreamSource(fl).connect(a);
        const d = new Uint8Array(512);
        return () => {
          a.getByteTimeDomainData(d);
          let m = 0;
          for (const v of d) m = Math.max(m, Math.abs(v - 128));
          return m > 7;
        };
      } catch {
        return () => false;
      }
    };
    r.onPeerStream((fl, { peerId }) => {
      caixas.get(peerId)?.el.remove();
      const el = document.createElement("audio");
      el.autoplay = true;
      el.playsInline = true;
      el.srcObject = fl;
      document.body.append(el);
      el.play().catch(() => {});
      caixas.set(peerId, { el, fala: nivel(fl) });
    });
    r.onPeerLeave(({ peerId }) => {
      caixas.get(peerId)?.el.remove();
      caixas.delete(peerId);
    });
    r.onPeerJoin(({ peerId }) => fluxo && r.addStream(fluxo, { target: peerId }).catch(() => {}));
    const api = {
      ligado: false,
      async liga() {
        const f = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        fluxo = f;
        meu = nivel(f);
        await r.addStream(f);
        api.ligado = true;
      },
      desliga() {
        if (fluxo) {
          r.removeStream(fluxo);
          fluxo.getTracks().forEach((t) => t.stop());
        }
        fluxo = meu = null;
        api.ligado = false;
      },
      ouve() {
        ac?.resume?.().catch?.(() => {});
        for (const c of caixas.values()) if (c.el.paused) c.el.play().catch(() => {});
      },
      get falando() {
        return [...caixas].filter(([, c]) => c.fala()).map(([id]) => id);
      },
      get euFalo() {
        return !!meu?.();
      },
      async sai() {
        api.desliga();
        for (const c of caixas.values()) c.el.remove();
        caixas.clear();
        ac?.close?.().catch?.(() => {});
      },
    };
    return api;
  },
  async criar(ns, nome, salaJogo) {
    if (salaJogo?.audio) return window.Voz.direta(salaJogo.audio);
    const sala = await ns.join(nome + "-voz");
    const TAXA = 8000,
      BLOCO = 800; // 100 ms
    const PASSO = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767],
      IND = [-1, -1, -1, -1, 2, 4, 6, 8];
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    /* ADPCM: 4 bits por amostra */
    let pe = 0,
      ie = 0;
    const passo = (c, p, i) => {
      const s = PASSO[i];
      let d = s >> 3;
      if (c & 4) d += s;
      if (c & 2) d += s >> 1;
      if (c & 1) d += s >> 2;
      return [lim(p + (c & 8 ? -d : d), -32768, 32767), lim(i + IND[c & 7], 0, 88)];
    };
    function aperta(f) {
      const o = new Uint8Array(3 + f.length / 2);
      o[0] = pe & 255;
      o[1] = (pe >> 8) & 255;
      o[2] = ie;
      for (let k = 0; k < f.length; k++) {
        const s = PASSO[ie];
        let d = Math.round(lim(f[k], -1, 1) * 32767) - pe,
          c = 0;
        if (d < 0) {
          c = 8;
          d = -d;
        }
        if (d >= s) {
          c |= 4;
          d -= s;
        }
        if (d >= s >> 1) {
          c |= 2;
          d -= s >> 1;
        }
        if (d >= s >> 2) c |= 1;
        [pe, ie] = passo(c, pe, ie);
        o[3 + (k >> 1)] |= k & 1 ? c << 4 : c;
      }
      let t = "";
      for (const b of o) t += String.fromCharCode(b);
      return btoa(t);
    }
    function solta(t) {
      const b = atob(t),
        n = (b.length - 3) * 2,
        f = new Float32Array(n);
      let p = b.charCodeAt(0) | (b.charCodeAt(1) << 8),
        i = lim(b.charCodeAt(2), 0, 88);
      if (p > 32767) p -= 65536;
      for (let k = 0; k < n; k++) {
        const c = (b.charCodeAt(3 + (k >> 1)) >> (k & 1 ? 4 : 0)) & 15;
        [p, i] = passo(c, p, i);
        f[k] = p / 32768;
      }
      return f;
    }

    /* ---------- ouvir ---------- */
    let ac = null,
      saida = null;
    const falas = new Map(); // participante -> {seq, prox, ate}
    function som() {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const f = ac.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = 1500;
        f.Q.value = 0.35;
        saida = ac.createGain();
        saida.gain.value = 1.9;
        f.connect(saida).connect(ac.destination);
        saida.entra = f;
      }
      ac.resume?.().catch?.(() => {});
      return ac;
    }
    function toca(q, f) {
      if (!ac || api.surdo) return;
      /* sobe pra 24 kHz ligando os pontos: tem aparelho que recusa 8 kHz */
      const b = ac.createBuffer(1, f.length * 3, TAXA * 3),
        d = b.getChannelData(0);
      for (let i = 0; i < f.length; i++) {
        const a = f[i],
          c = f[Math.min(i + 1, f.length - 1)];
        d[i * 3] = a;
        d[i * 3 + 1] = a + (c - a) / 3;
        d[i * 3 + 2] = a + ((c - a) * 2) / 3;
      }
      const s = ac.createBufferSource(),
        t = ac.currentTime;
      s.buffer = b;
      s.connect(saida.entra);
      if (q.prox < t + 0.02 || q.prox > t + 0.7) q.prox = t + 0.16;
      s.start(q.prox);
      q.prox += b.duration;
    }
    sala.onPeers(({ peers }) => {
      for (const p of peers) {
        const m = p.presence;
        if (p.sameTab || !m || !Array.isArray(m.a) || !Number.isFinite(m.q)) continue;
        let q = falas.get(p.peer);
        if (!q) falas.set(p.peer, (q = { seq: m.q, prox: 0, ate: 0 }));
        const novos = Math.min(m.q - q.seq, m.a.length);
        if (m.q < q.seq) q.seq = m.q;
        if (novos <= 0) continue;
        q.seq = m.q;
        q.ate = performance.now() + 350;
        for (const t of m.a.slice(-novos)) {
          if (typeof t !== "string" || t.length > 900) continue;
          try {
            toca(q, solta(t));
          } catch {}
        }
      }
    });

    /* ---------- falar ---------- */
    let fluxo = null,
      no = null,
      fonte = null,
      seq = 0,
      rabo = 0,
      falando = 0;
    const cauda = [];
    const api = {
      ligado: false,
      surdo: false,
      /* chamar dentro do toque no botão */
      async liga() {
        som();
        if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error("sem microfone"), { name: "NotAllowedError" });
        fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
        fonte = ac.createMediaStreamSource(fluxo);
        no = ac.createScriptProcessor(2048, 1, 1);
        const mudo = ac.createGain();
        mudo.gain.value = 0;
        const raz = ac.sampleRate / TAXA;
        let pos = 0,
          soma = 0,
          cont = 0,
          bl = new Float32Array(BLOCO),
          n = 0;
        no.onaudioprocess = (e) => {
          const x = e.inputBuffer.getChannelData(0);
          for (let i = 0; i < x.length; i++) {
            soma += x[i];
            cont++;
            if (++pos >= raz) {
              pos -= raz;
              bl[n++] = soma / cont;
              soma = cont = 0;
              if (n === BLOCO) {
                n = 0;
                manda(bl);
              }
            }
          }
        };
        fonte.connect(no);
        no.connect(mudo).connect(ac.destination);
        api.ligado = true;
      },
      desliga() {
        api.ligado = false;
        fluxo?.getTracks().forEach((t) => t.stop());
        fonte?.disconnect();
        no?.disconnect();
        fluxo = fonte = no = null;
      },
      ouve: som,
      /* quem tá falando agora */
      get falando() {
        const t = performance.now(),
          l = [];
        for (const [id, q] of falas) if (q.ate > t) l.push(id);
        return l;
      },
      get euFalo() {
        return performance.now() < falando;
      },
      async sai() {
        api.desliga();
        await sala.leave().catch(() => {});
        ac?.close?.().catch?.(() => {});
        ac = null;
      },
      _t: { aperta, solta, manda },
    };
    function manda(f) {
      let e = 0;
      for (const v of f) e += v * v;
      e = Math.sqrt(e / f.length);
      /* só transmite quando tem voz; segura um pouco pra não cortar o fim da frase */
      rabo = e > 0.012 ? 5 : rabo - 1;
      if (rabo <= 0) return;
      falando = performance.now() + 250;
      cauda.push(aperta(f));
      if (cauda.length > 3) cauda.shift();
      sala.presence({ q: ++seq, a: cauda.slice() }).catch(() => {});
    }
    return api;
  },
};
