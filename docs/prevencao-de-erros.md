# Prevenção de erros

Este documento é um **guia de boas práticas / avisos** (regras) para projetos web
construídos sobre a stack-base deste modelo. Ele foi destilado de armadilhas reais
encontradas em um projeto de referência e **generalizado** para qualquer projeto da
stack (Next.js 15, TypeScript, React 18, Tailwind, Radix/shadcn, Vitest, com
backend/deploy em um provedor à escolha). A ideia é que você leia estas regras
**antes de construir features**, para não repetir erros já conhecidos.

Repare na diferença em relação à pasta [`anotacoes/`](../anotacoes/): aquela pasta é
**contexto a confirmar** (hipóteses e observações que podem estar desatualizadas);
**este** documento é um conjunto de **regras/avisos** de boas práticas. Observações
específicas do seu projeto (ainda a confirmar) vão em `anotacoes/`, não aqui.

## Backend / Dados

### GRANT amplo por padrão vs. RLS

Em Postgres gerenciado por BaaS, os papéis `anon` e `authenticated` normalmente já
recebem **GRANTs amplos** nas tabelas por padrão. Quem de fato restringe o acesso
**não é o GRANT**, e sim o **Row Level Security (RLS)**. Consequências práticas:

- **Habilite RLS em toda tabela exposta** ao cliente. Sem RLS, o GRANT amplo deixa
  a tabela aberta.
- **Escreva políticas explícitas por operação** (`SELECT`, `INSERT`, `UPDATE`,
  `DELETE`). Não presuma que uma política de leitura protege a escrita.
- **Nunca confie apenas no GRANT** para segurança. Trate o GRANT como "pode tocar na
  tabela" e a política RLS como "em quais linhas e condições".
- **Cuidado especial com colunas de papel/privilégio** (ex.: um campo que define se
  o usuário é administrador). Se existir uma política de `UPDATE` que permita o
  próprio usuário editar a sua linha mas **faltar** restrição sobre essa coluna, abre
  espaço para **auto-promoção** (o usuário elevar o próprio privilégio). Restrinja
  quais colunas podem ser atualizadas e por quem.
- **Conceda `GRANT SELECT` ao `anon` apenas em conteúdo realmente público.** Dados de
  usuário ou internos não devem ser legíveis pelo papel anônimo.

### Migrations

Documente **como** as migrations são aplicadas no seu projeto — manualmente (ex.:
colando SQL no painel do provedor) ou de forma automática no deploy. **Não presuma**
que elas rodam sozinhas: uma migration escrita mas não aplicada é uma fonte comum de
"funciona local, quebra em produção".

### Não vazar mensagens de erro do provedor

Mensagens de erro cruas do banco ou do provedor podem revelar estrutura interna.
**Logue o erro bruto no servidor** (para diagnóstico) e **devolva ao cliente uma
mensagem genérica**.

### CSRF e ações mutantes

Proteja rotas que **mutam estado**, especialmente ações **destrutivas**:

- Faça checagem de origem (`same-origin`) nas rotas mutantes.
- **Remova métodos HTTP desnecessários** para não ampliar a superfície de ataque
  (não exponha `DELETE`/`PUT` em um endpoint que só precisa de `GET`).

### Autenticação

- Prefira **sessão em cookies `HttpOnly`** (ex.: via `@supabase/ssr`) em vez de um
  token acessível ao JavaScript — reduz o risco de roubo por XSS.
- Use **PKCE** no fluxo de autenticação.
- Proteja rotas sensíveis por **middleware**, não apenas escondendo links na UI.

### Upload de arquivos

- **Valide no servidor por _magic bytes_**, não por extensão nem por `Content-Type`
  (ambos são facilmente forjáveis).
- Imponha **limite de tamanho**.
- **Rejeite SVG** quando a imagem for renderizada inline (SVG pode carregar script).
- Escolha **bucket público vs. privado** conforme a entrega: use **privado + URL
  assinada** quando o arquivo não precisa ser renderizado inline publicamente.

## Build / Deploy

### Sharp e dependências nativas em serverless (atenção redobrada)

Esta é uma das armadilhas mais caras. Bibliotecas de processamento de imagem como
`sharp` dependem de um **binário nativo específico de plataforma** (ex.:
`@img/sharp-linux-x64`) carregado por `require` **dinâmico**. O _tracing_ estático do
bundler **não enxerga** esse require dinâmico, então o binário **não é incluído** na
função serverless. O sintoma aparece só em runtime, em produção: erro 500 do tipo
`Could not load the sharp module`.

Os _workarounds_ comuns (`optionalDependencies`, fixar via lockfile, `installCommand`
customizado, `serverComponentsExternalPackages`, `outputFileTracingIncludes`) são
**frágeis** e tendem a quebrar de novo a cada atualização. A **solução robusta** é
**tirar o processamento de imagem do caminho de request** — usar um serviço
gerenciado de imagem, ou processar fora do request (job/worker) e servir o resultado
pronto.

> **Regra geral:** evite dependências **nativas** dentro de funções serverless.
> Quando forem inevitáveis, confirme que o binário correto é empacotado na função e
> teste **em produção/preview**, não só localmente.

### package-lock e resolução de dependências

- Conflitos `ERESOLVE` e lock desatualizado causam falhas difíceis de reproduzir.
- **Fixe versões conflitantes via `overrides`** no `package.json`. Este modelo já usa
  `overrides: { "vite": "5.4.20" }` para evitar **duas cópias do `vite`**, que
  quebram o typecheck de `vitest.config.ts` com o erro `TS2769`.
