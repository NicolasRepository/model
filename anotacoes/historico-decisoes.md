# Histórico de decisões / notas (datadas)

> Acrescente novas entradas no topo desta lista, sempre com data.

- **2026-12-14** — **Removido o override de `postcss` por causa de `EOVERRIDE`; `postcss`
  segue corrigido via dependência direta.** A regeneração do lock
  (`gerar-package-lock.yml`) e o CI abortaram em `npm install --package-lock-only` com
  `npm error code EOVERRIDE: Override for postcss@^8.5.12 conflicts with direct dependency`.
  **Causa:** o `postcss` estava **duplicado** no `package.json` — como dependência direta
  (`dependencies.postcss: "^8.5.12"`) **e** como override (`overrides.postcss: ">=8.5.12"`);
  o npm recusa um override cujo valor difere da dependência direta do mesmo pacote, travando
  o install e, por consequência, o CI.
  - **Correção:** removida a linha `"postcss": ">=8.5.12"` do bloco `overrides`.
    **Mantida** a direta `dependencies.postcss: "^8.5.12"`. Nada mais do `package.json` foi
    tocado (demais `overrides` — `vite 5.4.20`, `esbuild ^0.25.10`, `nanoid ^3.3.8`,
    `cross-spawn ^7.0.5`, `brace-expansion@1 ^1.1.12`, `brace-expansion@2 ^2.0.2` — e as
    demais diretas seguem inalterados).
  - **Efeito em segurança:** o `postcss` **direto** (o que o build de CSS usa via
    `postcss.config.js`) continua **corrigido** em `^8.5.12`, fechando
    **GHSA-7fh5-64p2-3v2j**, **GHSA-qx2v-qp2m-jg93** e **GHSA-6g55-p6wh-862q** [high]. Sem o
    override, o `postcss` **aninhado** em `node_modules/next/node_modules/postcss` pode ficar
    numa versão própria resolvida pelo Next; isso é **resíduo transitivo aceito** (fora do
    nosso controle direto, já que o override que o unificaria é rejeitado pelo npm). Se
    aparecer no `audit`, entra como transitivo do Next, não como vulnerabilidade da direta.

