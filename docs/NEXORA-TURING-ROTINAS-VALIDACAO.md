# Nexora / Turing — integração segura das rotinas (06/12/2026)

## Estado verificado

- O painel é HTML/JS estático, publicado no GitHub Pages.
- O Laboratório consulta `GET /api/turing/conhecimento/listar`, envia `POST /api/turing/conhecimento/ensinar` e revisa via `PATCH /api/turing/conhecimento/:id/revisar`, sempre usando token do cofre.
- Os 12 cenários adicionados por `lab-rotinas-nexora.js` são **preparação assistida**; não executam tarefas nem aprovam automaticamente.
- O backend no repositório `dgustavopaula-lang/nexoterracore` tem o worker `iniciarTuringSecurityWorker` em `backend/src/server.js`: funciona independentemente do painel, faz `SELECT 1`, registra auditoria e não altera operações.
- A branch `main` do backend ainda contém `garantirEstruturaNTCoins()` e rotas/serviços legados de NTCoins/PayPal. Não presumir que ela equivale à versão de produção ou à branch mais recente de manutenção.

## Critérios de aceite antes de integrar ou publicar

1. Confirmar qual commit/branch está em execução na VPS; não sobrescrever com a `main` sem verificar.
2. Validar a remoção já autorizada de NTCoins/PayPal na versão efetiva da API.
3. Validar backup PostgreSQL e exportação das contagens de conhecimento (total, rascunho, aprovado, rejeitado) **antes e depois** da implantação.
4. No navegador, verificar inclusão do módulo, seleção individual, confirmação, proteção contra duplicatas, falha de token e mensagens de erro.
5. Confirmar permissões e segregação por organização/tenant para qualquer rotina que leia dados de fazendas.
6. Para automação real, reutilizar mecanismos de execução do backend; agendar tarefas com identificador, regra de horário, limites, status, logs e prevenção de execuções concorrentes.
7. Implementar etapas separadas de `gerar proposta`, `avaliar`, `aprovar` e `executar`. Publicação, exclusão, movimentação financeira, bloqueio e mudança de infraestrutura não podem ser disparados por respostas de treinamento.
8. Validar em ambiente não produtivo e somente promover à produção após aceite explícito.

## Status

- [x] Atualização do Laboratório preparada em branch e PR.
- [x] Verificação de sintaxe JavaScript no conteúdo retornado pelo GitHub.
- [x] Worker existente e bloqueio de compatibilidade identificados.
- [ ] Testes de integração com API autenticada.
- [ ] Definição e implementação do agendamento no backend real.
- [ ] Implantação em produção.