- Mantenha o lock **consistente**. Rodar o CI com `npm install` (em vez de `npm ci`)
  é um **paliativo** enquanto o lock não está 100% — não é o estado desejado a longo
  prazo.

### Versão de Node: CI vs. produção

Alinhe e **fixe** a versão de Node entre CI e produção. Divergência causa falhas
sutis: algumas bibliotecas exigem uma versão mínima de Node (ex.: `WebSocket` nativo),
e o que passa no CI pode quebrar no runtime de produção (ou vice-versa). A versão de
Node usada no CI está registrada em
[`../anotacoes/stack-e-deploy.md`](../anotacoes/stack-e-deploy.md); mantenha-a
alinhada ao runtime de produção.

### Otimização de imagem do Next

`images.unoptimized=true` **desliga** a geração automática de `srcset` e de WebP pelo
Next. Pode ser necessário em alguns ambientes de deploy, mas **conheça o trade-off**:
você perde otimização automática e passa a ser responsável por dimensionar e servir
imagens eficientes por conta própria.

> **Nota de segurança:** manter o otimizador **desligado** (`unoptimized: true`) reduz a
> superfície de ataque dos advisories que exploram a Image Optimization API (vários CVEs
> de RCE/DoS do Next passam por esse componente). Desde que este modelo migrou para o
> **Next 15 (>= 15.5.28)**, esses advisories de imagem **já estão corrigidos** na
> dependência direta; manter o otimizador desligado continua sendo defesa em
> profundidade. Se você **ligar** o otimizador, mantenha o `next` sempre na patch 15.5.x
> mais recente e reavalie o risco.
> Ver [`../anotacoes/problemas-conhecidos.md`](../anotacoes/problemas-conhecidos.md).

## Frontend

Os pontos abaixo são um **resumo** dos fundamentos; aprofunde conforme a feature.

### Confirmação e feedback visual

- Trate todos os estados de um controle interativo: `default`, `hover`, `focus`,
  `active`, `disabled` e `loading`.
- Mostre **spinner** durante operações assíncronas e **proteja contra clique duplo**
  (desabilitar o botão enquanto a ação roda).
- Dê **confirmação de sucesso** (toast ou mudança de estado visível).
- Mostre **erros claros e próximos à ação** que os gerou.
- Peça **confirmação antes de ação destrutiva** (excluir, sobrescrever).

### Responsividade

- Trabalhe **mobile-first**, com breakpoints bem definidos.
- **Sem scroll horizontal** indesejado.
- **Alvos de toque de pelo menos 44x44px.**
- **Menu adaptado** a telas pequenas.
- Use `type`, `inputmode` e `autocomplete` corretos nos inputs.

### Acessibilidade base

- Use **HTML semântico**.
- **Foco visível** e **ordem de foco lógica**.
- Suporte a **teclado**, **focus trap** e **ESC** em modais.
- `alt` em imagens, `aria-label`/`label` em controles.
- `aria-live`/`role="alert"` em mensagens dinâmicas.
- **Um `h1` por página**, **skip link** e `aria-current` na navegação.
- **Respeite `prefers-reduced-motion`.**

### Percepção de velocidade e layout shift

- Use **skeleton** em vez de tela em branco durante o carregamento.
- Trate **estados vazios** e de **erro**, com opção de "tentar novamente".
- Defina **dimensões das imagens** para evitar _layout shift_ (CLS).

### SEO e metadados base

- `title` e `description` por página.
- **Open Graph** e **Twitter cards**.
- `favicon` e `manifest`.
- `sitemap` e `robots`.
- Atributo `lang` correto no documento.

## Segurança

Reforço curto, conectando ao que já existe no modelo:

- **Segredos fora do versionamento** — tokens, credenciais e chaves ficam em
  variáveis de ambiente do provedor ou em um cofre, nunca no repositório. Veja a
  Seção 4 do [`../AGENTS.md`](../AGENTS.md); o CI roda `gitleaks` como rede de
  segurança.
- **Não logue segredos** (nem em logs de servidor, nem em mensagens ao cliente).
- **Valide entrada em fronteiras de confiança** (API, formulários, uploads).
- **Least privilege** em tudo: GRANTs/RLS no banco, escopos de token, permissões de
  bucket.

## Testes / CI

A validação **autoritativa** é o CI em `.github/workflows/ci.yml` (typecheck, lint,
Vitest, build). Rode os testes antes de publicar quando o ambiente tiver dependências
instaláveis; veja a Seção 5 do [`../AGENTS.md`](../AGENTS.md).

> **Nota de honestidade sobre medição:** métricas como **Lighthouse** e **Core Web
> Vitals** (LCP, CLS, INP) **não são mensuráveis em ambiente de agente** sem build e
> sem navegador. Elas devem ser medidas no **CI/preview** com as ferramentas
> apropriadas. **Não invente números** de performance: se não foi medido no ambiente
> adequado, diga que não foi medido.

## Outras armadilhas operacionais

Conteúdo **colado em painéis externos** pode **falhar em silêncio**. Um exemplo real
generalizado: comentários HTML (`<!-- ... -->`) em um template colado no painel de um
provedor faziam o **salvamento falhar silenciosamente**, mantendo o conteúdo antigo
sem nenhum aviso. Ao colar conteúdo em qualquer painel externo, **sempre confirme que
realmente salvou** (recarregue, compare o resultado) e desconfie de formatação que o
painel possa rejeitar.

---

Estas são **regras/avisos de boas práticas**. Observações específicas do **seu**
projeto (a confirmar) vão em
[`../anotacoes/problemas-conhecidos.md`](../anotacoes/problemas-conhecidos.md).
