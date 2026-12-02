<script setup>
import { computed, ref } from 'vue';
import { Bell } from '@lucide/vue';
import { useForaClick } from '../composables/useForaClick';
import { storeToRefs } from 'pinia';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import { textoVencimento } from '../utils/datas';
import { chaveTarefa, diasParaVencer, estaAberta } from '../utils/tarefas';

const { tarefas } = storeToRefs(useTarefasStore());
const { abrirTarefa } = useUiStore();

const aberto = ref(false);
const raiz = ref(null);
useForaClick(raiz, aberto, () => (aberto.value = false));

const grupos = computed(() => {
  const abertas = tarefas.value.filter(estaAberta);
  const atrasadas = abertas.filter((t) => (diasParaVencer(t) ?? 1) < 0);
  const proximas = abertas.filter((t) => {
    const d = diasParaVencer(t);
    return d !== null && d >= 0 && d <= 1;
  });
  return [
    { titulo: 'Atrasadas', itens: atrasadas },
    { titulo: 'Vencem hoje ou amanhã', itens: proximas },
  ].filter((g) => g.itens.length > 0);
});

const total = computed(() => grupos.value.reduce((soma, g) => soma + g.itens.length, 0));

function abrir(id) {
  abrirTarefa(id);
  aberto.value = false;
}
</script>

<template>
  <div ref="raiz" class="pop-ancora">
    <button
      type="button"
      class="btn btn-subtle btn-icone"
      :aria-label="total > 0 ? `Notificações (${total})` : 'Notificações'"
      :aria-expanded="aberto"
      @click="aberto = !aberto"
    >
      <Bell :size="18" aria-hidden="true" />
      <span v-if="total > 0" class="sino-badge">{{ total > 9 ? '9+' : total }}</span>
    </button>
    <div v-if="aberto" class="pop pop-direita">
      <p class="pop-titulo">Notificações</p>
      <p v-if="total === 0" class="pop-vazio">Nada vencendo por enquanto.</p>
      <div v-for="g in grupos" :key="g.titulo" class="pop-grupo">
        <p class="pop-grupo-titulo">{{ g.titulo }}</p>
        <ul>
          <li v-for="t in g.itens" :key="t.id">
            <button type="button" class="pop-item" @click="abrir(t.id)">
              <span class="pop-item-texto">
                <span class="pop-item-titulo">{{ t.titulo }}</span>
                <span class="pop-item-chave">{{ chaveTarefa(t) }}</span>
              </span>
              <span
                v-if="textoVencimento(t.dataVencimento)"
                :class="['lc-venc', { 'lc-venc-atrasada': textoVencimento(t.dataVencimento).atrasada }]"
              >
                {{ textoVencimento(t.dataVencimento).texto }}
              </span>
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
