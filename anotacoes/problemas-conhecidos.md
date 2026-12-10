# Problemas conhecidos e hipóteses

> Registre aqui os problemas conhecidos do projeto e as hipóteses de trabalho.
> Para cada item, descreva o **sintoma observado**, a **hipótese de causa** e as
> **tentativas de correção** (marcando o que ainda está por confirmar). Use data
> quando fizer sentido. As seções abaixo são um ponto de partida — ajuste os temas
> ao seu projeto.

> **Lições herdadas (contexto a confirmar).** Os itens marcados abaixo com
> `[lição herdada — a confirmar]` vêm de um **projeto de referência** e entram aqui
> como **contexto**, não como verdade garantida nem regra. Eles podem **não valer**
> para o seu projeto; confirme cada um contra o código, os painéis e os logs reais
> antes de agir. As **regras e boas práticas** correspondentes (como evitar cada
> armadilha) estão em [`../docs/prevencao-de-erros.md`](../docs/prevencao-de-erros.md).

## Backend / dados

- _(Sem problemas registrados. Ex.: comportamento inesperado de uma API,
  configuração manual de serviço externo, etc.)_
- `[lição herdada — a confirmar]` GRANT amplo em tabela pode anular o RLS; com
  coluna de papel/role editável pelo próprio usuário, há risco de auto-promoção.
  Confirmar os GRANTs e as policies do seu banco (ex.: Postgres + RLS).
- `[lição herdada — a confirmar]` migrations podem ter sido aplicadas
  **manualmente** no ambiente de referência; confirmar como o schema é versionado e
  aplicado no seu projeto.
- `[lição herdada — a confirmar]` rotas de erro às vezes vazam a mensagem crua do
  provedor/banco para o cliente; confirmar se os erros são tratados sem expor
  detalhes internos.
- `[lição herdada — a confirmar]` rotas mutantes (POST/PUT/DELETE) podem não ter
  proteção CSRF; confirmar a defesa adotada no seu projeto.
- `[lição herdada — a confirmar]` upload de arquivo validado só por extensão/mime
  do cliente; confirmar se há validação por _magic bytes_ (assinatura real do
  arquivo).

## Build / Deploy

- _(Sem problemas registrados. Ex.: build que falha por falta de variável de
  ambiente, dependência nativa que não carrega no runtime do provedor, etc.)_
- `[lição herdada — a confirmar]` dependência nativa (ex.: `sharp`) pode sumir ou
  não carregar no runtime serverless, quebrando só em produção; confirmar se há uso
  de binário nativo e como ele se comporta no provedor.
- `[lição herdada — a confirmar]` conflitos de lockfile/`overrides` (ex.: `vite`
  fixado em uma versão) já causaram instalação inconsistente; confirmar os
  `overrides` e a resolução de versões no seu projeto.
- `[lição herdada — a confirmar]` divergência entre a versão de Node do CI e a de
  produção; confirmar o alinhamento (ver também
  [`stack-e-deploy.md`](./stack-e-deploy.md)).

## Segurança

> **2026-12-10 — ESTADO FINAL: segurança de dependências encerrada para o modelo.** Última
> correção com fix aplicável: a direta `postcss` subiu de `8.4.30` → **`^8.5.12`** em
> `dependencies`. (O override `postcss: ">=8.5.12"` foi **removido em 2026-12-10** porque o
> npm o recusava com `EOVERRIDE` — override divergente da dependência direta —, travando a
> geração do lock e o CI; o `postcss` aninhado em `node_modules/next/node_modules/postcss`
> fica agora como **resíduo transitivo** resolvido pelo Next. Ver `historico-decisoes.md`.)
> O `postcss` **não é dev-only**: é usado no **build de CSS** (Tailwind/autoprefixer via
> `postcss.config.js`), então os advisories dele aplicam. O `^8.5.12` fecha os três:
> **GHSA-7fh5-64p2-3v2j** (patch 8.4.31), **GHSA-qx2v-qp2m-jg93** (patch 8.5.10) e
> **GHSA-6g55-p6wh-862q** [high] (patch 8.5.12); a faixa 8.5.x é compatível com Tailwind
> 3.3.x e Next 15. Com isso, **tudo o que tinha fix viável está fechado**. O que permanece
> no `npm audit` é **risco aceito** por item (ver abaixo): (a) o "crítico" do `tinypool` é
> **falso positivo de range** — o ramo 2.x vulnerável **não está instalado** (o lock
> resolveu `tinypool 1.1.1`, trazido pelo Vitest 3); (b) `vite`/`glob`/`minimatch`/
> `@vitest/mocker` são **dev-only** (build/test), fora do bundle de produção, e seu fix
> exigiria majors que quebram a stack. O modelo está **pronto** do ponto de vista de
> segurança de dependências. Ver `historico-decisoes.md` e `dividas-tecnicas.md`.

> **2026-12-10 — Fechados os 2 críticos do `tinypool` (via `vitest`), os 3 moderate do
> `next` e o high do `vite`; patch `next 15.5.29` + `vitest 3.x`.** Partindo de **18
> vulnerabilidades (8 moderate, 8 high, 2 critical)** medidas pelo `npm audit` do CI no
> HEAD `21b5b33`, o modelo subiu `next`/`eslint-config-next` de `15.5.28` → **`15.5.29`**
> (patch) e `vitest` de `1.6.1` → **`^3.2.4`** (linha 3.x estável). Com isso **fecham**:
> os **2 CRÍTICOS** de Prototype Pollution → RCE do `tinypool` (**GHSA-5gmw-xhrv-c9v3**,
> **GHSA-85c8-ppgw-ccpr**, dev-only, via `vitest`); os **3 MODERATE** do `next`
> (**GHSA-7qx7-33qx-rqx2**, **GHSA-f3mh-rxg3-f5g2**, **GHSA-pc58-hwjq-p385**, mais o
> `postcss` aninhado em `node_modules/next/node_modules/postcss`); e o **HIGH** do `vite`
> da árvore do Vitest. O override `vite 5.4.20` foi **mantido** (está na faixa suportada
> pelo Vitest 3, que aceita Vite 5 e 6). Resta como **dívida aceita** apenas o grupo
> dev-only do toolchain de lint (ver abaixo). Ver `historico-decisoes.md` para a análise
> de compatibilidade e a ordem de entrega.

