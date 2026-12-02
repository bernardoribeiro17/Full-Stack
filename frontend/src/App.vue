<script setup>
import { onMounted, ref } from 'vue';
import AppLayout from './layout/AppLayout.vue';
import { rota } from './navegacao';
import Login from './pages/Login.vue';
import Registro from './pages/Registro.vue';
import { renovarSessao, usuario } from './stores/auth';

// Ao abrir (ou recarregar) a página, a memória está vazia: tentamos recuperar a sessão
// com o refresh token, que está no cookie HttpOnly. Se não houver sessão, mostra o login.
const verificando = ref(true);

onMounted(async () => {
  await renovarSessao();
  verificando.value = false;
});
</script>

<template>
  <p v-if="verificando" class="carregando">Carregando...</p>
  <!-- v-if decide o que aparece na tela. Não é segurança: quem protege os dados é a API. -->
  <template v-else-if="!usuario">
    <Registro v-if="rota.pagina === 'registro'" />
    <Login v-else />
  </template>
  <AppLayout v-else />
</template>
