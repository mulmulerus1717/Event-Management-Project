import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API_URL = 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    // Without a fixed address, another app on the same port could answer for "localhost".
    host: '127.0.0.1',
    port: 5273,
    strictPort: true,
    // The browser talks to one origin only; Vite forwards these paths to the API server.
    proxy: {
      '/api': API_URL,
      '/uploads': API_URL,
      '/socket.io': { target: API_URL, ws: true },
    },
  },
});