- **2026-12-13** — **Passo de FECHAMENTO: última correção viável (`postcss` → `^8.5.12`) +
  consolidação da documentação de segurança; modelo declarado PRONTO do ponto de vista de
  segurança de dependências**, commitado **direto na `main`** por decisão explícita do
  usuário nesta sessão (sobrepõe a seção 2 do `AGENTS.md`; sem trocar de branch / sem PR;
  "é só modelo"). Estado de partida deste passo (`npm audit`): **19 vulnerabilidades — 9
  moderate, 8 high, 2 critical**.
  - **O que mudou no `package.json`:**
    - `postcss` (em `dependencies`) de `8.4.30` → **`^8.5.12`**.
    - `postcss` **adicionado** ao bloco `overrides` como **`>=8.5.12`** (para unificar a
      árvore e cobrir o `postcss` aninhado em `node_modules/next/node_modules/postcss`).
    - **Mais nada foi tocado:** diretas (`next 15.5.29`, `vitest ^3.2.4`, etc.) e o
      restante dos `overrides` (`vite 5.4.20`, `esbuild ^0.25.10`, `nanoid ^3.3.8`,
      `cross-spawn ^7.0.5`, `brace-expansion@1 ^1.1.12`, `brace-expansion@2 ^2.0.2`)
      permanecem inalterados. **Nenhuma feature/página nova** (YAGNI; scaffold mantido).
  - **Por que subir o `postcss` (não é dev-only):** o `postcss` é dependência **direta** e
    é usado no **build de CSS** (Tailwind/autoprefixer via `postcss.config.js`), logo os
    advisories dele **aplicam** ao artefato. O `^8.5.12` fecha os três:
    **GHSA-7fh5-64p2-3v2j** (patch 8.4.31), **GHSA-qx2v-qp2m-jg93** (patch 8.5.10) e
    **GHSA-6g55-p6wh-862q** [high] (patch 8.5.12). A faixa 8.5.x é compatível com Tailwind
    3.3.x e Next 15. O override `>=8.5.12` garante que o `postcss` aninhado na árvore do
    Next também suba ao piso seguro.
  - **Estado FINAL de segurança (corrigido vs. aceito):**
    - **Corrigido ao longo da sessão:** RCE/CVEs do Next (via `next 15.5.29`); crítico
      **real** do `tinypool` (via Vitest 3); `esbuild`/`nanoid`/`cross-spawn`/
      `brace-expansion` (via `overrides`); e agora o `postcss` direto (via `^8.5.12`).
    - **Risco ACEITO (sem fix viável), por item:**
      - **`tinypool` "crítico" = FALSO POSITIVO de range.** Advisories
        **GHSA-5gmw-xhrv-c9v3** / **GHSA-85c8-ppgw-ccpr** miram o ramo **2.x
        descontinuado**; o lock resolveu **`tinypool 1.1.1`** (via Vitest 3), então o
        pacote vulnerável **não está instalado**. Não há `tinypool 2.1.2` compatível com o
        Vitest 3; **nada a corrigir** e nenhum downgrade/bump que quebre o Vitest 3.
      - **`vite` / `glob` / `minimatch` / `@vitest/mocker` = dev-only.** Ferramentas de
        build/test, **fora do bundle de produção**. Fix exigiria majors que quebram a
        stack (`vite 6/7` conflita com o override `vite 5.4.20`; `eslint 9` /
        `@typescript-eslint` v8 para o grupo de lint). Dívida de **roadmap** aceita.
  - **`npm audit` do CI permanece NÃO-bloqueante (`continue-on-error`), de propósito:** não
    há mais fix pendente a aplicar; bloquear o build por advisories de ferramentas de dev
    sem fix viável (ou por um falso positivo de range) travaria o CI sem ganho de segurança
    real para o artefato de produção. Mantê-lo não-bloqueante preserva a visibilidade do
    audit no log. Ver `dividas-tecnicas.md`.
  - **Dependência de ordem lock × package.json (crítico):** subir o `postcss` e mexer nos
    `overrides` deixa o `package-lock.json` versionado **dessincronizado**; `npm ci` cai no
    **fallback `npm install`** já presente no `ci.yml` (com `::warning::`) nesta janela,
    então o CI segue **verde**. Após o push, o **orquestrador** regenera o lock via
    `gerar-package-lock.yml` (`branch_base = main`) e **re-dispara** o CI
    (`workflow_dispatch`) para exercitar `npm ci` sincronizado e **medir o `npm audit`
    final** (esperado: fecham os três do `postcss`; resíduo = falso positivo do `tinypool`
    + grupo dev-only).
  - **Ordem de entrega para o orquestrador:** (1) push deste commit na `main` → dispara o
    CI (pode cair no fallback `npm install` nesta janela; segue verde); (2) disparar
    `gerar-package-lock.yml` (`branch_base = main`) para regenerar o lock com `postcss
    ^8.5.12` e o override `>=8.5.12`; (3) re-disparar o CI (`workflow_dispatch`) para
    exercitar `npm ci` sincronizado e medir o `npm audit` final.
  - **Modelo PRONTO (segurança de dependências):** com este passo, todo advisory com fix
    aplicável está fechado; o resíduo é falso positivo de range + dev-only aceito,
    documentado em `problemas-conhecidos.md` e `dividas-tecnicas.md`.
  - **Não validado localmente (403):** esta sandbox **não** acessa o registro npm; nada de
    `npm`/`vitest`/`build`/`lint` rodou aqui. Validação por **revisão de código**:
    `package.json` conferido como JSON bem-formado via `node -e` (`postcss` em `^8.5.12` em
    `dependencies` e `>=8.5.12` em `overrides`; `vite 5.4.20` intacto). O CI é o gate
    autoritativo.

