<script setup>
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import ConfirmDialog from 'primevue/confirmdialog';
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import TarefaModal from '../components/TarefaModal.vue';
import Toasts from '../components/Toasts.vue';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import Sidebar from './Sidebar.vue';
import Topbar from './Topbar.vue';

// Estrutura das páginas internas: barra superior, menu lateral e, no meio, a página da rota (RouterView).
const route = useRoute();
const tarefasStore = useTarefasStore();
const { carregando, erro } = storeToRefs(tarefasStore);
const uiStore = useUiStore();
const { modal } = storeToRefs(uiStore);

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
  () => route.fullPath,
  () => {
    if (ehCelular()) menuAberto.value = false;
  },
);

// Busca as tarefas ao entrar; ao sair da conta, esquece as do usuário anterior.
onMounted(tarefasStore.recarregar);
onUnmounted(() => {
  tarefasStore.limpar();
  uiStore.fecharModal();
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
          <Button label="Tentar novamente" severity="secondary" @click="tarefasStore.tentarNovamente" />
        </div>
        <RouterView v-else />
      </main>
    </div>
    <TarefaModal v-if="modal" :key="modal.modo === 'editar' ? modal.id : 'nova'" :estado="modal" @fechar="uiStore.fecharModal" />
    <Toasts />
    <!-- Janela de confirmação usada por useConfirm() (ex.: "Excluir tarefa?"). -->
    <ConfirmDialog />
  </div>
</template>
