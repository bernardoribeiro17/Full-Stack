<script setup>
import { computed } from 'vue';
import { Download } from '@lucide/vue';
import Button from 'primevue/button';
import BarrasVerticais from '../components/BarrasVerticais.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import { storeToRefs } from 'pinia';
import { useTarefasStore } from '../stores/tarefas';
import { PRIORIDADES, STATUS } from '../utils/constantes';
import { dataDeCriacao, diferencaDias, formatarDataCurta, hoje, somarDias } from '../utils/datas';
import { exportarCSV } from '../utils/exportar';
import { diasParaVencer, estaAberta, estaAtrasada } from '../utils/tarefas';

const { tarefas } = storeToRefs(useTarefasStore());

const abertas = computed(() => tarefas.value.filter(estaAberta));

// Criadas por dia (últimos 14 dias)
const criadasPorDia = computed(() => {
  const h = hoje();
  return Array.from({ length: 14 }, (_, i) => {
    const dia = somarDias(h, i - 13);
    const valor = tarefas.value.filter((t) => diferencaDias(dataDeCriacao(t.criadoEm), dia) === 0).length;
    return { rotulo: i % 2 === 1 || i === 13 ? formatarDataCurta(dia) : '', valor };
  });
});

// Vencimentos das tarefas em aberto: atrasadas + próximas 4 semanas
const vencimentos = computed(() => [
  { rotulo: 'Atrasadas', valor: abertas.value.filter(estaAtrasada).length, cor: 'var(--color-danger)' },
  ...[0, 1, 2, 3].map((s) => ({
    rotulo: s === 0 ? 'Esta semana' : `+${s} sem.`,
    valor: abertas.value.filter((t) => {
      const d = diasParaVencer(t);
      return d !== null && d >= s * 7 && d < (s + 1) * 7;
    }).length,
  })),
  { rotulo: 'Depois', valor: abertas.value.filter((t) => (diasParaVencer(t) ?? -1) >= 28).length, cor: 'var(--color-pendente)' },
]);

const matriz = computed(() => {
  const linhas = [...PRIORIDADES].reverse().map((p) => ({
    prioridade: p,
    celulas: STATUS.map((s) => tarefas.value.filter((t) => t.prioridade === p && t.status === s).length),
  }));
  const maior = Math.max(1, ...linhas.flatMap((l) => l.celulas));
  return linhas.map((l) => ({ ...l, intensidades: l.celulas.map((n) => n / maior) }));
});

const indicadores = computed(() => {
  const total = tarefas.value.length;
  const concluidas = tarefas.value.filter((t) => t.status === 'Concluída').length;
  const canceladas = tarefas.value.filter((t) => t.status === 'Cancelada').length;
  const atrasadas = abertas.value.filter(estaAtrasada).length;
  return {
    total,
    taxaConclusao: total ? Math.round((concluidas / total) * 100) : 0,
    taxaCancelamento: total ? Math.round((canceladas / total) * 100) : 0,
    taxaAtraso: abertas.value.length ? Math.round((atrasadas / abertas.value.length) * 100) : 0,
    semData: abertas.value.filter((t) => !t.dataVencimento).length,
  };
});
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Relatórios" :migalhas="['Espaços', 'Gerenciador de Tarefas']">
      <template #acoes>
        <Button label="Exportar CSV" severity="secondary" :disabled="indicadores.total === 0" @click="exportarCSV(tarefas)">
          <template #icon><Download :size="14" aria-hidden="true" /></template>
        </Button>
      </template>
    </CabecalhoPagina>

    <div class="indicadores">
      <div class="indicador">
        <strong>{{ indicadores.taxaConclusao }}%</strong>
        <span>das tarefas concluídas</span>
      </div>
      <div class="indicador">
        <strong :class="{ 'texto-perigo': indicadores.taxaAtraso > 0 }">{{ indicadores.taxaAtraso }}%</strong>
        <span>das abertas estão atrasadas</span>
      </div>
      <div class="indicador">
        <strong>{{ indicadores.semData }}</strong>
        <span>abertas sem vencimento</span>
      </div>
      <div class="indicador">
        <strong class="texto-cancelada">{{ indicadores.taxaCancelamento }}%</strong>
        <span>das tarefas canceladas</span>
      </div>
    </div>

    <div class="grade-paineis">
      <section class="painel">
        <h2 class="painel-titulo">Tarefas criadas</h2>
        <p class="painel-texto">Últimos 14 dias.</p>
        <BarrasVerticais :dados="criadasPorDia" legenda="Tarefas criadas por dia nos últimos 14 dias" />
      </section>

      <section class="painel">
        <h2 class="painel-titulo">Vencimentos das tarefas em aberto</h2>
        <p class="painel-texto">Atrasadas e distribuição pelas próximas semanas.</p>
        <BarrasVerticais :dados="vencimentos" legenda="Tarefas em aberto por semana de vencimento" />
      </section>

      <section class="painel painel-largo">
        <h2 class="painel-titulo">Status por prioridade</h2>
        <p class="painel-texto">Quanto mais destacada a célula, mais tarefas.</p>
        <div class="tabela-rolagem">
          <table class="matriz">
            <thead>
              <tr>
                <th scope="col"><span class="sr-only">Prioridade</span></th>
                <th v-for="s in STATUS" :key="s" scope="col">{{ s }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="l in matriz" :key="l.prioridade">
                <th scope="row">{{ l.prioridade }}</th>
                <td v-for="(n, i) in l.celulas" :key="STATUS[i]">
                  <span class="matriz-celula" :style="{ '--intensidade': l.intensidades[i] }">{{ n }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  </div>
</template>