- **RCE/CVEs do Next — fechados pela subida para `15.5.28` e patch `15.5.29`.** Os
  advisories abaixo **não tinham patch na linha 14** e **estão corrigidos** na 15.5.x que
  o modelo agora usa; os 3 moderate adicionais do Next (image optimization SVG bypass,
  cookie HttpOnly em Edge runtime, cross-client response injection) foram fechados pela
  patch `15.5.29`:
  - **GHSA-p293-qw3h-jr36** — RCE **não-autenticado** em servidores Windows (patch
    15.5.24).
  - **GHSA-2xp9-vwfh-vxw4** — RCE via Image Optimization API (AVIF) (patch 15.5.24).
  - **GHSA-2464-fhr4-w9xw** — RCE via Image Optimization API (SVG) (patch 15.5.28; é o
    piso mais alto, define a versão escolhida).
  - **GHSA-955p-x3mx-jcvp** — disclosure de Server Functions (patch 15.5.21).
  - Além de SSRF, cache poisoning e XSS com CSP nonces, todos corrigidos na faixa 15.5.x.
  Os antigos **GHSA-9g9p-9gw9-jx7f** (DoS no Image Optimizer) e **GHSA-h25m-26qc-wcjf**
  (deserialização HTTP com RSC inseguro), que antes eram tratados como risco residual
  "não-aplicável" na linha 14, também **estão fechados** na linha 15 e deixam de ser
  pendência.
- **`postcss` (direta, usada no BUILD de CSS) — fechado pela subida para `^8.5.12`
  (2026-12-10).** O `postcss` é dependência **direta** (`dependencies`) e também aparecia
  aninhado na árvore do Next. Como é usado no **build de CSS** (Tailwind/autoprefixer via
  `postcss.config.js`), **não é dev-only** e os advisories aplicam. A subida de `8.4.30`
  para **`^8.5.12`** fecha **GHSA-7fh5-64p2-3v2j** (patch 8.4.31), **GHSA-qx2v-qp2m-jg93**
  (patch 8.5.10) e **GHSA-6g55-p6wh-862q** [high] (patch 8.5.12). A faixa 8.5.x é compatível
  com Tailwind 3.3.x e Next 15. **O override `postcss: ">=8.5.12"` foi removido em
  2026-12-10** porque o npm o rejeitava com `EOVERRIDE` (override divergente da dependência
  direta), o que travava a geração do lock e o CI; sem ele, o `postcss` **direto** segue
  corrigido via dep direta `^8.5.12`, e o `postcss` **aninhado** em
  `node_modules/next/node_modules/postcss` passa a ser **resíduo transitivo** resolvido pelo
  Next (aceito). Ver `historico-decisoes.md`.
- **`tinypool` "crítico" no `npm audit` — FALSO POSITIVO de range; risco ACEITO
  (documentado).** O `npm audit` sinaliza 2 críticos de `tinypool`
  (**GHSA-5gmw-xhrv-c9v3**, **GHSA-85c8-ppgw-ccpr** — Prototype Pollution → RCE), mas
  esses advisories referem-se ao ramo **2.x descontinuado** do `tinypool` (`<=2.1.0` e
  `<2.1.2`). O `package-lock.json` resolveu **`tinypool 1.1.1`** (trazido pelo Vitest 3),
  ou seja o pacote vulnerável (ramo 2.x) **nem está instalado**. Não existe `tinypool
  2.1.2` compatível com o Vitest 3, então **não há fix a aplicar** nem faz sentido
  downgrade/bump que quebre o Vitest 3 — é ruído de versionamento do range do advisory. O
  crítico **real** do `tinypool` (que vinha pela árvore do Vitest 1.6.1) já havia sido
  fechado ao subir para o Vitest 3.x. Risco **aceito** e documentado como falso positivo.
- **Toolchain dev-only (`vite`/`glob`/`minimatch`/`@vitest/mocker` via `eslint 8` +
  `@typescript-eslint` v6 e a árvore de teste): dívida dev-only remanescente — risco
  conhecido e ACEITO.** Avisos high/moderate em `vite`, `glob`/`minimatch` (e correlatos)
  e `@vitest/mocker`. São dependências **somente de desenvolvimento** (ferramentas de
  build/test), **não entram no bundle de produção**. Fechá-las exigiria **breaking
  changes** de major: `vite 6/7` (que conflitam com o override de segurança `vite 5.4.20`,
  mantido para preservar `esbuild ^0.25` e o typecheck do `vitest.config`), e `eslint 9` /
  `@typescript-eslint` v8 (flat config) para o grupo de lint. São decisões de roadmap,
  **não** feitas agora. O passo `npm audit` do CI segue **não-bloqueante**
  (`continue-on-error`).

## Frontend

- _(Sem problemas registrados. Ex.: bug de renderização, incompatibilidade de
  navegador, etc.)_
- `[lição herdada — a confirmar]` fundamentos de frontend costumam escapar:
  responsividade, feedback visual de ações, acessibilidade base, layout shift (CLS)
  e SEO. Confirmar cada um na sua interface; o checklist das boas práticas está em
  [`../docs/prevencao-de-erros.md`](../docs/prevencao-de-erros.md).
