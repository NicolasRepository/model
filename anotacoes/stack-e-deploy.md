# Estado atual — stack e deploy

> Observações gerais; confirmar sempre contra o estado real do projeto.
> Preencha as seções abaixo conforme as decisões forem tomadas no seu projeto.

## Alvo de deploy

- **Provedor de deploy:** _(a definir — ex.: um provedor que detecta Next.js
  automaticamente)_
- **Produção:** branch `main`. **Previews/testes:** branch `develop`.

## Runtime / versão de Node

- **Node no CI:** 22 (ver `.github/workflows/ci.yml`).
- **Node em produção:** _(a confirmar contra o ambiente real)_
- Mantenha CI e produção na mesma linha de Node; registre aqui qualquer
  divergência observada.

## Cache de build

- _(Preencher conforme o provedor.)_ Alguns provedores permitem redeploy **sem
  cache de build** para reinstalar dependências do zero; anote aqui quando isso for
  necessário no seu projeto.
