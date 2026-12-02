import { defineStore } from 'pinia';
import { useToast } from 'primevue/usetoast';

// Esta e as próximas stores usam a outra forma de escrever no Pinia ("setup store"):
// ref() vira state, computed() vira getter e funções viram actions.

/** Avisos rápidos no canto da tela ("Tarefa criada", "Não foi possível salvar"...), com o Toast do PrimeVue. */
export const useToastStore = defineStore('toast', () => {
  const toast = useToast();

  function avisar(texto, tipo = 'ok') {
    toast.add({ severity: tipo === 'ok' ? 'success' : 'error', summary: texto, life: 4000 });
  }

  return { avisar };
});
