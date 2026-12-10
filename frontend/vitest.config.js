import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './vitest.setup.js',
    include: ['{apps,packages}/*/src/**/*.test.{js,jsx}'],
    testTimeout: 20000,
  },
});
