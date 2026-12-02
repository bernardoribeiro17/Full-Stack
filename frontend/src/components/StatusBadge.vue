<script setup>
import Tag from 'primevue/tag';
import { SEVERIDADE_STATUS } from '../utils/badge';

defineProps({ status: { type: String, required: true } });
</script>

<template>
  <Tag :value="status" :severity="SEVERIDADE_STATUS[status]" />
</template>
