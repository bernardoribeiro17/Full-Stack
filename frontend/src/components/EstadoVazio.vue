<script setup>
defineProps({
  titulo: { type: String, required: true },
  texto: { type: String, default: '' },
});
</script>

<template>
  <div class="vazio">
    <div v-if="$slots.icone" class="vazio-icone"><slot name="icone" /></div>
    <p class="vazio-titulo">{{ titulo }}</p>
    <p v-if="texto" class="vazio-texto">{{ texto }}</p>
    <slot name="acao" />
  </div>
</template>
