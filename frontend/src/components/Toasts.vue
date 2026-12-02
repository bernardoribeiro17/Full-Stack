<script setup>
import { CircleAlert, CircleCheck } from '@lucide/vue';
import { toasts } from '../stores/toast';
</script>

<template>
  <div class="toasts" role="status" aria-live="polite">
    <div v-for="t in toasts" :key="t.id" :class="['toast', `toast-${t.tipo}`]">
      <CircleCheck v-if="t.tipo === 'ok'" :size="16" aria-hidden="true" />
      <CircleAlert v-else :size="16" aria-hidden="true" />
      <span>{{ t.texto }}</span>
    </div>
  </div>
</template>
