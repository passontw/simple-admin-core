import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'src');

const srcAliases = fs.readdirSync(srcDir).map((name) => {
  const moduleName = path.parse(name).name;
  return {
    find: new RegExp(`^${moduleName}(?=/|$)`),
    replacement: path.join(srcDir, moduleName),
  };
});

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: srcAliases,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
