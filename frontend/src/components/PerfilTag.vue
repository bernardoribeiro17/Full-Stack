<script setup>
import Tag from 'primevue/tag';
import { SEVERIDADE_PERFIL } from '../utils/badge';

defineProps({ perfil: { type: String, default: '' } });
</script>

<template>
  <Tag v-if="perfil" :value="perfil" :severity="SEVERIDADE_PERFIL[perfil]" class="perfil-tag" />
</template>