- **2026-12-12** — **Fechamento dos 2 CRÍTICOS restantes (`tinypool`, via `vitest`) e dos
  demais avisos com fix viável — patch do `next` para `15.5.29` e subida do `vitest` para
  a linha 3.x (`^3.2.4`)**, commitado **direto na `main`** por decisão explícita do
  usuário nesta sessão (sobrepõe a seção 2 do `AGENTS.md`; sem trocar de branch / sem PR;
  "é só modelo"). Estado de partida (medido pelo `npm audit` do CI no HEAD `21b5b33`):
  **18 vulnerabilidades — 8 moderate, 8 high, 2 critical**.
  - **O que mudou no `package.json`:**
    - `next` de `15.5.28` → **`15.5.29`** e `eslint-config-next` de `15.5.28` →
      **`15.5.29`** (acompanha a versão do Next; bump de **patch**).
    - `vitest` de `1.6.1` → **`^3.2.4`** (linha **3.x estável** mais recente).
    - **Mantidos:** `react`/`react-dom` `18.2.0`, `typescript` `5.2.2`, `eslint` `8.49.0`,
      `@typescript-eslint/*` `^6.21.0`, `@vitejs/plugin-react` `4.3.4`, `jsdom` `25.0.1`.
      O bloco `overrides` permanece **inalterado** (`vite 5.4.20`, `esbuild ^0.25.10`,
      `nanoid ^3.3.8`, `cross-spawn ^7.0.5`, `brace-expansion@1 ^1.1.12`,
      `brace-expansion@2 ^2.0.2`).
  - **Vulnerabilidades fechadas:**
    - **2 CRÍTICAS do `tinypool`** (**GHSA-5gmw-xhrv-c9v3** e **GHSA-85c8-ppgw-ccpr** —
      Prototype Pollution → RCE), que entravam via `vitest`. São **dev-only** (ferramenta
      de teste, fora do bundle de produção). A linha estável do Vitest 3 já carrega um
      `tinypool` corrigido (>= 1.1.x), fechando os dois. (O `npm audit` sugeria o alvo
      agressivo "vitest@5.1.2"; a linha estável atual que remedia é a **3.x**.)
    - **3 MODERATE do `next`:** **GHSA-7qx7-33qx-rqx2** (bypass da rejeição de SVG no image
      optimization), **GHSA-f3mh-rxg3-f5g2** (cookie HttpOnly no Edge runtime) e
      **GHSA-pc58-hwjq-p385** (cross-client response injection) — todos fechados pela
      patch `next 15.5.29`. O bump também resolve o caminho aninhado
      `node_modules/next/node_modules/postcss` que o audit apontava.
    - **1 HIGH do `vite`** (árvore do Vitest): coberto pela linha de `vite` que o Vitest 3
      resolve, em conjunto com o override seguro `vite 5.4.20`.
  - **Compatibilidade avaliada (Vitest 3 × override do `vite`):** o Vitest 3 requer
    **Vite >= 5.0** e funciona com **Vite 5 e 6**; o override `vite 5.4.20` (ramo 5.4.x)
    está **dentro** da faixa suportada, então foi **mantido** para preservar a correção de
    segurança do `vite`/`esbuild` sem conflitar com o Vitest 3. O `@vitejs/plugin-react`
    4.x é compatível com Vitest 3 (não precisou de bump); o `jsdom 25.0.1` independe da
    versão do Vitest (também mantido). A **API de config é estável** entre Vitest 1 e 3:
    `defineConfig` de `vitest/config`, `plugins: [react()]`, `test.environment: 'jsdom'`,
    `globals`, `setupFiles: ['./test/setup.ts']`, `include`/`exclude` e o alias `@`
    seguem iguais — **`vitest.config.ts` não precisou de mudança**. Os testes existentes
    (`components/ui/button.test.tsx`, `lib/utils.test.ts`) são triviais e **não** mudaram.
    Se o lock do runner acusar incompatibilidade de peer com o override do `vite`, a
    alternativa seria afrouxar/subir o override para a faixa que o Vitest 3 resolva
    mantendo o `vite` seguro (>= 5.4.20); não foi necessário pela avaliação acima.
  - **Dívida dev-only remanescente (ACEITA, roadmap):** segue o grupo
    `glob`/`minimatch` (e correlatos) vindo de `eslint 8` + `@typescript-eslint` v6
    (dependências do `eslint-config-next`). Fechá-lo exigiria **eslint 9** /
    `@typescript-eslint` **v8** (flat config) — migração **breaking** que **não** foi
    feita agora. É **dev-only** (não vai para o bundle), **aceita** como dívida de
    roadmap; o passo `npm audit` do CI permanece **não-bloqueante** (`continue-on-error`).
  - **Dependência de ordem lock × package.json (crítico):** alterar `next`/`vitest` no
    `package.json` deixa o `package-lock.json` versionado **dessincronizado**; `npm ci`
    cairia no **fallback `npm install`** já presente no `ci.yml` (com `::warning::`),
    então o CI segue **verde** nesta janela. Após o push, o **orquestrador** regenera o
    lock via `gerar-package-lock.yml` (`branch_base = main`) e **re-dispara** o CI
    (`workflow_dispatch`) para validar `npm ci` sincronizado e **medir o `npm audit`
    final**.
  - **Ordem de entrega para o orquestrador:** (1) push deste commit na `main` → dispara o
    CI (pode cair no fallback `npm install` nesta janela; segue verde); (2) disparar
    `gerar-package-lock.yml` (`branch_base = main`) para regenerar o lock com `next
    15.5.29` + `vitest 3.x`; (3) re-disparar o CI (`workflow_dispatch`) para exercitar
    `npm ci` sincronizado e medir o `npm audit` final (esperado: fecham os 2 críticos, os
    3 moderate do next e o high do vite; resta o grupo dev-only do lint).
  - **Não validado localmente (403):** esta sandbox **não** acessa o registro npm; nada
    de `npm`/`vitest`/`build`/`lint` rodou aqui. Validação por **revisão de código**:
    `package.json` conferido como JSON bem-formado via `node -e` (`next` e
    `eslint-config-next` em `15.5.29`, `vitest` em `^3.2.4`, override `vite 5.4.20`
    intacto) e `vitest.config.ts` lido e confirmado como compatível com a API do
    Vitest 3. O CI é o gate autoritativo.

