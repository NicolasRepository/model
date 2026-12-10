import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Configuração do Vitest para o template.
//
// - plugin-react: habilita JSX/TSX nos testes de render (Testing Library).
// - environment 'jsdom' por padrão: os testes de página/componente rodam no
//   DOM. Os testes dos handlers de API devem usar o docblock
//   `// @vitest-environment node` no topo do arquivo para rodarem em Node.
// - globals: expõe describe/it/expect/vi sem import explícito.
// - setupFiles: carrega os matchers do jest-dom e os polyfills de jsdom ANTES
//   de qualquer import de teste (ver test/setup.ts).
// - alias '@': espelha o paths do tsconfig.json ("@/*" -> raiz do projeto),
//   para que `import ... from '@/lib/...'` funcione igual ao build do Next.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
    include: ['**/*.test.ts', '**/*.test.tsx'],
    exclude: ['node_modules', '.next'],
  },
});
