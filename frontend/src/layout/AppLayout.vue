<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import TarefaModal from '../components/TarefaModal.vue';
import Toasts from '../components/Toasts.vue';
import { rota, substituir } from '../navegacao';
import Administracao from '../pages/Administracao.vue';
import Calendario from '../pages/Calendario.vue';
import Configuracoes from '../pages/Configuracoes.vue';
import LinhaDoTempo from '../pages/LinhaDoTempo.vue';
import Lista from '../pages/Lista.vue';
import ParaVoce from '../pages/ParaVoce.vue';
import Quadro from '../pages/Quadro.vue';
import Relatorios from '../pages/Relatorios.vue';
import Resumo from '../pages/Resumo.vue';
import { carregando, erro, limparTarefas, recarregar, tentarNovamente } from '../stores/tarefas';
import { fecharModal, modal } from '../stores/ui';
import Sidebar from './Sidebar.vue';
import Topbar from './Topbar.vue';

// Cada tela do menu (#/nome-da-tela) e o componente que ela mostra.
const PAGINAS = {
  'para-voce': ParaVoce,
  resumo: Resumo,
  quadro: Quadro,
  lista: Lista,
  calendario: Calendario,
  'linha-do-tempo': LinhaDoTempo,
  relatorios: Relatorios,
  configuracoes: Configuracoes,
  administracao: Administracao,
};

const paginaAtual = computed(() => PAGINAS[rota.pagina] ?? ParaVoce);

// Endereço desconhecido (ou #/login depois de entrar): vai para "Para você".
watch(
  () => rota.pagina,
  (pagina) => {
    if (!PAGINAS[pagina]) substituir('/para-voce');
  },
  { immediate: true },
);

const ehCelular = () => window.matchMedia('(max-width: 900px)').matches;

function menuSalvo() {
  try {
    return localStorage.getItem('menu-aberto') !== 'nao';
  } catch {
    return true;
  }
}

const menuAberto = ref(!ehCelular() && menuSalvo());

function alternarMenu() {
  menuAberto.value = !menuAberto.value;
  if (!ehCelular()) {
    try {
      localStorage.setItem('menu-aberto', menuAberto.value ? 'sim' : 'nao');
    } catch {
      // modo privado
    }
  }
}

// No celular o menu é uma gaveta: fecha ao navegar.
watch(
  () => [rota.pagina, rota.query],
  () => {
    if (ehCelular()) menuAberto.value = false;
  },
);

// Busca as tarefas ao entrar; ao sair da conta, esquece as do usuário anterior.
onMounted(recarregar);
onUnmounted(() => {
  limparTarefas();
  fecharModal();
});
</script>

<template>
  <div class="app">
    <Topbar :menu-aberto="menuAberto" @alternar-menu="alternarMenu" />
    <div class="app-corpo">
      <Sidebar :aberto="menuAberto" />
      <div v-if="menuAberto" class="sidebar-fundo" aria-hidden="true" @click="menuAberto = false" />
      <main class="app-conteudo">
        <p v-if="carregando" class="carregando">Carregando tarefas...</p>
        <div v-else-if="erro" class="bloco-erro">
          <p>{{ erro }}</p>
          <button type="button" class="btn btn-secondary" @click="tentarNovamente">Tentar novamente</button>
        </div>
        <component :is="paginaAtual" v-else />
      </main>
    </div>
    <TarefaModal v-if="modal" :key="modal.modo === 'editar' ? modal.id : 'nova'" :estado="modal" @fechar="fecharModal" />
    <Toasts />
  </div>
</template>
