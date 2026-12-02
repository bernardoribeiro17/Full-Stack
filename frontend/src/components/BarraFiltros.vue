<script setup>
import { computed } from 'vue';
import { Search, X } from '@lucide/vue';
import { useFiltros } from '../composables/useFiltros';
import { PRIORIDADES, STATUS } from '../utils/constantes';

const props = defineProps({ semStatus: { type: Boolean, default: false } });

const { filtros, definir, limpar, ativos } = useFiltros();
const totalAtivos = computed(() => ativos.value - (props.semStatus && filtros.value.status ? 1 : 0));
</script>

<template>
  <div class="barra-filtros" role="search">
    <div class="campo-busca">
      <Search :size="14" aria-hidden="true" />
      <input
        type="search"
        placeholder="Pesquisar por título ou chave (ex: TAR-4EAC)"
        aria-label="Pesquisar por título ou chave nesta lista"
        :value="filtros.q"
        @input="definir('q', $event.target.value)"
      />
    </div>

    <select v-if="!semStatus" aria-label="Filtrar por status" :value="filtros.status" @change="definir('status', $event.target.value)">
      <option value="">Status: todos</option>
      <option value="abertas">Em aberto</option>
      <option v-for="s in STATUS" :key="s" :value="s">{{ s }}</option>
    </select>

    <select aria-label="Filtrar por prioridade" :value="filtros.prioridade" @change="definir('prioridade', $event.target.value)">
      <option value="">Prioridade: todas</option>
      <option v-for="p in PRIORIDADES" :key="p" :value="p">{{ p }}</option>
    </select>

    <select aria-label="Filtrar por vencimento" :value="filtros.venc" @change="definir('venc', $event.target.value)">
      <option value="">Vencimento: qualquer</option>
      <option value="atrasadas">Atrasadas</option>
      <option value="hoje">Vencem hoje</option>
      <option value="semana">Próximos 7 dias</option>
      <option value="sem-data">Sem vencimento</option>
    </select>

    <button v-if="totalAtivos > 0" type="button" class="btn btn-subtle" @click="limpar">
      <X :size="14" aria-hidden="true" /> Limpar filtros
    </button>
  </div>
</template>
