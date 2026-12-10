# PROMPT.md — Padrões de prompt

Este arquivo reúne **modelos de prompt** prontos para copiar, colar e adaptar ao
trabalhar neste projeto com o agente Kiro. A ideia é padronizar os pedidos mais
comuns (começando pela criação do projeto a partir do template) para que cada
tarefa já saia alinhada com as convenções do repositório.

## Como usar este arquivo

- Escolha o padrão mais próximo da sua tarefa, copie o bloco em ``` e **substitua
  os campos entre `<...>`** pelos valores reais.
- Os prompts **assumem as convenções descritas no [`AGENTS.md`](./AGENTS.md)**
  (fluxo de branches, identidade de commit, registro vivo em `anotacoes/`,
  validação via CI). Você não precisa repetir tudo isso em cada pedido, mas pode
  reforçar o que for crítico para a tarefa.
- Ajuste com bom senso: os modelos são ponto de partida, não camisa de força.

## Como escrever um bom prompt aqui (princípios)

- **Seja específico sobre escopo e critérios de aceite.** Diga o que deve existir ao
  final e como saber que ficou pronto. Evite pedidos vagos ("melhore a tela").
- **Mencione o fluxo de branches e a identidade de commit** quando o pedido envolver
  trabalho que será commitado. O fluxo é `issue/*` → `develop` → `main`, com toda
  `issue/*` nascendo da `develop`; a identidade de commit precisa bater com a
  configurada (ver Seções 2 e 3 do `AGENTS.md` e o hook
  [`.githooks/commit-msg`](./.githooks/commit-msg)).
- **Peça para consultar `anotacoes/` antes e deixar nota datada depois.** O registro
  vivo é contexto obrigatório: o agente deve lê-lo antes de começar e acrescentar uma
  nota datada no topo de [`anotacoes/historico-decisoes.md`](./anotacoes/historico-decisoes.md)
  ao final (Seção 7 do `AGENTS.md`).
- **Lembre que a validação é via CI.** Em ambiente de agente sem acesso ao registro
  npm, não presuma que `npm test` / `npm run build` rodam localmente; peça validação
  por **revisão de código** e confie no CI em `.github/workflows/ci.yml` como gate
  (Seção 5 do `AGENTS.md`).
- **Peça aderência ao guia de prevenção de erros**
  [`docs/prevencao-de-erros.md`](./docs/prevencao-de-erros.md) sempre que a tarefa
  tocar backend/dados, build/deploy, frontend ou segurança.
- **Conflito com o `AGENTS.md`:** se o seu pedido contrariar uma regra do guia, o
  **prompt do usuário prevalece** (Seção 6), mas peça que o agente **confirme o
  conflito** apontando qual regra está sendo sobreposta antes de aplicar — sem travar
  o fluxo.

## Padrão 1 — Iniciar / criar o projeto a partir do modelo

Use este prompt logo após clonar o template, para transformar o modelo genérico no
seu produto real.

```
Vamos iniciar um projeto real a partir deste template.

Projeto:
- Nome: <NOME_DO_PROJETO>
- Descrição: <DESCRIÇÃO>
- Domínio/público-alvo: <DOMÍNIO>

Identidade de commit:
- Nome: <SEU_NOME>
- E-mail: <SEU_EMAIL>

Backend/deploy:
- Stack de backend: <STACK_BACKEND>
- Provedor de deploy: <PROVEDOR_DEPLOY>

Por favor:
1. Preencha o escopo real na Seção 1 do AGENTS.md (nome, descrição e domínio acima),
   substituindo o texto de "modelo base" pela descrição do produto, sem alterar as
   regras das demais seções.
2. Defina a identidade de commit real: substitua os placeholders <SEU_NOME> e
   <SEU_EMAIL> no AGENTS.md (Seção 3) e no hook .githooks/commit-msg (bloco "EDITE
   AQUI"), e configure o git local (git config user.name / user.email). Confira que
   a identidade bate antes de commitar.
3. Registre a escolha de backend/deploy em anotacoes/stack-e-deploy.md (o que foi
   escolhido e por quê; itens manuais/segredos ficam fora do versionamento, conforme
   a Seção 4 do AGENTS.md).
4. Crie a branch develop a partir da main (um clone novo costuma ter só a main) e
   siga com o trabalho em branches issue/*.
5. Liste as primeiras features sugeridas para o projeto, em ordem de prioridade.

Consulte anotacoes/ antes de começar e deixe uma nota datada no topo de
anotacoes/historico-decisoes.md ao final. Valide por revisão de código e confie no
CI como gate.
```

## Padrão 2 — Adicionar uma nova feature / página

```
Quero adicionar <FEATURE/PÁGINA> ao projeto.

Objetivo: <O_QUE_DEVE_FAZER>
Critérios de aceite: <LISTA_DE_CRITÉRIOS>

Requisitos:
- Siga a estrutura do App Router (app/) e os primitivos em components/ui/.
- Escreva testes co-locados (*.test.ts(x)) cobrindo os critérios de aceite.
- Garanta responsividade (mobile-first) e feedback visual (estados de loading,
  sucesso e erro), conforme docs/prevencao-de-erros.md (seção Frontend).
- Não presuma que os testes rodam localmente; valide por revisão e confie no CI.

Consulte anotacoes/ antes de começar e deixe uma nota datada no topo de
anotacoes/historico-decisoes.md ao final.
```

## Padrão 3 — Corrigir um bug

```
Há um bug para corrigir.

- Sintoma: <O_QUE_ACONTECE>
- Como reproduzir: <PASSOS_DE_REPRO>
- Comportamento esperado: <O_QUE_DEVERIA_ACONTECER>

Requisitos:
- Encontre a causa-raiz antes de corrigir (não só o sintoma).
- Adicione um teste de regressão que falha sem a correção e passa com ela.
- Consulte docs/prevencao-de-erros.md se o bug tocar backend, build/deploy,
  frontend ou segurança.

Consulte anotacoes/ antes de começar e deixe uma nota datada no topo de
anotacoes/historico-decisoes.md ao final. Valide por revisão e confie no CI.
```

## Padrão 4 — Adicionar / alterar schema de banco + RLS

```
Preciso alterar o schema do banco.

Mudança: <TABELAS/COLUNAS/RELAÇÕES>
Acesso esperado: <QUEM_PODE_LER/ESCREVER_O_QUÊ>

Requisitos (conforme docs/prevencao-de-erros.md, seção Backend/Dados):
- Habilite RLS em toda tabela exposta ao cliente.
- Escreva políticas explícitas por operação (SELECT, INSERT, UPDATE, DELETE); não
  presuma que leitura protege escrita.
- Cuidado com colunas de papel/privilégio (ex.: campo de admin): restrinja quais
  colunas podem ser atualizadas e por quem, para evitar auto-promoção.
- Conceda SELECT ao papel anônimo apenas em conteúdo realmente público.
- Documente como a migration será aplicada (manual no painel do provedor ou
  automática no deploy) em anotacoes/; não presuma que ela roda sozinha.

Consulte anotacoes/ antes de começar e deixe uma nota datada no topo de
anotacoes/historico-decisoes.md ao final.
```

## Padrão 5 — Revisão de código / auditoria

```
Faça uma <AUDITORIA/REVISÃO> de <ESCOPO: ex. frontend da página X / segurança da
rota Y>.

Baseie-se nos fundamentos de docs/prevencao-de-erros.md:
- Frontend: feedback visual, responsividade, acessibilidade, layout shift (CLS),
  SEO/metadados.
- Segurança: segredos fora do versionamento, proteção CSRF em rotas mutantes,
  validação de upload por magic bytes (não por extensão/Content-Type).

Entregue uma lista priorizada de achados (o que, onde, severidade e sugestão de
correção). Não invente métricas de performance que não foram medidas no ambiente
adequado.

Consulte anotacoes/ antes de começar e, se a auditoria gerar decisões, deixe uma
nota datada no topo de anotacoes/historico-decisoes.md.
```

## Padrão 6 — Atualizar dependência / resolver conflito de versões

```
Preciso <ATUALIZAR/ADICIONAR/RESOLVER_CONFLITO_DE> a dependência <PACOTE> para
<VERSÃO/OBJETIVO>.

Requisitos (conforme docs/prevencao-de-erros.md, seção Build/Deploy):
- Se houver conflito de resolução (ERESOLVE / versões duplicadas), fixe a versão
  via "overrides" no package.json (o modelo já usa overrides para o vite, evitando
  duas cópias que quebram o typecheck de vitest.config.ts).
- Mantenha a versão de Node alinhada entre CI e produção (ver
  anotacoes/stack-e-deploy.md).
- Evite dependências nativas dentro de funções serverless; se forem inevitáveis,
  confirme o empacotamento e teste em produção/preview.

Não presuma que npm install/test rodam no ambiente de agente; valide por revisão e
confie no CI. Consulte anotacoes/ antes e deixe nota datada no topo de
anotacoes/historico-decisoes.md ao final.
```

## Padrão 7 — Escrever / ajustar testes

```
Quero <ESCREVER/AJUSTAR> testes para <ALVO: componente/rota/util>.

Requisitos:
- Testes co-locados com o código (*.test.ts(x)), usando Vitest +
  @testing-library/react + jsdom (ver test/README.md e vitest.config.ts).
- Cubra os casos relevantes: caminho feliz, erros e estados de borda.
- Não presuma execução local sem npm; valide por revisão e confie no CI como gate.

Consulte anotacoes/ antes de começar e deixe uma nota datada no topo de
anotacoes/historico-decisoes.md ao final.
```

---

> Em caso de conflito entre um destes prompts e o `AGENTS.md`, vale a Seção 6 do
> guia: o prompt do usuário prevalece, mas o agente deve confirmar o conflito
> apontando a regra sobreposta antes de aplicar.
