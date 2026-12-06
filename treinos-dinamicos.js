(() => {
  "use strict";
  // A tela usa o conhecimento da API. Nenhum dado é alterado ou aprovado automaticamente.
  if (typeof renderPacotes !== "function" || typeof apiConhecimento !== "function") return;
  const renderOriginal = renderPacotes;
  let emCurso = false;
  let filtroTexto = "";
  let filtroStatus = "";
  let itens = [];

  function elemento(tag, texto, classe) {
    const e = document.createElement(tag);
    if (texto !== undefined) e.textContent = texto;
    if (classe) e.className = classe;
    return e;
  }

  function painelDinamico(raiz) {
    const anterior = raiz.querySelector("#pac-dinamico");
    if (anterior) anterior.remove();

    const painel = elemento("section");
    painel.id = "pac-dinamico";
    painel.style.cssText = "border:1px solid #287b70;border-radius:12px;padding:16px;margin:0 0 18px;background:rgba(7,43,43,.3)";
    painel.appendChild(elemento("h3", "Conhecimento real · Nexora API"));
    const subtitulo = elemento("p", "Registros recebidos da API. Atualização sob demanda e a cada 60 segundos enquanto a tela estiver aberta.", "vault-hint");
    painel.appendChild(subtitulo);

    const resumo = elemento("div");
    resumo.className = "metrics-grid";
    const contagem = (status) => itens.filter(x => x.status === status).length;
    [["Total", itens.length], ["Aprovados", contagem("aprovado")], ["Rascunhos", contagem("rascunho")], ["Rejeitados", contagem("rejeitado")]].forEach(([rotulo, n]) => {
      const card = elemento("div");
      card.className = "metric-card";
      card.append(elemento("span", rotulo), elemento("h3", String(n)));
      resumo.appendChild(card);
    });
    painel.appendChild(resumo);

    const filtros = elemento("div");
    filtros.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin:14px 0";
    const busca = document.createElement("input");
    busca.type = "search";
    busca.placeholder = "Pesquisar por cenário ou área";
    busca.setAttribute("aria-label", "Pesquisar conhecimentos");
    busca.className = "form-control";
    busca.style.flex = "2 1 210px";
    busca.value = filtroTexto;
    const status = document.createElement("select");
    status.className = "form-control";
    status.style.flex = "1 1 150px";
    [["", "Todos os status"], ["aprovado", "Aprovados"], ["rascunho", "Rascunhos"], ["rejeitado", "Rejeitados"]].forEach(([v, t]) => {
      const o = elemento("option", t); o.value = v; status.appendChild(o);
    });
    status.value = filtroStatus;
    const atualizar = elemento("button", "Atualizar agora", "btn-action secondary");
    atualizar.type = "button";
    filtros.append(busca, status, atualizar);
    painel.appendChild(filtros);
    const resultado = elemento("div");
    resultado.id = "pac-dinamico-resultado";
    painel.appendChild(resultado);

    function desenhar() {
      resultado.replaceChildren();
      const termo = filtroTexto.trim().toLocaleLowerCase("pt-BR");
      const selecionados = itens.filter(x =>
        (!filtroStatus || x.status === filtroStatus) &&
        (!termo || [x.area, x.pergunta, x.resposta].some(v => String(v || "").toLocaleLowerCase("pt-BR").includes(termo)))
      );
      const agrupados = new Map();
      selecionados.forEach(item => {
        const area = String(item.area || "Sem área");
        if (!agrupados.has(area)) agrupados.set(area, []);
        agrupados.get(area).push(item);
      });
      resultado.appendChild(elemento("p", selecionados.length + " registro(s) encontrado(s) em " + agrupados.size + " área(s).", "vault-hint"));
      if (!selecionados.length) resultado.appendChild(elemento("p", "Nenhum registro corresponde aos filtros."));
      [...agrupados.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([area, lista]) => {
        const grupo = elemento("details");
        grupo.style.cssText = "border-bottom:1px solid #35625a;padding:10px 0";
        const cabecalho = elemento("summary", area + " · " + lista.length + " registro(s)");
        cabecalho.style.cursor = "pointer";
        grupo.appendChild(cabecalho);
        lista.sort((a,b) => Number(b.id||0)-Number(a.id||0)).slice(0,150).forEach(item => {
          const artigo = elemento("div");
          artigo.style.cssText = "margin:10px 0;padding:10px;border-left:2px solid #308b74";
          artigo.append(elemento("strong", String(item.pergunta || "Sem pergunta")), elemento("p", "Status: " + String(item.status || "indefinido") + " · ID: " + String(item.id || "—"), "vault-hint"));
          if (item.fonte) artigo.appendChild(elemento("p", "Fonte: " + String(item.fonte), "vault-hint"));
          grupo.appendChild(artigo);
        });
        if (lista.length > 150) grupo.appendChild(elemento("p", "Exibindo os 150 registros mais recentes desta área. Use os filtros para refinar.", "vault-hint"));
        resultado.appendChild(grupo);
      });
    }

    busca.addEventListener("input", () => { filtroTexto = busca.value; desenhar(); });
    status.addEventListener("change", () => { filtroStatus = status.value; desenhar(); });
    atualizar.addEventListener("click", () => { renderPacotes(); });
    desenhar();

    const antigos = [...raiz.children];
    const detalhes = elemento("details");
    detalhes.style.marginTop = "16px";
    detalhes.appendChild(elemento("summary", "Pacotes de treino preparados (abrir quando necessário)"));
    antigos.forEach(x => detalhes.appendChild(x));
    raiz.append(painel, detalhes);
  }

  renderPacotes = async function () {
    if (emCurso) return;
    emCurso = true;
    const box = document.getElementById("pac-lista");
    try {
      const resposta = await apiConhecimento("/listar");
      if (!resposta || !Array.isArray(resposta.conhecimentos)) throw new Error("Resposta de conhecimentos inválida");
      itens = resposta.conhecimentos;
      await renderOriginal();
      if (box) painelDinamico(box);
      const msg = document.getElementById("pac-msg");
      if (msg) msg.textContent = "Visão dinâmica atualizada com dados da API.";
    } catch (err) {
      if (box) {
        box.replaceChildren();
        box.appendChild(elemento("p", "Falha ao carregar treinos: " + String(err.message || err)));
      }
    } finally { emCurso = false; }
  };

  window.setInterval(() => {
    const tela = document.getElementById("tela-pacotes");
    if (tela && tela.getClientRects().length) renderPacotes();
  }, 60000);
})();
