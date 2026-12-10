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
  **Ação pendente:** quando o lock estiver versionado em definitivo, pode-se remover
  o condicional e o fallback de `npm install`, deixando só `npm ci` + cache.
- **Revisar a saída do `npm audit`.** O CI roda `npm audit --audit-level=high` de
  forma **não-bloqueante** (`continue-on-error`); use a saída desse passo como
  ponto de partida para tratar vulnerabilidades de dependências.
- _(Acrescente aqui as dívidas específicas do seu projeto.)_
