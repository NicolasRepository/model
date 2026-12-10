# Modelo de Projetos / Project Model

Modelo base (template) para iniciar **projetos web** desenvolvidos com o agente
Kiro. Ele **não** traz páginas de produto prontas: entrega o terreno preparado —
convenções, documentação, estrutura de pastas e código padrão — para que um novo
projeto comece já alinhado com boas práticas.

## Stack base

- **Next.js 14** (App Router) + **TypeScript** + **React 18**
- **Tailwind CSS** + **Radix UI / shadcn** na interface
- **Vitest** + **@testing-library/react** + **jsdom** para testes
- Backend e deploy a cargo de um **provedor de deploy/backend** à escolha do
  projeto (nenhum provedor específico vem acoplado)

## Estrutura de pastas

- `app/` — rotas do App Router (`layout.tsx`, `page.tsx`, `globals.css`)
- `components/ui/` — primitivos shadcn (conjunto mínimo; acrescente sob demanda)
- `lib/` — utilitários compartilhados (ex.: `utils.ts`)
- `test/` — configuração de testes (`setup.ts`, `helpers.tsx`, `README.md`)
- `docs/` — guias de boas práticas (ex.: `docs/prevencao-de-erros.md`)
- `PROMPT.md` — padrões de prompt prontos para tarefas comuns (ver convenções)
- `anotacoes/` — registro vivo de contexto do projeto
- `.kiro/` — configuração do Kiro (steering sempre-ativo em `.kiro/steering/`)
- `.githooks/` — git hooks versionados
- `.github/workflows/` — workflow de CI

## Como começar um novo projeto a partir deste modelo

1. **Clone** o repositório do modelo (ou use-o como template).
2. **Defina a identidade de commit.** Edite os placeholders `<SEU_NOME>` e
   `<SEU_EMAIL>` no `.githooks/commit-msg` (bloco `EDITE AQUI`) e configure o git
   local:
   ```bash
   git config user.name "<SEU_NOME>"
   git config user.email "<SEU_EMAIL>"
   ```
3. **Ative o git hook versionado** (uma vez por clone):
   ```bash
   git config core.hooksPath .githooks
   ```
4. **Crie a branch `develop` a partir da `main`** (um clone novo costuma ter só a
   `main`):
   ```bash
   git checkout -b develop && git push -u origin develop
   ```
   A partir daí, todo trabalho acontece em branches `issue/*` criadas da `develop`.
5. **Instale as dependências e rode em desenvolvimento:**
   ```bash
   npm install
   npm run dev
   ```

> **Observação sobre o lock:** este modelo **não** versiona `package-lock.json`
> (ele deve ser gerado numa máquina com acesso ao registro npm). Por isso o CI usa
> `npm install`. Veja `anotacoes/dividas-tecnicas.md`.

## Scripts disponíveis

| Script | O que faz |
| --- | --- |
| `npm run dev` | Sobe o servidor de desenvolvimento do Next |
| `npm run build` | Build de produção |
| `npm start` | Sobe o build de produção |
| `npm run lint` | Lint (`next lint`) |
| `npm run typecheck` | Checagem de tipos (`tsc --noEmit`) |
| `npm test` | Testes (`vitest run`) |
| `npm run test:watch` | Testes em modo watch |

## Desenvolvimento

- Os testes ficam **co-locados** com o código (`*.test.ts(x)`); a configuração está
  em `test/` e `vitest.config.ts`. Veja `test/README.md`.
- O workflow de CI (`.github/workflows/ci.yml`) roda typecheck, lint, testes e build
  a cada push/PR — essa é a validação autoritativa.

## Convenções e fluxo de trabalho

Leia o [`AGENTS.md`](./AGENTS.md): é a **fonte única** das regras do projeto (fluxo
de branches `issue/*` → `develop` → `main`, identidade de commit, registro vivo em
`anotacoes/` e os mecanismos de reforço). O steering do Kiro em
`.kiro/steering/projeto.md` é apenas um ponteiro curto para esse guia.

Antes de construir features, leia também o guia de boas práticas
[`docs/prevencao-de-erros.md`](./docs/prevencao-de-erros.md): ele reúne avisos de
backend/dados, build/deploy, frontend e segurança destilados de armadilhas reais e
generalizados para a stack-base.

Para começar um novo projeto e para tarefas comuns (nova feature, correção de bug,
schema + RLS, auditoria, dependências, testes), há **padrões de prompt** prontos em
[`PROMPT.md`](./PROMPT.md): copie o modelo, substitua os campos entre `<...>` e
adapte.
