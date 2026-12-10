# Dívidas técnicas e pontos de atenção (notas, não ordens)

> Estas são **notas**, não ordens: registram coisas a melhorar e pontos de atenção.
> Acrescente, resolva e marque como resolvido conforme o projeto evolui.

- **Gerar o `package-lock.json` numa máquina com acesso ao npm.** Este modelo **não
  versiona** um `package-lock.json`, porque foi preparado num ambiente sem acesso
  ao registro npm (onde `npm install` falha com `403`). O CI usa `npm install` (não
  `npm ci`), então ele resolve a árvore a partir do `package.json` — mas essa
  resolução acontece só na máquina efêmera do CI e não volta ao repositório.
  **Status: workflow corrigido; aguardando execução.** Esta dívida está sendo
  endereçada por um workflow dedicado em
  [`../.github/workflows/gerar-package-lock.yml`](../.github/workflows/gerar-package-lock.yml),
  acionável manualmente (`workflow_dispatch`). Ele roda num runner do GitHub (com
  acesso ao npm), gera o lock com `npm install --package-lock-only` e o **commita
  direto na branch-alvo** (padrão: `main`). Usa o `GITHUB_TOKEN` padrão
  (permissão mínima `contents: write`) e a identidade `github-actions[bot]`.
  **Bug corrigido:** a versão anterior detectava mudança com
  `git diff --quiet -- package-lock.json`, que NÃO enxerga arquivos untracked;
  como o lock nunca existiu, o workflow sempre abortava com "nada a commitar". Agora
  a detecção usa `git status --porcelain -- package-lock.json`, que lista também
  arquivos novos, funcionando tanto na primeira geração quanto em atualizações
  posteriores. A antiga lógica de abrir branch `issue/*` + PR via `gh` foi
  substituída por **commit + push direto** na branch-alvo, por decisão do usuário de
  trabalhar direto na `main` neste repositório-modelo (ver
  `historico-decisoes.md`).
  **Ação pendente:** disparar o workflow para que o lock seja gerado e commitado na
  `main`. **Só depois** o CI passa a usar `npm ci` de fato — ver abaixo.
- **Dependência de ordem no CI (`ci.yml`): `npm ci` só após o lock existir.** O CI
  foi migrado para `npm ci` + `cache: npm`, mas de forma **condicionada à presença
  do `package-lock.json`**: um passo detecta se o lock existe e, se SIM, usa
  `npm ci` + cache; se NÃO, cai para `npm install` sem cache. Isso evita a armadilha
  de ficar "verde até o lock entrar e vermelho depois", já que `npm ci` recusa rodar
  sem lock consistente e o `cache: npm` do setup-node falha sem um lock como chave.
  **Atualização:** o passo de `npm ci` agora também faz **fallback para
  `npm install`** quando o `npm ci` falha por **dessincronia** entre o lock e o
  `package.json` (caso que ocorre na janela entre alterar o `package.json` — ex.:
  novos `overrides` de segurança — e regenerar o lock via `gerar-package-lock.yml`).
  Isso evita um vermelho transitório nessa janela sem abrir mão do `npm ci` como
  caminho normal assim que o lock volta a bater.
  **Ação pendente:** quando o lock estiver versionado e em sincronia em definitivo,
  pode-se remover o condicional e o fallback de `npm install`, deixando só
  `npm ci` + cache.
- **Vulnerabilidades de dependências (`npm audit`): CRÍTICOS e demais com fix viável
  FECHADOS (2026-12-12); resta só a dívida dev-only do lint.** Partindo de **18 avisos
  (8 moderate, 8 high, 2 critical)** medidos pelo `npm audit` do CI no HEAD `21b5b33`,
  foram aplicados dois bumps de dependência direta no `package.json`:
  - `next`/`eslint-config-next` `15.5.28` → **`15.5.29`** (patch): fecha os **3 moderate**
    do Next (**GHSA-7qx7-33qx-rqx2**, **GHSA-f3mh-rxg3-f5g2**, **GHSA-pc58-hwjq-p385**) e
    o `postcss` aninhado (`node_modules/next/node_modules/postcss`).
  - `vitest` `1.6.1` → **`^3.2.4`** (linha 3.x estável): fecha os **2 CRÍTICOS** do
    `tinypool` (**GHSA-5gmw-xhrv-c9v3**, **GHSA-85c8-ppgw-ccpr**, Prototype Pollution →
    RCE, dev-only) e o **HIGH** do `vite` da árvore de teste. Compatibilidade conferida:
    Vitest 3 aceita Vite 5 e 6, então o override `vite 5.4.20` foi **mantido**; a API do
    `vitest.config.ts` é estável entre Vitest 1 e 3 (sem mudança de config nem de testes).
  Ver `historico-decisoes.md` para o racional completo e a ordem de entrega. O bloco
  `overrides` de transitivos de segurança permanece **inalterado** e ainda vale como piso:
