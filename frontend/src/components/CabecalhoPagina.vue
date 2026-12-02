<script setup>
import { link, rota } from '../navegacao';

defineProps({
  titulo: { type: String, required: true },
  subtitulo: { type: String, default: '' },
  migalhas: { type: Array, default: null },
  abas: { type: Array, default: null }, // [{ rotulo, pagina }]
});

// Ao trocar de aba, mantém os filtros (?q=&status=...) da tela atual.
function destinoAba(pagina) {
  const busca = new URLSearchParams(rota.query).toString();
  return link(`/${pagina}${busca ? `?${busca}` : ''}`);
}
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
      <a
        v-for="a in abas"
        :key="a.pagina"
        :href="destinoAba(a.pagina)"
        :class="['aba', { 'aba-ativa': rota.pagina === a.pagina }]"
        :aria-current="rota.pagina === a.pagina ? 'page' : undefined"
      >
        {{ a.rotulo }}
      </a>
    </nav>
  </header>
</template>
