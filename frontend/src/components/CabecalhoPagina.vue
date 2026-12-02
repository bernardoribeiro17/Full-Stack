<script setup>
import { useRoute } from 'vue-router';

defineProps({
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  migalhas: { type: Array, default: null },
  abas: { type: Array, default: null }, // [{ rotulo, caminho }]
});

const route = useRoute();
</script>

<template>
  <header class="cabecalho">
    <nav v-if="migalhas" class="migalhas" aria-label="Você está em">
      <span v-for="(m, i) in migalhas" :key="m" class="migalha">
        <span v-if="i > 0" class="migalha-sep" aria-hidden="true">/</span>
        {{ m }}
      </span>
    </nav>
    <div class="cabecalho-linha">
      <div>
        <h1 class="cabecalho-titulo">{{ titulo }}</h1>
        <p v-if="subtitulo" class="cabecalho-subtitulo">{{ subtitulo }}</p>
      </div>
      <div v-if="$slots.acoes" class="cabecalho-acoes"><slot name="acoes" /></div>
    </div>
    <nav v-if="abas" class="abas" aria-label="Visualizações">
      <!-- Ao trocar de aba, mantém os filtros (?q=&status=...) da tela atual. -->
      <RouterLink
        v-for="a in abas"
        :key="a.caminho"
        :to="{ path: a.caminho, query: route.query }"
        :class="['aba', { 'aba-ativa': route.path === a.caminho }]"
        :aria-current="route.path === a.caminho ? 'page' : undefined"
      >
        {{ a.rotulo }}
      </RouterLink>
    </nav>
  </header>
</template>
