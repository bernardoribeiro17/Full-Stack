<script setup>
import { computed } from 'vue';

const props = defineProps({
  nome: { type: String, default: '' },
  tamanho: { type: Number, default: 24 },
});

const CORES = ['#1f845a', '#0c66e4', '#c9372c', '#946f00', '#8270db', '#ae4787', '#206a83'];

const iniciais = computed(() => {
  const partes = (props.nome || '?').trim().split(/\s+/);
  const primeira = partes[0]?.[0] ?? '?';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
});

const cor = computed(() => {
  const soma = Array.from(props.nome || '?').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  return CORES[soma % CORES.length];
});
</script>

<template>
  <span
    class="avatar"
    :title="nome"
    :style="{ width: `${tamanho}px`, height: `${tamanho}px`, fontSize: `${Math.round(tamanho * 0.42)}px`, background: cor }"
  >
    {{ iniciais }}
  </span>
</template>