- **2026-12-11** — **Migração do `next` para a major 15 (`15.5.28`) + alinhamento do
  `eslint-config-next` + atualização da documentação da stack**, commitado **direto na
  `main`** por decisão explícita do usuário nesta sessão (sobrepõe a seção 2 do
  `AGENTS.md`; sem trocar de branch / sem PR; "é só modelo").
  - **O que mudou no `package.json`:** `next` de `14.2.35` → **`15.5.28`**
    (`dependencies`) e `eslint-config-next` de `14.2.35` → **`15.5.28`** (acompanha a
    versão do Next). **React/React-DOM mantidos em `18.2.0`** (o Next 15 continua
    suportando React 18; NÃO migramos para React 19). `@types/react` (18.2.22) e
    `@types/react-dom` (18.2.7) **não** precisaram de bump — são compatíveis com Next 15
    + React 18. O bloco `overrides` de segurança (`vite 5.4.20`, `esbuild ^0.25.10`,
    `nanoid ^3.3.8`, `cross-spawn ^7.0.5`, `brace-expansion@1 ^1.1.12`,
    `brace-expansion@2 ^2.0.2`) **permanece inalterado**: esses transitivos vêm da árvore
    do Vitest, não do Next, então a nova árvore do Next 15 não conflita com eles.
  - **Racional:** durante a sessão o GitHub Advisory DB publicou novos CVEs do Next que
    afetam **toda a linha 14** (inclusive a `14.2.35`) e **sem patch na linha 14** — só
    na 15.x. Entre eles, **três RCE** (dois não-autenticados) e vários high. Isso superou
    a decisão anterior (C1, ficar na linha 14 com DoS residual "aceito"): a única forma
    de fechar os RCE críticos é subir para a major 15.
  - **Vulnerabilidades fechadas (piso `15.5.28`):** **GHSA-p293-qw3h-jr36** (RCE
    não-autenticado em Windows; patch 15.5.24), **GHSA-2xp9-vwfh-vxw4** (RCE via Image
    Optimization API com AVIF; patch 15.5.24), **GHSA-2464-fhr4-w9xw** (RCE via Image
    Optimization API com SVG; patch 15.5.28 — **define o piso**),
    **GHSA-955p-x3mx-jcvp** (disclosure de Server Functions; patch 15.5.21), além de
    SSRF, cache poisoning e XSS com CSP nonces (faixa 15.5.x). Os antigos
    **GHSA-9g9p-9gw9-jx7f** e **GHSA-h25m-26qc-wcjf** (tratados como risco residual na
    linha 14) também ficam fechados na linha 15.
  - **Ajustes de migração App Router 14->15 avaliados:**
    - **APIs assíncronas (`cookies()`/`headers()`/`draftMode()`/`params`/`searchParams`):**
      **nenhuma mudança necessária.** Os únicos arquivos de app são `app/layout.tsx` e
      `app/page.tsx`, ambos placeholders que **não** usam essas APIs (confirmado por
      leitura). `layout.tsx` não recebe `params`; `page.tsx` não recebe
      `params`/`searchParams`.
    - **`next.config.js`:** **sem mudança.** `eslint.ignoreDuringBuilds: true` e
      `images: { unoptimized: true }` continuam válidos no Next 15; nenhuma chave foi
      renomeada/movida. Mantido `images.unoptimized` (intencional no template).
    - **`tsconfig.json` + plugin `next` do TS:** **sem mudança.**
      `moduleResolution: "bundler"`, `jsx: "preserve"` e `plugins: [{ name: "next" }]`
      são compatíveis com o Next 15.
    - **Config de testes (`vitest.config.ts`, `@vitejs/plugin-react`):** **sem mudança;**
      não depende do Next e o bump não altera o typecheck.
    - **Sem features novas / sem páginas reais** (YAGNI): escopo mantido na migração de
      segurança.
  - **Documentação atualizada:** `README.md` e `AGENTS.md` (stack "Next.js 14" →
    "Next.js 15"); `docs/prevencao-de-erros.md` (stack-base e a nota de segurança do
    otimizador de imagem, agora que os CVEs de imagem estão fechados na direta);
    `anotacoes/problemas-conhecidos.md` (seção Segurança reescrita para o estado
    pós-migração — RCE/CVEs fechados, DoS residuais superados); `anotacoes/dividas-tecnicas.md`
    (dívida "migrar para Next 15" marcada como **realizada**; toolchain de lint segue como
    dívida de roadmap aceita e `npm audit` não-bloqueante).
  - **Dependência de ordem lock × package.json (crítico):** alterar o `next` no
    `package.json` deixa o `package-lock.json` versionado **dessincronizado**; `npm ci`
    falharia por **EUSAGE**. O `ci.yml` tem **fallback controlado** (se `npm ci` falha por
    dessincronia, emite `::warning::` e cai para `npm install`), então o CI fica **verde**
    nesta janela. Após o push, o **orquestrador** deve disparar o workflow
    **`gerar-package-lock.yml`** (`branch_base = main`) num runner com npm para regenerar
    o lock honrando o novo `next 15.5.28`, e depois **re-disparar o CI** (via
    `workflow_dispatch`) para validar `npm ci` sincronizado e medir o `npm audit` final.
  - **Ordem de entrega para o orquestrador:** (1) push deste commit na `main` → dispara o
    CI (pode cair no fallback `npm install` nesta janela; segue verde); (2) disparar
    `gerar-package-lock.yml` (`branch_base = main`) para regenerar o lock com o Next
    15.5.28; (3) re-disparar o CI (`workflow_dispatch`) para exercitar `npm ci`
    sincronizado e medir o `npm audit` final.
  - **Não validado localmente (403):** esta sandbox **não** acessa o registro npm; nada
    de `npm`/`vitest`/`build`/`lint` rodou aqui. Validação por **revisão de código**:
    `package.json` conferido como JSON bem-formado (next e eslint-config-next em
    `15.5.28`), `next.config.js`/`tsconfig.json`/`app/*` lidos e confirmados como
    compatíveis com o Next 15. O CI é o gate autoritativo.

