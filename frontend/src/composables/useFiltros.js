import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

/** Guarda os filtros na URL (?q=&status=&prioridade=&venc=) para que sobrevivam à troca de aba. */
export function useFiltros() {
  const route = useRoute();
  const router = useRouter();

  const filtros = computed(() => ({
    q: route.query.q ?? '',
    status: route.query.status ?? '',
    prioridade: route.query.prioridade ?? '',
    venc: route.query.venc ?? '',
  }));

  // replace: muda a URL sem criar uma entrada nova no histórico a cada letra digitada.
  function definir(chave, valor) {
    const query = { ...route.query, [chave]: valor };
    if (!valor) delete query[chave];
    router.replace({ query });
  }

  function limpar() {
    router.replace({ query: {} });
  }

  const ativos = computed(() => Object.values(filtros.value).filter(Boolean).length);
  return { filtros, definir, limpar, ativos };
}
