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

## Frontend

- _(Sem problemas registrados. Ex.: bug de renderização, incompatibilidade de
  navegador, etc.)_
- `[lição herdada — a confirmar]` fundamentos de frontend costumam escapar:
  responsividade, feedback visual de ações, acessibilidade base, layout shift (CLS)
  e SEO. Confirmar cada um na sua interface; o checklist das boas práticas está em
  [`../docs/prevencao-de-erros.md`](../docs/prevencao-de-erros.md).
