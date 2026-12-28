/* Falas dos pilotos no meio do voo: legenda com o rosto e voz do próprio aparelho (não gasta nada). */
window.Falas = (() => {
  /* v: [tom, velocidade] da voz; o resto são as falas de cada momento */
  const P = {
    bia: {
      v: [1.15, 1.12],
      inicio: ["Bia Trovão na área! Segura que eu cheguei!", "Hoje o céu vai trovejar!"],
      abate: ["Trovejou, meu amor!", "Raio não cai duas vezes? Eu caio!", "Esse aí virou churrasco!"],
      morri: ["Ai, minha tinta nova!", "Tá, essa foi sorte tua!"],
      provoca: ["Foi trovão ou foi eu?", "Vai chorar no hangar, vai!"],
    },
    tico: {
      v: [0.95, 1.2],
      inicio: ["Tico Brasa ligado! Bora esquentar!", "Motor quente, sangue quente!"],
      abate: ["Queimou a largada!", "Tá pegando fogo, bicho!", "Mais um na brasa!"],
      morri: ["Apagaram meu fogo!", "Égua, fui torrado!"],
      provoca: ["Quer sal nesse churrasco?", "Virou carvão, parceiro!"],
    },
    neide: {
      v: [1.05, 0.95],
      inicio: ["Cheguei, meus filhos. Quem não almoçou vai almoçar chumbo!", "Desliguei o fogão, agora é guerra!"],
      abate: ["Toma, menino malcriado!", "Eu avisei pra levar casaco!", "Vai pro cantinho pensar!"],
      morri: ["Olha o respeito com a senhora!", "Deixei o feijão no fogo por isso?"],
      provoca: ["Quem manda aqui é a vovó!", "Vai pra casa que tá tarde, meu filho!"],
    },
    capi: {
      v: [0.7, 0.88],
      inicio: ["Tranquilo... hoje eu só vim dar uma voltinha.", "Capi no ar. Sem pressa, sem estresse."],
      abate: ["Foi mal aí, amigão.", "Relaxa... já passou.", "Opa. Escorregou o dedo."],
      morri: ["Ah... bom, eu ia nadar mesmo.", "Tá suave. Tá suave."],
      provoca: ["Paz e amor, viu?", "Boa soneca aí."],
    },
    parafuso: {
      v: [0.55, 1.05],
      inicio: ["Parafuso online. Sistemas em cem por cento.", "Modo combate: ativado."],
      abate: ["Alvo desmontado.", "Erro quatrocentos e quatro: inimigo não encontrado.", "Peça descartada com sucesso."],
      morri: ["Falha crítica. Reiniciando...", "Perdi um parafuso. Literalmente."],
      provoca: ["Sua garantia acabou.", "Recomendo atualizar o piloto."],
    },
    luna: {
      v: [1.3, 1.1],
      inicio: ["Luna Neon na pista, aumenta o som!", "Acende a luz que eu vou brilhar!"],
      abate: ["Brilhou e apagou!", "Bota essa no replay!", "Que cena linda, né?"],
      morri: ["Queimaram meu neon!", "Corta! De novo essa cena!"],
      provoca: ["Apaguei tua luz, gato!", "Fica pra próxima balada!"],
    },
    beto: {
      v: [0.8, 0.82],
      inicio: ["Hã? Já começou? Tá... bora.", "Cinco minutinhos e eu acordo."],
      abate: ["Ué, acertei?", "Nem abri o olho direito.", "Boa noite pra ele."],
      morri: ["Que bom, vou dormir.", "Me acorda quando acabar."],
      provoca: ["Ganhei de olho fechado.", "Vai dormir que faz bem."],
    },
    nina: {
      v: [1.45, 1.18],
      inicio: ["Nina Cometa decolando! Tenta me pegar!", "Três, dois, um... fui!"],
      abate: ["Pegou o cometa na testa!", "Rápida demais pra ti!", "Mais um pro meu álbum!"],
      morri: ["Não valeu! Não valeu!", "Eu tava amarrando o cadarço!"],
      provoca: ["Comeu poeira de estrela!", "Tchauzinho, lentinho!"],
    },
  };
  /* momentos em que todo mundo fala parecido */
  const G = {
    dupla: ["Dois seguidos! Quem vem mais?", "Tá fácil hoje!", "Pega a fila, pessoal!"],
    tripla: ["Ninguém me segura!", "Três! Chama reforço que é pouco!", "Tô impossível!"],
    missil: ["Míssil no caminho!", "Vai buscar, filhote!", "Esse tem endereço!"],
    travado: ["Tem míssil vindo em mim!", "Míssil atrás! Solta a isca!", "Sai de mim, sai de mim!"],
    despiste: ["Comeu a isca!", "Passou longe!", "Aqui não, foguete!"],
    fraco: ["Tô nas últimas, preciso de vida!", "Tá saindo fumaça daqui!", "Mais um tiro e eu já era!"],
    asa: ["Perdi uma asa! Uma asa!", "Quem precisa de duas asas, né?", "Tá voando torto, tá voando torto!"],
    som: ["Passei do som! Ouviu? Nem eu!", "Agora eu tô voando!", "Uhuuu!"],
    vida: ["Novinho em folha!", "Agora sim!"],
    ponte: ["Por baixo da ponte, papai!", "Passou raspando!", "Quase levei a placa!"],
    entrou: ["Tô dentro do estádio! Cadê a torcida?", "Entrei sem pagar ingresso!"],
    volta: ["Volta olímpica! Pode aplaudir!", "É gol! É do Brasil!"],
    cerco: ["A tempestade tá vindo, corre!", "Tá fechando, tá fechando!", "Bora pro círculo!"],
    fora: ["Tô na tempestade, isso dói!", "Me tira daqui!"],
    ultimos: ["Só falta um. Vem!", "Eu e tu. Quem pisca perde."],
    venci: ["É campeão! Chama a família!", "Ganhei! Eu falei que ganhava!", "Coroa na cabeça, bebê!"],
    perdi: ["Na próxima eu te pego!", "Tá bom, tá bom... revanche!"],
    lugar: ["Que vista, hein?", "Olha isso lá embaixo!"],
  };
  const FORTE = new Set(["morri", "venci", "perdi", "abate", "dupla", "tripla", "travado", "asa", "provoca", "volta"]);
  let ligada = true,
    ate = 0,
    peso = 0,
    caixa,
    img,
    txt,
    nom,
    voz,
    fim;
  const ultima = {};
  try {
    ligada = localStorage.getItem("caca-falas") !== "0";
  } catch {}
  /* ---------- vozes gravadas: um arquivo por piloto, baixado só quando precisa ---------- */
  let saidaM = null; // onde a música entra (volume geral)
  let alto = null; // função que devolve o AudioContext do jogo
  const banco = {},
    prontas = new Map();
  const baixa = (id) =>
    (banco[id] ||= new Promise((ok) => {
      if (window.VozDados?.[id]) return ok(true);
      const s = document.createElement("script");
      s.src = "voz/" + id + ".js";
      s.onload = () => ok(true);
      s.onerror = () => {
        s.remove();
        delete banco[id];
        ok(false);
      };
      document.head.append(s);
    }).then((v) => {
      if (!v) return null;
      const t = atob(window.VozDados[id]),
        u = new Uint8Array(t.length);
      for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i);
      window.VozDados[id] = 1;
      return u;
    }));
  async function abre(id, frase, ac) {
    const k = id + "|" + frase,
      q = window.Vozes?.[id]?.[frase];
    if (!q) return null;
    if (prontas.has(k)) return prontas.get(k);
    const u = await baixa(id);
    if (!u) return null;
    const b = await new Promise((ok, ruim) => {
      const p = ac.decodeAudioData(u.slice(q[0], q[0] + q[1]).buffer, ok, ruim);
      p?.catch?.(ruim);
    });
    prontas.set(k, b);
    if (prontas.size > 40) prontas.delete(prontas.keys().next().value);
    return b;
  }
  let tocando = null,
    vez = 0;
  function para() {
    vez++;
    try {
      tocando?.stop();
    } catch {}
    tocando = null;
    S?.cancel?.();
  }
  /* toca a gravação; se não der, fala com a voz do aparelho */
  async function toca(id, frase, vol, reserva, fim) {
    para();
    const n = vez,
      ac = alto?.();
    try {
      const b = ac && (await abre(id, frase, ac));
      if (n !== vez) return;
      if (b) {
        const s = ac.createBufferSource(),
          g = ac.createGain();
        g.gain.value = vol;
        s.buffer = b;
        s.connect(g).connect(ac.destination);
        s.onended = () => {
          if (tocando === s) tocando = null;
          fim?.();
        };
        tocando = s;
        return s.start();
      }
    } catch {}
    if (n === vez) reserva?.();
  }
  /* balada da câmera lenta: toca junto com as vozes, na saída geral do jogo (o botão de som vale) */
  let musica = null,
    vezM = 0;
  async function trilha() {
    trilhaFim();
    const n = ++vezM,
      ac = alto?.(),
      sai = saidaM?.();
    if (!ac || !sai) return;
    try {
      const b = (await minhaMusica(ac)) || (await abre("trilha", Math.random() < 0.5 ? "a" : "b", ac));
      if (!b || n !== vezM) return;
      const s = ac.createBufferSource(),
        g = ac.createGain();
      g.gain.value = 1.15;
      s.buffer = b;
      s.connect(g).connect(sai);
      s.start();
      musica = { s, g, ac };
    } catch {}
  }
  /* "Minha música": o jogador escolhe um arquivo dele; só o pedacinho escolhido fica guardado, e só neste aparelho */
  const PEDACO = 9;
  const guarda = (modo, f) =>
    new Promise((ok) => {
      try {
        const r = indexedDB.open("caca-musica", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("m");
        r.onerror = () => ok(null);
        r.onsuccess = () => {
          const t = r.result.transaction("m", modo),
            q = f(t.objectStore("m"));
          t.oncomplete = () => (r.result.close(), ok(q.result));
          t.onerror = t.onabort = () => (r.result.close(), ok(null));
        };
      } catch {
        ok(null);
      }
    });
  let minha, // undefined: ainda não leu; null: não tem
    minhaB = null,
    inteira = null;
  const leMinha = async () => (minha === undefined && (minha = (await guarda("readonly", (s) => s.get("a"))) || null), minha);
  async function minhaMusica(ac) {
    if (minhaB) return minhaB;
    const m = await leMinha();
    if (!m) return null;
    minhaB = ac.createBuffer(m.canais.length, m.canais[0].length, m.taxa);
    m.canais.forEach((c, i) => minhaB.copyToChannel(c, i));
    return minhaB;
  }
  function recorta(ini) {
    const b = inteira.b,
      i = Math.floor(Math.min(ini, Math.max(0, b.duration - 1)) * b.sampleRate),
      n = Math.min(b.length - i, PEDACO * b.sampleRate),
      canais = [];
    for (let c = 0; c < Math.min(2, b.numberOfChannels); c++) canais.push(b.getChannelData(c).slice(i, i + n));
    let pico = 0.01;
    for (const c of canais) for (let k = 0; k < n; k += 7) pico = Math.max(pico, Math.abs(c[k]));
    const g = Math.min(4, 0.89 / pico),
      e = Math.min(n, Math.floor(b.sampleRate * 0.02));
    for (const c of canais) for (let k = 0; k < n; k++) c[k] *= g * (k < e ? k / e : 1);
    minha = { nome: inteira.nome, ini, canais, taxa: b.sampleRate };
    minhaB = null;
    return guarda("readwrite", (s) => s.put(minha, "a"));
  }
  const MM = {
    le: leMinha,
    async escolhe(arq, ac) {
      const u = await arq.arrayBuffer(),
        b = await new Promise((ok, ruim) => ac.decodeAudioData(u, ok, ruim)?.catch?.(ruim));
      inteira = { b, nome: arq.name.replace(/\.[^.]+$/, "").slice(0, 60) };
      await recorta(0);
      return b.duration;
    },
    move: (ini) => inteira && recorta(ini),
    solta: () => (inteira = null),
    tira() {
      minha = minhaB = inteira = null;
      return guarda("readwrite", (s) => s.delete("a"));
    },
  };
  function trilhaFim() {
    vezM++;
    if (!musica) return;
    const { s, g, ac } = musica;
    musica = null;
    g.gain.setTargetAtTime(0, ac.currentTime, 0.45);
    s.stop(ac.currentTime + 2.2);
  }
  const dura = (id, f) => window.Vozes?.[id]?.[f]?.[2];
  const S = window.speechSynthesis;
  const escolheVoz = () => {
    const l = S?.getVoices?.() || [];
    voz = l.find((v) => /pt[-_]BR/i.test(v.lang) && v.localService) || l.find((v) => /^pt/i.test(v.lang));
  };
  if (S) {
    escolheVoz();
    S.addEventListener?.("voiceschanged", escolheVoz);
  }
  const sorteia = (l, k) => {
    let i = Math.floor(Math.random() * l.length);
    if (l.length > 1 && i === ultima[k]) i = (i + 1) % l.length;
    ultima[k] = i;
    return l[i];
  };
  function mostra(id, nome, frase, seg) {
    if (!caixa) {
      caixa = document.getElementById("dizendo");
      if (!caixa) return;
      img = caixa.querySelector("img");
      nom = caixa.querySelector("b");
      txt = caixa.querySelector("span");
    }
    img.src = "img/p/rosto_" + id + ".webp";
    nom.textContent = nome;
    txt.textContent = frase;
    caixa.hidden = false;
    caixa.style.animation = "none";
    void caixa.offsetWidth;
    caixa.style.animation = "";
    clearTimeout(fim);
    fim = setTimeout(() => (caixa.hidden = true), seg * 1000);
  }
  /* ---------- locutor: abates seguidos e sequência sem morrer ---------- */
  const LOC = {
    primeiro: ["Primeiro sangue!", "", 0],
    duplo: ["Double kill!", "en-US", 1],
    triplo: ["Triple kill!", "en-US", 2],
    quadra: ["Quadra kill!", "en-US", 3],
    penta: ["PENTA KILL!", "en-US", 5],
    furia: ["Em fúria!", "", 1],
    imparavel: ["Imparável!", "", 2],
    dominando: ["Dominando o céu!", "", 3],
    lendario: ["LENDÁRIO!", "", 4],
  };
  let ult = -99,
    multi = 0,
    seq = 0,
    primeiro = true,
    placa,
    fimP;
  function som(n, ac, saida) {
    if (!ac) return;
    const t = ac.currentTime + 0.01,
      g = ac.createGain();
    g.gain.value = 0.5;
    g.connect(saida || ac.destination);
    /* pancada grave */
    const o = ac.createOscillator(),
      og = ac.createGain();
    o.frequency.setValueAtTime(130, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 0.55);
    og.gain.setValueAtTime(1, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + 0.85);
    /* metais: acorde que sobe a cada abate */
    const base = 98 * Math.pow(2, [0, 0, 3, 5, 7, 12][n] / 12);
    for (const [m, d] of [[1, 0], [1.5, 0.04], [2, 0.08], [n > 2 ? 2.52 : 2.378, 0.12], [3, 0.16]]) {
      const s = ac.createOscillator(),
        sg = ac.createGain(),
        f = ac.createBiquadFilter();
      s.type = "sawtooth";
      s.frequency.value = base * m;
      f.type = "lowpass";
      f.frequency.setValueAtTime(300, t + d);
      f.frequency.linearRampToValueAtTime(1500 + n * 350, t + d + 0.16);
      f.frequency.linearRampToValueAtTime(350, t + 1.3 + n * 0.15);
      sg.gain.setValueAtTime(0, t + d);
      sg.gain.linearRampToValueAtTime(0.13, t + d + 0.05);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 1.4 + n * 0.18);
      s.connect(f).connect(sg).connect(g);
      s.start(t + d);
      s.stop(t + 2.6);
    }
  }
  function anuncia(q, ac, saida) {
    const [txtA, lg, n] = LOC[q];
    placa ||= document.getElementById("anuncio");
    if (placa) {
      placa.textContent = txtA;
      placa.className = "n" + n;
      placa.hidden = false;
      placa.style.animation = "none";
      void placa.offsetWidth;
      placa.style.animation = "";
      clearTimeout(fimP);
      fimP = setTimeout(() => (placa.hidden = true), 1900 + n * 200);
    }
    ate = performance.now() / 1000 + 2.2;
    peso = 3;
    if (caixa) caixa.hidden = true;
    let mudo = false;
    try {
      mudo = localStorage.getItem("caca-mudo") === "1";
    } catch {}
    if (mudo) return;
    try {
      som(n, ac, saida);
    } catch {}
    if (!ligada) return;
    toca("locutor", txtA, 1.5, () => {
      if (!S) return;
      const u = new SpeechSynthesisUtterance(txtA.toLowerCase());
      u.lang = lg || "pt-BR";
      u.pitch = 0.2;
      u.rate = 0.72;
      S.speak(u);
    });
  }
  return {
    LOC,
    toca,
    para,
    dura,
    baixa,
    trilha,
    trilhaFim,
    minha: MM,
    saida(f, m) {
      saidaM = m;
      alto = f;
    },
    anuncia,
    /* começo de partida: zera as contagens */
    zera(tudo) {
      multi = seq = 0;
      ult = -99;
      if (tudo) primeiro = true;
    },
    outroMatou() {
      primeiro = false;
    },
    /* devolve true quando o locutor falou */
    abateu(ac, saida) {
      const t = performance.now() / 1000;
      multi = t - ult < 14 ? multi + 1 : 1;
      ult = t;
      seq++;
      const q = multi >= 5 ? "penta" : multi === 4 ? "quadra" : multi === 3 ? "triplo" : multi === 2 ? "duplo" : primeiro ? "primeiro" : seq >= 8 ? "lendario" : seq === 6 ? "dominando" : seq === 5 ? "imparavel" : seq === 3 ? "furia" : "";
      if (multi >= 5) multi = 0;
      primeiro = false;
      if (!q) return false;
      anuncia(q, ac, saida);
      /* junto com o Double e o Triple também sai o Lendário, logo depois */
      if (seq === 8 && q !== "lendario") setTimeout(() => anuncia("lendario", ac, saida), 2600);
      return true;
    },
    P,
    G,
    get ligada() {
      return ligada;
    },
    liga(v) {
      ligada = v;
      try {
        localStorage.setItem("caca-falas", v ? "1" : "0");
      } catch {}
      if (!v) this.cala();
    },
    cala() {
      para();
      if (caixa) caixa.hidden = true;
      ate = 0;
    },
    /* o iPhone só deixa falar depois de um toque: chamado no botão de jogar */
    acorda(c) {
      if (!ligada) return;
      baixa("locutor");
      if (c?.piloto) baixa(c.piloto);
    },
    /* momento, piloto {piloto, nome}, chance de 0 a 1 */
    diz(m, c, chance = 1) {
      if (!ligada || !c || Math.random() > chance) return;
      const id = P[c.piloto] ? c.piloto : "bia",
        l = P[id][m] || G[m],
        agora = performance.now() / 1000,
        p = FORTE.has(m) ? 2 : 1;
      if (!l || (agora < ate && p <= peso)) return;
      const f = sorteia(l, id + m),
        seg = (dura(id, f) || 1.2 + f.length * 0.055) + 0.5;
      ate = agora + seg + (p > 1 ? 0.5 : 3.5);
      peso = p;
      mostra(id, c.nome || "Piloto", f, seg);
      let mudo = false;
      try {
        mudo = localStorage.getItem("caca-mudo") === "1";
      } catch {}
      if (mudo) return;
      toca(id, f, 1.15, () => {
        if (!S) return;
        const u = new SpeechSynthesisUtterance(f);
        u.lang = "pt-BR";
        if (voz) u.voice = voz;
        [u.pitch, u.rate] = P[id].v;
        S.speak(u);
      });
    },
  };
})();
