# Histórico de decisões / notas (datadas)

> Acrescente novas entradas no topo desta lista, sempre com data.

- **2026-12-10** — **Correção do bug do workflow do lock + migração do CI para
  `npm ci`**, ambos commitados **direto na `main`** por decisão do usuário nesta
  sessão (sem trocar de branch / sem PR; a `main` não tem branch protection).
  - **Bug corrigido** em
    [`../.github/workflows/gerar-package-lock.yml`](../.github/workflows/gerar-package-lock.yml):
    o passo que trazia o lock de volta detectava mudança com
    `git diff --quiet -- package-lock.json`. Como o `package-lock.json` **nunca
    existiu** no repo, o git o tratava como **untracked**, e `git diff` (sem
    `--cached`/`git add`) não enxerga untracked — então o passo acusava "nada a
    commitar" e abortava antes de criar branch/commit/PR. Resultado observado nos
    logs do runner: `npm install --package-lock-only` resolvia 650 pacotes com
    sucesso, mas nenhum lock era versionado. **Fix:** detectar mudança com
    `git status --porcelain -- package-lock.json` (não-vazio => há algo a commitar),
    que cobre arquivos novos/untracked e também atualizações posteriores.
  - **Destino do lock mudou para commit direto na branch-alvo.** Removida a lógica
    de criar branch `issue/gerar-package-lock` e abrir PR via `gh`; no lugar,
    `git add` + `git commit` + `git push --force-with-lease origin HEAD:$BRANCH_BASE`
    direto na branch de checkout. O input `branch_base` teve o **default alterado de
    `develop` para `main`** (e o texto do input atualizado). Isso é coerente com a
    decisão explícita do usuário de trabalhar direto na `main` neste repositório-
    modelo (sobrepõe o fluxo da seção 2 do `AGENTS.md` só para este caso).
  - **Permissões reduzidas.** Sem abrir PR, `permissions` caiu de
    `contents: write` + `pull-requests: write` para apenas **`contents: write`**.
    Mantida a identidade `github-actions[bot]`, o uso exclusivo do `GITHUB_TOKEN`
    padrão e a ausência de dump de ambiente (sem `printenv`/`env`/`set`).
  - **CI (`ci.yml`) migrado para `npm ci` + `cache: npm`, mas CONDICIONADO à
    presença do lock.** Um passo (`id: lock`) detecta se `package-lock.json` existe:
    se **existe**, usa `setup-node` com `cache: npm` e roda `npm ci`; se **não
    existe**, usa `setup-node` sem cache e cai para `npm install`. Motivo
    (dependência de ordem): o lock só entra no repo **depois** que o usuário rodar o
    workflow corrigido; enquanto isso, `npm ci` recusaria rodar e o `cache: npm`
    falharia por falta do lock como chave de hash. O condicional evita a armadilha
    "verde agora, vermelho quando o lock entrar". Documentado no próprio YAML e em
    `dividas-tecnicas.md`.
  - **Decisões e racional:**
    - **Commit direto na `main`** (em vez de PR/branches): pedido explícito do
      usuário para este modelo, que não está em produção e cuja `main` não tem
      branch protection. Menos atrito para versionar um artefato mecânico (o lock).
    - **`git status --porcelain`** em vez de `git diff`: é a forma correta de
      detectar mudança que **inclui arquivos novos**, cobrindo tanto a primeira
      geração quanto atualizações do lock já versionado.
    - **Migração do CI condicionada**: entrega a migração pronta sem quebrar o CI
      no intervalo em que o lock ainda não existe, com a dependência de ordem
      documentada para não virar armadilha.
  - **Pendências / a confirmar:** (1) o usuário precisa **disparar o workflow
    corrigido** para o lock ser gerado e commitado na `main`; (2) depois que o lock
    existir, o CI passa a usar `npm ci` + cache automaticamente (opcionalmente
    remover o fallback `npm install` e o condicional); (3) **revisar as 19
    vulnerabilidades** reportadas pelo `npm audit` do runner (3 críticas, 11 altas)
    — o passo de audit no CI segue não-bloqueante (`continue-on-error`).
  - **Nota de identidade local (sandbox):** os commits deste lote usam a identidade
    git local já configurada no clone (`git config user.name/email`), não os
    placeholders do template; isso afeta só o clone local.

