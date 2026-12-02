<script setup>
import { computed } from 'vue';

const props = defineProps({
  fatias: { type: Array, required: true }, // [{ rotulo, valor, cor }]
  total: { type: Number, required: true },
  legenda: { type: String, required: true },
});

const R = 52;
const C = 2 * Math.PI * R;

// Cada fatia é um círculo com traço tracejado, começando onde a anterior terminou.
const arcos = computed(() => {
  let acumulado = 0;
  return props.fatias.map((f) => {
    const comprimento = props.total > 0 ? (f.valor / props.total) * C : 0;
    const arco = { ...f, dash: `${comprimento} ${C - comprimento}`, offset: -acumulado };
    acumulado += comprimento;
    return arco;
  });
});
</script>

<template>
  <svg class="rosca" viewBox="0 0 140 140" role="img" :aria-label="legenda">
    <circle cx="70" cy="70" :r="R" fill="none" stroke-width="16" style="stroke: var(--color-border)" />
    <circle
      v-for="a in arcos"
      :key="a.rotulo"
      cx="70"
      cy="70"
      :r="R"
      fill="none"
      stroke-width="16"
      :stroke-dasharray="a.dash"
      :stroke-dashoffset="a.offset"
      transform="rotate(-90 70 70)"
      :style="{ stroke: a.cor }"
    />
    <text x="70" y="68" text-anchor="middle" class="rosca-total">{{ total }}</text>
    <text x="70" y="86" text-anchor="middle" class="rosca-legenda">{{ total === 1 ? 'tarefa' : 'tarefas' }}</text>
  </svg>
</template>
