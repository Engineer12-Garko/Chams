import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import type { Plugin } from 'vite';

/**
 * Vite injects inline scripts in development, so the strict policy is applied
 * only to the production HTML. `frame-ancestors` is omitted: a meta policy
 * ignores it and Chrome logs an error. A future server header can add it.
 * See ADR-008.
 */
function productionCsp(): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "media-src 'self' blob:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  return {
    name: 'charms-csp',
    apply: 'build',
    transformIndexHtml(html) {
      const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}" />`;
      return html.replace('<!--csp-->', meta);
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: mode === 'production' && process.env.VERCEL !== '1' ? '/Chams/' : '/',
  plugins: [react(), productionCsp()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: [
        'src/domain/**/*.ts',
        'src/services/**/*.ts',
        'src/data/**/*.ts',
        'src/hooks/**/*.{ts,tsx}',
        'src/ui/components/**/*.tsx',
        'src/app/ErrorBoundary.tsx',
      ],
      thresholds: {
        statements: 80,
        branches: 70,
        functions: 80,
        lines: 80,
      },
    },
  },
}));
