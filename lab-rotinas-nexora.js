(() => {
  "use strict";
  // Preparo assistido de rotinas: nenhum POST automático, nenhuma execução agendada no navegador.
  // A execução recorrente exigirá worker autenticado no backend Nexora.
  const form = document.getElementById("form-lab-conhecimento");
  const mensagem = document.getElementById("lab-mensagem");
  if (!form || !mensagem) return;

  const rotinas = [
    ["TerraMind — Insumos", "Agro", "normal", "Identificar divergências no consumo de insumos por talhão.", "Comparar movimentações autorizadas de estoque com aplicações registradas, por produto, unidade, período e talhão. Mostrar a diferença calculada e a fonte dos registros. Se faltarem dados, solicitar conferência; nunca inventar consumo ou acusar alguém."],
    ["TerraMind — Máquinas", "Agro", "normal", "Detectar máquinas improdutivas sem inventar custos.", "Usar histórico autorizado de horas, serviço e disponibilidade. Identificar equipamentos sem atividade no período definido, solicitar taxa de capital quando necessária e apresentar oportunidades para confirmação humana."],
    ["TerraMind — Clima", "Agro", "informativo", "Preparar resumo climático diário para as fazendas cadastradas.", "Consultar fonte meteorológica verificável e data de coleta, distinguir dados de estação local de estimativas por modelo e exibir alertas como recomendações, não como medições da fazenda."],
    ["TerraMind — Satélite", "Agro", "normal", "Sinalizar áreas com variação de vegetação a partir do Sentinel-2.", "Usar polígonos autorizados, data da imagem e cobertura de nuvens. Calcular ou consultar NDVI validado; indicar anomalias como pontos para vistoria, sem diagnosticar causas sem confirmação de campo."],
    ["SEO — Oportunidades", "SEO", "normal", "Identificar pautas regionais sobre software e agronegócio.", "Consultar tendências e fontes públicas atuais; registrar termos, intenção de busca, localidade e data. Propor pautas originais vinculadas a serviços reais, sem inventar volume de busca ou posição no Google."],
    ["SEO — Revisão", "SEO", "normal", "Revisar artigos existentes sem publicar automaticamente.", "Analisar título, estrutura, links, imagens e metadados do artigo autorizado. Propor melhorias em rascunho, preservar conteúdo e URLs existentes e exigir revisão editorial antes de publicar."],
    ["Nexora — Saúde", "Segurança da API", "normal", "Acompanhar rotas e estabilidade da API.", "Verificar apenas endpoints de saúde autorizados, registrar data, HTTP status e latência. Alertar em caso de falha persistente; não reiniciar serviços ou alterar infraestrutura sem autorização."],
    ["Nexora — Segurança", "Segurança da API", "suspeito", "Analisar requisições anormais sem bloquear automaticamente.", "Usar logs de segurança autorizados, limitar exposição de dados privados, agrupar eventos suspeitos e recomendar investigação. Bloqueio, exclusão ou alteração de regras exigem autorização."],
    ["Turing — Qualidade", "Contexto NexoTerraCore", "normal", "Avaliar qualidade das respostas usando casos de teste.", "Comparar resposta produzida com resultado esperado, evidência e fonte. Registrar falhas e melhorias como rascunhos separados; não confundir quantidade de aprovados com precisão do modelo."],
    ["English Edutech", "Edutech Angola", "normal", "Preparar uma atividade didática para revisão.", "Gerar exercício educacional original de inglês e tecnologia, com objetivos, nível e correção. Salvar como proposta; não publicar nem atribuir créditos a alunos sem registros reais."],
    ["Play Farm", "Agro", "normal", "Conferir coerência operacional da simulação agrícola.", "Comparar eventos do jogo com as regras documentadas, identificar inconsistências e produzir relatório técnico. Dados simulados devem permanecer identificados como simulação."],
    ["TerraMind — Relatório", "Agro", "normal", "Preparar relatório executivo semanal com evidências.", "Reunir indicadores autorizados, datas, fontes, variações e dados ausentes. Priorizar economia potencial verificável e riscos operacionais, sem afirmar benefícios não comprovados."]
  ];

  const caixa = document.createElement("section");
  caixa.className = "lab-rotinas";
  caixa.style.cssText = "margin:20px 0;padding:18px;border:1px solid #39736b;border-radius:14px;background:rgba(15,51,47,.3)";
  const titulo = document.createElement("h3");
  titulo.textContent = "Rotinas Nexora · Preparação assistida";
  const aviso = document.createElement("p");
  aviso.textContent = "12 cenários preparados para o Turing. Pré-visualize e envie à API somente com sua confirmação: serão rascunhos, sem execução automática nem publicação. Agendamento contínuo requer worker na Nexora.";
  const lista = document.createElement("select");
  lista.className = "form-control";
  lista.setAttribute("aria-label", "Rotina de treinamento");
  rotinas.forEach((r, i) => {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = r[0];
    lista.appendChild(option);
  });
  lista.style.marginBottom = "12px";
  const acoes = document.createElement("div");
  acoes.className = "btn-row";
  const previsualizar = document.createElement("button");
  previsualizar.type = "button";
  previsualizar.className = "btn-action secondary";
  previsualizar.textContent = "Preencher cenário";
  const enviar = document.createElement("button");
  enviar.type = "button";
  enviar.className = "btn-action";
  enviar.textContent = "Enviar 12 como rascunhos";
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.style.marginTop = "12px";
  acoes.append(previsualizar, enviar);
  caixa.append(titulo, aviso, lista, acoes, status);
  form.insertAdjacentElement("afterend", caixa);

  previsualizar.addEventListener("click", () => {
    const r = rotinas[Number(lista.value)];
    const area = document.getElementById("lab-area");
    const classe = document.getElementById("lab-classificacao");
    if (![...area.options].some(o => o.value === r[1])) {
      const opt = document.createElement("option");
      opt.value = r[1]; opt.textContent = r[1]; area.appendChild(opt);
    }
    area.value = r[1];
    classe.value = r[2];
    document.getElementById("lab-pergunta").value = r[3];
    document.getElementById("lab-orientacao").value = r[4];
    status.textContent = "Cenário preenchido. Revise e use Enviar para a API no formulário principal.";
  });

  enviar.addEventListener("click", async () => {
    const chave = typeof tokenDoCofre === "function" ? tokenDoCofre() : "";
    if (!chave) { status.textContent = "Token Turing API token ausente no cofre."; return; }
    if (!window.confirm("Enviar os 12 cenários para a API como RASCUNHOS, sem aprová-los automaticamente?")) return;
    const base = String((typeof appData !== "undefined" && appData?.config?.apiBase) || "https://api.gustavopaulasantos.com.br").replace(/[/]+$/, "");
    enviar.disabled = true;
    try {
      const consulta = await fetch(base + "/api/turing/conhecimento/listar", { headers: { Authorization: "Bearer " + chave }, cache: "no-store" });
      const dados = await consulta.json();
      if (!consulta.ok || !dados.ok || !Array.isArray(dados.conhecimentos)) throw new Error(dados.erro || "Não foi possível conferir duplicatas na API.");
      const existentes = new Set(dados.conhecimentos.map(x => x.pergunta));
      let enviados = 0, repetidos = 0, falhas = 0;
      for (const r of rotinas) {
        const pergunta = "[" + r[2] + "] " + r[3];
        if (existentes.has(pergunta)) { repetidos++; continue; }
        try {
          const resposta = await fetch(base + "/api/turing/conhecimento/ensinar", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: "Bearer " + chave },
            body: JSON.stringify({ area: r[1], pergunta, resposta: r[4], fonte: "Nexora · Plano de rotinas assistidas 2026-12-06 · aguarda validação" })
          });
          const resultado = await resposta.json();
          if (!resposta.ok || !resultado.ok) throw new Error(resultado.erro || "Falha no envio");
          enviados++;
          existentes.add(pergunta);
        } catch (_) { falhas++; }
        status.textContent = "Processando: " + (enviados + repetidos + falhas) + " / " + rotinas.length;
      }
      status.textContent = "Resultado: " + enviados + " novos rascunhos, " + repetidos + " já existentes, " + falhas + " falhas. Revise os novos registros antes de aprovar.";
      if (typeof window.carregarHistoricoTuring === "function") await window.carregarHistoricoTuring();
    } catch (erro) {
      status.textContent = "Carga interrompida: " + erro.message + ". Nenhum registro antigo foi excluído.";
    } finally { enviar.disabled = false; }
  });
})();
