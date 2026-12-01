import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Pages: the website (/), the mail desk (/admin/) and Philip's portfolio (/philip/).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
        philip: resolve(import.meta.dirname, 'philip/index.html'),
      },
    },
  },
});
