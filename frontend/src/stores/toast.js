import { ref } from 'vue';

/** Avisos rápidos no canto da tela ("Tarefa criada", "Não foi possível salvar"...). */
export const toasts = ref([]);
let proximoId = 1;

export function avisar(texto, tipo = 'ok') {
  const id = proximoId++;
  toasts.value.push({ id, texto, tipo });
  setTimeout(() => {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }, 4000);
}
