import { createPinia } from 'pinia';
import { createApp } from 'vue';
import App from './App.vue';
import { instalarPrimeVue } from './primevue.js';
import { router } from './router.js';
import './index.css';
import './layout.css';
import './views.css';
import './primevue.css';

// Pinia é instalado antes do Router para que o guarda de navegação possa consultar a store.
export const pinia = createPinia();

const app = createApp(App);
instalarPrimeVue(app);
app.use(pinia).use(router).mount('#app');
