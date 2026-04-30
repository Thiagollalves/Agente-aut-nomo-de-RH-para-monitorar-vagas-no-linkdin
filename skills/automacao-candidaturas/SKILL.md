---
name: automacao-candidaturas
description: Use esta skill para planejar, implementar ou revisar o app Automacao de Candidaturas: um MVP web para buscar vagas, preencher formularios, controlar aprovacoes humanas, evitar duplicidades, retomar execucoes e gerar relatorios usando Next.js, Node.js/TypeScript, Playwright, PostgreSQL, Redis/BullMQ e OpenAI Responses API.
---

# Automacao de Candidaturas

Use esta skill quando a tarefa envolver o desenvolvimento do app de automacao de candidaturas descrito no plano do produto, incluindo arquitetura, requisitos, modelo de dados, automacao browser, camada de IA, seguranca/LGPD, testes e rollout.

## Fluxo de trabalho

1. Comece pelo core deterministico: implemente perfil do candidato, curriculos, runs, jobs, attempts, checkpoints, logs e relatorios antes de adicionar IA.
2. Use Playwright para automacao principal: cliques, navegacao, preenchimento, retries, screenshots e retomada devem ser codigo testavel, nao agentes visuais genericos.
3. Use IA como camada semantica: aplique OpenAI Responses API com Structured Outputs e function calling para extrair campos, classificar perguntas, gerar respostas curtas e normalizar JSON.
4. Preserve controle humano: mantenha approval gates antes de submissões finais quando houver risco, incerteza, pergunta sensivel ou configuracao explicita.
5. Garanta idempotencia: use hash de vaga, estado persistido por etapa e travas por job para permitir reexecucao sem candidaturas duplicadas.
6. Proteja PII desde o inicio: minimize dados enviados a modelos, mascare logs, criptografe artefatos sensiveis e defina retencao para curriculos, screenshots e relatorios.
7. Valide com testes e evals: cubra regras de dominio, adapters Playwright, contratos JSON, fluxos E2E simulados e qualidade das respostas geradas por IA.

## Stack padrao

- Frontend: Next.js + TypeScript.
- Backend: Node.js + TypeScript com NestJS ou Fastify.
- Workers: Playwright.
- Banco: PostgreSQL.
- Fila: Redis + BullMQ.
- Storage: bucket privado para curriculos, screenshots e relatorios.
- IA: OpenAI Responses API, Structured Outputs e function calling.
- Observabilidade: logs estruturados, traces, metricas e evidencias por tentativa.

## Regras de implementacao

- Nao trate Gmail e Drive como obrigatorios no MVP; mantenha como integracao opcional/fase 2 salvo pedido explicito.
- Nao assuma multiusuario, billing, mobile nativo ou permissoes complexas sem validacao explicita.
- Nao use IA para decidir ou executar clique final sem checkpoint e trilha de auditoria.
- Nao registre curriculo, telefone, e-mail ou screenshots sensiveis em logs de texto aberto.
- Sempre exponha comandos padronizados de qualidade quando o projeto for criado: `lint`, `typecheck`, `test`, `test:e2e`, `evals` e `db:migrate`.

## Referencia detalhada

Leia `references/plano-implementacao.md` quando precisar de detalhes sobre requisitos funcionais e nao funcionais, arquitetura recomendada, modelo de dados minimo, fluxo de IA, LGPD, seguranca, testes, riscos, metricas e checklist operacional.
