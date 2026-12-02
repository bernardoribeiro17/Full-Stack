import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    // Em desenvolvimento, o Vite encaminha /api para a API NestJS (localhost:3000).
    // Com a API no Kubernetes: kubectl port-forward svc/backend 3000:3000
    // Em produção quem faz esse papel é o NGINX (ver nginx.conf).
    proxy: { '/api': 'http://localhost:3000' },
  },
});
