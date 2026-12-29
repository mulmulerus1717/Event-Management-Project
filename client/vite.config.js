import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_URL = 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
    // The browser talks to one origin only; Vite forwards these paths to the API server.
    proxy: {
      '/api': API_URL,
      '/uploads': API_URL,
      '/socket.io': { target: API_URL, ws: true },
    },
  },
});
