/* Rede do site (fora do Claude): cada celular fala direto com os outros por WebRTC.
   A Trystero só apresenta um ao outro, por retransmissores públicos e gratuitos; o jogo não passa por servidor.
   Imita a mesma interface de sala que o jogo já usa dentro do Claude. */
window.RedeSite = {
  site: true,
  async join(nome) {
    const cfg = {
      appId: "caca-ao-por-do-sol-v1",
      relayConfig: window.__relays ? { urls: window.__relays } : { redundancy: 6 },
      /* ajuda quando a rede do celular não deixa ligar direto */
      turnConfig: [
        { urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] },
        {
          urls: ["turn:openrelay.metered.ca:80", "turn:openrelay.metered.ca:443", "turn:openrelay.metered.ca:443?transport=tcp"],
          username: "openrelayproject",
          credential: "openrelayproject",
        },
      ],
    };
    const r = window.Trystero.joinRoom(cfg, "sala-" + nome),
      eu = (await r.getSelf()).peerId,
      gente = new Map(),
      ouvintes = new Set();
    const ficha = (id, presence) => Object.freeze({ peer: id, by: null, isMe: id === eu, sameTab: id === eu, kind: "viewer", guest: false, presence, updatedAt: Date.now() });
    let meu = {},
      lista = null,
      pendente = null,
      ultimo = 0;
    const acao = r.makeAction("p");
    const todos = () => (lista ||= Object.freeze([ficha(eu, meu), ...gente.values()]));
    const avisa = () => {
      lista = null;
      for (const f of ouvintes) f({ peers: todos(), joined: [], left: [], updated: [] });
    };
    const manda = (alvo) => acao.send(meu, alvo ? { target: alvo } : undefined).catch(() => {});
    acao.onMessage((d, { peerId }) => {
      if (!d || typeof d !== "object" || Array.isArray(d)) return;
      gente.set(peerId, ficha(peerId, d));
      avisa();
    });
    r.onPeerJoin(({ peerId }) => {
      if (!gente.has(peerId)) gente.set(peerId, ficha(peerId, {}));
      avisa();
      manda(peerId);
    });
    r.onPeerLeave(({ peerId }) => {
      gente.delete(peerId);
      avisa();
    });
    return {
      name: nome,
      peers: todos,
      connected: () => true,
      /* junta as mudanças e manda no máximo 25 vezes por segundo */
      async presence(p) {
        meu = { ...meu };
        for (const k in p) p[k] === null ? delete meu[k] : (meu[k] = p[k]);
        lista = null;
        if (pendente) return;
        const falta = Math.max(0, 40 - (performance.now() - ultimo));
        pendente = setTimeout(() => {
          pendente = null;
          ultimo = performance.now();
          if (gente.size) manda();
        }, falta);
      },
      onPeers(f) {
        ouvintes.add(f);
        f({ peers: todos(), joined: todos(), left: [], updated: [] });
        return () => ouvintes.delete(f);
      },
      leave: () => r.leave(),
      audio: r,
    };
  },
};
