<script setup>
import { computed } from 'vue';

const props = defineProps({
  dados: { type: Array, required: true }, // [{ rotulo, valor, cor? }]
  legenda: { type: String, required: true },
});

const maximo = computed(() => Math.max(1, ...props.dados.map((d) => d.valor)));
</script>

<template>
  <div class="barras" role="img" :aria-label="legenda">
    <div v-for="(d, i) in dados" :key="`${d.rotulo}-${i}`" class="barras-coluna">
      <span class="barras-valor">{{ d.valor > 0 ? d.valor : '' }}</span>
      <div class="barras-trilho">
        <div
          v-if="d.valor > 0"
          class="barras-barra"
          :style="{ height: `${(d.valor / maximo) * 100}%`, background: d.cor ?? 'var(--color-primary)' }"
        />
      </div>
      <span class="barras-rotulo">{{ d.rotulo }}</span>
    </div>
  </div>
</template>
