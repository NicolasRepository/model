# AGENTS.md

Guia para agentes e colaboradores que trabalham neste repositório.

## 1. Escopo e descrição do projeto

Este repositório é um **modelo base (template) para projetos web** desenvolvidos
com o agente Kiro. Ele não traz páginas de produto prontas: prepara o terreno com
convenções, documentos, estrutura de pastas e código padrão para que um novo
projeto comece já alinhado com boas práticas. Ao usar o modelo, adapte o escopo
desta seção ao produto que será construído.

**Stack:**

- **Next.js 15** (App Router) + **TypeScript** + **React 18**
- **Tailwind CSS** + **Radix UI / shadcn** na interface
- **Vitest** + **@testing-library/react** + **jsdom** para testes
- Backend e deploy ficam a cargo de um **provedor de deploy/backend** à escolha do
  projeto (ex.: um provedor de hospedagem que detecta Next.js automaticamente);
  nenhum provedor específico está acoplado ao modelo.

**Estrutura de pastas:**

- `app/` — rotas do App Router (`layout.tsx`, `page.tsx`, `globals.css`)
- `components/ui/` — primitivos shadcn (conjunto mínimo; acrescente sob demanda)
- `lib/` — utilitários compartilhados (ex.: `utils.ts`)
- `test/` — configuração de testes: `setup.ts` (polyfills jsdom), `helpers.tsx` e `README.md`
- `docs/` — documentação de regras/boas práticas, incluindo
  [`docs/prevencao-de-erros.md`](./docs/prevencao-de-erros.md) (guia de prevenção de
  erros, leitura recomendada antes de construir features)
- `PROMPT.md` — padrões de prompt para tarefas comuns (iniciar o projeto, nova
  feature, bug, schema + RLS, auditoria, dependências, testes)
- `anotacoes/` — registro vivo de contexto (ver seção 7)
- `.kiro/` — configuração do Kiro, incluindo `steering/` sempre-ativo
- `.githooks/` — git hooks versionados (ver seção 8)
- `.github/` — workflows de CI em `.github/workflows/`

A documentação deste repositório é escrita em **português (pt-BR)**. Novos textos
voltados ao usuário devem seguir o idioma adotado pelo projeto.

## 2. Fluxo de branches

O projeto usa três tipos de branch:

- **`main`** — produção. É o ambiente estável, publicado.
- **`develop`** — testes. Integra as entregas antes de irem para produção.
- **`issue/<nome>`** — uma branch por lote de trabalho (uma por "batch").

Regras de ordem e integração:

- A ordem de promoção é sempre: `issue/*` → `develop` → `main`.
- Toda branch `issue/*` é criada **a partir de `develop`**.
- **Não há commits diretos em `main` nem em `develop`.** Todo trabalho acontece em `issue/*`.
- Ao concluir um lote, faça o merge da `issue/*` em `develop`.
- O merge de `develop` em `main` só acontece **após a validação dos testes** e é
  feito **manualmente** (está fora do escopo do trabalho automatizado).

> **Clone novo do modelo:** um clone recém-criado a partir deste template costuma
> ter **apenas a branch `main`**. Crie a `develop` **uma única vez** antes de
> começar (`git checkout -b develop && git push -u origin develop`); a partir daí
> todas as `issue/*` nascem da `develop`.

## 3. Convenção de identidade dos commits

Todos os commits devem usar uma identidade **fixa e definida por repositório**.
Este modelo deixa a identidade como **placeholder**: substitua `<SEU_NOME>` e
`<SEU_EMAIL>` pela identidade do seu projeto.

**NÃO assuma que a identidade já está configurada.** SEMPRE CONFERIR antes de
commitar: verifique com `git config user.name` e `git config user.email` e compare
com os valores esperados. Se qualquer um divergir, configure-o localmente no
repositório antes do commit:

```bash
git config user.name "<SEU_NOME>"
git config user.email "<SEU_EMAIL>"
```

Os mesmos placeholders aparecem no hook `.githooks/commit-msg` (seção 8); edite-os
lá também para que a trava mecânica valide a identidade correta do seu projeto.
Confirme que tanto o autor quanto o committer dos commits usam essa identidade.
Mantenha commits pequenos, atômicos e com mensagens claras.

## 4. Manual / Fora de escopo

Alguns itens de um projeto web vivem **fora do controle de versão** e são
configurados manualmente no ambiente de execução. Trate-os como "fora de escopo"
do que está versionado aqui:

- **Segredos e chaves de API** (tokens, credenciais de banco, chaves de serviços
  de terceiros) devem ficar em variáveis de ambiente do **painel do provedor de
  deploy/backend** ou num cofre de segredos — **nunca** commitados no repositório
  nem impressos em logs.
