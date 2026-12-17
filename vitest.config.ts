import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    setupFiles: ['./vitest.setup.ts'],
    exclude: ['node_modules', 'e2e'],
    globals: true,
    coverage: {
      provider: 'istanbul',
      reporter: ['text', 'html'],
      include: ['components/**/*.{ts,tsx}', 'pages/**/*.{ts,tsx}', 'hooks/**/*.{ts,tsx}', 'utils/**/*.{ts,tsx}', 'services/**/*.{ts,tsx}', 'contexts/**/*.{ts,tsx}'],
      exclude: [
        '**/*.styled.{ts,tsx}',
        '**/__tests__/**',
        '**/*.test.{ts,tsx}',
        'test/**',
        'test-utils.tsx',
        'vitest.*',
        'theme.ts',
      ],
    },
  },
  resolve: {
    alias: {
      components: path.resolve(__dirname, 'components'),
      contexts: path.resolve(__dirname, 'contexts'),
      hooks: path.resolve(__dirname, 'hooks'),
      pages: path.resolve(__dirname, 'pages'),
      services: path.resolve(__dirname, 'services'),
      styles: path.resolve(__dirname, 'styles'),
      utils: path.resolve(__dirname, 'utils'),
      assets: path.resolve(__dirname, 'assets'),
      'test-utils': path.resolve(__dirname, 'test-utils.tsx'),
      'test/mocks': path.resolve(__dirname, 'test/mocks'),
      theme: path.resolve(__dirname, 'theme.ts'),
      public: path.resolve(__dirname, 'public'),
    },
  },
});
