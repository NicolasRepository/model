# Histórico de decisões / notas (datadas)

> Acrescente novas entradas no topo desta lista, sempre com data.

- **2026-12-10** — Criação do **modelo base para projetos web** (template Kiro).
  Este repositório não traz páginas de produto: prepara o terreno com convenções,
  documentos e código padrão para novos projetos começarem alinhados. Foi montado
  em dois lotes.
  - **Scaffold da stack (FEAT-001):** `package.json` (nome `web-template`; scripts
    `dev`/`build`/`start`/`lint`/`typecheck`/`test`/`test:watch`), `tsconfig.json`,
    `next.config.js`, `tailwind.config.ts`, `postcss.config.js`, `components.json`
    (aliases `@/`), `.eslintrc.json`, `.gitignore`, `vitest.config.ts` (alias `@`
    espelhando os `paths` do `tsconfig`), `app/` (`layout.tsx`, `page.tsx`
    placeholder, `globals.css`), `lib/` (`utils.ts` + `utils.test.ts`),
    `components/ui/` (`button.tsx` + `button.test.tsx`) e `test/`
    (`README.md`, `setup.ts` com polyfills de jsdom, `helpers.tsx`).
    Stack: Next.js 14 (App Router) + TypeScript + React 18 + Tailwind +
    shadcn/Radix + Vitest + Testing Library + jsdom.
  - **Camada de governança/convenções (FEAT-002):** `AGENTS.md` (guia mestre em 8
    seções), `.kiro/steering/projeto.md` (ponteiro curto sempre-ativo,
    `inclusion: always`), `.githooks/commit-msg` (trava de identidade em POSIX `sh`)
    + `.githooks/README.md`, `.github/workflows/ci.yml` (typecheck/lint/test/build +
    `npm audit` não-bloqueante + gitleaks), os esqueletos de `anotacoes/` (`README.md`,
    `stack-e-deploy.md`, `problemas-conhecidos.md`, `dividas-tecnicas.md` e este
    `historico-decisoes.md`) e a reescrita do `README.md` do repositório.
  - **Decisões de generalização (deliberadas):**
    - **Sem marca ou tecnologia de projeto específico.** O modelo foi generalizado a
      partir de um projeto de referência, mas **não** carrega marca, jogos, backend
      específico, bibliotecas de processamento de imagem, provedor de e-mail nem
      detalhes de um provedor de deploy como fatos fixos — apenas como exemplos
      genéricos ("provedor de deploy/backend").
    - **Identidade de commit como placeholder.** Em vez de uma identidade
      hardcoded, o modelo usa `<SEU_NOME>` / `<SEU_EMAIL>` no `AGENTS.md`, no
      `.githooks/commit-msg` (bloco `EDITE AQUI`) e no `.githooks/README.md`, para o
      consumidor definir a sua.
    - **Steering como ponteiro curto, não cópia.** `.kiro/steering/projeto.md`
      aponta para o `AGENTS.md` (fonte única) e só resume os pontos inegociáveis,
      evitando divergência entre guia e steering ao longo do tempo.
    - **Conjunto mínimo de primitivos shadcn (YAGNI).** Só `components/ui/button`
      entra de base; novos primitivos são acrescentados sob demanda.
    - **Sem `package-lock.json`.** O ambiente de preparo não tem acesso ao registro
      npm (`npm install` dá `403`); o lock deve ser gerado numa máquina com npm (ver
      `dividas-tecnicas.md`). Por isso o CI usa `npm install`, não `npm ci`.
    - **Fluxo de branches `issue/*` → `develop` → `main`.** Toda `issue/*` nasce da
      `develop`; sem commits diretos em `main`/`develop`; promoção para `main` é
      manual após os testes. Um clone novo do modelo costuma ter só a `main`, então
      a `develop` precisa ser **criada uma vez**.
  - Esta nota, além de documentar o lote, **demonstra a convenção**: toda entrega
    termina com uma nota datada no topo deste arquivo.