- **(Histórico) `overrides` de transitivos — mantidos como piso seguro.** Fixam o piso
  seguro de transitivos conhecidos por advisories de alta/crítica severidade (ver
  `historico-decisoes.md` para o racional de cada um):
  - `esbuild: ^0.25.10` — fecha o GHSA-67mh-4wv8-2f99 (dev server aceita requisições
    de qualquer origem); o esbuild 0.21.x entra via `vite`/`vitest`.
  - `nanoid: ^3.3.8` — GHSA-mwcw-c2x4-8c55 (geração previsível com entrada
    não-inteira); entra via `postcss`.
  - `cross-spawn: ^7.0.5` — GHSA-3xgq-45jj-v275 (ReDoS).
  - `brace-expansion@1: ^1.1.12` e `brace-expansion@2: ^2.0.2` — GHSA-v6h2-p8h4-qcjw
    (ReDoS); as duas linhas (1.x usada pelo eslint, 2.x pelo restante) coexistem na
    árvore, por isso os dois seletores separados — um `override` único quebraria o
    ramo 1.x.
  - `vite: 5.4.20` (já existente) — mantido como piso seguro do ramo 5.4.x.
  A direta `postcss 8.4.30` já estava em versão corrigida; a direta `next` foi migrada
  para `15.5.28` e depois para a patch `15.5.29`; o `vitest` subiu para a linha 3.x.
  **Ação pendente (ORDEM):** como o `package.json` mudou, o `package-lock.json`
  versionado ficou **dessincronizado**; é preciso **regenerar o lock** via
  `gerar-package-lock.yml` (num runner, que honra os `overrides`) para `npm ci`
  voltar a passar. Enquanto isso, o `ci.yml` faz fallback para `npm install` se o
  `npm ci` acusar dessincronia (ver próximo item). O passo `npm audit` no CI segue
  não-bloqueante (`continue-on-error`).
- **Migração para o Next 15 — REALIZADA (segurança).** A dívida de roadmap "migrar para
  a major 15" foi **executada**: o `next` subiu de `14.2.35` para **`15.5.28`** (e o
  `eslint-config-next` acompanhou). O gatilho foi a publicação, durante a sessão, de
  novos CVEs que atingem **toda a linha 14** (inclusive `14.2.35`) **sem patch nessa
  linha** — três RCE (dois não-autenticados) e vários high, todos corrigidos só na
  15.5.x (piso `15.5.28`, por GHSA-2464-fhr4-w9xw). Com isso os antigos DoS residuais
  (GHSA-9g9p-9gw9-jx7f, GHSA-h25m-26qc-wcjf) também ficam fechados. A migração do App
  Router 14->15 **não exigiu mudança de código**: o template só tem placeholders
  (`app/layout.tsx`, `app/page.tsx`) que **não** usam as APIs que viraram assíncronas no
  Next 15 (`cookies()`/`headers()`/`draftMode()`/`params`/`searchParams`); e as opções
  do `next.config.js` (`eslint.ignoreDuringBuilds`, `images.unoptimized`) seguem válidas
  na 15. Ver `historico-decisoes.md`.
- **Roadmap de segurança: ÚNICA dívida dev-only remanescente — toolchain de lint
  (`glob`/`minimatch` via `eslint 8` + `@typescript-eslint` v6).** Depois dos bumps de
  `next 15.5.29` e `vitest 3.x` (que fecharam os críticos do `tinypool`, os moderate do
  Next e o high do `vite`), o único grupo de avisos que resta no `npm audit` é o do
  toolchain de lint: `glob`/`minimatch` (e correlatos) vindos de `eslint 8` +
  `@typescript-eslint` v6 (dependências do `eslint-config-next`). Mesmo com o
  `eslint-config-next` em 15, o template mantém `eslint 8` + `@typescript-eslint` v6,
  então o grupo persiste. São **dev-only** (não entram no bundle de produção) e estão
  **aceitos** por ora. Fechá-los exige migração **breaking**: `@typescript-eslint` v8 e
  eslint 9 (flat config), com o preset do `eslint-config-next` correspondente. **Nota de
  roadmap:** tratar como tarefa dedicada de atualização de toolchain, não como patch
  pontual; o passo `npm audit` do CI segue não-bloqueante enquanto isso.
- _(Acrescente aqui as dívidas específicas do seu projeto.)_
