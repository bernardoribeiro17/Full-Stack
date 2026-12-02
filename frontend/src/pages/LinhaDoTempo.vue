<script setup>
import { computed, ref } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { ABAS_TRABALHO } from '../components/abas';
import BarraFiltros from '../components/BarraFiltros.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import { useFiltros } from '../composables/useFiltros';
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import { slug } from '../utils/badge';
import { dataDeCriacao, diferencaDias, formatarData, formatarMes, hoje, paraData, somarDias } from '../utils/datas';
import { aplicarFiltros, chaveTarefa, estaAtrasada } from '../utils/tarefas';

const DIA_W = 32; // largura de cada dia, em px
const DIAS = 56; // janela de 8 semanas
const ESQ_W = 260; // largura da coluna com os títulos
const larguraFaixa = DIAS * DIA_W;

const { tarefas } = storeToRefs(useTarefasStore());
const { abrirTarefa } = useUiStore();
const { filtros } = useFiltros();
const inicio = ref(somarDias(hoje(), -14));

const visiveis = computed(() => aplicarFiltros(tarefas.value, filtros.value));
const dias = computed(() => Array.from({ length: DIAS }, (_, i) => somarDias(inicio.value, i)));

const meses = computed(() => {
  const lista = [];
  for (const d of dias.value) {
    const rotulo = formatarMes(d);
    const ultimo = lista[lista.length - 1];
    if (ultimo && ultimo.rotulo === rotulo) ultimo.dias++;
    else lista.push({ rotulo, dias: 1 });
  }
  return lista;
});

// Cada tarefa vai da data de criação até o vencimento (ou só o dia da criação, se não tiver vencimento).
const linhas = computed(() =>
  visiveis.value
    .map((t) => {
      const criada = dataDeCriacao(t.criadoEm);
      const venc = paraData(t.dataVencimento);
      const ini = venc && venc < criada ? venc : criada;
      const fim = venc && venc > criada ? venc : criada;
      const offset = diferencaDias(ini, inicio.value);
      const duracao = diferencaDias(fim, ini) + 1;
      const de = Math.max(offset, 0);
      const ate = Math.min(offset + duracao, DIAS);
      return {
        t,
        offset,
        duracao,
        semData: !venc,
        atrasada: estaAtrasada(t),
        estilo: { left: `${de * DIA_W + 2}px`, width: `${Math.max((ate - de) * DIA_W - 4, 8)}px` },
        dica: `${t.titulo}: criada em ${formatarData(t.criadoEm?.slice(0, 10))}${t.dataVencimento ? `, vence em ${formatarData(t.dataVencimento)}` : ', sem vencimento'}`,
      };
    })
    .filter((l) => l.offset + l.duracao > 0 && l.offset < DIAS)
    .sort((a, b) => a.offset - b.offset),
);

const fora = computed(() => visiveis.value.length - linhas.value.length);
const offsetHoje = computed(() => diferencaDias(hoje(), inicio.value));
const ehFimDeSemana = (d) => d.getDay() === 0 || d.getDay() === 6;
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Linha do tempo" :migalhas="['Espaços', 'Gerenciador de Tarefas']" :abas="ABAS_TRABALHO" />
    <BarraFiltros />

    <div class="cal-barra">
      <div class="cal-nav">
        <Button severity="secondary" outlined aria-label="Período anterior" @click="inicio = somarDias(inicio, -28)">
          <template #icon><ChevronLeft :size="16" aria-hidden="true" /></template>
        </Button>
        <Button severity="secondary" outlined aria-label="Próximo período" @click="inicio = somarDias(inicio, 28)">
          <template #icon><ChevronRight :size="16" aria-hidden="true" /></template>
        </Button>
        <Button label="Hoje" severity="secondary" outlined @click="inicio = somarDias(hoje(), -14)" />
      </div>
      <p class="cal-dica">Cada barra vai da criação da tarefa até o vencimento.</p>
    </div>

    <EstadoVazio v-if="linhas.length === 0" titulo="Nenhuma tarefa neste período" texto="Use as setas para navegar ou volte para hoje." />

    <div v-else class="tl" :style="{ '--esq': `${ESQ_W}px`, '--dia': `${DIA_W}px` }">
      <div class="tl-conteudo" :style="{ width: `${ESQ_W + larguraFaixa}px` }">
        <div class="tl-linha tl-cabecalho">
          <div class="tl-esq tl-esq-cab">Tarefa</div>
          <div class="tl-faixa" :style="{ width: `${larguraFaixa}px` }">
            <div class="tl-meses">
              <span v-for="m in meses" :key="m.rotulo" class="tl-mes" :style="{ width: `${m.dias * DIA_W}px` }">{{ m.rotulo }}</span>
            </div>
            <div class="tl-dias">
              <span
                v-for="d in dias"
                :key="d.getTime()"
                :class="['tl-dia', { 'tl-dia-fds': ehFimDeSemana(d), 'tl-dia-hoje': diferencaDias(d, hoje()) === 0 }]"
              >
                {{ d.getDate() }}
              </span>
            </div>
          </div>
        </div>

        <div v-for="l in linhas" :key="l.t.id" class="tl-linha">
          <button type="button" class="tl-esq tl-esq-item" @click="abrirTarefa(l.t.id)">
            <span class="tl-chave">{{ chaveTarefa(l.t) }}</span>
            <span class="tl-titulo">{{ l.t.titulo }}</span>
          </button>
          <div class="tl-faixa" :style="{ width: `${larguraFaixa}px` }">
            <span v-if="offsetHoje >= 0 && offsetHoje < DIAS" class="tl-hoje" :style="{ left: `${offsetHoje * DIA_W}px` }" />
            <button
              type="button"
              :class="[
                'tl-barra',
                `tl-barra-${slug(l.t.status)}`,
                {
                  'tl-barra-atrasada': l.atrasada,
                  'tl-barra-sem-data': l.semData,
                  'tl-corta-esq': l.offset < 0,
                  'tl-corta-dir': l.offset + l.duracao > DIAS,
                },
              ]"
              :style="l.estilo"
              :title="l.dica"
              :aria-label="`${l.t.titulo}, ${l.t.status}`"
              @click="abrirTarefa(l.t.id)"
            />
          </div>
        </div>
      </div>
    </div>

    <p v-if="fora > 0" class="tabela-rodape">{{ fora }} {{ fora === 1 ? 'tarefa fora' : 'tarefas fora' }} deste período.</p>
  </div>
</template>
