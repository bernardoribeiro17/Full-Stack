<script setup>
import { Circle, CircleCheck } from '@lucide/vue';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import { textoVencimento } from '../utils/datas';
import { chaveTarefa } from '../utils/tarefas';
import PrioridadeIcone from './PrioridadeIcone.vue';

// Lista enxuta usada em "Para você" e "Resumo": concluir com um clique e abrir os detalhes.
defineProps({
  tarefas: { type: Array, required: true },
  vazio: { type: String, required: true },
  limite: { type: Number, default: 6 },
});

const { atualizar } = useTarefasStore();
const { abrirTarefa } = useUiStore();
</script>

<template>
  <p v-if="tarefas.length === 0" class="lista-vazia">{{ vazio }}</p>
  <ul v-else class="lista-compacta">
    <li v-for="t in tarefas.slice(0, limite)" :key="t.id" class="lc-item">
      <button
        type="button"
        :class="['lc-check', { 'lc-check-ok': t.status === 'Concluída' }]"
        :aria-label="t.status === 'Concluída' ? 'Tarefa concluída' : `Concluir “${t.titulo}”`"
        :title="t.status === 'Concluída' ? 'Concluída' : 'Marcar como concluída'"
        :disabled="t.status === 'Concluída'"
        @click="atualizar(t.id, { status: 'Concluída' }, 'Tarefa concluída')"
      >
        <CircleCheck v-if="t.status === 'Concluída'" :size="18" aria-hidden="true" />
        <Circle v-else :size="18" aria-hidden="true" />
      </button>
      <button type="button" class="lc-corpo" @click="abrirTarefa(t.id)">
        <span :class="['lc-titulo', { riscado: t.status === 'Concluída' }]">{{ t.titulo }}</span>
        <span class="lc-meta">
          <span class="lc-chave">{{ chaveTarefa(t) }}</span>
          <span
            v-if="textoVencimento(t.dataVencimento, t.status === 'Concluída')"
            :class="['lc-venc', { 'lc-venc-atrasada': textoVencimento(t.dataVencimento, t.status === 'Concluída').atrasada }]"
          >
            {{ textoVencimento(t.dataVencimento, t.status === 'Concluída').texto }}
          </span>
        </span>
      </button>
      <PrioridadeIcone :prioridade="t.prioridade" />
    </li>
  </ul>
</template>
