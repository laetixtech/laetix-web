import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Two pages: the website (/) and the mail desk (/admin/).
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
      },
    },
  },
});
