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

> **2026-12-10 — Risco residual aceito após subir o Next para 14.2.35.** A subida do
> `next` de `14.2.33` para `14.2.35` fechou dois DoS críticos (GHSA-mwv6-3258-q52c,
> patch 14.2.34; GHSA-5j59-xgg2-r9c4, patch 14.2.35). Restam três grupos de avisos no
> `npm audit` do CI que **não** serão corrigidos agora; todos ficam **documentados e
> aceitos** pelos motivos factuais abaixo (ver `historico-decisoes.md` para o racional
> completo e `dividas-tecnicas.md` para a dívida de roadmap).

- **GHSA-9g9p-9gw9-jx7f (DoS no Image Optimizer via `remotePatterns`) — não-aplicável
  à configuração do template.** Não há patch na linha 14 (só em 15.5.10). O template
  usa `images: { unoptimized: true }` em
  [`../next.config.js`](../next.config.js): com o otimizador de imagem **desligado**, o
  vetor via `remotePatterns` não é exercitado. Risco **não-aplicável** na configuração
  atual; um projeto que ligue o otimizador de imagem precisa reavaliar (e aí migrar
  para o Next 15 fecha o aviso).
- **GHSA-h25m-26qc-wcjf (deserialização de requisição HTTP com RSC inseguro) —
  não-aplicável ao uso atual.** Não há patch na linha 14 (só em 15.0.8). O aviso depende
  de um padrão **inseguro de uso de React Server Components**; o template não tem
  páginas/rotas reais (só um placeholder em `app/page.tsx`), então não exercita esse
  padrão. Risco **não-aplicável** hoje; reavaliar quando houver rotas/handlers RSC reais
  (migrar para o Next 15 fecha o aviso).
- **Toolchain de lint (eslint 8 + `@typescript-eslint` v6 via `eslint-config-next` 14):
  risco conhecido e aceito, dev-only.** Avisos high/moderate em `glob`/`minimatch`/
  `rimraf`/`flat-cache`/`file-entry-cache`. São dependências **somente de
  desenvolvimento** (ferramenta de lint), **não entram no bundle de produção**. O fix
  exige migração **breaking** (eslint-config-next 16 / `@typescript-eslint` v8 /
  eslint 9) — decisão de roadmap, fora do escopo de uma correção de segurança na major
  14. O passo `npm audit` do CI segue **não-bloqueante** (`continue-on-error`).

## Frontend

- _(Sem problemas registrados. Ex.: bug de renderização, incompatibilidade de
  navegador, etc.)_
- `[lição herdada — a confirmar]` fundamentos de frontend costumam escapar:
  responsividade, feedback visual de ações, acessibilidade base, layout shift (CLS)
  e SEO. Confirmar cada um na sua interface; o checklist das boas práticas está em
  [`../docs/prevencao-de-erros.md`](../docs/prevencao-de-erros.md).
