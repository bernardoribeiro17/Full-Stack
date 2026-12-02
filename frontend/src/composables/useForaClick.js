import { onBeforeUnmount, watch } from 'vue';

/** Chama `aoFechar` ao clicar fora do elemento ou apertar Esc, enquanto `ativo` for true. */
export function useForaClick(elemento, ativo, aoFechar) {
  const clique = (e) => {
    if (elemento.value && !elemento.value.contains(e.target)) aoFechar();
  };
  const tecla = (e) => {
    if (e.key === 'Escape') aoFechar();
  };
  const desligar = () => {
    document.removeEventListener('mousedown', clique);
    document.removeEventListener('keydown', tecla);
  };

  watch(ativo, (estaAtivo) => {
    if (estaAtivo) {
      document.addEventListener('mousedown', clique);
      document.addEventListener('keydown', tecla);
    } else {
      desligar();
    }
  });
  onBeforeUnmount(desligar);
}
