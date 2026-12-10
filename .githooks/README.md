# Git hooks versionados (`.githooks/`)

Esta pasta guarda hooks de git versionados no repositório (diferente de
`.git/hooks`, que não é versionado). Para o git passar a usar esta pasta,
rode **uma vez por clone**:

```bash
git config core.hooksPath .githooks
```

## `commit-msg`

Trava mecânica da identidade de commit exigida pela seção 3 do
[`AGENTS.md`](../AGENTS.md). Antes de cada commit, o hook confere
`git config user.name` e `git config user.email` e **rejeita o commit**
(sai com código diferente de zero) se a identidade não for exatamente a
esperada.

**Primeiro passo obrigatório:** este modelo vem com a identidade como
**placeholder**. Abra `.githooks/commit-msg` e edite o bloco marcado
`===== EDITE AQUI =====` no topo, trocando os valores:

- `esperado_nome="<SEU_NOME>"` → o nome do seu projeto
- `esperado_email="<SEU_EMAIL>"` → o e-mail do seu projeto

Enquanto os placeholders não forem editados, o hook barra qualquer commit cuja
identidade não seja literalmente `<SEU_NOME> <<SEU_EMAIL>>`.

Por quê: evita commits acidentais com a identidade errada (ex.: a identidade
padrão do agente do Kiro), que violariam o fluxo do projeto. O hook é POSIX
`sh`, sem dependências externas.

Se o commit for bloqueado, configure a identidade localmente e tente de novo
(usando os valores que você definiu no hook):

```bash
git config user.name "<SEU_NOME>"
git config user.email "<SEU_EMAIL>"
```
