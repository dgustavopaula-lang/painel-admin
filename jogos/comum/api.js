// Ligação com /api/turing/games. O token vem do cofre do painel (mesma origem)
// e fica somente na memória da aba: nunca é gravado em texto puro.
const BASE = "https://api.gustavopaulasantos.com.br/api/turing/games";
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let token = "";

async function abrirCofre(senha) {
  const auth = JSON.parse(localStorage.getItem("gps_console_auth_v1") || "null");
  const cofre = JSON.parse(localStorage.getItem("gps_console_vault_v1") || "null");
  if (!auth || !cofre) throw new Error("Cofre não encontrado neste navegador. Abra o painel primeiro.");
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]);
  const chave = await crypto.subtle.deriveKey({ name:"PBKDF2", salt:b64(auth.salt), iterations:210000, hash:"SHA-256" },
    base, { name:"AES-GCM", length:256 }, false, ["decrypt"]);
  let itens;
  try {
    const pt = await crypto.subtle.decrypt({ name:"AES-GCM", iv:b64(cofre.iv) }, chave, b64(cofre.ct));
    itens = JSON.parse(new TextDecoder().decode(pt));
  } catch { throw new Error("Senha do painel incorreta."); }
  const it = itens.find(s => String(s.servico || "").trim().toLowerCase() === "turing api token");
  if (!it?.pass) throw new Error('Item "Turing API token" não está no cofre.');
  return String(it.pass).replace(/^\s*Bearer\s+/i, "").trim();
}

async function chamar(caminho, method = "GET", corpo) {
  const r = await fetch(BASE + caminho, { method, cache:"no-store", signal:AbortSignal.timeout(15000),
    headers:{ Authorization:"Bearer " + token, ...(corpo && { "Content-Type":"application/json" }) },
    body: corpo && JSON.stringify(corpo) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw new Error(`HTTP ${r.status}${j?.erro ? " · " + j.erro : ""}`);
  return j;
}

// jogo: id aceito pela API · exportar(): {estado, fim} · importar(estado)
export function ligarApi({ jogo, exportar, importar }) {
  const caixa = document.createElement("div");
  caixa.className = "barra";
  caixa.innerHTML = `<input type="password" id="api-senha" placeholder="Senha do painel" autocomplete="current-password">
    <button id="api-conectar">Conectar à API</button>
    <button id="api-retomar" hidden>Retomar última</button>
    <span id="api-status" role="status" style="width:100%;color:#91a4b8">API desconectada: a partida não está sendo salva.</span>`;
  document.querySelector("main").appendChild(caixa);
  const el = id => caixa.querySelector("#api-" + id);
  const status = (t, erro) => { el("status").textContent = t; el("status").style.color = erro ? "#ff8a7a" : "#42dba0"; };

  let atual = null;          // {id, revisao, fechada, estado}
  let fila = Promise.resolve();
  const enfileirar = fn => fila = fila.then(fn).catch(e => status("Não salvou: " + e.message, true));

  async function gravar({ estado, fim }) {
    const texto = JSON.stringify(estado);
    if (atual?.estado === texto) return;
    if (!atual || atual.fechada) {
      const p = await chamar("/partidas", "POST", { jogo, estado });
      atual = { id:p.id, revisao:Number(p.revisao) };
      if (!fim) atual.estado = texto;
    }
    if (atual.estado !== texto) {
      const p = await chamar("/partidas/" + atual.id, "PATCH",
        { estado, revisao:atual.revisao, status: fim ? "concluida" : "em_andamento" });
      Object.assign(atual, { revisao:Number(p.revisao), estado:texto, fechada:!!fim });
    }
    status(`Salvo na API · partida ${atual.id} · revisão ${atual.revisao}${fim ? " · concluída" : ""}`);
  }

  el("conectar").onclick = async () => {
    try {
      token = await abrirCofre(el("senha").value);
      el("senha").value = "";
      await chamar("/health");
      el("senha").hidden = el("conectar").hidden = true;
      el("retomar").hidden = false;
      status("Conectado. A partida passa a ser salva a cada jogada.");
    } catch (e) { token = ""; status(e.message, true); }
  };

  el("retomar").onclick = () => enfileirar(async () => {
    const { partidas } = await chamar("/partidas");
    const alvo = partidas.find(p => p.jogo === jogo && p.status === "em_andamento" && p.id !== atual?.id);
    if (!alvo) return status("Nenhuma outra partida em andamento (busca nas 100 mais recentes).");
    const p = await chamar("/partidas/" + alvo.id);
    atual = { id:p.id, revisao:Number(p.revisao), estado:JSON.stringify(p.estado) };
    importar(p.estado);
    // jsonb pode reordenar chaves: guarda a forma local para não regravar sem jogada
    atual.estado = JSON.stringify(exportar().estado);
    status(`Partida ${p.id} retomada.`);
  });

  return {
    // chamar após cada mudança do tabuleiro; só grava quando há jogada
    salvar(temJogada) {
      if (!token || !temJogada) return;
      const foto = structuredClone(exportar());
      enfileirar(() => gravar(foto));
    },
    // partida nova: a próxima jogada cria outro registro (a anterior fica em andamento)
    nova() { fila = fila.then(() => { atual = null; }); }
  };
}
