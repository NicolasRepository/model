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

> **2026-12-11 — Next migrado para a major 15 (`15.5.28`); RCE críticos e demais CVEs
> do Next fechados.** Durante a sessão, o GitHub Advisory DB publicou novos CVEs que
> afetam **toda a linha 14** do Next (inclusive `14.2.35`) e **sem patch na linha 14** —
> só na 15.x. Entre eles, três **RCE** (dois não-autenticados) e vários high. Por isso o
> modelo foi migrado da `14.2.35` para o **Next `15.5.28`** (piso que cobre todos os
> advisories listados), e o `eslint-config-next` acompanhou para a mesma versão. Isso
> **supera** as notas antigas desta seção (escritas quando o plano era permanecer na
> linha 14 com DoS residual "aceito"): aqueles DoS e os novos RCE **foram fechados** pela
> dependência direta `next >= 15.5.28`.

- **RCE/CVEs do Next — fechados pela subida para `15.5.28`.** Os advisories abaixo
  **não tinham patch na linha 14** e **estão corrigidos** na 15.5.x que o modelo agora
  usa:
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
- **Toolchain de lint (eslint 8 + `@typescript-eslint` v6 via `eslint-config-next` 15):
  risco conhecido e aceito, dev-only.** Avisos high/moderate em `glob`/`minimatch`/
  `rimraf`/`flat-cache`/`file-entry-cache`. São dependências **somente de
  desenvolvimento** (ferramenta de lint), **não entram no bundle de produção**. Mesmo
  com o `eslint-config-next` em 15, o template mantém `eslint 8` + `@typescript-eslint`
  v6; fechar esse grupo exige migração **breaking** do toolchain de lint
  (`@typescript-eslint` v8 / eslint 9 flat config, e o preset do `eslint-config-next`
  correspondente) — decisão de roadmap, fora do escopo desta correção de segurança do
  Next. O passo `npm audit` do CI segue **não-bloqueante** (`continue-on-error`).

## Frontend

- _(Sem problemas registrados. Ex.: bug de renderização, incompatibilidade de
  navegador, etc.)_
- `[lição herdada — a confirmar]` fundamentos de frontend costumam escapar:
  responsividade, feedback visual de ações, acessibilidade base, layout shift (CLS)
  e SEO. Confirmar cada um na sua interface; o checklist das boas práticas está em
  [`../docs/prevencao-de-erros.md`](../docs/prevencao-de-erros.md).
