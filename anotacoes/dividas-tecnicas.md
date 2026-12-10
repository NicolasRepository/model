# Dívidas técnicas e pontos de atenção (notas, não ordens)

> Estas são **notas**, não ordens: registram coisas a melhorar e pontos de atenção.
> Acrescente, resolva e marque como resolvido conforme o projeto evolui.

- **Gerar o `package-lock.json` numa máquina com acesso ao npm.** Este modelo **não
  versiona** um `package-lock.json`, porque foi preparado num ambiente sem acesso
  ao registro npm (onde `npm install` falha com `403`). O CI usa `npm install` (não
  `npm ci`), então ele resolve a árvore a partir do `package.json` — mas essa
  resolução acontece só na máquina efêmera do CI e não volta ao repositório.
  **Ação:** em qualquer máquina com acesso ao npm, rodar `npm install`, depois
  `git add package-lock.json` e commitar o lock. Só depois disso dá para migrar o
  CI para `npm ci` + `cache: npm` (o `npm ci` recusa rodar sem um lock consistente).
- **Revisar a saída do `npm audit`.** O CI roda `npm audit --audit-level=high` de
  forma **não-bloqueante** (`continue-on-error`); use a saída desse passo como
  ponto de partida para tratar vulnerabilidades de dependências.
- _(Acrescente aqui as dívidas específicas do seu projeto.)_
