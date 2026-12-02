<script setup>
import { computed } from 'vue';
import Button from 'primevue/button';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import Select from 'primevue/select';
import { Search, X } from '@lucide/vue';
import { useFiltros } from '../composables/useFiltros';
import { PRIORIDADES, STATUS } from '../utils/constantes';

const props = defineProps({ semStatus: { type: Boolean, default: false } });

const { filtros, definir, limpar, ativos } = useFiltros();
const totalAtivos = computed(() => ativos.value - (props.semStatus && filtros.value.status ? 1 : 0));

const OPCOES_STATUS = [{ rotulo: 'Em aberto', valor: 'abertas' }, ...STATUS.map((s) => ({ rotulo: s, valor: s }))];
const OPCOES_PRIORIDADE = PRIORIDADES.map((p) => ({ rotulo: p, valor: p }));
const OPCOES_VENCIMENTO = [
  { rotulo: 'Atrasadas', valor: 'atrasadas' },
  { rotulo: 'Vencem hoje', valor: 'hoje' },
  { rotulo: 'Próximos 7 dias', valor: 'semana' },
  { rotulo: 'Sem vencimento', valor: 'sem-data' },
];
</script>

<template>
  <div class="barra-filtros" role="search">
    <IconField class="barra-filtros-busca">
      <InputIcon><Search :size="14" aria-hidden="true" /></InputIcon>
      <InputText
        :model-value="filtros.q"
        placeholder="Pesquisar por título ou chave (ex: TAR-4EAC)"
        aria-label="Pesquisar por título ou chave nesta lista"
        size="small"
        fluid
        @update:model-value="definir('q', $event)"
      />
    </IconField>

    <Select
      v-if="!semStatus"
      :model-value="filtros.status || null"
      :options="OPCOES_STATUS"
      option-label="rotulo"
      option-value="valor"
      placeholder="Status: todos"
      aria-label="Filtrar por status"
      size="small"
      show-clear
      @update:model-value="definir('status', $event ?? '')"
    />

    <Select
      :model-value="filtros.prioridade || null"
      :options="OPCOES_PRIORIDADE"
      option-label="rotulo"
      option-value="valor"
      placeholder="Prioridade: todas"
      aria-label="Filtrar por prioridade"
      size="small"
      show-clear
      @update:model-value="definir('prioridade', $event ?? '')"
    />

    <Select
      :model-value="filtros.venc || null"
      :options="OPCOES_VENCIMENTO"
      option-label="rotulo"
      option-value="valor"
      placeholder="Vencimento: qualquer"
      aria-label="Filtrar por vencimento"
      size="small"
      show-clear
      @update:model-value="definir('venc', $event ?? '')"
    />

    <Button v-if="totalAtivos > 0" label="Limpar filtros" severity="secondary" text size="small" @click="limpar">
      <template #icon><X :size="14" aria-hidden="true" /></template>
    </Button>
  </div>
</template>