- Configurações feitas em painéis externos (ex.: SMTP de e-mail, domínios, buckets
  de armazenamento) ficam fora do código; documente no `anotacoes/` o que existe e
  onde, sem registrar os valores secretos.

Ao adaptar o modelo a um projeto real, liste nesta seção os itens manuais
específicos desse projeto.

Para evitar armadilhas recorrentes de backend, build/deploy, frontend e segurança,
leia o guia [`docs/prevencao-de-erros.md`](./docs/prevencao-de-erros.md) **antes de
construir features**.

## 5. Execução de testes e build

Os testes (`vitest`), o `typecheck`, o `lint` e o `build` são executados
automaticamente pelo workflow de CI em `.github/workflows/ci.yml` a cada push/PR —
essa é a validação **autoritativa**. Em ambientes de agente sem acesso ao registro
npm (onde `npm install` falha e não há `node_modules`), **não tente** rodar
`npm test` / `npm run build` / `npm run typecheck` / `npm run lint` localmente:
eles vão falhar por falta de dependências, não por erro do código. Nesses casos,
valide por **revisão de código** e por código correto por construção, faça o push e
confie no CI como gate. Quando o ambiente tiver dependências instaláveis, rode os
testes normalmente antes de publicar.

## 6. Conflito entre AGENTS.md e o prompt

Quando houver conflito entre as regras deste guia e a instrução do prompt do
usuário, a **prioridade é do prompt**: a instrução explícita do usuário prevalece
sobre o que está escrito aqui. As regras das seções 1 a 5 continuam valendo como
padrão; esta seção só trata do que fazer quando o prompt as sobrepõe explicitamente.

Antes de aplicar a sobreposição, o agente deve **confirmar com o usuário**:
perguntar se ele tem certeza e **mostrar o conflito específico** (qual regra do guia
está sendo contrariada). Essa confirmação **não deve parar o fluxo de trabalho**: o
conflito é apresentado como uma decisão rápida de permitir ou não, e o fluxo segue
normalmente assim que a permissão é concedida. Ou seja, não bloqueie nem interrompa
o trabalho; apenas exiba o conflito para uma decisão de permitir/negar e prossiga
após a aprovação.

## 7. Registro vivo de contexto (pasta anotacoes/)

A pasta [`anotacoes/`](./anotacoes/) é o **registro vivo** onde IAs e colaboradores
anotam o **estado atual do projeto**, hipóteses de trabalho, problemas conhecidos e
tudo que for relevante para o contexto futuro. Ela está organizada por tema (estado
da stack/deploy, problemas conhecidos, dívidas técnicas e histórico de decisões),
com um índice em [`anotacoes/README.md`](./anotacoes/README.md).

**Anotar NÃO é opcional — é obrigatório.** Todo agente ou colaborador **DEVE**:

1. **Consultar** a pasta `anotacoes/` antes de começar qualquer trabalho.
2. **Registrar** uma **nota datada no topo da lista em
   [`anotacoes/historico-decisoes.md`](./anotacoes/historico-decisoes.md)** ao final
   de todo lote de trabalho (ou sempre que descobrir, mudar ou corrigir algo
   relevante). Não concluir um trabalho sem deixar essa nota: o que foi feito, as
   decisões tomadas e seu racional, e pendências / pontos a confirmar.
3. Manter os demais arquivos temáticos (`stack-e-deploy.md`,
   `problemas-conhecidos.md`, `dividas-tecnicas.md`) atualizados quando o estado que
   eles descrevem mudar.

**Atenção:** o conteúdo da pasta `anotacoes/` é **contexto**, não **verdade
absoluta**. São observações e hipóteses que podem estar desatualizadas ou
incorretas. **Sempre verifique** (código, painéis do provedor de deploy/backend,
logs) antes de depender de qualquer informação registrada lá. Diferentemente deste
guia (que define regras), `anotacoes/` é apenas memória de contexto.

## 8. Mecanismos de reforço destas regras

Dois mecanismos versionados ajudam a fazer este guia ser seguido:

- **Steering sempre-ativo do Kiro** em [`.kiro/steering/projeto.md`](./.kiro/steering/projeto.md)
  (front-matter `inclusion: always`): reforça que o agente deve ler este `AGENTS.md`
  **a partir da `develop` atualizada** (`git checkout develop && git pull`) no início
  de cada tarefa, pois as regras autoritativas estão na `develop` — que pode conter
  alterações ainda não promovidas para a `main`.
- **Git hook versionado** em [`.githooks/commit-msg`](./.githooks/commit-msg): trava
  mecânica que rejeita o commit se a identidade do autor não for exatamente a
  configurada no hook (os placeholders `<SEU_NOME>` / `<SEU_EMAIL>` da seção 3, que
  você deve editar por repositório). Ative uma vez por clone com
  `git config core.hooksPath .githooks` (ver [`.githooks/README.md`](./.githooks/README.md)).
