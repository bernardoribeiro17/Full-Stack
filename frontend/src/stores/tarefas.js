import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api } from '../api/api';
import { useToastStore } from './toast';

/*
 * Tarefas compartilhadas por todas as telas. Carrega uma vez da API;
 * filtros, ordenação e contagens são calculados no frontend a partir desta lista.
 */
export const useTarefasStore = defineStore('tarefas', () => {
  const tarefas = ref([]);
  const carregando = ref(true);
  const erro = ref('');
  const { avisar } = useToastStore();

  async function recarregar() {
    try {
      tarefas.value = await api('/tarefas');
      erro.value = '';
    } catch {
      erro.value = 'Não foi possível carregar as tarefas. Verifique se o backend está rodando.';
    } finally {
      carregando.value = false;
    }
  }

  function tentarNovamente() {
    carregando.value = true;
    recarregar();
  }

  /** Ao sair da conta, esquece as tarefas do usuário anterior. */
  function limpar() {
    tarefas.value = [];
    carregando.value = true;
    erro.value = '';
  }

  async function criar(dados) {
    try {
      const nova = await api('/tarefas', { method: 'POST', corpo: dados });
      tarefas.value = [nova, ...tarefas.value];
      avisar('Tarefa criada');
      return true;
    } catch {
      avisar('Não foi possível criar a tarefa. Tente novamente.', 'erro');
      return false;
    }
  }

  // Atualiza a tela na hora (bom para arrastar e soltar) e confirma com o servidor em seguida.
  async function atualizar(id, dados, aviso) {
    tarefas.value = tarefas.value.map((t) => (t.id === id ? { ...t, ...dados } : t));
    try {
      const salva = await api(`/tarefas/${id}`, { method: 'PATCH', corpo: dados });
      tarefas.value = tarefas.value.map((t) => (t.id === id ? salva : t));
      if (aviso) avisar(aviso);
      return true;
    } catch {
      avisar('Não foi possível salvar a alteração.', 'erro');
      recarregar();
      return false;
    }
  }

  async function excluir(id) {
    tarefas.value = tarefas.value.filter((t) => t.id !== id);
    try {
      await api(`/tarefas/${id}`, { method: 'DELETE' });
      avisar('Tarefa excluída');
      return true;
    } catch {
      avisar('Não foi possível excluir a tarefa.', 'erro');
      recarregar();
      return false;
    }
  }

  return { tarefas, carregando, erro, recarregar, tentarNovamente, limpar, criar, atualizar, excluir };
});