- **2026-12-10** — **Opção B para o `package-lock.json`:** workflow de CI que gera o
  lock num runner e o traz de volta via PR.
  - **O que foi criado:** novo workflow dedicado
    [`../.github/workflows/gerar-package-lock.yml`](../.github/workflows/gerar-package-lock.yml),
    acionável **manualmente** (`workflow_dispatch`, com input opcional
    `branch_base`, padrão `develop`). Ele faz checkout da branch-alvo, configura
    Node 22, gera o lock com `npm install --package-lock-only` e, se houver
    mudança, cria a branch `issue/gerar-package-lock`, commita o lock e abre um
    **Pull Request** contra a branch-alvo via `gh`.
  - **Decisões de design (deliberadas):**
    - **Workflow dedicado + `workflow_dispatch`** (em vez de ajustar o `ci.yml`): é
      limpo e previsível, não dispara em todo push e separa a geração do lock do
      gate de validação.
    - **Voltar via PR, não push direto.** A seção 2 do `AGENTS.md` proíbe commits
      diretos em `main`/`develop`; todo trabalho passa por `issue/*` promovida via
      PR. O runner, então, commita numa branch `issue/gerar-package-lock` e abre o
      PR contra `develop`, coerente com o fluxo.
    - **Sem dependência de ação de terceiros.** O PR é aberto com o `gh` CLI (já
      presente nos runners), usando apenas o `GITHUB_TOKEN` padrão e `permissions`
      mínimas (`contents: write`, `pull-requests: write`).
    - **Identidade de commit do runner.** Usa `github-actions[bot]`. O hook
      `.githooks/commit-msg` só roda em commits locais (via
      `core.hooksPath`, config de clone), **não** nos commits do runner, então não
      há conflito com a trava de identidade do template.
    - **Segurança de CI** (`docs/prevencao-de-erros.md` / guia do provedor): o
      workflow **não dumpa o ambiente** (sem `printenv`/`env`/`set`); referencia
      apenas `GH_TOKEN` e `BRANCH_BASE` nos passos que os usam. Nenhum segredo extra
      é exposto.
  - **Migração para `npm ci` adiada (de propósito).** O `ci.yml` segue em
    `npm install` por enquanto: o lock ainda não está versionado no momento deste
    merge, e `npm ci` recusa rodar sem um lock consistente. A migração para
    `npm ci` + `cache: npm` deve vir **depois** que o PR gerado pela Opção B for
    mergeado e o lock existir no repo.
  - **Pendências / a confirmar:** (1) disparar o workflow e mergear o PR do lock;
    (2) então migrar o `ci.yml` para `npm ci` + `cache: npm`; (3) confirmar que as
    `permissions` do `GITHUB_TOKEN` para abrir PR estão habilitadas nas settings do
    repositório (Actions → Workflow permissions: "Read and write" e "Allow GitHub
    Actions to create and approve pull requests").
  - **Nota de identidade local (sandbox):** para viabilizar **este** commit do
    trabalho nesta sandbox (o hook `commit-msg` barra os placeholders
    `<SEU_NOME>`/`<SEU_EMAIL>`), configurei uma identidade git local no repositório.
    Isso afeta só o clone local; não altera o hook nem os placeholders do template.

- **2026-12-10** — Criação do **`PROMPT.md`** (raiz) com **padrões de prompt** para
  trabalhar com o agente Kiro neste projeto.
  - **O que foi criado:** [`../PROMPT.md`](../PROMPT.md), em pt-BR, com uma
    introdução (como usar os modelos, substituir campos `<...>`), uma seção de
    princípios para escrever bons prompts e sete padrões prontos: (1) iniciar/criar
    o projeto a partir do template, (2) nova feature/página, (3) corrigir bug,
    (4) schema de banco + RLS, (5) revisão/auditoria, (6) atualizar dependência/
    resolver conflito de versões, (7) escrever/ajustar testes.
  - **Amarração:** o `README.md` passou a listar `PROMPT.md` na "Estrutura de pastas"
    e a mencioná-lo na seção de convenções; o `AGENTS.md` (Seção 1) lista `PROMPT.md`
    na estrutura de pastas como "padrões de prompt para tarefas comuns". As regras
    das seções do `AGENTS.md` não foram alteradas.
  - **Decisões de design (deliberadas):**
    - **Reforçar convenções, não duplicá-las.** Os prompts apontam para as regras já
      existentes (fluxo de branches, identidade de commit, `anotacoes/`, CI como
      gate, `docs/prevencao-de-erros.md`) em vez de recopiá-las, para não divergir do
      `AGENTS.md` ao longo do tempo.
    - **Só caminhos reais.** Os modelos citam apenas arquivos que existem
      (`AGENTS.md`, `docs/prevencao-de-erros.md`, `anotacoes/historico-decisoes.md`,
      `.githooks/commit-msg`, `test/README.md`, `vitest.config.ts`); nenhum arquivo
      inventado.
    - **Coerência com a Seção 6.** O `PROMPT.md` deixa explícito que, em conflito
      com o `AGENTS.md`, o prompt do usuário prevalece, mas o agente deve confirmar o
      conflito apontando a regra sobreposta.
  - **Pendências / a confirmar:** nada bloqueante; é só documentação (markdown), sem
    impacto em typecheck/lint/build.

- **2026-12-10** — Criação da **camada de prevenção de erros** do modelo.
  Reúne, num só lugar, as armadilhas recorrentes de backend, build/deploy,
  frontend e segurança, com o cuidado de separar **regra** de **contexto**.
  - **Documento de regras:** criado [`../docs/prevencao-de-erros.md`](../docs/prevencao-de-erros.md),
    com os avisos e boas práticas (o que fazer para evitar cada armadilha).
  - **Amarração no guia:** o `AGENTS.md` (seções 1 e 4) e o `README.md` passam a
    referenciar o documento como leitura recomendada antes de construir features.
  - **Pré-população do contexto:** `problemas-conhecidos.md` ganhou itens sob
    Backend/dados, Build/Deploy e Frontend marcados como
    `[lição herdada — a confirmar]` — **contexto**, não verdade/regra —, apontando
    para o documento de regras.
  - **Decisões de design (deliberadas):**
    - **Separação doc × anotacoes.** O documento em `docs/` carrega as
      **regras/avisos**; a pasta `anotacoes/` permanece **contexto a confirmar**.
      Nenhuma lição herdada é redigida como regra absoluta dentro de `anotacoes/`.
    - **Generalização sem dados do projeto de referência.** As lições foram
      generalizadas; não citam marca, jogos, tabelas reais nem provedor específico
      como fato — só tecnologias genéricas (Postgres/RLS, `sharp`, `vite`, Node,
      serverless) como exemplo.
    - **Destaques.** Ênfase em `sharp`/dependência nativa que some em serverless, em
      GRANT amplo × RLS (risco de auto-promoção por coluna de papel) e nos
      fundamentos de frontend (responsividade, feedback visual, acessibilidade, CLS,
      SEO).

- **2026-12-10** — Criação do **modelo base para projetos web** (template Kiro).
  Este repositório não traz páginas de produto: prepara o terreno com convenções,
  documentos e código padrão para novos projetos começarem alinhados. Foi montado
  em dois lotes.
  - **Scaffold da stack (FEAT-001):** `package.json` (nome `web-template`; scripts
    `dev`/`build`/`start`/`lint`/`typecheck`/`test`/`test:watch`), `tsconfig.json`,
    `next.config.js`, `tailwind.config.ts`, `postcss.config.js`, `components.json`
    (aliases `@/`), `.eslintrc.json`, `.gitignore`, `vitest.config.ts` (alias `@`
    espelhando os `paths` do `tsconfig`), `app/` (`layout.tsx`, `page.tsx`
    placeholder, `globals.css`), `lib/` (`utils.ts` + `utils.test.ts`),
    `components/ui/` (`button.tsx` + `button.test.tsx`) e `test/`
    (`README.md`, `setup.ts` com polyfills de jsdom, `helpers.tsx`).
    Stack: Next.js 14 (App Router) + TypeScript + React 18 + Tailwind +
    shadcn/Radix + Vitest + Testing Library + jsdom.
  - **Camada de governança/convenções (FEAT-002):** `AGENTS.md` (guia mestre em 8
    seções), `.kiro/steering/projeto.md` (ponteiro curto sempre-ativo,
    `inclusion: always`), `.githooks/commit-msg` (trava de identidade em POSIX `sh`)
    + `.githooks/README.md`, `.github/workflows/ci.yml` (typecheck/lint/test/build +
    `npm audit` não-bloqueante + gitleaks), os esqueletos de `anotacoes/` (`README.md`,
    `stack-e-deploy.md`, `problemas-conhecidos.md`, `dividas-tecnicas.md` e este
    `historico-decisoes.md`) e a reescrita do `README.md` do repositório.
  - **Decisões de generalização (deliberadas):**
    - **Sem marca ou tecnologia de projeto específico.** O modelo foi generalizado a
      partir de um projeto de referência, mas **não** carrega marca, jogos, backend
      específico, bibliotecas de processamento de imagem, provedor de e-mail nem
      detalhes de um provedor de deploy como fatos fixos — apenas como exemplos
      genéricos ("provedor de deploy/backend").
    - **Identidade de commit como placeholder.** Em vez de uma identidade
      hardcoded, o modelo usa `<SEU_NOME>` / `<SEU_EMAIL>` no `AGENTS.md`, no
      `.githooks/commit-msg` (bloco `EDITE AQUI`) e no `.githooks/README.md`, para o
      consumidor definir a sua.
    - **Steering como ponteiro curto, não cópia.** `.kiro/steering/projeto.md`
      aponta para o `AGENTS.md` (fonte única) e só resume os pontos inegociáveis,
      evitando divergência entre guia e steering ao longo do tempo.
    - **Conjunto mínimo de primitivos shadcn (YAGNI).** Só `components/ui/button`
      entra de base; novos primitivos são acrescentados sob demanda.
    - **Sem `package-lock.json`.** O ambiente de preparo não tem acesso ao registro
      npm (`npm install` dá `403`); o lock deve ser gerado numa máquina com npm (ver
      `dividas-tecnicas.md`). Por isso o CI usa `npm install`, não `npm ci`.
    - **Fluxo de branches `issue/*` → `develop` → `main`.** Toda `issue/*` nasce da
      `develop`; sem commits diretos em `main`/`develop`; promoção para `main` é
      manual após os testes. Um clone novo do modelo costuma ter só a `main`, então
      a `develop` precisa ser **criada uma vez**.
  - Esta nota, além de documentar o lote, **demonstra a convenção**: toda entrega
    termina com uma nota datada no topo deste arquivo.
