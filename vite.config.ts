import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // json-server writes db.json on every booking change. Without this, Vite sees the change
  // and reloads the whole browser page, which closes any open dialog.
  server: { watch: { ignored: ['**/db.json', '**/db.seed.json'] } },
  build: { chunkSizeWarningLimit: 900 }, // html5-qrcode is a large library
});
