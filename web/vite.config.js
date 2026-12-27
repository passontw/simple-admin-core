import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const srcDir = path.resolve(rootDir, 'src');

// 對應 jsconfig.json 的 baseUrl: src，讓 src 底下的目錄與檔案可用絕對路徑 import
const srcAliases = fs.readdirSync(srcDir).map((name) => {
  const moduleName = path.parse(name).name;
  return {
    find: new RegExp(`^${moduleName}(?=/|$)`),
    replacement: path.join(srcDir, moduleName),
  };
});

// web 與 app 各自獨立安裝（無 JS workspaces），但共用 repo 根目錄 shared/ 底下的常數
const sharedAlias = {
  find: /^@shared(?=\/|$)/,
  replacement: path.resolve(rootDir, '..', 'shared'),
};

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: [...srcAliases, sharedAlias],
  },
  build: {
    rolldownOptions: {
      output: {
        // 將不常變動的第三方套件拆成獨立 chunk：入口檔變小，且改動程式碼時可沿用瀏覽器快取
        codeSplitting: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/ },
            { name: 'vendor-mui', test: /node_modules[\\/](@mui|@emotion)[\\/]/ },
            { name: 'vendor-motion', test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/ },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/**/__tests__/**', 'src/setupTests.js', 'src/main.jsx'],
    },
  },
});