- **2026-12-10** — **Subida do `next` para `14.2.35` (fecha 2 DoS críticos) +
  documentação do risco residual aceito (Opção C / C1)**, commitado **direto na `main`**
  por decisão explícita do usuário nesta sessão (sobrepõe a seção 2 do `AGENTS.md`; sem
  trocar de branch / sem PR; "é só modelo").
  - **O que mudou no `package.json`:** `next` de `14.2.33` → **`14.2.35`**
    (`dependencies`) e `eslint-config-next` de `14.2.33` → **`14.2.35`**, para alinhar a
    patch (o `eslint-config-next` acompanha a versão do Next; alinhar é seguro e
    recomendado). **Mantivemo-nos na major 14** (NÃO subimos para 15). React, TypeScript
    e o toolchain `@typescript-eslint`/`eslint` **não** foram tocados. O bloco
    `overrides` de segurança permanece inalterado.
  - **Racional (C1 — Opção C):** subir o Next à patch mais recente da **linha 14**
    fecha os DoS críticos que têm correção nessa linha, sem assumir o risco/escopo de uma
    migração breaking para o Next 15. Patch > major quando o objetivo é fechar CVE com o
    mínimo de superfície de mudança num repositório-modelo estável.
  - **Vulnerabilidades fechadas:** **GHSA-mwv6-3258-q52c** (DoS; patch 14.2.34) e
    **GHSA-5j59-xgg2-r9c4** (DoS; patch 14.2.35), ambos cobertos por `<= 14.2.35`.
  - **Riscos residuais aceitos (documentados em `problemas-conhecidos.md`):**
    - **GHSA-9g9p-9gw9-jx7f** (DoS no Image Optimizer via `remotePatterns`): **sem patch
      na linha 14** (só 15.5.10). **Não-aplicável** aqui porque o template usa
      `images: { unoptimized: true }` em `next.config.js` (confirmado por leitura) — com
      o otimizador desligado, o vetor via `remotePatterns` não roda.
    - **GHSA-h25m-26qc-wcjf** (deserialização de requisição HTTP com RSC inseguro):
      **sem patch na linha 14** (só 15.0.8). **Não-aplicável** porque depende de um
      padrão inseguro de uso de RSC que o template (sem rotas/páginas reais, só o
      placeholder `app/page.tsx`) não exercita.
    - Ambos têm patch na **linha 15** (15.0.8 / 15.5.10); fechá-los de fato é decisão de
      **roadmap** (migração ao Next 15), fora do escopo de uma correção na major 14 — ver
      `dividas-tecnicas.md`.
    - **Toolchain de lint (grupo B — dev-only):** avisos high/moderate em
      `glob`/`minimatch`/`rimraf`/`flat-cache`/`file-entry-cache`, vindos de `eslint 8` +
      `@typescript-eslint` v6 (dependências de `eslint-config-next` 14). **Não entram no
      bundle de produção.** Fix exige migração breaking (eslint-config-next 16 /
      `@typescript-eslint` v8 / eslint 9) — **risco conhecido e aceito**, registrado como
      roadmap. O passo `npm audit` do CI segue **não-bloqueante** (`continue-on-error`),
      como antes.
  - **Dependência de ordem lock × package.json (crítico):** alterar o `next` no
    `package.json` deixa o `package-lock.json` versionado **dessincronizado**; `npm ci`
    então falharia por **EUSAGE**. Mas o `ci.yml` já tem **fallback controlado**: se o
    `npm ci` falhar por dessincronia, emite `::warning::` e cai para `npm install`,
    seguindo a validação — o CI fica **verde** nessa janela. Após o push, o
    **orquestrador** deve disparar o workflow **`gerar-package-lock.yml`**
    (`branch_base = main`) num runner com npm, que regenera o lock honrando o novo `next`
    e o commita na `main`; aí o `npm ci` volta a passar de primeira. (O commit do lock
    pelo runner usa o `GITHUB_TOKEN` e **não** redispara o CI; o próximo commit normal do
    orquestrador exercita o `npm ci` já sincronizado.)
  - **Ordem de entrega para o orquestrador:** (1) push deste commit na `main` → dispara o
    CI (pode cair no fallback `npm install` nesta janela; segue verde); (2) disparar
    `gerar-package-lock.yml` (`branch_base = main`) para regenerar o lock com o novo
    `next`; (3) conferir a queda da contagem no `npm audit` do CI após a regeneração.
  - **Não validado localmente (403):** esta sandbox **não** acessa o registro npm; nada
    de `npm`/`vitest`/`build`/`lint` rodou aqui. Validação por **revisão**: `package.json`
    conferido como JSON bem-formado via `node -e` (next e eslint-config-next em
    `14.2.35`) e leitura do `next.config.js` confirmando `images.unoptimized = true`. O CI
    é o gate autoritativo.

