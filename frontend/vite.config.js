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
  build: {
    rollupOptions: {
      output: {
        // Bibliotecas em arquivos separados: mudam pouco, então o navegador as mantém em cache entre versões.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(primevue|@primevue|@primeuix)\//.test(id)) return 'primevue';
          if (id.includes('@lucide')) return 'icones';
          return 'vue';
        },
      },
    },
    // O PrimeVue (componentes + tema) é grande: ~170 kB depois de compactado (gzip), carregado uma vez e mantido em cache.
    chunkSizeWarningLimit: 1000,
  },
});
