import { computed } from 'vue';
import { rota, trocarQuery } from '../navegacao';

/** Guarda os filtros na URL (?q=&status=&prioridade=&venc=) para que sobrevivam à troca de aba. */
export function useFiltros() {
  const filtros = computed(() => ({
    q: rota.query.q ?? '',
    status: rota.query.status ?? '',
    prioridade: rota.query.prioridade ?? '',
    venc: rota.query.venc ?? '',
  }));

  function definir(chave, valor) {
    trocarQuery({ ...rota.query, [chave]: valor });
  }

  function limpar() {
    trocarQuery({});
  }

  const ativos = computed(() => Object.values(filtros.value).filter(Boolean).length);
  return { filtros, definir, limpar, ativos };
}
