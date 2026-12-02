import { defineStore } from 'pinia';
import { ref } from 'vue';

/** Janela de tarefa aberta: null | { modo: 'criar', inicial } | { modo: 'editar', id }. */
export const useUiStore = defineStore('ui', () => {
  const modal = ref(null);

  function abrirCriar(inicial) {
    modal.value = { modo: 'criar', inicial };
  }

  function abrirTarefa(id) {
    modal.value = { modo: 'editar', id };
  }

  function fecharModal() {
    modal.value = null;
  }

  return { modal, abrirCriar, abrirTarefa, fecharModal };
});
