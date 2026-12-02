<script setup>
import { computed } from 'vue';
import { ChevronDown, ChevronsUp, Equal } from '@lucide/vue';
import { slug } from '../utils/badge';

const props = defineProps({
  prioridade: { type: String, required: true },
  comRotulo: { type: Boolean, default: false },
});

const icone = computed(() => (props.prioridade === 'Alta' ? ChevronsUp : props.prioridade === 'Média' ? Equal : ChevronDown));
</script>

<template>
  <span :class="['prio', `prio-${slug(prioridade)}`]" :title="`Prioridade ${prioridade.toLowerCase()}`">
    <component :is="icone" :size="16" aria-hidden="true" />
    <span v-if="comRotulo">{{ prioridade }}</span>
    <span v-else class="sr-only">Prioridade {{ prioridade.toLowerCase() }}</span>
  </span>
</template>
