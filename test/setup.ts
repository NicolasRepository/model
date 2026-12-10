// Setup global dos testes (Vitest).
//
// Este arquivo roda ANTES de qualquer arquivo de teste (ver `setupFiles` em
// vitest.config.ts). É o lugar certo para injetar variáveis de ambiente dummy
// que o seu backend leia no topo de algum módulo, para carregar matchers e
// para aplicar polyfills que o jsdom não traz.
//
// Exemplo (descomente e ajuste ao backend do projeto): se algum módulo criar
// um cliente no carregamento (ex.: createClient(url, key) no topo do arquivo),
// defina aqui valores de mentira ANTES dos imports de teste. Nenhum teste deve
// acessar um backend real; ele é sempre mockado com vi.mock.
//
// process.env.MINHA_API_URL ??= 'http://localhost:3000';
// process.env.MINHA_API_KEY ??= 'chave-de-teste';

import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// Desmonta a árvore React e limpa mocks entre os testes para evitar
// vazamento de estado de um teste para o outro.
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// Polyfills do jsdom que componentes shadcn/Radix costumam esperar no
// navegador e que o jsdom não implementa.
if (typeof window !== 'undefined') {
  if (!window.matchMedia) {
    window.matchMedia = (query: string) =>
      ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList;
  }

  if (!window.scrollTo) {
    // jsdom não implementa scrollTo; componentes que rolam a página chamam isso.
    window.scrollTo = () => {};
  }

  if (!('ResizeObserver' in window)) {
    class ResizeObserverMock {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    (window as unknown as { ResizeObserver: unknown }).ResizeObserver =
      ResizeObserverMock;
  }

  if (!('IntersectionObserver' in window)) {
    class IntersectionObserverMock {
      root = null;
      rootMargin = '';
      thresholds = [];
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    }
    (window as unknown as { IntersectionObserver: unknown }).IntersectionObserver =
      IntersectionObserverMock;
  }

  // HTMLMediaElement.play/pause não são implementados pelo jsdom; componentes
  // que tocam áudio/vídeo os invocam.
  if (typeof window.HTMLMediaElement !== 'undefined') {
    window.HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
    window.HTMLMediaElement.prototype.pause = vi.fn();
  }
}
