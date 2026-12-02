import { defineStore } from 'pinia';
import { ref } from 'vue';

// 'escuro' | 'claro' | 'sistema'. Preferência visual: pode ficar no localStorage (não é dado sensível).
function temaSalvo() {
  try {
    const salvo = localStorage.getItem('tema');
    return salvo === 'claro' || salvo === 'sistema' || salvo === 'escuro' ? salvo : 'escuro';
  } catch {
    return 'escuro';
  }
}

export const useTemaStore = defineStore('tema', () => {
  const consultaEscuro = window.matchMedia('(prefers-color-scheme: dark)');
  const tema = ref(temaSalvo());
  const resolvido = ref('dark'); // 'dark' | 'light'

  function aplicar() {
    const escuro = tema.value === 'escuro' || (tema.value === 'sistema' && consultaEscuro.matches);
    resolvido.value = escuro ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolvido.value);
  }

  function definirTema(novo) {
    try {
      localStorage.setItem('tema', novo);
    } catch {
      // modo privado: só não lembra a escolha
    }
    tema.value = novo;
    aplicar();
  }

  consultaEscuro.addEventListener('change', () => tema.value === 'sistema' && aplicar());
  aplicar();

  return { tema, resolvido, definirTema };
});
