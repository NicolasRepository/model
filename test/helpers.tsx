import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';

// Helpers compartilhados pelos testes.

// renderWithProviders: envolve o componente nos providers da aplicação.
// Por padrão renderiza os filhos diretamente — este é o lugar para adicionar
// os providers reais do projeto (tema, auth, query client, i18n, etc.) à
// medida que forem criados, mantendo um único ponto de composição para os
// testes de página/componente.
export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  function Wrapper({ children }: { children: ReactNode }) {
    // Adicione aqui os providers da aplicação, por exemplo:
    //   return <ThemeProvider><QueryProvider>{children}</QueryProvider></ThemeProvider>;
    return <>{children}</>;
  }
  return render(ui, { wrapper: Wrapper, ...options });
}

// Constrói um Request para testar os handlers de API, com ou sem Bearer token.
// É agnóstico de backend: serve para qualquer rota do App Router.
export function makeRequest(
  url: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): Request {
  const { method = 'GET', token, body, headers = {} } = options;
  const finalHeaders: Record<string, string> = { ...headers };
  if (token) finalHeaders['authorization'] = `Bearer ${token}`;
  if (body !== undefined) finalHeaders['content-type'] = 'application/json';

  return new Request(url, {
    method,
    headers: finalHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

// --- Exemplo genérico de backend mockado ---
//
// Demonstra o PADRÃO de um mock encadeável (query builder) resolvido via
// `then` (thenable), para você adaptar ao SDK do seu backend. Não é específico
// de nenhum provedor: imita uma API no estilo
//   backend.from(tabela).select().eq().single()
// onde cada método encadeável devolve o mesmo objeto e o resultado final é
// resolvido tanto por `await query` quanto por `await query.single()`.
export interface MockBackendConfig {
  result?: { data?: unknown; error?: unknown };
}

export function createMockBackend(config: MockBackendConfig = {}) {
  const result = config.result ?? { data: null, error: null };
  const calls = { from: 0, select: 0, insert: 0 };

  function makeThenable() {
    const chain: Record<string, unknown> = {};
    const chainMethods = ['select', 'eq', 'order', 'insert', 'update', 'delete'];
    for (const m of chainMethods) {
      chain[m] = (..._args: unknown[]) => {
        if (m === 'select') calls.select += 1;
        if (m === 'insert') calls.insert += 1;
        return chain;
      };
    }
    chain.single = () => Promise.resolve(result);
    chain.maybeSingle = () => Promise.resolve(result);
    // Torna o próprio chain "await-able" (ex.: await query.order(...)).
    chain.then = (resolve: (v: unknown) => unknown) => resolve(result);
    return chain;
  }

  return {
    __calls: calls,
    from: (_table: string) => {
      calls.from += 1;
      return makeThenable();
    },
  };
}
