import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export const defineAppConfig = ({ port }) =>
  defineConfig({
    plugins: [react()],
    // 兩個應用共用 frontend/.env
    envDir: fileURLToPath(new URL('.', import.meta.url)),
    server: { port, strictPort: true },
    preview: { port, strictPort: true },
    build: {
      rolldownOptions: {
        output: {
          // 將不常變動的第三方套件拆成獨立 chunk
          codeSplitting: {
            groups: [
              { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/ },
              { name: 'vendor-mui', test: /node_modules[\\/](@mui|@emotion)[\\/]/ },
            ],
          },
        },
      },
    },
  });
