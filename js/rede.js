/* Rede do site (fora do Claude), por dois caminhos ao mesmo tempo:
   1. direto de um celular pro outro (WebRTC, apresentados pela Trystero): rápido, mas muita rede de operadora bloqueia;
   2. por correios públicos e gratuitos (MQTT): sempre chega. Garante que todo mundo da sala se enxerga.
   Quem recebe junta os dois e fica com a mensagem mais nova. Passa por ali só apelido, escolhas e posição do caça.
   Imita a mesma interface de sala que o jogo já usa dentro do Claude. */
(() => {
  const CORREIOS = () => window.__correios || ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://test.mosquitto.org:8081/mqtt"];
  const SUMIU = 9000, // sem notícia por esse tempo: saiu da sala
    BATIDA = 1500;
  const te = new TextEncoder(),
    td = new TextDecoder();
  const sorte = () => Math.random().toString(36).slice(2, 12);

  /* cliente MQTT 3.1.1 mínimo: entra, assina, publica sem confirmação */
  function correio(url, topico, meuTopico, adeus, testamento, chegou, abriu) {
    let ws = null,
      vivo = false,
      fim = false,
      espera = 800,
      ping = 0,
      resto = new Uint8Array(0),
      relogio = 0,
      visto = 0;
    const texto = (s) => {
      const b = te.encode(s);
      return [b.length >> 8, b.length & 255, ...b];
    };
    const pacote = (tipo, corpo) => {
      const t = [];
      let n = corpo.length;
      do {
        t.push((n % 128) | (n > 127 ? 128 : 0));
        n = Math.floor(n / 128);
      } while (n);
      const p = new Uint8Array(1 + t.length + corpo.length);
      p[0] = tipo;
      p.set(t, 1);
      p.set(corpo, 1 + t.length);
      return p;
    };
    const cai = () => {
      if (!ws) return;
      const w = ws;
      ws = null;
      vivo = false;
      clearInterval(ping);
      w.onopen = w.onclose = w.onerror = w.onmessage = null;
      try {
        w.close();
      } catch {}
      if (fim) return;
      clearTimeout(relogio);
      relogio = setTimeout(liga, espera + Math.random() * 400);
      espera = Math.min(espera * 1.8, 12000);
    };
    function liga() {
      if (fim || ws) return;
      clearTimeout(relogio);
      resto = new Uint8Array(0);
      let w;
      try {
        w = ws = new WebSocket(url, "mqtt");
      } catch {
        return;
      }
      w.binaryType = "arraybuffer";
      const prazo = setTimeout(() => ws === w && !vivo && cai(), 9000);
      w.onopen = () => {
        const despedida = te.encode(testamento);
        w.send(pacote(0x10, [...texto("MQTT"), 4, 0x06, 0, 20, ...texto("caca" + sorte() + sorte()), ...texto(meuTopico), despedida.length >> 8, despedida.length & 255, ...despedida]));
      };
      w.onclose = w.onerror = () => ws === w && cai();
      w.onmessage = (e) => {
        if (ws !== w) return;
        visto = performance.now();
        const novo = new Uint8Array(e.data),
          b = new Uint8Array(resto.length + novo.length);
        b.set(resto);
        b.set(novo, resto.length);
        let i = 0;
        for (;;) {
          let n = 0,
            m = 1,
            k = i + 1,
            c = 128;
          while (k < b.length && c & 128 && k < i + 5) {
            c = b[k++];
            n += (c & 127) * m;
            m *= 128;
          }
          if (c & 128 || k + n > b.length) break;
          const tipo = b[i] >> 4;
          if (tipo === 2) {
            if (b[k + 1] !== 0) return cai();
            clearTimeout(prazo);
            w.send(pacote(0x82, [0, 1, ...texto(topico), 0]));
          } else if (tipo === 9) {
            vivo = true;
            espera = 800;
            clearInterval(ping);
            ping = setInterval(() => {
              if (performance.now() - visto > 26000) return cai();
              if (w.readyState === 1) w.send(pacote(0xc0, []));
            }, 8000);
            abriu();
          } else if (tipo === 3) {
            const t = (b[k] << 8) | b[k + 1],
              ini = k + 2 + t + (b[i] & 6 ? 2 : 0);
            try {
              chegou(JSON.parse(td.decode(b.subarray(ini, k + n))));
            } catch {}
          }
          i = k + n;
        }
        resto = b.slice(i);
      };
    }
    liga();
    return {
      get vivo() {
        return vivo;
      },
      manda(txt) {
        if (vivo && ws.readyState === 1 && ws.bufferedAmount < 65536) ws.send(pacote(0x30, [...texto(meuTopico), ...te.encode(txt)]));
      },
      /* voltou pra tela: a conexão antiga pode estar morta sem avisar */
      acorda() {
        if (fim) return;
        espera = 800;
        if (ws && vivo && ws.readyState === 1 && performance.now() - visto < 12000) return;
        if (ws) cai();
        liga();
      },
      fecha() {
        fim = true;
        clearTimeout(relogio);
        if (vivo && ws.readyState === 1) {
          ws.send(pacote(0x30, [...texto(meuTopico), ...te.encode(adeus)]));
          ws.send(pacote(0xe0, []));
        }
        const w = ws;
        vivo = false;
        clearInterval(ping);
        ws = null;
        if (w) {
          w.onclose = w.onerror = w.onmessage = w.onopen = null;
          setTimeout(() => {
            try {
              w.close();
            } catch {}
          }, 300);
        }
      },
    };
  }

  /* a mesma aba, mesmo depois de recarregar: serve pra não aparecer duas vezes na sala */
  let aba = "";
  try {
    aba = sessionStorage.getItem("caca-aba") || sorte();
    sessionStorage.setItem("caca-aba", aba);
  } catch {
    aba = sorte();
  }
  let anterior = Promise.resolve();

  async function entra(nome) {
    const cfg = {
      appId: "caca-ao-por-do-sol-v1",
      relayConfig: window.__relays ? { urls: window.__relays } : { redundancy: 6 },
      turnConfig: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }],
    };
    let r = null,
      eu = "p" + sorte() + sorte();
    try {
      r = window.Trystero.joinRoom(cfg, "sala-" + nome);
      eu = (await r.getSelf()).peerId;
    } catch (e) {
      console.warn("sem ligação direta", e);
      r = null;
    }
    const nasc = Date.now(),
      gente = new Map(), // id -> {ficha, em, direto, q, nasc, aba}
      mortos = new Map(),
      ouvintes = new Set();
    const ficha = (id, presence) => Object.freeze({ peer: id, by: null, isMe: id === eu, sameTab: id === eu, kind: "viewer", guest: false, presence, updatedAt: Date.now() });
    let meu = {},
      lista = null,
      pendente = null,
      ultimo = 0,
      ultimoC = 0,
      q = 0,
      saiu = false;
    const agora = () => performance.now();
    const todos = () => {
      if (lista) return lista;
      /* da mesma aba só vale a entrada mais nova */
      const porAba = new Map();
      for (const g of gente.values()) if (g.aba !== aba && !(porAba.get(g.aba)?.nasc > g.nasc)) porAba.set(g.aba, g);
      return (lista = Object.freeze([ficha(eu, meu), ...[...porAba.values()].map((g) => g.ficha)]));
    };
    const avisa = () => {
      lista = null;
      for (const f of ouvintes) f({ peers: todos(), joined: [], left: [], updated: [] });
    };
    const tira = (id) => {
      if (gente.delete(id)) avisa();
    };
    const recebe = (d, de, direto) => {
      if (saiu || !d || typeof d !== "object" || Array.isArray(d)) return;
      const id = de || d._i;
      if (typeof id !== "string" || !id || id.length > 64 || id === eu) return;
      const nd = +d._n || 0;
      let g = gente.get(id);
      if (d._x) {
        if (g && nd < g.nasc) return;
        /* 1: saiu de vez. 2: um dos correios perdeu o contato; só sai se ninguém mais trouxer notícia */
        if (d._x === 2) return void (g && (g.em = Math.min(g.em, agora() - SUMIU + 4000)));
        mortos.set(id, nd);
        return tira(id);
      }
      if (mortos.has(id) && nd <= mortos.get(id)) return;
      if (g && nd < g.nasc) return;
      /* o mesmo aparelho saiu e entrou de novo: a contagem dele recomeça */
      if (g && nd > g.nasc) (g.nasc = nd), (g.q = -1);
      const novo = !g;
      if (novo) {
        if (gente.size > 30) return;
        gente.set(id, (g = { ficha: null, em: 0, direto: -1e9, q: -1, nasc: nd, aba: String(d._a || id).slice(0, 24) }));
      }
      g.em = agora();
      if (direto) g.direto = agora();
      const n = Number.isFinite(d._q) ? d._q : g.q + 1;
      if (n <= g.q) return;
      g.q = n;
      const { _q, _n, _a, _i, _x, ...limpo } = d;
      g.ficha = ficha(id, limpo);
      avisa();
      /* chegou gente: se apresenta já, sem esperar a próxima batida */
      if (novo) manda(true);
    };

    const acao = r?.makeAction("p");
    acao?.onMessage((d, { peerId }) => recebe(d, peerId, true));
    r?.onPeerJoin(({ peerId }) => {
      acao.send({ ...meu, _q: ++q, _n: nasc, _a: aba }, { target: peerId }).catch(() => {});
    });
    r?.onPeerLeave(({ peerId }) => {
      const g = gente.get(peerId);
      /* a ligação direta caiu; se o correio ainda traz notícia dele, continua na sala */
      if (g && g.em - g.direto < 200 && agora() - g.em > 3000) tira(peerId);
      else if (g) g.direto = -1e9;
    });
    const base = "caca-por-do-sol/v2/" + nome + "/",
      correios = CORREIOS().map((u) =>
        correio(
          u,
          base + "+",
          base + eu,
          JSON.stringify({ _i: eu, _n: nasc, _x: 1 }),
          JSON.stringify({ _i: eu, _n: nasc, _x: 2 }),
          (d) => recebe(d, "", false),
          () => manda(true),
        ),
      );
    function manda(tudo) {
      if (saiu) return;
      ultimo = agora();
      const m = { ...meu, _q: ++q, _n: nasc, _a: aba };
      if (gente.size) acao?.send(m).catch(() => {});
      /* o correio leva sempre uma batida; vira caminho principal quando alguém não tem ligação direta */
      const falta = [...gente.values()].some((g) => agora() - g.direto > 2500),
        passo = tudo ? 0 : falta ? 95 : BATIDA;
      if (agora() - ultimoC < passo - 4) return;
      const cheio = tudo || agora() - (manda.cheio || -1e9) > BATIDA;
      if (cheio) manda.cheio = agora();
      ultimoC = agora();
      const txt = JSON.stringify({ ...m, _i: eu });
      let k = 0;
      for (const c of correios) if (c.vivo && (cheio || k < 2)) c.manda(txt), k++;
    }
    const bate = setInterval(() => {
      if (agora() - ultimo > BATIDA - 100) manda(true);
      let mudou = false;
      for (const [id, g] of gente)
        if (agora() - g.em > SUMIU) {
          gente.delete(id);
          mudou = true;
        }
      if (mudou) avisa();
    }, 500);
    let dormiu = agora();
    const volta = () => {
      if (document.hidden) return void (dormiu = agora());
      /* o relógio dos outros não andou enquanto a tela tava apagada: dá um tempo pra notícia chegar */
      if (agora() - dormiu > 3000) for (const g of gente.values()) g.em = Math.max(g.em, agora() - SUMIU + 5000);
      for (const c of correios) c.acorda();
      manda(true);
    };
    const xau = (e) => {
      if (!e.persisted) for (const c of correios) c.fecha();
    };
    document.addEventListener("visibilitychange", volta);
    addEventListener("pageshow", volta);
    addEventListener("online", volta);
    addEventListener("pagehide", xau);
    return {
      name: nome,
      peers: todos,
      connected: () => correios.some((c) => c.vivo) || [...gente.values()].some((g) => agora() - g.direto < 4000),
      /* junta as mudanças e manda no máximo 25 vezes por segundo */
      async presence(p) {
        meu = { ...meu };
        for (const k in p) p[k] === null ? delete meu[k] : (meu[k] = p[k]);
        lista = null;
        if (pendente || saiu) return;
        pendente = setTimeout(
          () => {
            pendente = null;
            manda();
          },
          Math.max(0, 40 - (agora() - ultimo)),
        );
      },
      onPeers(f) {
        ouvintes.add(f);
        f({ peers: todos(), joined: todos(), left: [], updated: [] });
        return () => ouvintes.delete(f);
      },
      async leave() {
        if (saiu) return;
        saiu = true;
        clearInterval(bate);
        clearTimeout(pendente);
        document.removeEventListener("visibilitychange", volta);
        removeEventListener("pageshow", volta);
        removeEventListener("online", volta);
        removeEventListener("pagehide", xau);
        acao?.send({ _n: nasc, _x: 1 }).catch(() => {});
        for (const c of correios) c.fecha();
        await new Promise((k) => setTimeout(k, 60));
        await r?.leave();
      },
      audio: r,
    };
  }
  window.RedeSite = {
    site: true,
    /* só uma sala por vez: a anterior precisa terminar de sair */
    join(nome) {
      const vez = anterior.then(async () => {
        const s = await entra(nome),
          sai = s.leave;
        let acabou;
        anterior = new Promise((k) => (acabou = k));
        s.leave = () => sai().catch(() => {}).then(acabou);
        return s;
      });
      vez.catch(() => (anterior = Promise.resolve()));
      return vez;
    },
  };
})();
