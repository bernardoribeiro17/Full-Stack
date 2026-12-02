<script setup>
import { storeToRefs } from 'pinia';
import Button from 'primevue/button';
import Column from 'primevue/column';
import DataTable from 'primevue/datatable';
import Select from 'primevue/select';
import { useConfirm } from 'primevue/useconfirm';
import { SearchX, Trash2 } from '@lucide/vue';
import { computed, ref } from 'vue';
import { ABAS_TRABALHO } from '../components/abas';
import BarraFiltros from '../components/BarraFiltros.vue';
import CabecalhoPagina from '../components/CabecalhoPagina.vue';
import EstadoVazio from '../components/EstadoVazio.vue';
import PrioridadeIcone from '../components/PrioridadeIcone.vue';
import StatusBadge from '../components/StatusBadge.vue';
import { useFiltros } from '../composables/useFiltros';
import { useTarefasStore } from '../stores/tarefas';
import { useUiStore } from '../stores/ui';
import { STATUS } from '../utils/constantes';
import { formatarData, textoVencimento } from '../utils/datas';
import { PESO_PRIORIDADE, aplicarFiltros, chaveTarefa } from '../utils/tarefas';

const tarefasStore = useTarefasStore();
const { tarefas } = storeToRefs(tarefasStore);
const { atualizar, excluir } = tarefasStore;
const { abrirCriar, abrirTarefa } = useUiStore();
const { filtros, limpar, ativos } = useFiltros();
const confirm = useConfirm();

// Ordenação inicial: as mais recentes primeiro. O DataTable ordena pelos campos abaixo.
const campoOrdem = ref('criadoEm');
const direcaoOrdem = ref(-1);

// Campos extras só para ordenar: status na ordem do fluxo, prioridade pelo peso, sem vencimento no fim.
const linhas = computed(() =>
  aplicarFiltros(tarefas.value, filtros.value).map((t) => ({
    ...t,
    chave: chaveTarefa(t),
    ordemStatus: STATUS.indexOf(t.status),
    pesoPrioridade: PESO_PRIORIDADE[t.prioridade],
    vencOrdenacao: t.dataVencimento?.slice(0, 10) ?? '9999-12-31',
    venc: textoVencimento(t.dataVencimento, t.status === 'Concluída'),
  })),
);

function confirmarExclusao(t) {
  confirm.require({
    header: 'Excluir tarefa',
    message: `Excluir "${t.titulo}"? Esta ação não pode ser desfeita.`,
    acceptProps: { label: 'Excluir', severity: 'danger' },
    rejectProps: { label: 'Manter', severity: 'secondary', outlined: true },
    accept: () => excluir(t.id),
  });
}
</script>

<template>
  <div class="pagina">
    <CabecalhoPagina titulo="Lista" :migalhas="['Espaços', 'Gerenciador de Tarefas']" :abas="ABAS_TRABALHO" />
    <BarraFiltros />

    <EstadoVazio
      v-if="linhas.length === 0"
      :titulo="tarefas.length === 0 ? 'Nenhuma tarefa por aqui' : 'Nenhuma tarefa com esses filtros'"
      :texto="tarefas.length === 0 ? 'Crie a primeira tarefa para começar.' : 'Tente remover algum filtro para ver mais resultados.'"
    >
      <template #icone><SearchX :size="32" aria-hidden="true" /></template>
      <template #acao>
        <Button v-if="tarefas.length === 0" label="Criar tarefa" @click="abrirCriar()" />
        <Button v-else-if="ativos > 0" label="Limpar filtros" severity="secondary" @click="limpar" />
      </template>
    </EstadoVazio>

    <template v-else>
      <DataTable
        v-model:sort-field="campoOrdem"
        v-model:sort-order="direcaoOrdem"
        :value="linhas"
        data-key="id"
        row-hover
        removable-sort
        paginator
        :rows="10"
        :rows-per-page-options="[10, 25, 50]"
        class="tabela-tarefas"
        @row-click="abrirTarefa($event.data.id)"
      >
        <Column field="chave" header="Chave" class="td-chave" />
        <Column field="titulo" header="Título" sortable>
          <template #body="{ data: t }">
            <span :class="['td-titulo-texto', { riscado: t.status === 'Concluída' }]">{{ t.titulo }}</span>
            <span v-if="t.descricao" class="td-descricao">{{ t.descricao }}</span>
          </template>
        </Column>
        <Column field="ordemStatus" header="Status" sortable>
          <template #body="{ data: t }">
            <!-- @click.stop: mudar o status não abre a janela da tarefa. -->
            <div @click.stop>
              <Select
                :model-value="t.status"
                :options="STATUS"
                size="small"
                :aria-label="`Status de ${t.titulo}`"
                class="select-status-linha"
                @update:model-value="atualizar(t.id, { status: $event })"
              >
                <template #value="{ value }"><StatusBadge :status="value" /></template>
                <template #option="{ option }"><StatusBadge :status="option" /></template>
              </Select>
            </div>
          </template>
        </Column>
        <Column field="pesoPrioridade" header="Prioridade" sortable>
          <template #body="{ data: t }"><PrioridadeIcone :prioridade="t.prioridade" com-rotulo /></template>
        </Column>
        <Column field="vencOrdenacao" header="Vencimento" sortable>
          <template #body="{ data: t }">
            <span v-if="t.dataVencimento" :class="{ 'texto-perigo': t.venc?.atrasada }" :title="t.venc?.texto">
              {{ formatarData(t.dataVencimento) }}
            </span>
            <span v-else class="texto-suave">Sem data</span>
          </template>
        </Column>
        <Column field="criadoEm" header="Criada em" sortable>
          <template #body="{ data: t }">
            <span class="texto-suave">{{ t.criadoEm ? formatarData(t.criadoEm.slice(0, 10)) : '' }}</span>
          </template>
        </Column>
        <Column header="Ações" class="td-acoes">
          <template #body="{ data: t }">
            <Button severity="danger" text rounded size="small" :aria-label="`Excluir “${t.titulo}”`" @click.stop="confirmarExclusao(t)">
              <template #icon><Trash2 :size="15" aria-hidden="true" /></template>
            </Button>
          </template>
        </Column>
      </DataTable>
      <p class="tabela-rodape">{{ linhas.length }} de {{ tarefas.length }} {{ tarefas.length === 1 ? 'tarefa' : 'tarefas' }}</p>
    </template>
  </div>
</template>
