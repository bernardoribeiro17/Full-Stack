<script setup>
import { classeBadgeStatus } from '../utils/badge';

defineProps({ status: { type: String, required: true } });
</script>

<template>
  <span :class="classeBadgeStatus(status)">{{ status }}</span>
</template>
