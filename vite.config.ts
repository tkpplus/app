import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    manifest: true, // lo lee scripts/vistas.ts y luego lo borra
    rollupOptions: {
      // Cada juego hecho en React es su propia página: nunca comparte CSS ni rutas con la plataforma.
      input: { plataforma: 'index.html', januca: 'juegos/januca/index.html' },
    },
  },
});
