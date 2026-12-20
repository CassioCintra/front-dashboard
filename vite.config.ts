import react from '@vitejs/plugin-react';
import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ command, mode }) => ({
  plugins: [react()],
  server: command === 'serve' && mode !== 'test' ? devServer(mode) : undefined,
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['test/**/*.spec.tsx'],
    setupFiles: ['test/setup.ts'],
    reporters: process.env.CI
      ? ['default', ['junit', { outputFile: 'reports/junit.xml' }]]
      : ['default'],
  },
}));

function devServer(mode: string) {
  const { BFF_URL, PUBLIC_URL } = loadEnv(mode, process.cwd(), '');
  if (!BFF_URL || !PUBLIC_URL) {
    throw new Error('Missing variables: BFF_URL and PUBLIC_URL');
  }
  const bff = {
    target: BFF_URL,
    changeOrigin: true,
    headers: { Origin: new URL(PUBLIC_URL).origin },
  };
  return { proxy: { '/api': bff, '/auth': bff } };
}
