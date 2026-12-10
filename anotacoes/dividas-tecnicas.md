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
  **Atualização:** o passo de `npm ci` agora também faz **fallback para
  `npm install`** quando o `npm ci` falha por **dessincronia** entre o lock e o
  `package.json` (caso que ocorre na janela entre alterar o `package.json` — ex.:
  novos `overrides` de segurança — e regenerar o lock via `gerar-package-lock.yml`).
  Isso evita um vermelho transitório nessa janela sem abrir mão do `npm ci` como
  caminho normal assim que o lock volta a bater.
  **Ação pendente:** quando o lock estiver versionado e em sincronia em definitivo,
  pode-se remover o condicional e o fallback de `npm install`, deixando só
  `npm ci` + cache.
- **Vulnerabilidades de dependências (`npm audit`): mitigadas via `overrides`;
  aguardando regeneração do lock.** O runner que gerou o lock reportou 19 avisos
  (5 moderate, 11 high, 3 critical). Como esta sandbox não tem npm (403), não foi
  possível rodar `npm audit` aqui para listar pacote a pacote; a correção foi feita
  por **análise do `package.json` + do `package-lock.json` versionado** e aplicação
  de `overrides` determinísticos no `package.json`, que fixam o **piso seguro** de
  transitivos conhecidos por advisories de alta/crítica severidade (ver
  `historico-decisoes.md` para o racional de cada um):
  - `esbuild: ^0.25.10` — fecha o GHSA-67mh-4wv8-2f99 (dev server aceita requisições
    de qualquer origem); o esbuild 0.21.x entra via `vite`/`vitest`.
  - `nanoid: ^3.3.8` — GHSA-mwcw-c2x4-8c55 (geração previsível com entrada
    não-inteira); entra via `postcss`.
  - `cross-spawn: ^7.0.5` — GHSA-3xgq-45jj-v275 (ReDoS).
  - `brace-expansion@1: ^1.1.12` e `brace-expansion@2: ^2.0.2` — GHSA-v6h2-p8h4-qcjw
    (ReDoS); as duas linhas (1.x usada pelo eslint, 2.x pelo restante) coexistem na
    árvore, por isso os dois seletores separados — um `override` único quebraria o
    ramo 1.x.
  - `vite: 5.4.20` (já existente) — mantido como piso seguro do ramo 5.4.x.
  As diretas (`next 14.2.33`, `postcss 8.4.30`) já estavam em versões corrigidas.
  **Ação pendente (ORDEM):** como o `package.json` mudou, o `package-lock.json`
  versionado ficou **dessincronizado**; é preciso **regenerar o lock** via
  `gerar-package-lock.yml` (num runner, que honra os `overrides`) para `npm ci`
  voltar a passar. Enquanto isso, o `ci.yml` faz fallback para `npm install` se o
  `npm ci` acusar dessincronia (ver próximo item). O passo `npm audit` no CI segue
  não-bloqueante (`continue-on-error`).
- **Roadmap de segurança: migrar para o Next 15 fecha os dois DoS restantes da linha
  14.** Após subir o `next` para `14.2.35` (fecha GHSA-mwv6-3258-q52c e
  GHSA-5j59-xgg2-r9c4), restam **dois DoS sem patch na linha 14**:
  GHSA-9g9p-9gw9-jx7f (Image Optimizer via `remotePatterns`; patch em 15.5.10) e
  GHSA-h25m-26qc-wcjf (deserialização de requisição HTTP com RSC inseguro; patch em
  15.0.8). Hoje ambos estão **documentados como risco residual não-aplicável** à
  configuração do template (`images.unoptimized = true` e ausência de rotas RSC reais —
  ver `problemas-conhecidos.md`). **Nota de roadmap:** um projeto que adote este modelo
  e queira fechá-los de fato deve avaliar a **migração para a major 15** do Next (que
  também é breaking e deve ser tratada como tarefa própria, não como patch de
  segurança). Mantivemo-nos na major 14 nesta rodada por estabilidade (decisão C1).
- **Roadmap de segurança: migrar o toolchain de lint fecha o grupo high/moderate
  dev-only.** Os avisos em `glob`/`minimatch`/`rimraf`/`flat-cache`/`file-entry-cache`
  vêm de `eslint 8` + `@typescript-eslint` v6, puxados por `eslint-config-next` 14. São
  **dev-only** (não entram no bundle de produção) e estão **aceitos** por ora. Fechá-los
  exige migração **breaking**: `eslint-config-next` 16, `@typescript-eslint` v8 e
  eslint 9 (flat config). **Nota de roadmap:** tratar como tarefa dedicada de
  atualização de toolchain, não como patch pontual; o passo `npm audit` do CI segue
  não-bloqueante enquanto isso.
- _(Acrescente aqui as dívidas específicas do seu projeto.)_
