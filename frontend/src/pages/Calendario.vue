<script setup>
import { computed, ref } from 'vue';
import { ChevronLeft, ChevronRight, Plus } from '@lucide/vue';
import { ABAS_TRABALHO } from '../components/abas';
import BarraFiltros from '../components/BarraFiltros.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import { useFiltros } from '../composables/useFiltros';
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import { slug } from '../utils/badge';
import { DIAS_SEMANA_CURTOS, diferencaDias, formatarMes, hoje, paraISO, somarDias } from '../utils/datas';
import { aplicarFiltros } from '../utils/tarefas';

const POR_DIA = 3;

const tarefasStore = useTarefasStore();
const { tarefas } = storeToRefs(tarefasStore);
const { atualizar } = tarefasStore;
const { abrirCriar, abrirTarefa } = useUiStore();
const { filtros } = useFiltros();
const mes = ref(new Date(hoje().getFullYear(), hoje().getMonth(), 1));
const sobre = ref(null);
const expandido = ref(null);
const hojeISO = paraISO(hoje());

const visiveis = computed(() => aplicarFiltros(tarefas.value, filtros.value));
const semData = computed(() => visiveis.value.filter((t) => !t.dataVencimento));

const porDia = computed(() => {
  const mapa = new Map();
  for (const t of visiveis.value) {
    if (!t.dataVencimento) continue;
    const chave = t.dataVencimento.slice(0, 10);
    mapa.set(chave, [...(mapa.get(chave) ?? []), t]);
  }
  return mapa;
});

// Semanas completas (domingo a sábado) que cobrem o mês.
const grade = computed(() => {
  const primeiro = new Date(mes.value.getFullYear(), mes.value.getMonth(), 1);
  const ultimo = new Date(mes.value.getFullYear(), mes.value.getMonth() + 1, 0);
  const inicio = somarDias(primeiro, -primeiro.getDay());
  const fim = somarDias(ultimo, 6 - ultimo.getDay());
  return Array.from({ length: diferencaDias(fim, inicio) + 1 }, (_, i) => {
    const dia = somarDias(inicio, i);
    const iso = paraISO(dia);
    const itens = porDia.value.get(iso) ?? [];
    return { dia, iso, itens, mostrados: expandido.value === iso ? itens : itens.slice(0, POR_DIA), foraDoMes: dia.getMonth() !== mes.value.getMonth() };
  });
});

function mudarMes(delta) {
  mes.value = new Date(mes.value.getFullYear(), mes.value.getMonth() + delta, 1);
}

function irParaHoje() {
  mes.value = new Date(hoje().getFullYear(), hoje().getMonth(), 1);
}

function arrastar(e, t) {
  e.dataTransfer.setData('text/plain', t.id);
  e.dataTransfer.effectAllowed = 'move';
}

function sair(e) {
  if (!e.currentTarget.contains(e.relatedTarget)) sobre.value = null;
}

function soltar(e, iso) {
  sobre.value = null;
  const id = e.dataTransfer.getData('text/plain');
  const t = tarefas.value.find((x) => x.id === id);
  if (t && t.dataVencimento?.slice(0, 10) !== iso) atualizar(id, { dataVencimento: iso }, 'Vencimento alterado');
}
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Calendário" :migalhas="['Espaços', 'Gerenciador de Tarefas']" :abas="ABAS_TRABALHO" />
    <BarraFiltros />

    <div class="cal-barra">
      <div class="cal-nav">
        <Button severity="secondary" outlined aria-label="Mês anterior" @click="mudarMes(-1)">
          <template #icon><ChevronLeft :size="16" aria-hidden="true" /></template>
        </Button>
        <Button severity="secondary" outlined aria-label="Próximo mês" @click="mudarMes(1)">
          <template #icon><ChevronRight :size="16" aria-hidden="true" /></template>
        </Button>
        <Button label="Hoje" severity="secondary" outlined @click="irParaHoje" />
      </div>
      <h2 class="cal-mes">{{ formatarMes(mes) }}</h2>
      <p class="cal-dica">Arraste uma tarefa para outro dia para mudar o vencimento.</p>
    </div>

    <div class="cal-layout">
      <div class="cal-grade" role="grid" :aria-label="`Calendário de ${formatarMes(mes)}`">
        <div v-for="d in DIAS_SEMANA_CURTOS" :key="d" class="cal-semana" role="columnheader">{{ d }}</div>
        <div
          v-for="c in grade"
          :key="c.iso"
          role="gridcell"
          :class="['cal-dia', { 'cal-dia-fora': c.foraDoMes, 'cal-dia-alvo': sobre === c.iso }]"
          @dragover.prevent="sobre = c.iso"
          @dragleave="sair"
          @drop.prevent="soltar($event, c.iso)"
        >
          <div class="cal-dia-topo">
            <span :class="['cal-numero', { 'cal-numero-hoje': c.iso === hojeISO }]">{{ c.dia.getDate() }}</span>
            <button
              type="button"
              class="cal-add"
              :aria-label="`Criar tarefa em ${c.dia.getDate()}/${c.dia.getMonth() + 1}`"
              @click="abrirCriar({ dataVencimento: c.iso })"
            >
              <Plus :size="14" aria-hidden="true" />
            </button>
          </div>
          <button
            v-for="t in c.mostrados"
            :key="t.id"
            type="button"
            draggable="true"
            :class="['cal-chip', `cal-chip-${slug(t.status)}`]"
            :title="`${t.titulo} (${t.status})`"
            @dragstart="arrastar($event, t)"
            @click="abrirTarefa(t.id)"
          >
            <span :class="{ riscado: t.status === 'Concluída' }">{{ t.titulo }}</span>
          </button>
          <button v-if="c.itens.length > POR_DIA" type="button" class="cal-mais" @click="expandido = expandido === c.iso ? null : c.iso">
            {{ expandido === c.iso ? 'Mostrar menos' : `+${c.itens.length - POR_DIA} mais` }}
          </button>
        </div>
      </div>

      <aside class="cal-lateral">
        <h2 class="painel-titulo">Sem vencimento</h2>
        <p class="painel-texto">Arraste para um dia do calendário para agendar.</p>
        <p v-if="semData.length === 0" class="lista-vazia">Todas as tarefas têm data.</p>
        <div v-else class="cal-lateral-lista">
          <button
            v-for="t in semData"
            :key="t.id"
            type="button"
            draggable="true"
            :class="['cal-chip', `cal-chip-${slug(t.status)}`]"
            :title="`${t.titulo} (${t.status})`"
            @dragstart="arrastar($event, t)"
            @click="abrirTarefa(t.id)"
          >
            <span :class="{ riscado: t.status === 'Concluída' }">{{ t.titulo }}</span>
          </button>
        </div>
      </aside>
    </div>
  </div>
</template>