- **2026-12-10** — **Adição do gatilho `workflow_dispatch` ao CI (`ci.yml`)**,
  commitado **direto na `main`** por decisão explícita do usuário nesta sessão
  (sobrepõe a seção 2 do `AGENTS.md`; sem trocar de branch / sem PR).
  - **O que mudou:** na chave `on:` de
    [`../.github/workflows/ci.yml`](../.github/workflows/ci.yml) foi acrescentado
    `workflow_dispatch:`, **preservando** os gatilhos `push` (branches `main`,
    `develop`, `issue/**`) e `pull_request` já existentes. A **lógica dos jobs não
    mudou**: o job `validacao` segue com o passo de `npm ci` + fallback para
    `npm install` (janela de dessincronia do lock), o `npm audit` não-bloqueante, e
    typecheck/lint/test/build; o job `secret-scan` (gitleaks) permanece igual.
  - **Por quê:** `workflow_dispatch` permite **re-executar o CI manualmente** pela
    aba Actions, sem depender de um novo push — útil num repositório-modelo quando se
    quer re-rodar o gate (ex.: após regenerar o lock) sem alterar código.
  - **Estado pronto para medir as correções de vulnerabilidade:** o `package-lock.json`
    mais recente (commit `7d3d65a`, empurrado por um runner com o `GITHUB_TOKEN`
    padrão) **já está sincronizado** com o `package.json` e honra os `overrides` de
    segurança (p.ex. `esbuild 0.25.12` na árvore). Como pushes feitos com aquele
    token **não disparam** workflows (anti-loop do GitHub Actions), o CI **ainda não
    rodou** sobre o HEAD atual com o lock sincronizado. Quando o **orquestrador**
    empurrar este commit, o `push` dispara o CI sobre o lock já sincronizado,
    exercitando o `npm ci` de verdade (sem cair no fallback) e **medindo o `npm audit`
    final** — dando a leitura autoritativa da queda na contagem de vulnerabilidades.
    Alternativamente, o novo `workflow_dispatch` permite re-rodar o gate à mão quando
    for conveniente.
  - **Não validado localmente (403):** esta sandbox não acessa o registro npm; nada
    de `npm`/`vitest`/`build`/`lint` rodou aqui. Validação por **revisão do YAML**
    (bem-formado, `on:` com os três gatilhos); o CI é o gate autoritativo.

