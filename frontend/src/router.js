import { createRouter, createWebHistory } from 'vue-router';
import AppLayout from './layout/AppLayout.vue';
import Administracao from './pages/Administracao.vue';
import Calendario from './pages/Calendario.vue';
import Configuracoes from './pages/Configuracoes.vue';
import LinhaDoTempo from './pages/LinhaDoTempo.vue';
import Lista from './pages/Lista.vue';
import Login from './pages/Login.vue';
import ParaVoce from './pages/ParaVoce.vue';
import Quadro from './pages/Quadro.vue';
import Registro from './pages/Registro.vue';
import Relatorios from './pages/Relatorios.vue';
import Resumo from './pages/Resumo.vue';
import { useAuthStore } from './stores/auth';

/*
 * Vue Router: cada endereço (path) mostra um componente (página).
 * As páginas internas ficam dentro do AppLayout (menu lateral + barra superior) como rotas filhas;
 * o meta.privada do pai vale para todas elas.
 */
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: Login },
    { path: '/registro', component: Registro },
    {
      path: '/',
      component: AppLayout,
      meta: { privada: true },
      children: [
        { path: '', redirect: '/para-voce' },
        { path: 'para-voce', component: ParaVoce },
        { path: 'resumo', component: Resumo },
        { path: 'quadro', component: Quadro },
        { path: 'lista', component: Lista },
        { path: 'calendario', component: Calendario },
        { path: 'linha-do-tempo', component: LinhaDoTempo },
        { path: 'relatorios', component: Relatorios },
        { path: 'configuracoes', component: Configuracoes },
        { path: 'admin', component: Administracao, meta: { admin: true } },
      ],
    },
    { path: '/:caminho(.*)*', redirect: '/para-voce' },
  ],
});

/*
 * Guarda de navegação: como a portaria, verifica as condições antes de entrar na rota.
 * Esconder menus e bloquear rotas no frontend é conveniência: quem realmente autoriza é a API.
 */
router.beforeEach(async (to, from) => {
  const auth = useAuthStore();

  // Depois de abrir ou recarregar a página (F5), a store em memória está vazia:
  // tenta recuperar a sessão uma vez, com o refresh token do cookie HttpOnly.
  await auth.restaurarSessao();

  if (to.meta.privada && !auth.autenticado) {
    return { path: '/login', query: to.fullPath !== '/para-voce' ? { redirect: to.fullPath } : {} };
  }

  // Ao entrar em outra página privada, confere o token no servidor (GET /api/auth/me).
  // Só quando a página muda: trocar um filtro (?status=...) não precisa consultar a API.
  if (to.meta.privada && to.path !== from.path) {
    try {
      if (!(await auth.conferir())) return '/login';
    } catch {
      // Falha de rede não é 401: a rota privada não abre, mas a mensagem é outra.
      auth.encerrarPorExpiracao('Não foi possível conectar ao servidor. Verifique se o backend está rodando.');
      return '/login';
    }
  }

  if (to.meta.admin && !auth.administrador) return '/para-voce';

  if ((to.path === '/login' || to.path === '/registro') && auth.autenticado) return '/para-voce';
});
