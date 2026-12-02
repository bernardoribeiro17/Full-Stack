<script setup>
import { watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from './stores/auth';
import { useTemaStore } from './stores/tema';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();
useTemaStore(); // aplica o tema salvo

// Se a sessão expirar enquanto o usuário está numa página privada, volta para o login.
watch(
  () => auth.autenticado,
  (autenticado) => {
    if (!autenticado && route.meta.privada) router.replace('/login');
  },
);
</script>

<template>
  <!-- RouterView é o lugar onde a página da rota atual aparece. -->
  <RouterView />
</template>
