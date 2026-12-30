/* Controle (joystick): voa, atira e mexe em todos os menus. Vale pra Xbox, PlayStation, genérico USB e manche. */
window.Controle = {
  criar({ I, jogando, acao }) {
    const $ = (i) => document.getElementById(i),
      ler = (k) => {
        try {
          return JSON.parse(localStorage.getItem(k) || "null");
        } catch {
          return null;
        }
      },
      gravar = (k, v) => {
        try {
          localStorage.setItem(k, JSON.stringify(v));
        } catch {}
      };
    const ACOES = [
      ["fogo", "Fogo"],
      ["turbo", "Turbo"],
      ["missil", "Míssil"],
      ["isca", "Iscas"],
      ["girar", "Girar"],
      ["cobra", "Cobra"],
      ["poder", "Bazuca"],
      ["camera", "Trocar câmera"],
      ["radio", "Rádio"],
      ["loja", "Loja"],
      ["mic", "Microfone"],
      ["pausa", "Pausa"],
    ];
    const PADRAO = { fogo: 7, turbo: 6, missil: 5, isca: 4, girar: 2, cobra: 3, poder: 0, camera: 11, radio: 12, loja: 13, mic: 14, pausa: 9 },
      MANCHE = { fogo: 0, missil: 1, turbo: 2, isca: 3, girar: 4, cobra: 5, poder: 11, camera: 6, radio: 7, loja: 8, mic: 9, pausa: 10 };
    const XB = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "View", "Menu", "L3", "R3", "▲", "▼", "◀", "▶"],
      US = ["3", "2", "4", "1", "L1", "R1", "L2", "R2", "Select", "Start", "L3", "R3", "▲", "▼", "◀", "▶"],
      PS = ["✕", "○", "□", "△", "L1", "R1", "L2", "R2", "Share", "Options", "L3", "R3", "▲", "▼", "◀", "▶"];
    let ativo = null, // id do controle em uso
      tipo = "xb",
      mapa = PADRAO,
      antes = [],
      visual = false,
      mexeu = false,
      espera = null, // ação esperando um botão novo
      rep = 0,
      dirA = "",
      foco = null;
    const nome = (b) => (tipo === "xb" ? XB : tipo === "ps" ? PS : tipo === "usb" ? US : [])[b] || String(b + 1);
    const chave = (id) => "caca-controle:" + id.slice(0, 60);

    /* botões na ordem padrão; controle USB genérico vem com outra ordem e o direcional num eixo */
    function le(g) {
      const b = g.buttons.map((x) => (typeof x === "number" ? x : x.pressed ? Math.max(x.value, 0.6) : x.value)),
        std = g.mapping === "standard" || tipo === "manche";
      let r = b;
      if (!std && b.length >= 10) {
        r = b.slice();
        [r[0], r[1], r[2], r[3]] = [b[2], b[1], b[3], b[0]];
        r[12] = r[13] = r[14] = r[15] = 0;
      }
      const h = g.axes[9];
      if (g.mapping !== "standard" && h !== undefined && Math.abs(h) <= 1.01 && (h || mexeu)) {
        const s = Math.round((h + 1) * 3.5);
        if ([7, 0, 1].includes(s)) r[12] = 1;
        if ([3, 4, 5].includes(s)) r[13] = 1;
        if ([5, 6, 7].includes(s)) r[14] = 1;
        if ([1, 2, 3].includes(s)) r[15] = 1;
      }
      let x = g.axes[0] || 0,
        y = -(g.axes[1] || 0);
      const l = Math.hypot(x, y),
        m = Math.max(0, Math.min(1, (l - 0.14) / 0.82));
      x = l ? (x / l) * m ** 1.35 : 0;
      y = l ? (y / l) * m ** 1.35 : 0;
      return { b: r, x, y };
    }
    function conhece(g) {
      ativo = g.id;
      antes = g.buttons.map(() => 1); // o primeiro toque só acorda o controle
      tipo = /flight|hotas|x-?5[26]|t\.?16000|attack 3|3d pro|warthog|airbus/i.test(g.id) ? "manche" : /054c|playstation|dual ?shock|dual ?sense|sony|ps[345]/i.test(g.id) ? "ps" : g.mapping === "standard" ? "xb" : "usb";
      mapa = { ...(tipo === "manche" ? MANCHE : PADRAO), ...(ler(chave(g.id)) || {}) };
      pinta();
    }

    /* na tela, troca o nome das teclas pelo nome dos botões do controle */
    const TELA = { boost: "turbo", msl: "missil", fire: "fogo", lado: "girar", cobra: "cobra", poder: "poder", isca: "isca", loja: "loja", lojaX: 1 },
      FERR = { cam: "camera", rad: "radio", mic: "mic", mute: "", pause: "pausa" };
    function mostra(v) {
      if (visual === v) return v && pinta();
      visual = v;
      document.body.classList.toggle("ctl", v);
      if (v) document.body.classList.add("pc");
      else foco?.classList.remove("foco");
      pinta();
    }
    function pinta() {
      for (const [id, a] of Object.entries(TELA)) {
        const k = $(id)?.querySelector("kbd");
        if (!k) continue;
        k.dataset.tecla ??= k.textContent;
        const t = visual ? nome(a === 1 ? 1 : mapa[a]) : k.dataset.tecla;
        if (k.textContent !== t) k.textContent = t;
      }
      for (const [id, a] of Object.entries(FERR)) {
        const b = $(id);
        if (!b) continue;
        b.dataset.tecla ??= b.dataset.k || "";
        b.dataset.k = visual ? (a ? nome(mapa[a]) : "") : b.dataset.tecla;
      }
      const l = $("ctlL");
      if (!l) return;
      $("ctlN").textContent = ativo ? "Controle ligado. Pra trocar um botão, toca na ação e aperta o botão novo." : "Liga o controle no celular ou no PC por Bluetooth ou cabo e aperta qualquer botão dele.";
      l.hidden = $("ctlR").hidden = !ativo;
      l.replaceChildren(
        ...ACOES.map(([a, t]) => {
          const b = document.createElement("button"),
            s = document.createElement("span"),
            k = document.createElement("b");
          s.textContent = t;
          k.textContent = espera === a ? "Aperta..." : nome(mapa[a]);
          b.className = "opt";
          b.dataset.a = a;
          b.append(s, k);
          b.onclick = () => {
            espera = espera === a ? null : a;
            pinta();
            refoca(a);
          };
          return b;
        }),
      );
    }
    const refoca = (a) => visual && poeFoco($("ctlL").querySelector(`[data-a="${a}"]`));
    $("ctlR").onclick = () => {
      if (!ativo) return;
      mapa = { ...(tipo === "manche" ? MANCHE : PADRAO) };
      gravar(chave(ativo), null);
      espera = null;
      pinta();
    };

    /* ---------- menus ---------- */
    const aberto = (id) => $(id) && !$(id).hidden;
    function camada() {
      if (aberto("falas")) return $("falas");
      const p = [...document.querySelectorAll(".painel,#instala,#porta1,#naves")].filter((e) => !e.hidden && e.getClientRects().length);
      return p.length ? p[p.length - 1] : document.body;
    }
    /* só o que a pessoa enxerga de verdade, mais o que está numa fileira que rola */
    function opcoes(raiz) {
      const l = raiz.matches("button") ? [raiz] : [...raiz.querySelectorAll("button,input:not([type=file]),a[href]")];
      return l.filter((e) => {
        if (e.disabled || !e.getClientRects().length) return false;
        const r = e.getBoundingClientRect();
        if (r.width < 4 || r.height < 4 || getComputedStyle(e).visibility === "hidden") return false;
        const x = r.x + r.width / 2,
          y = r.y + r.height / 2,
          t = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? document.elementFromPoint(x, y) : null;
        if (t && (e.contains(t) || t.contains(e))) return true;
        for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
          if (p.scrollWidth > p.clientWidth + 4 || p.scrollHeight > p.clientHeight + 4) {
            const o = getComputedStyle(p);
            if (/auto|scroll/.test(o.overflowX + o.overflowY)) return true;
          }
        return false;
      });
    }
    function poeFoco(e) {
      foco?.classList.remove("foco");
      foco = e || null;
      if (!e) return;
      e.classList.add("foco");
      if (e.tagName !== "INPUT" || e.type === "range") e.focus({ preventScroll: true });
      else document.activeElement?.blur?.();
      e.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    const primeira = (l) => l.find((e) => e.matches("#jogar,#escOk,#esJa,#go,.cta,#porta1")) || l[0];
    function anda(d) {
      const raiz = camada(),
        l = opcoes(raiz);
      if (!l.length) return;
      if (!foco || !l.includes(foco)) return poeFoco(primeira(l));
      if (foco.type === "range" && (d === "e" || d === "d")) {
        foco.value = +foco.value + (d === "d" ? 1 : -1) * Math.max(+foco.step || 1, (foco.max - foco.min) / 60);
        foco.dispatchEvent(new Event("input", { bubbles: true }));
        clearTimeout(anda.t);
        const f = foco;
        anda.t = setTimeout(() => f.dispatchEvent(new Event("change", { bubbles: true })), 350);
        return;
      }
      const a = foco.getBoundingClientRect(),
        ax = a.x + a.width / 2,
        ay = a.y + a.height / 2;
      let bom = null,
        nota = 1e9;
      for (const e of l) {
        if (e === foco) continue;
        const r = e.getBoundingClientRect(),
          hor = d === "e" || d === "d",
          s = d === "d" || d === "b" ? 1 : -1,
          dx = r.x + r.width / 2 - ax,
          dy = r.y + r.height / 2 - ay,
          frente = (hor ? dx : dy) * s,
          /* distância de lado: zero quando um fica alinhado com o outro */
          lado = hor ? Math.max(0, r.top - a.bottom, a.top - r.bottom) + Math.abs(dy) * 0.15 : Math.max(0, r.left - a.right, a.left - r.right) + Math.abs(dx) * 0.15;
        if (frente < 6) continue;
        if (hor && Math.max(r.top - a.bottom, a.top - r.bottom) > 0) continue;
        const n = frente + lado * 2.2;
        if (n < nota) (nota = n), (bom = e);
      }
      if (bom) poeFoco(bom);
    }
    function aperta() {
      const l = opcoes(camada());
      if (!foco || !l.includes(foco)) {
        const p = primeira(l);
        return p && poeFoco(p);
      }
      if (foco.tagName === "INPUT") return foco.type === "range" ? 0 : foco.focus();
      const f = foco;
      f.click();
      /* o botão pode ter sumido ou sido refeito: escolhe o que ficou no lugar */
      setTimeout(() => {
        if (jogando()) return poeFoco(null);
        const n = opcoes(camada());
        if (n.length && !n.includes(foco)) poeFoco(primeira(n));
      }, 80);
    }
    function volta() {
      const c = camada();
      if (c === $("falas")) return void (c.hidden = true);
      if (c.id === "porta1") return;
      if (c !== document.body) {
        const b = c.querySelector(".volta") || ["lojaX", "ajusX", "entraX", "insOk", "lobX"].map($).find((e) => e && c.contains(e)) || c.querySelector(".cta");
        return b?.click();
      }
      if (aberto("espera") && !$("saguao").hidden) $("esC").click();
    }
    /* L1/R1 trocam a aba da escolha de personagem */
    function aba(s) {
      if (!aberto("escolhe")) return;
      const l = [...$("escAb").children].filter((b) => b.offsetParent !== null),
        i = l.findIndex((b) => b.getAttribute("aria-selected") === "true"),
        n = l[(i + s + l.length) % l.length];
      n?.click();
      poeFoco(n);
    }

    let vib = null;
    function treme(f, ms) {
      if (!visual || !vib?.playEffect) return;
      vib.playEffect("dual-rumble", { duration: ms, strongMagnitude: f, weakMagnitude: Math.min(1, f * 1.3) }).catch(() => {});
    }
    const FAZ = {
      fogo: (v) => ((I.fire = v), v && (I.tiro = 1)),
      turbo: (v) => (I.boost = v),
      girar(v) {
        I.lado = v;
        if (v) I.toque = (I.toque || 0) + 1;
      },
      cobra: (v) => v && ((I.cobra = 1), treme(0.5, 400)),
      missil: (v) => v && (acao.missil(), treme(0.7, 160)),
      poder: (v) => v && ((I.poder = 1), treme(0.6, 200)),
      isca(v) {
        I.isca = v;
        if (v) acao.isca();
      },
      camera: (v) => v && $("cam").click(),
      radio: (v) => v && !$("rad").hidden && $("rad").click(),
      loja: (v) => v && !$("loja").hidden && $("loja").click(),
      mic: (v) => v && !$("mic").hidden && $("mic").click(),
      pausa: (v) => v && acao.pausa(),
    };
    let voando = false,
      vida = 100;
    function solta() {
      I.x = I.y = I.fire = I.boost = I.lado = I.isca = 0;
    }
    function passo() {
      requestAnimationFrame(passo);
      const ps = navigator.getGamepads?.() || [];
      let g = null;
      for (const p of ps) if (p?.connected && (!g || p.id === ativo) && p.buttons.length > 1) g = p;
      if (!g) {
        if (ativo) {
          if (voando) solta();
          ativo = null;
          voando = false;
          espera = null;
          mostra(false);
          pinta();
        }
        return;
      }
      if (g.id !== ativo) conhece(g);
      vib = g.vibrationActuator;
      const { b, x, y } = le(g),
        on = b.map((v) => v > 0.35),
        desce = (i) => on[i] && !antes[i];
      const novo = on.findIndex((v, i) => v && !antes[i]);
      if (novo >= 0 || Math.hypot(x, y) > 0.5) {
        mexeu = true;
        if (!visual) mostra(true);
      }
      if (espera && novo >= 0) {
        const a = espera,
          outro = Object.keys(mapa).find((k) => mapa[k] === novo && k !== a);
        if (outro) mapa[outro] = mapa[a];
        mapa[a] = novo;
        espera = null;
        gravar(chave(ativo), mapa);
        pinta();
        refoca(a);
        antes = on;
        return;
      }
      const voo = jogando() && camada() === document.body;
      if (voo) {
        if (!voando) {
          voando = true;
          poeFoco(null);
          antes = on.slice();
        }
        if (visual) {
          I.x = x;
          I.y = y;
        }
        if (novo >= 0) acao.pula();
        for (const a in FAZ) {
          const i = mapa[a];
          if (on[i] !== antes[i] && (on[i] || antes[i])) FAZ[a](on[i] ? 1 : 0);
        }
        const h = acao.vida();
        if (h < vida - 1) treme(Math.min(1, 0.3 + (vida - h) / 40), 180);
        vida = h;
      } else {
        if (voando) {
          voando = false;
          solta();
          if (visual) setTimeout(() => !jogando() && poeFoco(primeira(opcoes(camada()))), 60);
        }
        /* na pausa, Start ou voltar continuam o jogo */
        const segue = acao.pausado() && camada() === document.body && (desce(1) || desce(9) || desce(mapa.pausa));
        const d = on[12] || y > 0.55 ? "c" : on[13] || y < -0.55 ? "b" : on[14] || x < -0.55 ? "e" : on[15] || x > 0.55 ? "d" : "",
          t = performance.now();
        if (visual && d && (d !== dirA || t > rep)) {
          rep = t + (d !== dirA ? 420 : 130);
          anda(d);
        }
        dirA = d;
        if (segue) $("go").click();
        else if (desce(0)) aperta();
        else if (desce(1)) volta();
        else if (desce(4)) aba(-1);
        else if (desce(5)) aba(1);
        else if (desce(9) && jogando()) volta();
      }
      antes = on;
    }
    /* dedo, mouse ou teclado: volta a mostrar as teclas */
    addEventListener("keydown", (e) => e.isTrusted && mostra(false), true);
    addEventListener("pointerdown", (e) => e.isTrusted && mostra(false), true);
    addEventListener("gamepadconnected", () => acao.avisa());
    pinta();
    passo();
  },
};
