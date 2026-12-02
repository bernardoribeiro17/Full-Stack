import { ref } from 'vue';

/** Janela de tarefa aberta: null | { modo: 'criar', inicial } | { modo: 'editar', id }. */
export const modal = ref(null);

export function abrirCriar(inicial) {
  modal.value = { modo: 'criar', inicial };
}

export function abrirTarefa(id) {
  modal.value = { modo: 'editar', id };
}

export function fecharModal() {
  modal.value = null;
}
