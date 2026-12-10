# Testes

Suíte de testes com **Vitest** + **Testing Library** + **jsdom**.

## Como rodar

```bash
npm install     # instala as devDependencies de teste (Vitest etc.)
npm test        # vitest run (uma passada)
npm run test:watch
```

> No ambiente de entrega deste template o registro npm estava bloqueado
> (HTTP 403), então os testes foram **escritos e revisados manualmente, mas
> NÃO executados**. A validação por execução (`npm run typecheck` / `lint` /
> `build` / `test`) deve ser feita em um ambiente com acesso ao registro npm.
> O `package-lock.json` também precisa ser gerado nesse ambiente.

## Convenções

- **Nome dos arquivos**: `*.test.ts` / `*.test.tsx`.
- **Localização**: colocados ao lado do arquivo testado (ex.:
  `app/exemplo/page.tsx` → `app/exemplo/page.test.tsx`;
  `app/api/exemplo/route.ts` → `app/api/exemplo/route.test.ts`). Os arquivos de
  apoio (setup, helpers) ficam em `test/`.
- **Ambiente**: `jsdom` por padrão (testes de página/componente). Os testes de
  handlers de API usam `// @vitest-environment node` no topo do arquivo.
- **Backend sempre mockado**: nenhum teste deve acessar um backend real. Mocke
  o módulo que fala com o backend via `vi.mock`. Variáveis de ambiente dummy,
  se necessárias, são definidas em `test/setup.ts`.

## Como mockar um backend

Padrão genérico com `vi.mock`, isolando a camada que fala com o backend:

```ts
import { vi } from 'vitest';

vi.mock('@/lib/backend', () => ({
  getBackend: () => createMockBackend({ result: { data: { id: '1' } } }),
}));
```

Use `createMockBackend` de `test/helpers.tsx` como ponto de partida: ele
demonstra o padrão de um query builder encadeável (thenable) e deve ser
adaptado ao SDK real do projeto.

## Arquivos de apoio

- `test/setup.ts` — matchers do `jest-dom`, `cleanup` + `vi.clearAllMocks`
  entre os testes, polyfills de jsdom (matchMedia, scrollTo, ResizeObserver,
  IntersectionObserver, HTMLMediaElement.play/pause) e um exemplo comentado de
  onde injetar env dummy do backend.
- `test/helpers.tsx` — `renderWithProviders` (wrapper onde você adiciona os
  providers da app), `makeRequest` (Request com/sem Bearer para testar rotas de
  API) e `createMockBackend` (exemplo de backend encadeável mockado).