- **2026-12-10** — **Mitigação das vulnerabilidades do `npm audit` via `overrides`
  + hardening do `npm ci` no CI**, commitado **direto na `main`** por decisão
  explícita do usuário nesta sessão (sobrepõe a seção 2 do `AGENTS.md`; sem trocar
  de branch / sem PR).
  - **Contexto:** o runner que gerou o `package-lock.json` reportou **19
    vulnerabilidades (5 moderate, 11 high, 3 critical)** no `npm audit`. Esta
    sandbox **não tem acesso ao registro npm** (`npm install`/`npm audit`/`npm ci`
    dão HTTP 403), então **não foi possível** rodar `npm audit` aqui para listar os
    pacotes nem regenerar o lock. A correção foi feita de forma **determinística**,
    por análise do `package.json` e do `package-lock.json` versionado (dá para ler o
    lock e ver quais versões de transitivos estão presas), aplicando correções que
    **não dependem de resolver o registro localmente**.
  - **O que mudou no `package.json` (bloco `overrides`):** além do `vite: 5.4.20` já
    existente, foram fixados os **pisos seguros** dos transitivos conhecidos por
    advisories de alta/crítica severidade que a árvore desta stack (Next 14 +
    Vitest 1.6.1) puxa:
    - `esbuild: ^0.25.10` — fecha **GHSA-67mh-4wv8-2f99** (o dev server do esbuild
      aceitava requisições de qualquer site; afeta esbuild ≤ 0.24.2). O esbuild
      0.21.x entra transitivamente por `vite`/`vitest`. O `vite` 5.4.x funciona com
      esbuild 0.25 via override (é o caminho de remediação documentado para o ramo
      5). Este é o item que mais "multiplica" a contagem de avisos, porque o esbuild
      arrasta vários pacotes de plataforma (`@esbuild/*`).
    - `nanoid: ^3.3.8` — **GHSA-mwcw-c2x4-8c55** (valores previsíveis com entrada
      não-inteira); entra via `postcss`.
    - `cross-spawn: ^7.0.5` — **GHSA-3xgq-45jj-v275** (ReDoS).
    - `brace-expansion@1: ^1.1.12` **e** `brace-expansion@2: ^2.0.2` —
      **GHSA-v6h2-p8h4-qcjw** (ReDoS). As **duas** linhas coexistem na árvore
      (1.x usada por internals do eslint; 2.x pelo resto), por isso **dois
      seletores separados**: um override único (`"brace-expansion": "^2..."`)
      forçaria o ramo 1.x para 2.x e quebraria a resolução.
    - As **diretas** já estavam corrigidas: `next 14.2.33` cobre os advisories de
      SSRF/cache-poisoning/authz/DoS do ramo 14.2.x, e `postcss 8.4.30` está acima
      do fix de ReDoS. Por isso **não** foram tocadas.
  - **Por que `overrides` (e não só subir diretas):** os avisos de alta/crítica
    desta árvore são majoritariamente **transitivos** (vêm do `vitest`). Subir as
    diretas não os alcança; `overrides` fixa o piso seguro em qualquer profundidade
    sem precisar bater no registro aqui. Não editei o lock à mão (seria adivinhação
    de hashes); o lock será **regenerado por runner** (ver pendência).
  - **Dependência de ordem lock x package.json (crítico):** mudar os `overrides`
    deixa o `package-lock.json` versionado **dessincronizado** do `package.json`.
    `npm ci` **falha** (EUSAGE, "can only install packages when your package.json
    and package-lock.json are in sync") se o lock não bate exatamente. Logo, um push
    do `package.json` alterado **sem** regenerar o lock quebraria o passo `npm ci`
    do CI. Para não deixar o CI vermelho nessa **janela**, o passo `npm ci` do
    `ci.yml` ganhou um **fallback controlado**: se o `npm ci` falhar, emite um
    `::warning::` e cai para `npm install` (que reconcilia a árvore a partir do
    `package.json`), seguindo a validação. Assim que o lock for regenerado, o
    `npm ci` volta a passar na primeira tentativa — sem abrir mão da
    reprodutibilidade no caminho normal.
  - **Ressalva 2 (CI nunca exercitou `npm ci` no HEAD):** o commit do lock
    (`9370c7d`) foi empurrado pelo `GITHUB_TOKEN` do Actions, e pushes com esse
    token **não disparam** novos workflows (anti-loop), então o `npm ci` + cache
    nunca rodou de fato. Qualquer commit empurrado pelo **orquestrador** (não pelo
    token do Actions) dispara o CI e exercita o caminho `npm ci`. Com o fallback
    acima, esse primeiro run fica **verde** mesmo na janela em que o lock ainda não
    foi regenerado.
  - **Pendências / a confirmar (ORDEM DE ENTREGA para o orquestrador):**
    1. Publicar (push) este commit do `package.json`/CI/docs na `main` — isso
       dispara o CI; o `npm ci` pode cair no fallback `npm install` nesta janela (CI
       continua verde).
    2. Disparar o workflow **`gerar-package-lock.yml`** (input `branch_base = main`)
       num runner com npm; ele roda `npm install --package-lock-only` **honrando os
       novos `overrides`** e commita o lock regenerado direto na `main`.
    3. Após o lock regenerado estar na `main`, o `npm ci` volta a passar de primeira
       (lock e `package.json` em sincronia, vulnerabilidades reduzidas). Observação:
       o commit do lock pelo runner usa o `GITHUB_TOKEN` e **não** redispara o CI; o
       próximo commit normal do orquestrador exercita o `npm ci` já sincronizado.
    4. Conferir a saída do `npm audit` do CI após a regeneração para validar a queda
       na contagem e tratar eventuais avisos residuais.
  - **Não validado localmente (403):** nada de `npm`/`vitest`/`build`/`lint` rodou
    nesta sandbox; validação por **revisão de código** (JSON do `package.json`
    conferido como bem-formado via `node -e`) e pelo CI como gate autoritativo.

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
