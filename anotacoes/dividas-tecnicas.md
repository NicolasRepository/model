# Dívidas técnicas e pontos de atenção (notas, não ordens)

> Estas são **notas**, não ordens: registram coisas a melhorar e pontos de atenção.
> Acrescente, resolva e marque como resolvido conforme o projeto evolui.

- **Gerar o `package-lock.json` numa máquina com acesso ao npm.** Este modelo **não
  versiona** um `package-lock.json`, porque foi preparado num ambiente sem acesso
  ao registro npm (onde `npm install` falha com `403`). O CI usa `npm install` (não
  `npm ci`), então ele resolve a árvore a partir do `package.json` — mas essa
  resolução acontece só na máquina efêmera do CI e não volta ao repositório.
  **Status: em andamento (Opção B).** Esta dívida está sendo endereçada por um
  workflow dedicado em
  [`../.github/workflows/gerar-package-lock.yml`](../.github/workflows/gerar-package-lock.yml),
  acionável manualmente (`workflow_dispatch`). Ele roda num runner do GitHub (com
  acesso ao npm), gera o lock com `npm install --package-lock-only` e o traz de
  volta via **Pull Request** a partir de uma branch `issue/gerar-package-lock` (não
  faz commit direto em `develop`/`main`, respeitando a seção 2 do `AGENTS.md`). Usa
  o `GITHUB_TOKEN` padrão e a identidade `github-actions[bot]`.
  **Ação pendente:** disparar o workflow, revisar e mergear o PR para que o lock
  entre no repositório. **Só depois** dá para migrar o CI (`ci.yml`) para `npm ci`
  + `cache: npm` — o `npm ci` recusa rodar sem um lock consistente, então essa
  migração foi deixada deliberadamente para um passo posterior (o lock ainda não
  está versionado no momento deste merge).
- **Revisar a saída do `npm audit`.** O CI roda `npm audit --audit-level=high` de
  forma **não-bloqueante** (`continue-on-error`); use a saída desse passo como
  ponto de partida para tratar vulnerabilidades de dependências.
- _(Acrescente aqui as dívidas específicas do seu projeto.)_
