# Plano de Implementacao - Automacao de Candidaturas

Fonte: texto extraido do PDF original. Use este arquivo como referencia detalhada quando a skill `$automacao-candidaturas` precisar de requisitos, arquitetura, dados, IA, seguranca/LGPD, testes ou riscos do produto.

## Resumo Executivo

O app deve automatizar campanhas de candidatura em lote com controle, seguranca e rastreabilidade. O MVP recomendado e web-first, com automacao browser deterministica por Playwright, checkpoints de aprovacao humana, reexecucao idempotente, retomada apos interrupcoes, relatorios finais e uso moderado de IA para compreender formularios, normalizar dados e gerar respostas textuais.

A API da OpenAI deve atuar como camada semantica, nao como mecanismo principal de clique em producao. O clique, estado e submissao devem ficar sob codigo previsivel e testavel.

## Decisoes Base

- Produto primario: candidato individual executando campanhas de candidatura.
- Fora do MVP: agencia multiusuario, mobile nativo, billing, area administrativa avancada e permissoes complexas.
- Integracoes Gmail/Drive: opcionais e preferencialmente fase 2.
- Automacao principal: Playwright workers com retries, timeouts, screenshots e logs por etapa.
- IA: OpenAI Responses API com Structured Outputs e function calling para parsing, classificacao, geracao curta e normalizacao.

## Requisitos Funcionais Prioritarios

- Definir `filtro_data_publicacao` antes da execucao, com opcoes como 24h, 72h e 1 semana.
- Definir `max_candidaturas`, incluindo opcao sem limite.
- Manter perfil do candidato com nome, e-mail, telefone, localizacao, links e curriculo padrao.
- Fazer upload, selecao e versionamento de curriculos.
- Preencher formularios em portais diferentes.
- Exibir revisao final antes do envio quando houver risco ou requisito configurado.
- Suportar reexecucao sem duplicidade.
- Detectar takeover do navegador e retomar por etapa persistida.
- Controlar status por vaga e tentativa.
- Gerar relatorio final legivel e auditavel.

## Stack Recomendada

- Frontend: Next.js + TypeScript.
- Backend: Node.js + TypeScript, preferencialmente NestJS ou Fastify.
- Automacao browser: Playwright workers.
- Banco transacional: PostgreSQL.
- Filas/jobs: Redis + BullMQ.
- Storage: bucket privado para curriculos, screenshots e relatorios.
- Observabilidade: logs estruturados, traces e metricas.
- Autenticacao: magic link ou Google OAuth 2.0.
- IA: OpenAI Responses API, Structured Outputs e function calling.

## Modelo de Dados Minimo

- `candidate_profile`: nome, email, telefone, localizacao, links, curriculo padrao.
- `resume_asset`: arquivo, idioma, versao, hash, storage_url.
- `run`: filtro_data_publicacao, max_candidaturas, status, started_at, ended_at.
- `job`: titulo, empresa, url, data_publicacao, origem, hash_dedup.
- `application_attempt`: run_id, job_id, status, step_atual, portal, submitted_at.
- `approval_checkpoint`: tipo, payload_preview, approved_by, approved_at.
- `question_answer`: job_id, pergunta, resposta_gerada, resposta_aprovada.
- `execution_log`: timestamp, action, result, screenshot_ref.
- `final_report`: resumo, totais, falhas, descartes, metricas.

## Fluxo de IA Sugerido

- Parser de vaga: extrai titulo, empresa, link, data e perguntas.
- Classificador de campos: identifica tipo de campo, obrigatoriedade e fonte da resposta.
- Gerador de resposta: produz texto curto e adequado para perguntas abertas.
- Normalizador: converte saida em JSON estrito aderente a schema.
- Gate de aprovacao: decide se a submissao deve parar para revisao.
- Persistencia: salva logs, decisoes, respostas e relatorio.

## Privacidade, LGPD e Seguranca

- Mapear dados por entidade e finalidade antes do go-live.
- Minimizar PII enviada para servicos externos.
- Mascarar dados pessoais em logs tecnicos.
- Criptografar curriculos, tokens e artefatos sensiveis.
- Guardar tokens e segredos em secret manager, nunca no codigo.
- Isolar sessoes de browser por execucao.
- Definir retencao para screenshots, logs, relatorios e curriculos.
- Manter trilha de auditoria de leitura, edicao, aprovacao e submissao.

## Estrategia de Testes

- Unitarios: filtros, dedupe, state machine, serializers e regras de aprovacao.
- Integracao: banco, filas, storage, wrappers OpenAI e adapters opcionais Gmail/Drive.
- Contrato: schemas JSON, Structured Outputs e function calls.
- E2E: jornadas de candidatura em ambientes simulados.
- Evals de IA: extracao, aderencia ao schema, utilidade da resposta e nao-fabricacao.
- Seguranca: autenticacao, autorizacao, vazamento de PII e protecao de segredos.
- Resiliencia: retomada apos takeover, queda de worker e timeout de portal.

## Pipeline Minimo

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm test:e2e`
- `pnpm evals`
- `pnpm db:migrate`

## Riscos e Mitigacoes

- Objetivo implicito do produto: congelar hipotese central antes da Sprint 1.
- Mudancas na UI dos portais: adapters por dominio, feature flags e testes sinteticos.
- Duplicidade em reexecucoes: hash de vaga, estado idempotente e trava por job.
- Takeover do navegador: checkpoints persistidos e retomada por etapa.
- Respostas inadequadas por IA: aprovacao humana configuravel, evals e historico aprovado.
- Vazamento de dados pessoais: criptografia, logs mascarados, retencao curta e auditoria.

## Checklist Operacional

- Confirmar hipotese de objetivo principal do produto.
- Fechar mapa de entidades e estados da candidatura.
- Modelar `run`, `job`, `application_attempt` e `approval_checkpoint`.
- Criar repositorio com `AGENTS.md`, lint, testes e evals.
- Implementar core do app sem IA primeiro.
- Implementar worker Playwright com idempotencia e capturas de falha.
- Adicionar camada OpenAI com Structured Outputs e function calling.
- Criar dataset inicial de perguntas e respostas aprovadas.
- Definir metricas operacionais e dashboard minimo.
- Revisar LGPD, retencao e mascaramento de PII.
- Executar piloto controlado com poucas vagas e poucos dominios.
- Ampliar cobertura para novos sites e integracoes opcionais apenas depois do piloto.
